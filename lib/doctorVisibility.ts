export function isPatientVisibleDoctor(doctor: unknown): boolean {
  if (!doctor || typeof doctor !== 'object') return false;

  const item = doctor as Record<string, unknown>;
  if (item.verification_rejected === true) return false;
  if (item.is_active === false) return false;
  if (item.isActive === false) return false;

  const hasVerificationField =
    item.is_verified !== undefined ||
    item.isVerified !== undefined ||
    item.verificationStatus !== undefined;
  if (hasVerificationField) {
    const isVerified =
      item.is_verified === true ||
      item.isVerified === true ||
      item.verificationStatus === 'verified';
    if (!isVerified) return false;
  }

  return true;
}

export function filterVisibleDoctors<T>(doctors: T[] | null | undefined): T[] {
  if (!Array.isArray(doctors)) return [];
  return doctors.filter(isPatientVisibleDoctor);
}
