'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, User, Stethoscope } from 'lucide-react';
import { FAQS, DOCTOR_FAQS } from '@/app/components/landing/constants';
import { TranslatedText } from '@/app/components/TranslatedText';

type FAQTab = 'patient' | 'doctor';

export default function FAQAccordion() {
  const [activeTab, setActiveTab] = useState<FAQTab>('patient');
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const activeFaqs = activeTab === 'patient' ? FAQS : DOCTOR_FAQS;

  const handleTabChange = (tab: FAQTab) => {
    setActiveTab(tab);
    setOpenIndex(null);
  };

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-24 bg-[#f2faf5] relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 md:px-12 relative z-10">
        <div className="text-center mb-10">
          <span className="pill-badge mb-4 inline-block bg-sage-100 text-forest-700 border-sage-200">
            <TranslatedText>COMMON INQUIRIES</TranslatedText>
          </span>
          <TranslatedText
            as="h1"
            className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.15] tracking-[-0.02em] text-forest-900 mb-3"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Frequently Answered Questions
          </TranslatedText>
          <p className="body-md text-forest-600/70 mb-8">
            <TranslatedText>Have questions about bookings, platform fees, or AI matching? Find quick answers here.</TranslatedText>
          </p>

          {/* Patient / Doctor Switcher Buttons */}
          <div className="inline-flex items-center gap-2 rounded-full border border-sage-200 bg-white/90 p-1.5 shadow-xs">
            <button
              type="button"
              onClick={() => handleTabChange('patient')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'patient'
                  ? 'bg-forest-500 text-white shadow-sm'
                  : 'text-forest-800 hover:bg-white/80'
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <TranslatedText>Patient Questions</TranslatedText>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('doctor')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'doctor'
                  ? 'bg-forest-500 text-white shadow-sm'
                  : 'text-forest-800 hover:bg-white/80'
              }`}
            >
              <Stethoscope className="w-4 h-4 shrink-0" />
              <TranslatedText>Doctor Questions</TranslatedText>
            </button>
          </div>
        </div>

        {/* Accordion Stack */}
        <div className="space-y-4">
          {activeFaqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div 
                key={`${activeTab}-${idx}`}
                className="bg-white rounded-2xl border border-sage-300/90 hover:border-forest-400/60 shadow-sm overflow-hidden transition-colors"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full flex items-center justify-between px-6 py-3 text-left hover:bg-sage-50/20 smooth-transition"
                >
                  <span className="text-[17px] font-bold text-forest-900 leading-snug pr-4">
                    <TranslatedText>{faq.q}</TranslatedText>
                  </span>
                  <div className="w-8 h-8 rounded-full bg-sage-50 flex items-center justify-center text-forest-600 shrink-0">
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                    >
                      <div className="px-6 pb-3 pt-2 border-t border-sage-200 text-[17px] text-forest-600/70 leading-relaxed font-semibold">
                        <TranslatedText>{faq.a}</TranslatedText>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
