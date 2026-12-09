'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface GooglePlayBadgeProps {
  href?: string;
  variant?: 'light' | 'footer';
  className?: string;
}

export function GooglePlayBadge({
  href = 'https://play.google.com/store',
  variant = 'light',
  className,
}: GooglePlayBadgeProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Get it on Google Play"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full h-[36px] px-4 py-1 text-left transition-all duration-300 hover:-translate-y-0.5',
        variant === 'light'
          ? 'border border-sage-300 bg-white/95 text-forest-900 shadow-sm hover:bg-white hover:border-forest-400 hover:shadow-md'
          : 'border border-white/20 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 hover:border-white/35',
        className,
      )}
    >
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        {/* Left Blue */}
        <path
          fill="#4285F4"
          d="M3.0 3.2 C3.0 2.65 3.18 2.32 3.52 2.15 L13.0 12.0 L3.52 21.85 C3.18 21.68 3.0 21.35 3.0 20.8 Z"
        />
        {/* Top Green */}
        <path
          fill="#34A853"
          d="M3.52 2.15 C3.82 1.98 4.24 2.02 4.7 2.28 L16.6 8.9 L13.0 12.0 Z"
        />
        {/* Right Yellow */}
        <path
          fill="#FBBC05"
          d="M16.6 8.9 L20.7 11.2 C21.7 11.76 21.7 12.24 20.7 12.8 L16.6 15.1 L13.0 12.0 Z"
        />
        {/* Bottom Red */}
        <path
          fill="#EA4335"
          d="M13.0 12.0 L16.6 15.1 L4.7 21.72 C4.24 21.98 3.82 22.02 3.52 21.85 Z"
        />
      </svg>
      <div className="leading-none">
        <span
          className={cn(
            'block text-[8px] font-semibold uppercase tracking-[0.12em]',
            variant === 'light' ? 'text-forest-600' : 'text-[#a9b49c]',
          )}
        >
          Get it on
        </span>
        <span
          className={cn(
            'mt-0.5 block text-[13px] font-bold tracking-tight',
            variant === 'light' ? 'text-forest-900' : 'text-white',
          )}
        >
          Google Play
        </span>
      </div>
    </a>
  );
}
