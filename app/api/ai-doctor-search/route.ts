import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import sql from '@/lib/db';
import { parseClinicGeo, formatClinicAddress } from '@/lib/clinic-geo';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PatientContext {
    city?: string;
    state?: string;
    postal_code?: string;
    gender?: string;
    chronic_conditions?: string[];
    allergies?: string[];
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function parsePromptConstraints(raw: string): {
    positiveText: string;
    negatedTerms: string[];
    extractedLocation: string;
} {
    const negatedTerms: string[] = [];
    let working = raw;

    // Extract negative clauses like "no fever", "not skin", "without surgery", "avoid panchakarma"
    const negPattern = /\b(?:no|not|without|avoid|except|excluding|don't want|dont want)\s+([a-zA-Z\s]{2,35}?)(?=(?:,|;|\band\b|\bbut\b|\bin\b|\bnear\b|\bat\b|$))/gi;
    working = working.replace(negPattern, (_, phrase: string) => {
        const cleaned = phrase.trim().toLowerCase();
        if (cleaned) {
            cleaned.split(/\s+/).forEach((w) => {
                if (w.length > 2) negatedTerms.push(w);
            });
            negatedTerms.push(cleaned);
        }
        return ' ';
    });

    // Extract inline location hints like "in Raipur", "near Pune", "at Mumbai"
    let extractedLocation = '';
    const locMatch = working.match(/\b(?:in|near|around|at)\s+([a-zA-Z][a-zA-Z\s]{1,28})$/i);
    if (locMatch?.[1]) {
        extractedLocation = locMatch[1].trim();
    }

    return {
        positiveText: working.replace(/\s+/g, ' ').trim(),
        negatedTerms: [...new Set(negatedTerms)],
        extractedLocation,
    };
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const symptoms = typeof body.symptoms === 'string' ? body.symptoms : '';
        const explicitLocation = typeof body.location === 'string' ? body.location.trim() : '';
        const lat = typeof body.lat === 'number' && Number.isFinite(body.lat) ? body.lat : null;
        const lng = typeof body.lng === 'number' && Number.isFinite(body.lng) ? body.lng : null;
        const clientPatient: PatientContext = body.patientProfile && typeof body.patientProfile === 'object'
            ? body.patientProfile
            : {};

        if (symptoms.trim().length < 3 && explicitLocation.length < 2 && (lat == null || lng == null)) {
            return NextResponse.json(
                { success: false, error: 'Please enter symptoms or a location to search for doctors' },
                { status: 400 }
            );
        }

        let patientCtx: PatientContext = { ...clientPatient };
        try {
            const { userId } = await auth();
            if (userId) {
                const rows = await sql`
                    SELECT p.city, p.state, p.postal_code, p.gender, p.chronic_conditions, p.allergies
                    FROM users u
                    JOIN patients p ON p.uid = u.uid
                    WHERE u.clerk_id = ${userId}
                    LIMIT 1
                `;
                if (rows[0]) {
                    patientCtx = {
                        city: clientPatient.city || rows[0].city || undefined,
                        state: clientPatient.state || rows[0].state || undefined,
                        postal_code: clientPatient.postal_code || rows[0].postal_code || undefined,
                        gender: clientPatient.gender || rows[0].gender || undefined,
                        chronic_conditions: clientPatient.chronic_conditions || rows[0].chronic_conditions || undefined,
                        allergies: clientPatient.allergies || rows[0].allergies || undefined,
                    };
                }
            }
        } catch {
            // Public / unauthenticated search on landing page continues without patient DB context
        }

        const doctors = await getRealDoctorsWithAI(symptoms, explicitLocation, lat, lng, patientCtx);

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

async function getRealDoctorsWithAI(
    symptoms: string,
    explicitLocation = '',
    lat: number | null = null,
    lng: number | null = null,
    patientCtx: PatientContext = {}
) {
    try {
        const { positiveText, negatedTerms, extractedLocation } = parsePromptConstraints(symptoms);
        const effectiveSymptomText = positiveText || symptoms;
        const relevantSpecs = effectiveSymptomText.trim()
            ? analyzeSymptoms(effectiveSymptomText)
            : ['General Ayurveda'];
        const negatedSpecs = negatedTerms.length > 0 ? analyzeSymptoms(negatedTerms.join(' ')) : [];

        const effectiveLocation = explicitLocation
            || extractedLocation
            || [patientCtx.city, patientCtx.state].filter(Boolean).join(', ');

        const doctors = await sql`
            SELECT
                d.did, d.uid, d.specialization, d.custom_specializations, d.qualification,
                d.years_of_experience, d.consultation_fee, d.city, d.state,
                d.address_line1, d.address_line2, d.postal_code, d.clinic_name,
                d.bio, d.languages, COALESCE(d.is_verified, false) AS is_verified,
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
            LIMIT 80
        `;

        if (!doctors || doctors.length === 0) {
            return [];
        }

        const symptomKeywords = effectiveSymptomText
            .toLowerCase()
            .split(/[\s,]+/)
            .filter(w => w.length > 3);
        const locationTerms = effectiveLocation
            .toLowerCase()
            .split(/[\s,]+/)
            .map(t => t.trim())
            .filter(t => t.length >= 2);
        const patientConditions = (patientCtx.chronic_conditions || [])
            .map(c => String(c).toLowerCase())
            .filter(Boolean);

        const scored = doctors.map((doc: any) => {
            const doctorSpecs: string[] = Array.isArray(doc.specialization) ? doc.specialization : [];
            const customSpecs = String(doc.custom_specializations || '').toLowerCase();
            const bioText = String(doc.bio || '').toLowerCase();
            const searchableText = `${doctorSpecs.join(' ')} ${customSpecs} ${bioText} ${doc.name || ''} ${doc.clinic_name || ''}`.toLowerCase();
            const docLocation = `${doc.city || ''} ${doc.state || ''} ${doc.postal_code || ''} ${doc.address_line1 || ''}`.toLowerCase();

            // Negative constraint check: exclude/penalize doctors matching negated terms/specs
            const hitsNegatedKeyword = negatedTerms.some(term =>
                doctorSpecs.some(ds => ds.toLowerCase().includes(term)) || customSpecs.includes(term)
            );
            const hitsNegatedSpecOnly = negatedSpecs.length > 0
                && negatedSpecs.some(ns => doctorSpecs.some(ds => ds.toLowerCase().includes(ns.toLowerCase())))
                && !relevantSpecs.some(rs => doctorSpecs.some(ds => ds.toLowerCase().includes(rs.toLowerCase())));

            const specMatchCount = relevantSpecs.filter(spec =>
                doctorSpecs.some(ds => ds.toLowerCase().includes(spec.toLowerCase()) || spec.toLowerCase().includes(ds.toLowerCase()))
            ).length;
            const keywordMatchCount = symptomKeywords.filter(kw => searchableText.includes(kw)).length;
            const patientCtxMatch = patientConditions.some(cond => searchableText.includes(cond)) ? 6 : 0;

            // Location & distance scoring
            const clinicLocation = parseClinicGeo(doc.address_line2);
            const distanceKm = lat != null && lng != null && clinicLocation
                ? Math.round(haversineKm(lat, lng, clinicLocation.latitude, clinicLocation.longitude) * 10) / 10
                : null;

            const cityMatch = patientCtx.city && String(doc.city || '').toLowerCase() === patientCtx.city.toLowerCase() ? 18 : 0;
            const postalMatch = patientCtx.postal_code && String(doc.postal_code || '') === patientCtx.postal_code ? 10 : 0;
            const termLocMatch = locationTerms.some(t => docLocation.includes(t)) ? 16 : 0;
            const distanceBonus = distanceKm != null ? Math.max(0, Math.round(22 - Math.min(distanceKm, 22))) : 0;

            // Overall doctor profile quality
            const ratingBonus = doc.avg_rating != null ? Number(doc.avg_rating) * 2.5 : 0;
            const expBonus = Math.min(10, Number(doc.years_of_experience || 0) * 0.5);
            const bioBonus = doc.bio ? 3 : 0;

            const rawScore = 62
                + (specMatchCount * 8)
                + (keywordMatchCount * 4)
                + patientCtxMatch
                + Math.max(cityMatch + postalMatch, termLocMatch)
                + distanceBonus
                + ratingBonus
                + expBonus
                + bioBonus
                - (hitsNegatedKeyword || hitsNegatedSpecOnly ? 60 : 0);

            return {
                doc,
                clinicLocation,
                distanceKm,
                locationMatched: cityMatch > 0 || termLocMatch > 0 || (distanceKm != null && distanceKm <= 50),
                excludedByNegative: hitsNegatedKeyword || hitsNegatedSpecOnly,
                score: Math.max(30, Math.min(99, Math.round(rawScore))),
            };
        });

        const nonExcluded = scored.filter(s => !s.excludedByNegative);
        const pool = nonExcluded.length > 0 ? nonExcluded : scored;

        // Prioritize local matches if explicit location or patient locality matched at least one doctor
        const localPool = pool.filter(s => s.locationMatched);
        const finalPool = localPool.length >= 2 ? localPool : pool;

        finalPool.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            if (a.distanceKm != null && b.distanceKm != null) return a.distanceKm - b.distanceKm;
            return Number(b.doc.avg_rating || 0) - Number(a.doc.avg_rating || 0);
        });

        return finalPool.slice(0, 8).map(({ doc, clinicLocation, distanceKm, score }) => {
            const doctorSpecs: string[] = Array.isArray(doc.specialization) ? doc.specialization : [];
            const primarySpec = doctorSpecs.find((dSpec: string) =>
                relevantSpecs.some(spec => dSpec.toLowerCase().includes(spec.toLowerCase()) || spec.toLowerCase().includes(dSpec.toLowerCase()))
            ) || doctorSpecs[0] || 'General Medicine';
            const clinicAddress = formatClinicAddress(doc);

            return {
                name: doc.name || ` ${doc.qualification}`,
                specialization: primarySpec,
                specializations: doctorSpecs,
                experience: doc.years_of_experience ?? 0,
                fee: Number(doc.consultation_fee) || 500,
                location: [doc.city, doc.state].filter(Boolean).join(', ') || clinicLocation?.label || 'India',
                clinicLocation,
                clinicAddress: clinicAddress || null,
                distance_km: distanceKm,
                bio: doc.bio || null,
                languages: Array.isArray(doc.languages) ? doc.languages : [],
                is_verified: Boolean(doc.is_verified),
                avgRating: doc.avg_rating != null ? Number(doc.avg_rating) : null,
                totalReviews: Number(doc.total_reviews ?? 0),
                matchScore: score,
                reason: getReasonForRecommendation(primarySpec, effectiveSymptomText, distanceKm, doc.city),
                did: doc.did,
                profileImageUrl: doc.profile_image_url || null,
            };
        });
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

function getReasonForRecommendation(
    specialization: string,
    _symptoms: string,
    distanceKm: number | null = null,
    city?: string | null
): string {
    const reasons: { [key: string]: string } = {
        'Panchakarma Specialist': 'Panchakarma therapy is highly effective for detoxification, digestive disorders, and chronic pain management',
        'Rasayana (Rejuvenation)': 'Rasayana treatments focus on rejuvenation, stress relief, immunity building, and mental wellness',
        'Kayachikitsa (Internal Medicine)': 'Specializes in internal medicine with a holistic approach to treating various systemic conditions',
        'Shalakya Tantra (ENT & Ophthalmology)': 'Expert in treating ear, nose, throat, and eye-related disorders using Ayurvedic principles',
        'Kaumara Bhritya (Pediatrics)': 'Specialized in child health care, growth, and development using gentle Ayurvedic treatments',
        'Prasuti Tantra (Gynecology & Obstetrics)': 'Focused on women\'s health, reproductive wellness, and pregnancy care through Ayurveda',
        'General Ayurveda': 'Experienced in treating a wide range of conditions with personalized Ayurvedic care',
    };
    const base = reasons[specialization] || 'Comprehensive Ayurvedic treatment with proven expertise in patient care';
    if (distanceKm != null) {
        return `${base} (${distanceKm} km away${city ? ` in ${city}` : ''})`;
    }
    return city ? `${base} (Located in ${city})` : base;
}
