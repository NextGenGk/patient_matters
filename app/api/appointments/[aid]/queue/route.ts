import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';
import { requirePatient } from '@/lib/authz';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(
    _request: NextRequest,
    context: { params: { aid: string } },
) {
    const auth = await requirePatient();
    if (!auth.ok) return auth.response;

    const aid = context.params?.aid;
    if (!aid) {
        return NextResponse.json({ error: 'Appointment ID required' }, { status: 400 });
    }

    try {
        const [row] = await sql`
            SELECT
                a.aid,
                a.pid,
                a.did,
                a.mode,
                a.status,
                a.scheduled_date,
                a.scheduled_time,
                a.token_number,
                a.queue_position,
                a.queue_status,
                a.estimated_start_at,
                a.estimated_wait_minutes,
                COALESCE(a.eta_source, 'auto') AS eta_source,
                a.payment_method,
                a.payment_status,
                a.cash_collected_at,
                d.consultation_fee,
                d.clinic_name,
                d.address_line1,
                d.city,
                d.state,
                du.name AS doctor_name,
                COALESCE(dqs.current_token, 0)::int AS now_serving_token,
                COALESCE(dqs.avg_consult_minutes, 15)::int AS avg_consult_minutes,
                COALESCE(dqs.is_paused, false) AS is_paused,
                dqs.paused_at,
                CASE
                    WHEN a.mode = 'offline' AND a.token_number IS NOT NULL AND a.status NOT IN ('completed', 'cancelled')
                    THEN (
                        SELECT COUNT(*)::int
                        FROM appointments a2
                        WHERE a2.did = a.did
                          AND a2.scheduled_date = a.scheduled_date
                          AND a2.mode = 'offline'
                          AND a2.status NOT IN ('completed', 'cancelled')
                          AND COALESCE(a2.queue_status, 'waiting') IN ('waiting', 'called')
                          AND a2.token_number IS NOT NULL
                          AND COALESCE(a2.queue_order, a2.token_number) < COALESCE(a.queue_order, a.token_number)
                    )
                    ELSE 0
                END AS patients_ahead
            FROM appointments a
            JOIN doctors d ON d.did = a.did
            JOIN users du ON du.uid = d.uid
            LEFT JOIN doctor_queue_state dqs
              ON dqs.did = a.did AND dqs.queue_date = a.scheduled_date
            WHERE a.aid = ${aid} AND a.pid = ${auth.data.pid}
            LIMIT 1
        `;

        if (!row) {
            return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
        }

        const ahead = Number(row.patients_ahead || 0);
        const avgMins = Math.max(5, Number(row.avg_consult_minutes || 15));
        const estimatedWaitMinutes = row.estimated_wait_minutes != null ? Number(row.estimated_wait_minutes) : ahead * avgMins;
        const clinicAddress = [row.address_line1, row.city, row.state].filter(Boolean).join(', ');

        return NextResponse.json({
            success: true,
            queue: {
                aid: row.aid,
                status: row.status,
                scheduledDate: row.scheduled_date,
                scheduledTime: row.scheduled_time,
                tokenNumber: row.token_number,
                queuePosition: row.queue_position ?? (row.token_number ? ahead + 1 : null),
                queueStatus: row.queue_status || (row.token_number ? 'waiting' : 'pending_acceptance'),
                nowServingToken: Number(row.now_serving_token || 0),
                patientsAhead: ahead,
                estimatedWaitMinutes,
                estimatedStartAt: row.estimated_start_at,
                etaSource: row.eta_source || 'auto',
                isPaused: Boolean(row.is_paused),
                pausedAt: row.paused_at || null,
                paymentMethod: row.payment_method || 'online',
                paymentStatus: row.payment_status,
                cashCollectedAt: row.cash_collected_at || null,
                consultationFee: Number(row.consultation_fee || 0),
                clinicName: row.clinic_name || null,
                clinicAddress: clinicAddress || null,
                doctorName: row.doctor_name || null,
            },
        });
    } catch (error) {
        console.error('[patient queue GET] error:', error);
        return NextResponse.json({ error: 'Failed to load queue status' }, { status: 500 });
    }
}
