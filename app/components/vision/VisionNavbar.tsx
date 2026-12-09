'use client';

import React from 'react';
import Link from 'next/link';
import { Stethoscope, User } from 'lucide-react';
import { SignInButton, useUser, useAuth } from '@clerk/nextjs';
import { LanguageSwitcher } from '@/app/components/LanguageSwitcher';
import { TranslatedText } from '@/app/components/TranslatedText';
import { Link000 } from '@/components/ui/skiper-ui/skiper40';
import { ActionButton } from '@/components/ui/action-button';

const NAV_LINKS = [
  { href: '/#specialties', label: 'Specialties' },
  { href: '/#how-it-works', label: 'How It Works' },
  { href: '/vision', label: 'Vision' },
  { href: '/#faq', label: 'FAQ' },
];

export default function VisionNavbar() {
  const { isSignedIn: isAuthenticated } = useAuth();
  const { user } = useUser();

  return (
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-sage-100/80">
      <nav className="max-w-[1360px] mx-auto px-6 md:px-12 py-3.5 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center shrink-0">
          <img
            src="/AuraSutra-Full_BlackText-Transparent.png"
            alt="AuraSutra Logo"
            className="h-12 md:h-14 w-auto object-contain"
          />
        </Link>

        <div className="hidden md:flex items-center gap-8 whitespace-nowrap">
          {NAV_LINKS.map(({ href, label }) => (
            <Link000
              key={href}
              href={href}
              className={`text-[15px] font-medium tracking-tight transition-colors ${
                href === '/vision'
                  ? 'text-forest-900 font-semibold'
                  : 'text-forest-700/80 hover:text-forest-900'
              }`}
            >
              {label}
            </Link000>
          ))}
          <a
            href="https://doctor.aurasutra.org"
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

          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-sage-200 bg-sage-50/70 text-forest-700 font-semibold hover:bg-sage-100 transition-colors text-[15px]"
            >
              {user?.imageUrl ? (
                <img
                  src={user.imageUrl}
                  alt={user.firstName || 'Profile'}
                  className="w-5 h-5 rounded-full object-cover shrink-0"
                />
              ) : (
                <User className="w-4 h-4 shrink-0" />
              )}
              <TranslatedText>Dashboard</TranslatedText>
            </Link>
          ) : (
            <SignInButton mode="redirect">
              <ActionButton size="sm">
                <TranslatedText>Book Appointment</TranslatedText>
              </ActionButton>
            </SignInButton>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2.5 shrink-0 whitespace-nowrap">
          <a
            href="https://doctor.aurasutra.org"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full flex items-center justify-center text-forest-600 hover:bg-sage-50 transition-colors shrink-0"
            title="For Doctors"
          >
            <Stethoscope className="w-[18px] h-[18px]" />
          </a>
          <LanguageSwitcher />

          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="w-9 h-9 rounded-full border border-sage-200 bg-sage-50/70 flex items-center justify-center text-forest-700 hover:bg-sage-100 transition-colors shadow-sm overflow-hidden shrink-0"
              title="Dashboard"
            >
              {user?.imageUrl ? (
                <img
                  src={user.imageUrl}
                  alt={user.firstName || 'Profile'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-forest-600" />
              )}
            </Link>
          ) : (
            <SignInButton mode="redirect">
              <button
                className="inline-flex items-center justify-center rounded-full bg-forest-500 hover:bg-forest-800 text-white px-4 py-2 text-[15px] font-semibold shadow-sm transition-colors"
                title="Book Appointment"
              >
                <TranslatedText>Book Appointment</TranslatedText>
              </button>
            </SignInButton>
          )}
        </div>
      </nav>
    </header>
  );
}
