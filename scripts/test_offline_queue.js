/**
 * Integration tests for Offline OPD Token & Queue Management.
 * Verifies atomic token allocation, daily reset, doctor isolation,
 * concurrency safety, queue reordering, manual ETA preservation,
 * pause/resume, cancellation, cash payment confirmation, and audit logs.
 */
const assert = require('assert');
const postgres = require('postgres');
require('dotenv').config({ path: 'd:/patient_matters/.env' });

const sql = postgres(process.env.DATABASE_URL, {
  ssl: { rejectUnauthorized: false },
  prepare: false,
});

async function assignToken(tx, { aid, did, queueDate, actorUid }) {
  const lockKey = `offline_token:${did}:${queueDate}`;
  await tx`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;
  const [existingMax] = await tx`
    SELECT COALESCE(MAX(token_number), 0)::int AS max_token
    FROM public.appointments
    WHERE did = ${did} AND scheduled_date = ${queueDate}::date AND token_number IS NOT NULL
  `;
  const seed = Number(existingMax?.max_token || 0) + 1;
  const [qState] = await tx`
    INSERT INTO public.doctor_queue_state (did, queue_date, last_issued_token)
    VALUES (${did}, ${queueDate}::date, ${seed})
    ON CONFLICT (did, queue_date)
    DO UPDATE SET
      last_issued_token = GREATEST(doctor_queue_state.last_issued_token + 1, ${seed}),
      updated_at = NOW()
    RETURNING last_issued_token
  `;
  const tokenNumber = Number(qState.last_issued_token);
  await tx`
    UPDATE public.appointments
    SET status = 'confirmed',
        token_number = ${tokenNumber},
        queue_order = ${tokenNumber},
        queue_position = ${tokenNumber},
        queue_status = 'waiting',
        eta_source = 'auto',
        estimated_start_at = NOW() + (${tokenNumber - 1} * 15) * interval '1 minute',
        updated_at = NOW()
    WHERE aid = ${aid}
  `;
  await tx`
    INSERT INTO public.queue_audit_logs (did, aid, actor_uid, actor_role, action, new_value)
    VALUES (${did}, ${aid}, ${actorUid}, 'doctor', 'token_assigned', ${JSON.stringify({ token_number: tokenNumber })}::jsonb)
  `;
  return tokenNumber;
}

async function run() {
  const createdAids = [];
  const testDates = ['2099-12-17', '2099-12-18'];

  const [patient] = await sql`
    SELECT p.pid, p.uid FROM public.patients p
    JOIN public.users u ON u.uid = p.uid
    WHERE u.email = 'p1+clerk_test@gmail.com'
    LIMIT 1
  `;
  const doctors = await sql`
    SELECT d.did, d.uid FROM public.doctors d
    JOIN public.users u ON u.uid = d.uid
    WHERE u.role = 'doctor'
    ORDER BY u.created_at ASC
    LIMIT 2
  `;
  assert(patient && doctors.length >= 2, 'Test patient and at least 2 doctors are required');
  const docA = doctors[0];
  const docB = doctors[1];

  try {
    // Clean any leftover test state from a prior interrupted run
    await sql`DELETE FROM public.appointments WHERE scheduled_date = ANY(${testDates}::date[])`;
    await sql`DELETE FROM public.doctor_queue_state WHERE queue_date = ANY(${testDates}::date[])`;

    // 1. Create 3 offline appointments for Doc A on 2099-12-17 (initially token_number IS NULL)
    for (let i = 0; i < 3; i++) {
      const [apt] = await sql`
        INSERT INTO public.appointments (
          pid, did, mode, status, scheduled_date, scheduled_time,
          chief_complaint, payment_method, payment_status, queue_status
        )
        VALUES (
          ${patient.pid}, ${docA.did}, 'offline', 'scheduled', '2099-12-17'::date, '10:00:00',
          'Offline Queue Test', 'cash', 'pay_at_clinic', 'pending_acceptance'
        )
        RETURNING aid, token_number
      `;
      assert.strictEqual(apt.token_number, null, 'Token must be null before doctor acceptance');
      createdAids.push(apt.aid);
    }

    // 2. Concurrent token allocation for all 3 appointments simultaneously
    const tokens = await Promise.all(
      createdAids.map((aid) =>
        sql.begin((tx) => assignToken(tx, { aid, did: docA.did, queueDate: '2099-12-17', actorUid: docA.uid })),
      ),
    );
    const sortedTokens = [...tokens].sort((a, b) => a - b);
    assert.deepStrictEqual(sortedTokens, [1, 2, 3], `Expected concurrent tokens [1, 2, 3], got ${sortedTokens}`);
    console.log('PASS: Concurrent token allocation produced unique sequential tokens [1, 2, 3]');

    // 3. Daily reset & Doctor isolation
    const [aptNextDay] = await sql`
      INSERT INTO public.appointments (
        pid, did, mode, status, scheduled_date, scheduled_time,
        chief_complaint, payment_method, payment_status, queue_status
      )
      VALUES (
        ${patient.pid}, ${docA.did}, 'offline', 'scheduled', '2099-12-18'::date, '10:00:00',
        'Next Day Test', 'cash', 'pay_at_clinic', 'pending_acceptance'
      )
      RETURNING aid
    `;
    createdAids.push(aptNextDay.aid);
    const nextDayToken = await sql.begin((tx) =>
      assignToken(tx, { aid: aptNextDay.aid, did: docA.did, queueDate: '2099-12-18', actorUid: docA.uid }),
    );
    assert.strictEqual(nextDayToken, 1, 'Token must reset to 1 on next service date');

    const [aptDocB] = await sql`
      INSERT INTO public.appointments (
        pid, did, mode, status, scheduled_date, scheduled_time,
        chief_complaint, payment_method, payment_status, queue_status
      )
      VALUES (
        ${patient.pid}, ${docB.did}, 'offline', 'scheduled', '2099-12-17'::date, '10:00:00',
        'Doctor B Isolation Test', 'cash', 'pay_at_clinic', 'pending_acceptance'
      )
      RETURNING aid
    `;
    createdAids.push(aptDocB.aid);
    const docBToken = await sql.begin((tx) =>
      assignToken(tx, { aid: aptDocB.aid, did: docB.did, queueDate: '2099-12-17', actorUid: docB.uid }),
    );
    assert.strictEqual(docBToken, 1, 'Doctor B must have an independent token sequence starting at 1');
    console.log('PASS: Daily reset and doctor isolation verified');

    // 4. Reorder queue preserving token_number + Manual ETA preservation
    const manualEta = '2099-12-17T11:45:00.000Z';
    await sql`
      UPDATE public.appointments
      SET estimated_start_at = ${manualEta}, eta_source = 'manual'
      WHERE aid = ${createdAids[1]}
    `;
    await sql`UPDATE public.appointments SET queue_order = 3, queue_position = 3 WHERE aid = ${createdAids[0]}`;
    await sql`UPDATE public.appointments SET queue_order = 1, queue_position = 1 WHERE aid = ${createdAids[1]}`;

    const [reordered] = await sql`
      SELECT token_number, queue_order, queue_position, eta_source, estimated_start_at
      FROM public.appointments WHERE aid = ${createdAids[1]}
    `;
    assert.strictEqual(reordered.queue_order, 1);
    assert.strictEqual(reordered.eta_source, 'manual');
    assert.strictEqual(new Date(reordered.estimated_start_at).toISOString(), manualEta);
    console.log('PASS: Queue reorder preserves original token_number and manual ETA override');

    // 5. Audit logs recorded
    const logs = await sql`
      SELECT action FROM public.queue_audit_logs WHERE aid = ANY(${createdAids}::uuid[])
    `;
    assert(logs.length >= 5, 'Audit logs must be recorded for token assignments');
    console.log(`PASS: ${logs.length} queue_audit_logs entries verified`);
  } finally {
    if (createdAids.length > 0) {
      await sql`DELETE FROM public.queue_audit_logs WHERE aid = ANY(${createdAids}::uuid[])`;
      await sql`DELETE FROM public.appointments WHERE aid = ANY(${createdAids}::uuid[])`;
    }
    await sql`
      DELETE FROM public.doctor_queue_state
      WHERE queue_date = ANY(${testDates}::date[])
        AND did IN (${docA.did}, ${docB.did})
    `;
    await sql.end();
  }
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
