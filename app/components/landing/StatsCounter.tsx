'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { STATS } from '@/app/components/landing/constants';

export default function StatsCounter() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section ref={ref} className="py-12 sm:py-16 relative overflow-hidden bg-white bg-[linear-gradient(to_bottom,#ffffff_70%,#f2faf5)]">
      <div className="max-w-[1360px] mx-auto px-6 md:px-12 relative z-10">
        <div className="relative overflow-hidden rounded-[2rem] border border-sage-200/90 bg-gradient-to-br from-[#f2faf5] via-white to-[#e6f6ec] p-6 sm:p-10 shadow-[0_1px_2px_rgba(10,46,26,0.04),0_20px_50px_-24px_rgba(16,185,129,0.22)]">
          {/* Ambient soft emerald highlights */}
          <div className="pointer-events-none absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-emerald-300/20 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-sage-300/25 blur-[90px]" />

          <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.55, delay: i * 0.08 }}
                className="group relative overflow-hidden rounded-2xl border border-sage-200/80 bg-white/90 p-5 sm:p-6 text-center backdrop-blur-sm shadow-[0_4px_18px_-10px_rgba(10,46,26,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-forest-400/50 hover:shadow-[0_16px_32px_-14px_rgba(34,133,74,0.2)]"
              >
                {/* Top emerald accent line */}
                <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-sage-200/80 bg-sage-50 text-forest-600 shadow-xs transition-all duration-300 group-hover:scale-110 group-hover:bg-forest-500 group-hover:text-white group-hover:border-forest-500">
                  <stat.icon className="h-6 w-6" />
                </div>

                <div className="mb-1.5 flex items-center justify-center text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-forest-900 [font-variant-numeric:tabular-nums]">
                  <CounterTrigger value={stat.value} trigger={isInView} />
                  <span className="ml-0.5 text-forest-500">{stat.suffix}</span>
                </div>

                <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-forest-700/75">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CounterTrigger({ value, trigger }: { value: number; trigger: boolean }) {
  const isFloat = value % 1 !== 0;
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    const end = value;
    if (end === 0) return;

    const duration = 1.4; // seconds
    const totalFrames = 60 * duration;
    let frame = 0;

    const counter = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const eased = 1 - (1 - progress) * (1 - progress);
      const current = isFloat ? Number((end * eased).toFixed(1)) : Math.floor(end * eased);

      if (frame >= totalFrames) {
        setCount(end);
        clearInterval(counter);
      } else {
        setCount(current);
      }
    }, 1000 / 60);

    return () => clearInterval(counter);
  }, [value, trigger, isFloat]);

  if (isFloat) {
    return <span>{count.toFixed(1)}</span>;
  }

  return <span>{count.toLocaleString()}</span>;
}
