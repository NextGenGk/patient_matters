# AuraSutra API & Client Caching Guide

This document lists all APIs and client-side data paths where caching was added across the **Patient** (`D:\patient_matters`) and **Doctor** (`D:\doctor_matters`) applications, along with TTLs, cache key namespaces, and safety rules.

---

## 1. Server-Side Redis Caching (Upstash Redis)

Shared Redis caching is implemented via:
- Patient Web: `lib/cache.ts`, `lib/cache/keys.ts` (`patient:dev:` / `patient:prod:` namespace)
- Doctor Web: `lib/cache.ts`, `lib/cache/keys.ts` (`doctor:dev:` / `doctor:prod:` namespace)

All Redis helpers fail open if Upstash Redis is unavailable so requests still succeed against PostgreSQL.

### Patient Web (`D:\patient_matters`)

| Endpoint | File | Cache Key | TTL | Notes |
| --- | --- | --- | --- | --- |
| `GET /api/platform-fee` | `app/api/platform-fee/route.ts` | `patient:{env}:platform-fee` | 5 min (Redis) | Also sets `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` |
| `GET /api/doctors` | `app/api/doctors/route.ts` | `patient:{env}:doctors:list` | 5 min | Public verified doctor catalog |
| `GET /api/doctors/find-all` | `app/api/doctors/find-all/route.ts` | `patient:{env}:doctors:find-all:{lat}:{lng}` | 5 min | Coordinates bucketed to 2 decimal places (`none` when omitted) |
| `GET /api/doctors/[did]` | `app/api/doctors/[did]/route.ts` | `patient:{env}:doctor:{did}:detail` | 5 min | Caches only non-null verified doctor records |
| `GET /api/doctors/[did]/rating-summary` | `app/api/doctors/[did]/rating-summary/route.ts` | `patient:{env}:doctor:{did}:rating-summary` | 5 min | Public rating aggregate and distribution |
| `GET /api/doctors/[did]/reviews` | `app/api/doctors/[did]/reviews/route.ts` | `patient:{env}:doctor:{did}:reviews:{limit}` | 2 min | Cached for first page (`offset === 0`) |
| `POST /api/translate` | `app/api/translate/route.ts` | `patient:{env}:translate:{sha256}` | 14 days | Keyed by SHA-256 of `{ text, sourceLocale, targetLocale, type }` |

### Doctor Web (`D:\doctor_matters`)

| Endpoint | File | Cache Key | TTL | Notes |
| --- | --- | --- | --- | --- |
| `GET /api/clinics` | `app/api/clinics/route.ts` | `doctor:{env}:clinics:all` | 10 min | Shared clinic directory |
| `GET /api/doctor/clinics` | `app/api/doctor/clinics/route.ts` | `doctor:{env}:doctor-clinics:all` | 10 min | Shared clinic directory |
| `GET /api/doctor/clinic-geocode` | `app/api/doctor/clinic-geocode/route.ts` | `doctor:{env}:geocode:{query}` | 7 days | Replaced process-local `Map` with Redis |
| `POST /api/translate` | `app/api/translate/route.ts` | `doctor:{env}:translate:{sha256}` | 14 days | Keyed by SHA-256 of `{ text, sourceLocale, targetLocale, type }` |

---

## 2. HTTP & Static Asset Headers (`next.config.js`)

Configured in both `D:\patient_matters\next.config.js` and `D:\doctor_matters\next.config.js`:

- `/_next/static/:path*` → `public, max-age=31536000, immutable`
- `/sounds/:path*` → `public, max-age=31536000, immutable`
- `/icons/:path*` (and `/endorsements/:path*` on Patient Web) → `public, max-age=86400, stale-while-revalidate=604800`
- `/manifest.json` → `public, max-age=3600, stale-while-revalidate=86400`
- `/api/:path*` → `private, no-store` by default (prevents CDN/proxy caching of personalized, PHI, or auth-scoped responses)
- Patient Web `/api/:path*` CORS `Access-Control-Allow-Origin` tightened from `*` to `NEXT_PUBLIC_APP_URL || 'https://www.aurasutra.org'`

---

## 3. Client-Side Caching

### Patient Web (`D:\patient_matters`)
- **React Query (`lib/queryClient.ts`):** Default `staleTime` changed from `Infinity` to `60_000` (60s).
- **Dashboard Stats (`app/hooks/queries/useDashboardStats.ts`):** `staleTime` changed from `Infinity` to `30_000` (30s).
- **Refund Mutation (`app/hooks/mutations/useRequestRefund.ts`):** Fixed invalidation key to `['patient', 'appointments', uid]`.
- **Translations (`app/lib/translations.ts`, `app/hooks/useTranslation.ts`):** Added bounded per-locale cache (500 entries) and in-flight deduplication (`translateWithDedupe`) for `POST /api/translate`.

### Patient Mobile (`D:\patient_matters\mobile`)
Implemented via in-memory TTL + in-flight dedupe (`src/lib/apiCache.ts`, never persisted to `AsyncStorage`):
- `POST /api/dev-sync-user` + `GET /api/patient/profile` (`src/hooks/stubs.ts`) — **10 min** memory cache, cleared on logout or `ROLE_MISMATCH`.
- `GET /api/patient/appointments` (`src/components/BottomNav.tsx`) — **20 sec** memory cache.
- `GET /api/doctors/find-all` (`src/app/(dashboard)/index.tsx`) — **60 sec** memory cache (invalidated on pull-to-refresh).
- `GET /api/patient/notifications` (`src/components/NotificationFeedProvider.tsx`) — **30 sec** freshness window on `refresh()`.
- **Images (`src/components/DoctorAvatar.tsx`):** Uses `expo-image` with `cachePolicy="memory-disk"`.

### Doctor Mobile (`D:\doctor_matters\mobile`)
- **React Query (`src/app/_layout.tsx`):** `staleTime: 30_000`, `gcTime: 300_000`.
- **Dashboard Focus (`src/app/(dashboard)/index.tsx`):** Removed blanket invalidation of `doctorProfile`, `doctorFinance`, and `doctorNotifications` on every screen focus.
- **Adherence Polling (`src/app/(dashboard)/prescriptions/[prescriptionId]/progress.tsx`):** Interval increased from `5000ms` to `15000ms`.
