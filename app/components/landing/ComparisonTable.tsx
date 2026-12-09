'use client';

import React from 'react';
import { Check, X } from 'lucide-react';
import { COMPARISON } from '@/app/components/landing/constants';
import { TranslatedText } from '@/app/components/TranslatedText';

function SupportBadge({ supported, primary = false }: { supported: boolean; primary?: boolean }) {
  if (supported) {
    return (
      <span
        className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${
          primary
            ? 'bg-forest-500 text-white shadow-xs'
            : 'bg-sage-100 text-forest-700 border border-sage-200'
        }`}
        aria-label="Supported"
      >
        <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
      </span>
    );
  }

  return (
    <span
      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-forest-900/45"
      aria-label="Not supported"
    >
      <X className="w-4 h-4" strokeWidth={1.9} />
    </span>
  );
}

export default function ComparisonTable() {
  return (
    <section id="comparison" className="py-20 sm:py-24 bg-[#f2faf5] relative overflow-hidden">
      <div className="max-w-[1360px] mx-auto px-6 md:px-12 relative z-10">
        <div className="text-center mb-12 sm:mb-14">
          <span className="pill-badge mb-4 inline-block bg-sage-100 text-forest-700 border-sage-200 text-xs font-bold tracking-wider">
            <TranslatedText>COMPETITIVE PARITY</TranslatedText>
          </span>
          <h2
            className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-forest-900 leading-[1.15] tracking-[-0.02em] mb-4 max-w-2xl mx-auto"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <TranslatedText>Parity Analysis vs. Industry Leaders</TranslatedText>
          </h2>
          <p className="text-[17px] text-forest-700/80 max-w-xl mx-auto leading-relaxed">
            <TranslatedText>
              We analyzed existing scheduling and patient-tracking platforms to offer a superior, integrated healing framework.
            </TranslatedText>
          </p>
        </div>

        <div className="w-full overflow-x-auto rounded-2xl border border-sage-200/90 bg-white shadow-[0_1px_2px_rgba(10,46,26,0.03),0_12px_30px_-18px_rgba(10,46,26,0.12)]">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-sage-200/80 bg-[#f6fbf8]">
                <th className="py-4 px-6 sm:px-8 text-xs font-bold uppercase tracking-[0.08em] text-forest-900 w-[34%]">
                  <TranslatedText>FEATURES</TranslatedText>
                </th>
                <th className="py-4 px-4 sm:px-6 text-center text-xs font-bold uppercase tracking-[0.08em] text-forest-700 bg-[#eff9f3] w-[16.5%]">
                  AURASUTRA
                </th>
                <th className="py-4 px-4 sm:px-6 text-center text-xs font-bold uppercase tracking-[0.08em] text-forest-700/75 w-[16.5%]">
                  PRACTO
                </th>
                <th className="py-4 px-4 sm:px-6 text-center text-xs font-bold uppercase tracking-[0.08em] text-forest-700/75 w-[16.5%]">
                  ZOCDOC
                </th>
                <th className="py-4 px-4 sm:px-6 text-center text-xs font-bold uppercase tracking-[0.08em] text-forest-700/75 w-[16.5%]">
                  NOQUEUE
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {COMPARISON.map((row) => (
                <tr
                  key={row.feature}
                  className="group transition-colors hover:bg-sage-50/45"
                >
                  <td className="py-4 sm:py-5 px-6 sm:px-8 text-sm sm:text-[15px] font-semibold text-forest-900">
                    <TranslatedText>{row.feature}</TranslatedText>
                  </td>
                  <td className="py-4 sm:py-5 px-4 sm:px-6 text-center bg-[#f4fbf7]/75 group-hover:bg-[#ebf7f0]/80 transition-colors">
                    <SupportBadge supported={row.us} primary />
                  </td>
                  <td className="py-4 sm:py-5 px-4 sm:px-6 text-center">
                    <SupportBadge supported={row.practo} />
                  </td>
                  <td className="py-4 sm:py-5 px-4 sm:px-6 text-center">
                    <SupportBadge supported={row.zocdoc} />
                  </td>
                  <td className="py-4 sm:py-5 px-4 sm:px-6 text-center">
                    <SupportBadge supported={row.noqueue} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
