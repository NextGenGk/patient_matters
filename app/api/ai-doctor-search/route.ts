import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';
import { parseClinicGeo, formatClinicAddress } from '@/lib/clinic-geo';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const symptoms = typeof body.symptoms === 'string' ? body.symptoms : '';
        const location = typeof body.location === 'string' ? body.location : '';

        if (symptoms.trim().length < 3 && location.trim().length < 2) {
            return NextResponse.json(
                { success: false, error: 'Please enter symptoms or a location to search for doctors' },
                { status: 400 }
            );
        }

        const doctors = await getRealDoctorsWithAI(symptoms, location);

        return NextResponse.json({
            success: true,
            doctors,
        });
    } catch (error) {
        console.error('AI search error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to process your request' },
            { status: 500 }
        );
    }
}

async function getRealDoctorsWithAI(symptoms: string, location = '') {
    try {
        const relevantSpecs = symptoms.trim() ? analyzeSymptoms(symptoms) : ['General Ayurveda'];
        console.log('Relevant specializations:', relevantSpecs, 'Location:', location);

        const doctors = await sql`
            SELECT
                d.did, d.uid, d.specialization, d.custom_specializations, d.qualification,
                d.years_of_experience, d.consultation_fee, d.city, d.state,
                d.address_line1, d.address_line2, d.postal_code, d.clinic_name,
                u.name,
                CASE
                    WHEN u.profile_image_url LIKE 'data:%' AND LENGTH(u.profile_image_url) > 2048 THEN NULL
                    ELSE u.profile_image_url
                END AS profile_image_url,
                COALESCE(rv.live_avg_rating, d.avg_rating) AS avg_rating,
                COALESCE(rv.live_total_reviews, d.total_reviews, 0) AS total_reviews
            FROM doctors d
            JOIN users u ON d.uid = u.uid
            LEFT JOIN (
                SELECT
                    did,
                    ROUND(AVG(rating)::numeric, 2) AS live_avg_rating,
                    COUNT(*)::int AS live_total_reviews
                FROM reviews
                WHERE is_published = true
                GROUP BY did
            ) rv ON rv.did = d.did
            WHERE (COALESCE(d.is_verified, false) = true OR COALESCE(u.is_verified, false) = true)
                AND COALESCE(d.verification_rejected, false) = false
                AND COALESCE(u.is_active, true) = true
                AND u.role = 'doctor'
                AND u.name IS NOT NULL AND TRIM(u.name) <> ''
                AND u.phone IS NOT NULL AND TRIM(u.phone) <> ''
                AND d.years_of_experience IS NOT NULL AND d.years_of_experience > 0
                AND d.consultation_fee IS NOT NULL AND d.consultation_fee > 0
                AND d.city IS NOT NULL AND TRIM(d.city) <> ''
                AND d.state IS NOT NULL AND TRIM(d.state) <> ''
            ORDER BY COALESCE(rv.live_avg_rating, d.avg_rating, 0) DESC, d.years_of_experience DESC
            LIMIT 60
        `;

        if (!doctors || doctors.length === 0) {
            return [];
        }

        // Format doctors to match expected structure
        const formattedDoctors = doctors.map(doc => ({
            ...doc,
            consultationFee: doc.consultation_fee,
            yearsOfExperience: doc.years_of_experience,
            user: { name: doc.name, profileImageUrl: doc.profile_image_url }
        }));

        const symptomKeywords = symptoms.toLowerCase().split(' ').filter(w => w.length > 3);
        const locationTerms = location
            .toLowerCase()
            .split(/[\s,]+/)
            .map(t => t.trim())
            .filter(t => t.length >= 2);

        const locationMatched = locationTerms.length > 0
            ? formattedDoctors.filter((doctor: any) => {
                const docLocation = `${doctor.city || ''} ${doctor.state || ''}`.toLowerCase();
                return locationTerms.some(term => docLocation.includes(term));
            })
            : formattedDoctors;

        const poolForSymptomMatch = locationMatched.length > 0 ? locationMatched : formattedDoctors;

        const matchedDoctors = symptoms.trim()
            ? poolForSymptomMatch.filter((doctor: any) => {
                const doctorSpecs = doctor.specialization || [];
                const customSpecs = doctor.custom_specializations || '';
                const bioAndName = `${doctor.bio || ''} ${doctor.name || ''} ${doctor.clinic_name || ''}`.toLowerCase();

                const specsMatch = relevantSpecs.some(spec =>
                    doctorSpecs.some((dSpec: string) => dSpec.toLowerCase().includes(spec.toLowerCase()) || spec.toLowerCase().includes(dSpec.toLowerCase()))
                );

                const customKeywords = customSpecs.toLowerCase().split(',').map((k: string) => k.trim()).filter(Boolean);
                const keywordsMatch = symptomKeywords.some(symptom =>
                    customKeywords.some((keyword: string) => keyword.includes(symptom) || symptom.includes(keyword)) ||
                    bioAndName.includes(symptom)
                );

                return specsMatch || keywordsMatch;
            })
            : poolForSymptomMatch;

        const doctorsToUse = matchedDoctors.length > 0 ? matchedDoctors : poolForSymptomMatch;

        return mapDoctorsToRecommendations(doctorsToUse, symptoms, relevantSpecs);
    } catch (error) {
        console.error('Database error:', error);
        return [];
    }
}

function analyzeSymptoms(symptoms: string): string[] {
    const symptomsLower = symptoms.toLowerCase();
    const specializations: string[] = [];

    if (symptomsLower.match(/digest|stomach|bloat|constip|diarr|acid|gas|ibs|fever|cold|flu|diabetes|sugar|thyroid|bp|hypertension|general|physician/)) {
        specializations.push('General Medicine', 'Internal Medicine', 'Diabetology', 'Panchakarma Specialist', 'Kayachikitsa (Internal Medicine)');
    }
    if (symptomsLower.match(/stress|anxiety|sleep|insomnia|depress|mental|mind|immunity/)) {
        specializations.push('General Medicine', 'Internal Medicine', 'Rasayana (Rejuvenation)', 'Swasthavritta (Preventive Medicine)');
    }
    if (symptomsLower.match(/pain|joint|arthrit|back|neck|muscle|inflam/)) {
        specializations.push('General Medicine', 'Internal Medicine', 'Panchakarma Specialist', 'Kayachikitsa (Internal Medicine)');
    }
    if (symptomsLower.match(/skin|rash|eczema|psoriasis|acne|itch|hair|dermat|cosmet/)) {
        specializations.push('Dermatology', 'Cosmetology', 'Kayachikitsa (Internal Medicine)');
    }
    if (symptomsLower.match(/eye|vision|cataract|glaucoma|ophthal/)) {
        specializations.push('Ophthalmology', 'Shalakya Tantra (ENT & Ophthalmology)');
    }
    if (symptomsLower.match(/ear|nose|throat|ent|sinus|tonsil|cough|asthma|breath|lung|respirat/)) {
        specializations.push('ENT', 'Otorhinolaryngology', 'General Medicine', 'Kayachikitsa (Internal Medicine)', 'Shalakya Tantra (ENT & Ophthalmology)');
    }
    if (symptomsLower.match(/heart|cardio|chest|palpitation|cholesterol|angina/)) {
        specializations.push('Cardiology', 'Interventional Cardiology', 'Internal Medicine');
    }
    if (symptomsLower.match(/period|menstrual|pregnan|fertility|pcos|gynec/)) {
        specializations.push('Gynecology', 'Prasuti Tantra (Gynecology & Obstetrics)');
    }
    if (symptomsLower.match(/child|baby|infant|pediatric/)) {
        specializations.push('Pediatrics', 'Kaumara Bhritya (Pediatrics)');
    }
    if (specializations.length === 0) {
        specializations.push('General Medicine', 'Internal Medicine', 'General Ayurveda');
    }

    return [...new Set(specializations)];
}

function mapDoctorsToRecommendations(doctors: any[], symptoms: string, relevantSpecs: string[]) {
    return doctors.map((doctor) => {
        const doctorSpecs = doctor.specialization || [];
        const matchCount = relevantSpecs.filter(spec =>
            doctorSpecs.some((dSpec: string) => dSpec.toLowerCase().includes(spec.toLowerCase()) || spec.toLowerCase().includes(dSpec.toLowerCase()))
        ).length;
        const matchScore = Math.min(98, 85 + (matchCount * 5));
        const primarySpec = doctorSpecs.find((dSpec: string) =>
            relevantSpecs.some(spec => dSpec.toLowerCase().includes(spec.toLowerCase()) || spec.toLowerCase().includes(dSpec.toLowerCase()))
        ) || doctorSpecs[0] || 'General Medicine';
        const clinicLocation = parseClinicGeo(doctor.address_line2);
        const clinicAddress = formatClinicAddress(doctor);

        return {
            name: doctor.user?.name || ` ${doctor.qualification}`,
            specialization: primarySpec,
            experience: doctor.yearsOfExperience ?? 0,
            fee: Number(doctor.consultationFee) || 500,
            location: [doctor.city, doctor.state].filter(Boolean).join(', ') || clinicLocation?.label || 'India',
            clinicLocation,
            clinicAddress: clinicAddress || null,
            // AURASUTRA-REVIEWS:ai_search_real_rating
            // Was `rating: 4.5 + (Math.random() * 0.5)` — a fresh random score on
            // every request, so every AI match displayed 4.5-5.0 whether or not the
            // doctor had ever been reviewed. Now the real trigger-maintained
            // aggregate, null until the first review lands.
            avgRating: doctor.avg_rating != null ? Number(doctor.avg_rating) : null,
            totalReviews: Number(doctor.total_reviews ?? 0),
            matchScore: Math.round(matchScore),
            reason: getReasonForRecommendation(primarySpec, symptoms),
            did: doctor.did,
            profileImageUrl: doctor.user?.profileImageUrl || null,
        };
    }).sort((a, b) => b.matchScore - a.matchScore).slice(0, 6);
}

function getReasonForRecommendation(specialization: string, symptoms: string): string {
    const reasons: { [key: string]: string } = {
        'Panchakarma Specialist': 'Panchakarma therapy is highly effective for detoxification, digestive disorders, and chronic pain management',
        'Rasayana (Rejuvenation)': 'Rasayana treatments focus on rejuvenation, stress relief, immunity building, and mental wellness',
        'Kayachikitsa (Internal Medicine)': 'Specializes in internal medicine with a holistic approach to treating various systemic conditions',
        'Shalakya Tantra (ENT & Ophthalmology)': 'Expert in treating ear, nose, throat, and eye-related disorders using Ayurvedic principles',
        'Kaumara Bhritya (Pediatrics)': 'Specialized in child health care, growth, and development using gentle Ayurvedic treatments',
        'Prasuti Tantra (Gynecology & Obstetrics)': 'Focused on women\'s health, reproductive wellness, and pregnancy care through Ayurveda',
        'General Ayurveda': 'Experienced in treating a wide range of conditions with personalized Ayurvedic care',
    };
    return reasons[specialization] || 'Comprehensive Ayurvedic treatment with proven expertise in patient care';
}
