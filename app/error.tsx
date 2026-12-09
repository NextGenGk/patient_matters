'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import GradientBackground from '@/components/ui/gradient-backgrounds';
import { ActionButton } from '@/components/ui/action-button';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Web ErrorBoundary] Uncaught runtime exception:', error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white p-6 text-forest-900">
      <GradientBackground />
      <div className="relative z-10 flex w-full max-w-md flex-col items-center rounded-[2rem] border border-sage-200/90 bg-white/95 p-8 sm:p-10 text-center backdrop-blur-sm shadow-[0_1px_2px_rgba(10,46,26,0.04),0_20px_50px_-20px_rgba(16,185,129,0.22)]">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-600 shadow-xs">
          <AlertTriangle className="h-8 w-8" />
        </div>

        <span className="pill-badge mb-3 inline-block border-sage-200 bg-sage-100 text-forest-700 text-[11px] font-bold tracking-wider">
          AURASUTRA CARE
        </span>

        <h1
          className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-forest-900"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          Something went wrong
        </h1>
        <p className="mt-2.5 text-sm text-forest-700/80 leading-relaxed">
          An unexpected error occurred while processing your request. Please try again or return to the home page.
        </p>

        {error?.message ? (
          <div className="mt-5 w-full rounded-2xl border border-red-200/80 bg-red-50/50 p-4 text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-red-700">Error Details</p>
            <p className="mt-1 text-xs font-mono text-forest-800/85 break-words line-clamp-3">
              {error.message}
            </p>
          </div>
        ) : null}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <ActionButton href="/" variant="secondary">
            Home
          </ActionButton>
          <ActionButton onClick={() => reset()}>
            Try again
          </ActionButton>
        </div>
      </div>
    </div>
  );
}

