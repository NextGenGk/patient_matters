import { buildCacheKey } from '../cache';

export const PatientCacheKeys = {
  platformFee: () => buildCacheKey('patient', 'platform-fee'),
  doctorsList: () => buildCacheKey('patient', 'doctors:list:v2'),
  doctorsFindAll: (latBucket: string, lngBucket: string) =>
    buildCacheKey('patient', `doctors:find-all:v2:${latBucket}:${lngBucket}`),
  doctorDetail: (did: string) => buildCacheKey('patient', `doctor:${did}:detail:v2`),
  doctorRatingSummary: (did: string) => buildCacheKey('patient', `doctor:${did}:rating-summary`),
  doctorReviews: (did: string, limit: number) =>
    buildCacheKey('patient', `doctor:${did}:reviews:${limit}`),
  translate: (hash: string) => buildCacheKey('patient', `translate:${hash}`),
};

export function normalizeCoordBucket(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return 'none';
  return value.toFixed(2);
}
