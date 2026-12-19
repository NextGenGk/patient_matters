'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Smartphone, Stethoscope } from 'lucide-react';
import { LanguageSwitcher } from '@/app/components/LanguageSwitcher';
import { TranslatedText } from '@/app/components/TranslatedText';
import { Link000 } from '@/components/ui/skiper-ui/skiper40';
import { ActionButton } from '@/components/ui/action-button';

export default function LandingNavbar() {

  return (
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-sage-100/80">
      <nav className="max-w-[1360px] mx-auto px-6 md:px-12 py-3.5 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center shrink-0">
          <Image
            src="/AuraSutra-Full_BlackText-Transparent.png"
            alt="AuraSutra Logo"
            width={200}
            height={56}
            priority
            className="h-12 md:h-14 w-auto object-contain"
          />
        </Link>

        <div className="hidden md:flex items-center gap-8 whitespace-nowrap">
          {['#features', '#comparison', '/vision', '#faq'].map((href, i) => (
            <Link000
              key={href}
              href={href}
              className="text-[15px] font-medium tracking-tight text-forest-700/80 hover:text-forest-900 transition-colors"
            >
              {['Features', 'Comparison', 'Vision', 'FAQ'][i]}
            </Link000>
          ))}
          <a
            href="https://aurasutra.org"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-forest-500/25 bg-sage-100/90 px-3.5 py-1.5 text-[14px] font-semibold tracking-tight text-forest-800 hover:bg-forest-500 hover:text-white hover:border-forest-500 transition-all shadow-xs"
          >
            <Stethoscope className="w-4 h-4 shrink-0" />
            For Doctors
          </a>
        </div>

        <div className="hidden md:flex items-center gap-3 shrink-0 whitespace-nowrap">
          <LanguageSwitcher />

          <ActionButton href="#download-app" size="sm">
            <Smartphone className="w-4 h-4 shrink-0 mr-1.5" />
            <TranslatedText>Get App</TranslatedText>
          </ActionButton>
        </div>

        <div className="flex md:hidden items-center gap-1.5 sm:gap-2.5 shrink-0 whitespace-nowrap">
          <a
            href="https://aurasutra.org"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-forest-600 hover:bg-sage-50 transition-colors shrink-0"
            title="For Doctors"
          >
            <Stethoscope className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
          </a>
          <LanguageSwitcher />

          <a
            href="#download-app"
            className="inline-flex items-center justify-center rounded-full bg-forest-500 hover:bg-forest-800 text-white px-4 py-2 text-[15px] font-semibold shadow-sm transition-colors"
            title="Get App"
          >
            <TranslatedText>Get App</TranslatedText>
          </a>
        </div>
      </nav>
    </header>
  );
}


