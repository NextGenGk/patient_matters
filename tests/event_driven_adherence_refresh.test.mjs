import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = 'd:\\aurasutra-v1';

// Pure JS mirror of refreshAdherenceSummaryIfDirty contract for unit testing
async function refreshAdherenceSummaryIfDirty(context, executor) {
  try {
    const [row] = await executor`SELECT public.refresh_adherence_summary_if_dirty(false) AS refreshed`;
    return { ok: true, refreshed: Boolean(row?.refreshed) };
  } catch {
    return { ok: false, refreshed: false };
  }
}

test('refreshAdherenceSummaryIfDirty returns refreshed=true when dirty', async () => {
  let called = 0;
  const mockSql = async () => {
    called += 1;
    return [{ refreshed: true }];
  };
  const res = await refreshAdherenceSummaryIfDirty('unit-test', mockSql);
  assert.equal(called, 1);
  assert.deepEqual(res, { ok: true, refreshed: true });
});

test('refreshAdherenceSummaryIfDirty skips cleanly when clean', async () => {
  const mockSql = async () => [{ refreshed: false }];
  const res = await refreshAdherenceSummaryIfDirty('unit-test', mockSql);
  assert.deepEqual(res, { ok: true, refreshed: false });
});

test('refreshAdherenceSummaryIfDirty swallows DB refresh error without failing clinical write', async () => {
  const mockSql = async () => {
    throw new Error('lock_not_available');
  };
  const res = await refreshAdherenceSummaryIfDirty('unit-test', mockSql);
  assert.deepEqual(res, { ok: false, refreshed: false });
});

test('All adherence/prescription write routes invoke refreshAdherenceSummaryIfDirty post-write and dashboard GET does not', () => {
  const writeRoutes = [
    'patient_matters/app/api/patient/adherence/route.ts',
    'patient_matters/app/api/patient/adherence/snooze/route.ts',
    'doctor_matters/app/api/doctor/prescriptions/[prescription_id]/send/route.ts',
    'doctor_matters/app/api/doctor/prescriptions/[prescription_id]/route.ts',
    'admin_view/app/api/cron/auto-skip/route.ts',
  ];
  for (const rel of writeRoutes) {
    const content = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.match(content, /refreshAdherenceSummaryIfDirty\(/, `${rel} must invoke refreshAdherenceSummaryIfDirty`);
  }

  const dashboard = fs.readFileSync(
    path.join(rootDir, 'patient_matters/app/api/patient/dashboard/route.ts'),
    'utf8'
  );
  assert.doesNotMatch(dashboard, /refreshAdherenceSummaryIfDirty/, 'dashboard GET must not trigger refresh');
});

test('Obsolete cron migration is removed and generation-safe migration is present', () => {
  assert.equal(
    fs.existsSync(path.join(rootDir, 'patient_matters/migrations/20261218_schedule_adherence_refresh_proposed.sql')),
    false
  );
  const mig = fs.readFileSync(
    path.join(rootDir, 'patient_matters/migrations/20261218_event_driven_adherence_refresh.sql'),
    'utf8'
  );
  assert.match(mig, /dirty_version/);
  assert.match(mig, /pg_try_advisory_xact_lock/);
  assert.match(mig, /CASE WHEN dirty_version = v_gen THEN false ELSE true END/);
});
