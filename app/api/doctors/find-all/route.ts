import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';
import { parseClinicGeo } from '@/lib/clinic-geo';

export const dynamic = 'force-dynamic';

function parseCoord(value: string | null, min: number, max: number): number | null {
    if (!value) return null;
    const n = Number(value);
    if (!Number.isFinite(n) || n < min || n > max) return null;
    return n;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl?.searchParams;
        const userLat = parseCoord(searchParams?.get('lat') ?? null, -90, 90);
        const userLng = parseCoord(searchParams?.get('lng') ?? null, -180, 180);
        const hasLocation = userLat !== null && userLng !== null;
        const rawLimit = Number(searchParams?.get('limit'));
        const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(Math.trunc(rawLimit), 100) : 50;

        // Public projection: excludes private PII (email, phone) and all banking/payout columns.
        const doctors = await sql`
            SELECT
                d.did, d.uid, d.specialization, d.custom_specializations, d.qualification,
                d.years_of_experience, d.consultation_fee, d.bio, d.clinic_id,
                COALESCE(c.clinic_name, d.clinic_name) AS clinic_name,
                d.address_line1, d.address_line2, d.city, d.state, d.postal_code,
                d.languages, d.is_verified, d.verification_rejected,
                d.avg_rating, d.total_reviews, d.created_at,
                u.name, u.is_verified as user_is_verified,
                CASE
                    WHEN u.profile_image_url LIKE 'data:%' AND LENGTH(u.profile_image_url) > 2048 THEN NULL
                    ELSE u.profile_image_url
                END AS profile_image_url
            FROM doctors d
            JOIN users u ON d.uid = u.uid
            LEFT JOIN clinics c ON d.clinic_id = c.clinic_id
            WHERE (COALESCE(d.is_verified, false) = true OR COALESCE(u.is_verified, false) = true)
                AND COALESCE(d.verification_rejected, false) = false
                AND COALESCE(u.is_active, true) = true
                AND u.role = 'doctor'
                AND u.name IS NOT NULL AND TRIM(u.name) <> ''
            ORDER BY COALESCE(d.avg_rating, 0) DESC, COALESCE(d.total_reviews, 0) DESC, d.created_at DESC
            LIMIT ${hasLocation ? 150 : limit}
        `;

        const formattedDoctors = doctors.map((doc) => {
            const clinicLocation = parseClinicGeo(doc.address_line2);
            let distanceKm: number | null = null;
            if (hasLocation && clinicLocation) {
                distanceKm = Math.round(haversineKm(userLat, userLng, clinicLocation.latitude, clinicLocation.longitude) * 10) / 10;
            }

            return {
                ...doc,
                clinicLocation,
                distance_km: distanceKm,
                is_verified: Boolean(doc.is_verified || doc.user_is_verified),
                consultationFee: doc.consultation_fee,
                yearsOfExperience: doc.years_of_experience,
                verificationStatus: (doc.is_verified || doc.user_is_verified) ? 'verified' : 'pending',
                user: { name: doc.name, profileImageUrl: doc.profile_image_url },
            };
        });

        if (hasLocation) {
            formattedDoctors.sort((a, b) => {
                if (a.distance_km == null && b.distance_km == null) return 0;
                if (a.distance_km == null) return 1;
                if (b.distance_km == null) return -1;
                return a.distance_km - b.distance_km;
            });
        }

        const limitedDoctors = formattedDoctors.slice(0, limit);
        const count = limitedDoctors.length;

        return NextResponse.json({
            success: true,
            doctors: limitedDoctors,
            count,
            sortedByDistance: hasLocation,
        }, {
            headers: {
                'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
            },
        });
    } catch (error) {
        console.error('Find doctors error:', error);
        return NextResponse.json({ error: 'Failed to fetch doctors' }, { status: 500 });
    }
}
