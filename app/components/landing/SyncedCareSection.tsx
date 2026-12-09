'use client';

import React, { useEffect, useRef, useState } from 'react';
import { FlowArt } from '@/components/ui/animated-bento-features';
import { TranslatedText } from '@/app/components/TranslatedText';

const FLOW_STYLES = `
@keyframes bf-halo { 0%, 100% { transform: scale(1); opacity: 1 } 50% { transform: scale(1.09); opacity: .55 } }
@keyframes bf-dash { from { stroke-dashoffset: 116 } to { stroke-dashoffset: 0 } }
.bf-root [data-bf-anim] { animation-play-state: paused; }
.bf-root[data-inview="true"] [data-bf-anim] { animation-play-state: running; }
.bf-origin { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: reduce) {
  .bf-root [data-bf-anim] { animation: none !important; }
}
`;

export default function SyncedCareSection() {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="synced-care"
      data-inview={inView}
        className="bf-root relative w-full bg-[#f2faf5] py-16 sm:py-24"
      style={{ ['--bf-accent' as string]: '#22854a' }}
    >
      <style>{FLOW_STYLES}</style>
      <div className="mx-auto max-w-[1360px] px-6 md:px-12">
        <article className="relative flex flex-col overflow-hidden rounded-[2.25rem] border border-sage-200/80 bg-white text-forest-900 shadow-[0_1px_2px_rgba(10,46,26,.04),0_22px_50px_-20px_rgba(10,46,26,.16)]">
          <div className="relative px-8 pb-4 pt-8 sm:px-14 sm:pt-12">
            <span className="pill-badge mb-4 inline-block bg-sage-100 text-forest-700 border-sage-200 text-xs font-bold tracking-wider">
              <TranslatedText>CONNECTED INFRASTRUCTURE</TranslatedText>
            </span>
            <h2
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.15] tracking-[-0.02em] text-forest-900"
              style={{ fontFamily: 'var(--font-body)' }}
            >
              <TranslatedText>Complete Healthcare Infrastructure</TranslatedText>
            </h2>
            <p className="mt-3 max-w-[680px] text-[17px] leading-relaxed text-forest-700/80">
              <TranslatedText>
                Appointments, live OPD queues, prescriptions, and dose reminders stay updated across devices.
              </TranslatedText>
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {[
                'Video & In-Clinic OPD',
                'Live Queue Tokens',
                'Digital Prescriptions',
                'Bilingual EN + HI',
              ].map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center rounded-full border border-sage-200 bg-sage-50/90 px-3.5 py-1 text-xs font-semibold text-forest-800"
                >
                  <TranslatedText>{badge}</TranslatedText>
                </span>
              ))}
            </div>
          </div>

          <div className="relative h-[320px] sm:h-[400px] lg:h-[460px] w-full overflow-hidden">
            <FlowArt
              labels={[
                'Video OPD',
                'Clinic Visit',
                'Adherence',
                'Voice AI',
                'Rx Notes',
                '2+ Languages',
                'Medicine Dose Reminder',
              ]}
              logo={
                <img
                  src="/AuraSutra-BlackTextOnly-Transparent.png"
                  alt="AuraSutra"
                  className="w-[94%] h-auto object-contain"
                />
              }
              svgClassName="w-full max-w-[780px] text-forest-900"
            />
          </div>
        </article>
      </div>
    </section>
  );
}
