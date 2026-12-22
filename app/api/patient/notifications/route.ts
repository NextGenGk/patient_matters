import { NextResponse } from 'next/server';
import sql from '@/lib/db';
import { requirePatient } from '@/lib/authz';
import {
    createNotificationOnce,
    NOTIFICATION_URLS,
} from '@/lib/shared/notifications/inApp';
import {
    syncDueDoseNotifications,
    syncLifecycleNotifications,
} from '@/lib/shared/notifications/sync';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const auth = await requirePatient();
        if (!auth.ok) return auth.response;

        try {
            await syncLifecycleNotifications(auth.data.uid, auth.data.pid, { notify: true });
            await syncDueDoseNotifications(auth.data.uid, auth.data.pid);
        } catch (syncErr) {
            console.error('Failed to sync notifications:', syncErr);
        }

        let notifications = await sql`
            SELECT 
                n.*,
                COALESCE(
                    n.metadata->>'image_url',
                    n.metadata->>'avatar_url',
                    doc_u.profile_image_url
                ) as image_url,
                COALESCE(
                    n.metadata->>'doctor_name',
                    doc_u.name
                ) as doctor_name
            FROM notifications n
            LEFT JOIN doctors d ON (
                d.did = CASE 
                    WHEN n.metadata->>'did' IS NOT NULL AND (n.metadata->>'did') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
                    THEN (n.metadata->>'did')::uuid 
                    ELSE NULL 
                END
            )
            LEFT JOIN users doc_u ON doc_u.uid = d.uid
            WHERE n.uid = ${auth.data.uid}
            ORDER BY n.created_at DESC
            LIMIT 50
        `;

        if (!notifications || notifications.length === 0) {
            await createNotificationOnce(sql, {
                uid: auth.data.uid,
                title: 'Welcome to AuraSutra',
                body: 'Your healthcare account is active. You can browse doctors, book consultations, and view prescriptions anytime.',
                type: 'general',
                actionUrl: NOTIFICATION_URLS.dashboard,
                eventKey: `welcome:${auth.data.uid}`,
                push: false,
            });
            await createNotificationOnce(sql, {
                uid: auth.data.uid,
                title: 'Medication Reminder System Active',
                body: 'Automated reminders are enabled for your prescribed dosages.',
                type: 'reminder',
                actionUrl: NOTIFICATION_URLS.medications,
                eventKey: `reminder-system:${auth.data.uid}`,
                push: false,
            });
            notifications = await sql`
                SELECT * FROM notifications
                WHERE uid = ${auth.data.uid}
                ORDER BY created_at DESC
                LIMIT 50
            `;
        }

        const rows: any[] = notifications || [];
        const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        const parseMeta = (raw: any) => {
            let meta = raw;
            if (typeof meta === 'string') {
                try { meta = JSON.parse(meta); } catch {}
            }
            if (typeof meta === 'string') {
                try { meta = JSON.parse(meta); } catch {}
            }
            return meta && typeof meta === 'object' ? meta : {};
        };

        const parsedMetas = rows.map((n) => parseMeta(n.metadata));
        const appointmentIds = Array.from(new Set(
            parsedMetas
                .map((m) => String(m?.appointment_id || m?.aid || ''))
                .filter((id) => UUID_RE.test(id))
        ));
        const doctorIds = Array.from(new Set(
            parsedMetas
                .map((m) => String(m?.did || ''))
                .filter((id) => UUID_RE.test(id))
        ));

        const [apptDocs, directDocs] = await Promise.all([
            appointmentIds.length > 0
                ? sql`
                    SELECT a.aid, a.did, u.name AS doctor_name,
                           CASE WHEN u.profile_image_url LIKE 'data:%' AND LENGTH(u.profile_image_url) > 2048 THEN NULL ELSE u.profile_image_url END AS profile_image_url
                    FROM appointments a
                    JOIN doctors d ON a.did = d.did
                    JOIN users u ON d.uid = u.uid
                    WHERE a.aid = ANY(${appointmentIds}::uuid[])
                      AND a.pid = ${auth.data.pid}
                `
                : Promise.resolve([]),
            doctorIds.length > 0
                ? sql`
                    SELECT d.did, u.name AS doctor_name,
                           CASE WHEN u.profile_image_url LIKE 'data:%' AND LENGTH(u.profile_image_url) > 2048 THEN NULL ELSE u.profile_image_url END AS profile_image_url
                    FROM doctors d
                    JOIN users u ON d.uid = u.uid
                    WHERE d.did = ANY(${doctorIds}::uuid[])
                `
                : Promise.resolve([]),
        ]);

        const apptById = new Map<string, any>(apptDocs.map((r: any) => [String(r.aid), r]));
        const docById = new Map<string, any>(directDocs.map((r: any) => [String(r.did), r]));

        const enrichedNotifications = rows.map((n: any, idx: number) => {
            const meta = parsedMetas[idx];
            const aid = meta?.appointment_id || meta?.aid || null;
            const did = meta?.did || null;
            const apt = aid ? apptById.get(String(aid)) : undefined;
            const doc = (apt?.did || did) ? docById.get(String(apt?.did || did)) : undefined;

            const rawImage = meta?.image_url || meta?.avatar_url || n.image_url || apt?.profile_image_url || doc?.profile_image_url || null;
            const imageUrl = typeof rawImage === 'string' && rawImage.startsWith('data:') && rawImage.length > 2048 ? null : rawImage;
            const doctorName = meta?.doctor_name || n.doctor_name || apt?.doctor_name || doc?.doctor_name || null;

            return {
                ...n,
                image_url: imageUrl,
                avatar_url: imageUrl,
                doctor_name: doctorName,
            };
        });

        return NextResponse.json({
            success: true,
            notifications: enrichedNotifications || [],
        });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
    }
}
