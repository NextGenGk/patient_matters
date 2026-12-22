"use client";

import React from "react";
import { Smartphone, Stethoscope } from "lucide-react";
import { TranslatedText } from "@/app/components/TranslatedText";
import GradientBackground from "@/components/ui/gradient-backgrounds";
import { GooglePlayBadge } from "@/components/ui/google-play-badge";

export default function CTABand({
  isAuthenticated: _isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  return (
    <section id="download-app" className="py-20 sm:py-24 bg-[#f2faf5] relative overflow-hidden">
      <div className="max-w-[1360px] mx-auto px-6 md:px-12 relative z-10">
        <div className="rounded-[2rem] border border-sage-200/90 bg-white px-6 py-12 sm:px-10 md:px-12 md:py-16 relative overflow-hidden group shadow-[0_1px_2px_rgba(10,46,26,0.04),0_20px_50px_-20px_rgba(16,185,129,0.22)]">
          {/* Hero-matching radial gradient background */}
          <GradientBackground />
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white/25 to-transparent pointer-events-none" />

          <div className="relative z-10 grid grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-8 items-center">
            {/* Left: Patient App Mockup */}
            <div className="col-span-1 lg:col-span-3 order-2 lg:order-1 flex flex-col items-center">
              <div className="relative w-full max-w-[190px] sm:max-w-[220px] lg:max-w-[240px] transition-transform duration-500 group-hover:-translate-y-3">
                <div
                  className="absolute inset-4 rounded-full bg-forest-500/15 blur-2xl pointer-events-none"
                  aria-hidden="true"
                />
                <img
                  src="/aurasutra-patient-app-mockup.svg"
                  alt="AuraSutra Patient App mockup"
                  className="relative w-full h-auto -rotate-6 drop-shadow-[0_22px_35px_rgba(10,46,26,0.22)]"
                />
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-sage-200/90 bg-white/85 px-3.5 py-1 text-[11px] font-semibold text-forest-800 backdrop-blur-sm shadow-xs">
                <Smartphone className="w-3.5 h-3.5 text-forest-600" />
                <TranslatedText>Patient App</TranslatedText>
              </span>
            </div>

            {/* Center: CTA Content */}
            <div className="col-span-2 lg:col-span-6 order-1 lg:order-2 flex flex-col items-center text-center px-2 sm:px-4">
              <span className="pill-badge mb-5 inline-block border border-sage-200 bg-white/80 backdrop-blur-sm text-forest-700 text-xs font-bold tracking-wider">
                <TranslatedText>SYNCED CARE ECOSYSTEM</TranslatedText>
              </span>

              <TranslatedText
                as="h2"
                className="text-4xl sm:text-5xl lg:text-[3.1rem] text-forest-900 mb-4 leading-[1.12] tracking-[-0.02em] font-bold"
                style={{ fontFamily: "var(--font-body)" }}
              >
                Connected Care for Patients &amp; Doctors
              </TranslatedText>

              <p className="text-[17px] text-forest-700/85 mb-8 max-w-xl leading-relaxed">
                <TranslatedText>
                  AI symptom triage, live OPD queue tracking, digital
                  prescriptions, and adherence charts, seamlessly synced between
                  your clinic and patient app.
                </TranslatedText>
              </p>

              <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-[13px] font-extrabold uppercase tracking-wider text-forest-900">
                    <TranslatedText>For Patient</TranslatedText>
                  </span>
                  <GooglePlayBadge />
                </div>
                <div className="flex flex-col items-center gap-2">
                  <span className="text-[13px] font-extrabold uppercase tracking-wider text-forest-900">
                    <TranslatedText>For Doctor</TranslatedText>
                  </span>
                  <GooglePlayBadge />
                </div>
              </div>
            </div>

            {/* Right: Doctor App Mockup */}
            <div className="col-span-1 lg:col-span-3 order-3 flex flex-col items-center">
              <div className="relative w-full max-w-[190px] sm:max-w-[220px] lg:max-w-[240px] transition-transform duration-500 group-hover:-translate-y-3">
                <div
                  className="absolute inset-4 rounded-full bg-forest-500/15 blur-2xl pointer-events-none"
                  aria-hidden="true"
                />
                <img
                  src="/aurasutra-doctor-app-mockup.svg"
                  alt="AuraSutra Doctor App mockup"
                  className="relative w-full h-auto rotate-6 drop-shadow-[0_22px_35px_rgba(10,46,26,0.22)]"
                />
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-sage-200/90 bg-white/85 px-3.5 py-1 text-[11px] font-semibold text-forest-800 backdrop-blur-sm shadow-xs">
                <Stethoscope className="w-3.5 h-3.5 text-forest-600" />
                <TranslatedText>Doctor App</TranslatedText>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
