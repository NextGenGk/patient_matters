'use client';

import React from 'react';
import { BentoFeatures } from '@/components/ui/animated-bento-features';
import { TranslatedText } from '@/app/components/TranslatedText';

export default function FeaturesGrid() {
  return (
    <BentoFeatures
      id="features"
      accent="#22854a"
      fontFamily="var(--font-body)"
      excludeFeatures={['flow', 'multilingual']}
      logo={
        <img
          src="/AuraSutra-BlackTextOnly-Transparent.png"
          alt="AuraSutra"
          className="w-[94%] h-auto object-contain"
        />
      }
      heading={
        <>
          <TranslatedText>Everything you need for</TranslatedText>
          <br />
          <TranslatedText>connected patient care</TranslatedText>
        </>
      }
      description={
        <TranslatedText>
          From AI voice symptom matching and instant video or clinic bookings to digital prescriptions and daily medicine adherence tracking—all in one place.
        </TranslatedText>
      }
      liveLabel="Adherence rate"
      actionLabel="Book Appointment"
      flowLabels={['Video OPD', 'Clinic Visit', 'Adherence', 'Voice AI', 'Rx Notes']}
      features={{
        connect: {
          title: 'AI Voice Doctor Search',
          description:
            'Speak or describe symptoms in Hindi or English to find verified doctors fast.',
        },
        performance: {
          title: 'Adherence Tracking',
          description:
            'Track daily medicines taken or missed in real time to stay consistent with your recovery.',
        },
        action: {
          title: 'Appointment Booking (Online & Offline)',
          description:
            'Schedule video consultations or in-clinic OPD visits in a single click.',
        },
        assets: {
          title: 'Digital Prescriptions',
          description:
            'Doctors generate verified e-prescriptions directly to your profile with dosage & care notes.',
        },
        flow: {
          title: 'Synced care, automatically',
          description:
            'Appointments, live OPD queues, prescriptions, and dose reminders stay updated across devices.',
        },
      }}
    />
  );
}
