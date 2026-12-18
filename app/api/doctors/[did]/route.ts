import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';
import { cacheGetOrSet } from '@/lib/cache';
import { PatientCacheKeys } from '@/lib/cache/keys';

export async function GET(
    request: NextRequest,
    { params }: { params: { did: string } }
) {
    try {
        const { did } = params;

        if (!did) {
            return NextResponse.json({ error: 'Doctor ID is required' }, { status: 400 });
        }

        const formattedDoctor = await cacheGetOrSet(
            PatientCacheKeys.doctorDetail(did),
            300,
            async () => {
                // Fetch doctor with user details. Only admin-approved doctors are exposed to patients.
                const [doctor] = await sql`
                    SELECT d.*, u.name, u.email, u.phone, u.profile_image_url
                    FROM doctors d
                    JOIN users u ON d.uid = u.uid
                    WHERE d.did = ${did}
                        AND COALESCE(d.is_verified, false) = true
                        AND COALESCE(d.verification_rejected, false) = false
                        AND COALESCE(u.is_active, false) = true
                        AND u.role = 'doctor'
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

        return NextResponse.json({
            success: true,
            doctor: formattedDoctor,
        });
    } catch (error) {
        console.error('Error fetching doctor:', error);
        return NextResponse.json({ error: 'Failed to fetch doctor details' }, { status: 500 });
    }
}
