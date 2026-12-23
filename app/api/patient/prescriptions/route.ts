import { NextResponse } from 'next/server';
import sql from '@/lib/db';
import { requirePatient } from '@/lib/authz';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
    try {
        const auth = await requirePatient();
        if (!auth.ok) return auth.response;

        const pid = auth.data.pid;

        // Fetch sent prescriptions and doctor details in one JOIN (eliminates N+1 query per prescription)
        const prescriptions = await sql`
            SELECT
                p.prescription_id, p.aid, p.pid, p.did, p.diagnosis, p.medicines, p.symptoms,
                p.instructions, p.diet_advice, p.follow_up_date, p.follow_up_notes,
                p.ai_suggestions, p.is_active, p.sent_to_patient, p.sent_at, p.created_at, p.updated_at,
                d.did AS doc_did, d.specialization AS doc_specialization, d.qualification AS doc_qualification,
                d.years_of_experience AS doc_years_of_experience, d.bio AS doc_bio,
                u.name AS doc_name,
                CASE WHEN u.profile_image_url LIKE 'data:%' AND LENGTH(u.profile_image_url) > 2048 THEN NULL ELSE u.profile_image_url END AS doc_profile_image_url
            FROM prescriptions p
            LEFT JOIN doctors d ON p.did = d.did
            LEFT JOIN users u ON d.uid = u.uid
            WHERE p.pid = ${pid} AND p.is_active = true AND p.sent_to_patient = true
            ORDER BY p.created_at DESC
            LIMIT 100
        `;

        const prescriptionsWithDoctors = prescriptions.map((row: any) => {
            const {
                doc_did, doc_specialization, doc_qualification,
                doc_years_of_experience, doc_bio, doc_name, doc_profile_image_url,
                ...prescription
            } = row;

            const medicines = typeof prescription.medicines === 'string'
                ? JSON.parse(prescription.medicines)
                : prescription.medicines;
            const symptoms = typeof prescription.symptoms === 'string'
                ? JSON.parse(prescription.symptoms)
                : prescription.symptoms;

            const doctorObj = doc_did ? {
                did: doc_did,
                id: doc_did,
                name: doc_name,
                specialization: doc_specialization,
                qualification: doc_qualification,
                yearsOfExperience: doc_years_of_experience,
                years_of_experience: doc_years_of_experience,
                bio: doc_bio,
                about: doc_bio,
                profileImageUrl: doc_profile_image_url,
                profile_image_url: doc_profile_image_url,
                users: {
                    name: doc_name,
                    profile_image_url: doc_profile_image_url,
                    profileImageUrl: doc_profile_image_url,
                },
                user: {
                    name: doc_name,
                    profile_image_url: doc_profile_image_url,
                    profileImageUrl: doc_profile_image_url,
                },
            } : null;

            return {
                ...prescription,
                medicines: medicines || [],
                symptoms: symptoms || [],
                doctors: doctorObj,
                doctor: doctorObj,
            };
        });

        // Since the SQL query already filters `sent_to_patient = true`, all are sent.
        const sent = prescriptionsWithDoctors;
        const drafts: any[] = [];

        return NextResponse.json({
            success: true,
            prescriptions: {
                sent,
                drafts,
                all: prescriptionsWithDoctors || [],
            },
        });
    } catch (error: any) {
        console.error('[API] Patient prescriptions fetch error:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}
