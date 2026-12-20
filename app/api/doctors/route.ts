import { NextResponse } from 'next/server';
import sql from '@/lib/db';
import { cacheGetOrSet } from '@/lib/cache';
import { PatientCacheKeys } from '@/lib/cache/keys';

export const revalidate = 60;

export async function GET() {
    try {
        // Only approved, active doctors are exposed with non-sensitive public fields.
        const doctors = await sql`
            SELECT
                d.did, d.uid, d.specialization, d.custom_specializations, d.qualification,
                d.years_of_experience, d.consultation_fee, d.bio, d.clinic_id,
                COALESCE(c.clinic_name, d.clinic_name) AS clinic_name,
                d.address_line1, d.address_line2, d.city, d.state, d.postal_code,
                d.languages, d.is_verified, d.verification_rejected,
                d.avg_rating, d.total_reviews, d.created_at,
                u.name AS "user_name", u.is_verified AS "user_is_verified",
                CASE
                    WHEN u.profile_image_url LIKE 'data:%' AND LENGTH(u.profile_image_url) > 2048 THEN NULL
                    ELSE u.profile_image_url
                END AS "user_profile_image_url"
            FROM doctors d
            JOIN users u ON d.uid = u.uid
            LEFT JOIN clinics c ON d.clinic_id = c.clinic_id
            WHERE (COALESCE(d.is_verified, false) = true OR COALESCE(u.is_verified, false) = true)
                AND COALESCE(d.verification_rejected, false) = false
                AND COALESCE(u.is_active, true) = true
                AND u.role = 'doctor'
                AND u.name IS NOT NULL AND TRIM(u.name) <> ''
            ORDER BY d.years_of_experience DESC
            LIMIT 100
        `;

        const formattedDoctors = doctors.map(d => ({
            ...d,
            is_verified: Boolean(d.is_verified || d.user_is_verified),
            verificationStatus: (d.is_verified || d.user_is_verified) ? 'verified' : 'pending',
            user: {
                name: d.user_name,
                profileImageUrl: d.user_profile_image_url,
            }
        }));

        return NextResponse.json(formattedDoctors, {
            headers: {
                'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
            },
        });
    } catch (error: any) {
        console.error('Error fetching doctors:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
