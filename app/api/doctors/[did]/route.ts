import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';
import { parseClinicGeo } from '@/lib/clinic-geo';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
    request: NextRequest,
    { params }: { params: { did: string } }
) {
    try {
        const { did } = params;

        if (!did || !UUID_RE.test(did)) {
            return NextResponse.json({ error: 'Valid doctor ID is required' }, { status: 400 });
        }

        // Public projection: excludes private email, phone, and banking/payout columns.
        const [doctor] = await sql`
            SELECT
                d.did, d.uid, d.specialization, d.custom_specializations, d.qualification,
                d.years_of_experience, d.consultation_fee, d.bio, d.clinic_id,
                COALESCE(c.clinic_name, d.clinic_name) AS clinic_name,
                d.address_line1, d.address_line2, d.city, d.state, d.postal_code,
                d.languages, d.is_verified, d.verification_rejected,
                d.avg_rating, d.total_reviews, d.created_at,
                u.name,
                CASE
                    WHEN u.profile_image_url LIKE 'data:%' AND LENGTH(u.profile_image_url) > 2048 THEN NULL
                    ELSE u.profile_image_url
                END AS profile_image_url
            FROM doctors d
            JOIN users u ON d.uid = u.uid
            LEFT JOIN clinics c ON d.clinic_id = c.clinic_id
            WHERE d.did = ${did}
                AND COALESCE(d.is_verified, false) = true
                AND COALESCE(d.verification_rejected, false) = false
                AND COALESCE(u.is_active, false) = true
                AND u.role = 'doctor'
            LIMIT 1
        `;

                if (!doctor) return null;

                return {
                    ...doctor,
                    yearsOfExperience: doctor.years_of_experience,
                    consultationFee: doctor.consultation_fee,
                    verificationStatus: doctor.is_verified ? 'verified' : 'pending',
                    user: { name: doctor.name, email: doctor.email, phone: doctor.phone, profileImageUrl: doctor.profile_image_url }
                };
            },
            (val) => val !== null,
        );

        if (!formattedDoctor) {
            return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
        }

        const formattedDoctor = {
            ...doctor,
            clinicLocation: parseClinicGeo(doctor.address_line2),
            yearsOfExperience: doctor.years_of_experience,
            consultationFee: doctor.consultation_fee,
            verificationStatus: doctor.is_verified ? 'verified' : 'pending',
            user: { name: doctor.name, profileImageUrl: doctor.profile_image_url }
        };

        return NextResponse.json({
            success: true,
            doctor: formattedDoctor,
        }, {
            headers: {
                'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
            },
        });
    } catch (error) {
        console.error('Error fetching doctor:', error);
        return NextResponse.json({ error: 'Failed to fetch doctor details' }, { status: 500 });
    }
}
