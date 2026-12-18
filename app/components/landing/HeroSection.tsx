'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SignInButton, useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { TranslatedText } from '@/app/components/TranslatedText';
import { STATS } from '@/app/components/landing/constants';
import GradientBackground from '@/components/ui/gradient-backgrounds';
import DoctorSearchBar from '@/components/ui/doctor-search-bar';

interface HeroSectionProps {
  symptoms?: string;
  setSymptoms?: (val: string) => void;
  location?: string;
  setLocation?: (val: string) => void;
  isSearching?: boolean;
  isRecording?: boolean;
  isSupported?: boolean;
  handleVoiceToggle?: () => void;
  handleAISearch?: (query?: string, loc?: string) => void;
}

const TRUST_AVATARS = [
  '/patient-avatar-1.jpg',
  '/patient-avatar-2.jpg',
  '/patient-avatar-3.jpg',
  '/patient-avatar-4.jpg',
];

const FALLING_LEAVES = [
  { left: '4%', delay: 0, duration: 14, size: 34, drift: 28, rotate: 140, opacity: 0.55 },
  { left: '10%', delay: 5, duration: 17, size: 24, drift: -22, rotate: -120, opacity: 0.4 },
  { left: '16%', delay: 2, duration: 13, size: 30, drift: 18, rotate: 160, opacity: 0.5 },
  { left: '24%', delay: 8, duration: 19, size: 20, drift: -16, rotate: -160, opacity: 0.35 },
  { left: '32%', delay: 1, duration: 15, size: 28, drift: 24, rotate: 130, opacity: 0.45 },
  { left: '40%', delay: 6, duration: 18, size: 22, drift: -20, rotate: -145, opacity: 0.38 },
  { left: '48%', delay: 3, duration: 14, size: 32, drift: 20, rotate: 150, opacity: 0.48 },
  { left: '56%', delay: 9, duration: 20, size: 18, drift: -14, rotate: -110, opacity: 0.32 },
  { left: '64%', delay: 4, duration: 16, size: 26, drift: 26, rotate: 170, opacity: 0.42 },
  { left: '72%', delay: 7, duration: 13, size: 34, drift: -24, rotate: -135, opacity: 0.5 },
  { left: '80%', delay: 1.5, duration: 18, size: 22, drift: 16, rotate: 125, opacity: 0.36 },
  { left: '88%', delay: 10, duration: 15, size: 30, drift: -28, rotate: -165, opacity: 0.46 },
  { left: '94%', delay: 4.5, duration: 21, size: 20, drift: 14, rotate: 115, opacity: 0.34 },
];

function Leaf({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
      <path d="M20.8 3.2C16.4 2.7 10.2 3 6.6 6.6c-3.1 3.1-3.7 7.8-1.8 11.5l-2.6 2.6c-.4.4-.4 1 0 1.4.2.2.5.3.7.3s.5-.1.7-.3l2.6-2.6c1.5.8 3.2 1.2 4.9 1.2 2.4 0 4.8-.9 6.6-2.7 3.6-3.6 3.9-9.8 3.4-14.2-.1-.4-.4-.7-.8-.8ZM15.9 16.2c-2.2 2.2-5.6 2.8-8.4 1.6l8.7-8.7c.4-.4.4-1 0-1.4s-1-.4-1.4 0L6.1 16.4c-1.2-2.8-.6-6.2 1.6-8.4 2.5-2.5 6.8-3.1 10.3-3 .1 3.5-.5 7.8-3 10.2Z" />
    </svg>
  );
}

export default function HeroSection({
  symptoms = '',
  setSymptoms,
  location = '',
  setLocation,
  isSearching = false,
  isRecording = false,
  isSupported = false,
  handleVoiceToggle,
  handleAISearch,
}: HeroSectionProps) {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const [localQuery, setLocalQuery] = useState('');
  const [localLocation, setLocalLocation] = useState('');
  const query = setSymptoms ? symptoms : localQuery;
  const setQuery = setSymptoms ?? setLocalQuery;
  const activeLocation = setLocation ? location : localLocation;
  const updateLocation = setLocation ?? setLocalLocation;

  const handleBookClick = () => {
    if (isSignedIn) router.push('/dashboard/find-doctors');
    else document.getElementById('doctors')?.scrollIntoView({ behavior: 'smooth' });
  };

  const submitSearch = (e?: React.FormEvent, overrideLocation?: string) => {
    e?.preventDefault();
    const trimmed = query.trim();
    const loc = (overrideLocation ?? activeLocation).trim();
    if ((!trimmed && !loc) || isSearching) return;
    if (handleAISearch) {
      handleAISearch(trimmed, loc);
      return;
    }
    const params = new URLSearchParams();
    if (trimmed) params.set('q', trimmed);
    if (loc) params.set('location', loc);
    router.push(`/dashboard/find-doctors?${params.toString()}`);
  };

  return (
    <>
      <section className="relative w-full overflow-hidden min-h-[calc(100svh-56px)] md:min-h-[calc(100svh-64px)] flex items-center justify-center pt-12 pb-8 sm:py-8 md:py-10 bg-white bg-[linear-gradient(to_bottom,#ffffff_70%,#f2faf5)]">
        <GradientBackground />
        <div className="pointer-events-none absolute inset-0 z-0">
          {FALLING_LEAVES.map((leaf, i) => (
            <motion.div
              key={i}
              className="absolute top-[-12%] text-forest-500/90"
              style={{ left: leaf.left, opacity: leaf.opacity }}
              animate={{
                y: ['-12vh', '112vh'],
                x: [0, leaf.drift, -leaf.drift / 2, leaf.drift / 1.5, 0],
                rotate: [0, leaf.rotate, leaf.rotate * 1.8],
              }}
              transition={{
                duration: leaf.duration,
                delay: leaf.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
            >
              <Leaf style={{ width: leaf.size, height: leaf.size, filter: 'drop-shadow(0 6px 10px rgba(45,90,61,0.10))' }} />
            </motion.div>
          ))}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#f2faf5] via-white/30 to-transparent" />
        </div>

        <div className="relative z-10 w-full max-w-[880px] mx-auto px-4 sm:px-6 md:px-12 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="w-full flex flex-col items-center text-center"
          >
            <div className="inline-flex items-center px-3 sm:px-3.5 py-1 rounded-full border border-sage-200 bg-white/75 backdrop-blur-sm text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-forest-700 mb-3 sm:mb-4">
              <TranslatedText>SMART HEALTHCARE, FOR FUTURE</TranslatedText>
            </div>

            <div
              role="heading"
              aria-level={1}
              className="font-bold text-forest-900 tracking-[-0.03em] mb-2.5 sm:mb-3.5 w-full"
              style={{ fontFamily: 'var(--font-body)', fontSize: 'clamp(2rem, 5.1vw, 5rem)', lineHeight: 1.06 }}
            >
              <span className="block whitespace-normal lg:whitespace-nowrap">
                <TranslatedText>Every Care</TranslatedText>{' '}
                <span className="text-forest-500"><TranslatedText>Matters</TranslatedText></span>
              </span>
            </div>

            <div className="text-[15px] sm:text-[17px] text-forest-700/80 max-w-[520px] leading-relaxed font-normal mb-5 sm:mb-6">
              <TranslatedText>Find and book verified doctors in Bhilai, Durg, and across India with AI symptom matching and compassionate care.</TranslatedText>
            </div>

            <div className="w-full max-w-[680px] mt-1">
              <div className="mb-3 flex items-center gap-3">
                <div className="h-px flex-1 bg-gradient-to-r from-forest-300/50 to-transparent" />
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-forest-600/70">
                  <TranslatedText>Find your doctor</TranslatedText>
                </p>
                <div className="h-px flex-1 bg-gradient-to-l from-forest-300/50 to-transparent" />
              </div>

              <DoctorSearchBar
                value={query}
                onChange={setQuery}
                onSubmit={submitSearch}
                isSearching={isSearching}
                location={activeLocation}
                onLocationChange={updateLocation}
                onLocationSearch={(loc) => submitSearch(undefined, loc)}
                isRecording={isRecording}
                isVoiceSupported={isSupported}
                onVoiceToggle={handleVoiceToggle}
                hint=""
              />

              <div className="mt-4 mx-auto max-w-[540px] grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="px-2 py-1 text-center"
                  >
                    <div className="text-base sm:text-lg font-bold tracking-tight text-forest-900 [font-variant-numeric:tabular-nums]">
                      {stat.value % 1 !== 0 ? stat.value.toFixed(1) : stat.value.toLocaleString()}
                      <span className="ml-0.5 text-forest-500">{stat.suffix}</span>
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-forest-700/80 leading-tight">
                      <TranslatedText>{stat.label}</TranslatedText>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
              <div className="flex -space-x-2 shrink-0">
                {TRUST_AVATARS.map((src, i) => (
                  <img key={i} src={src} alt="" className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border-2 border-white ring-1 ring-sage-100 bg-sage-100 shrink-0" />
                ))}
              </div>
              <p className="text-sm sm:text-[17px] text-forest-700/70 leading-snug text-center sm:text-left">
                <TranslatedText>Trusted by</TranslatedText>{' '}
                <span className="font-semibold text-forest-800">2,000+</span>{' '}
                <TranslatedText>patients for better care.</TranslatedText>
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
