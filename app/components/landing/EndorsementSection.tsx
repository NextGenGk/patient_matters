'use client';

import React from 'react';
import { TranslatedText } from '@/app/components/TranslatedText';

const ENDORSEMENTS = [
  {
    name: 'Bhilai Institute of Technology (BIT), Durg',
    href: 'https://bitdurg.ac.in/',
    src: '/endorsements/bit-durg.png',
  },
  {
    name: 'Chhatrapati Shivaji Institute of Technology (CSIT), Durg',
    href: 'https://www.csitdurg.in/',
    src: '/endorsements/csit-durg.png',
  },
  {
    name: 'Shri Shankaracharya Technical Campus (SSTC), Bhilai',
    href: 'https://sstc.ac.in/',
    src: '/endorsements/sstc-bhilai.png',
  },
];

export default function EndorsementSection() {
  return (
    <section
      id="endorsements"
      className="w-full bg-[#f2faf5] py-14 sm:py-20"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12">
        <div className="mb-4 flex justify-center">
          <span className="pill-badge bg-sage-100 text-forest-700 border-sage-200 text-xs font-bold tracking-wider">
            <TranslatedText>Endorsements</TranslatedText>
          </span>
        </div>
        <h2
          className="mx-auto max-w-2xl text-balance text-center text-[2.4rem] font-bold leading-[1.12] tracking-[-0.02em] text-forest-900 sm:text-[3.35rem] lg:text-[3.5rem]"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          <TranslatedText>Endorsements &amp; Academic Partners</TranslatedText>
        </h2>
        <p className="mx-auto mt-4 mb-10 sm:mb-12 max-w-2xl text-center text-base sm:text-lg leading-relaxed text-forest-700/80">
          <TranslatedText>
            Recognized and supported by leading technical institutions across Durg and Bhilai.
          </TranslatedText>
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {ENDORSEMENTS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.name}
              title={item.name}
              className="group flex flex-col items-center justify-center rounded-3xl border border-sage-200/90 bg-white px-6 py-8 sm:px-8 sm:py-10 min-h-[210px] sm:min-h-[230px] shadow-[0_8px_28px_-14px_rgba(10,46,26,0.18)] hover:border-forest-400 hover:shadow-[0_14px_34px_-12px_rgba(34,133,74,0.24)] transition-all"
            >
              <div className="w-[250px] h-[100px] sm:w-[280px] sm:h-[112px] flex items-center justify-center shrink-0">
                <img
                  src={item.src}
                  alt={item.name}
                  width={280}
                  height={112}
                  className="w-[250px] h-[100px] sm:w-[280px] sm:h-[112px] object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="mt-5 text-xl sm:text-2xl font-bold tracking-tight text-forest-900 text-center leading-snug">
                {item.name}
              </h3>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
