import Link from 'next/link';
import { Mail, Phone, MapPin, Clock, Sparkles } from 'lucide-react';
import Footer from '@/app/components/Footer';
import Navbar from '@/app/components/Navbar';
import GradientBackground from '@/components/ui/gradient-backgrounds';
import { ActionButton } from '@/components/ui/action-button';

export const metadata = {
  title: 'Contact Us — AuraSutra',
  description: 'Get in touch with the AuraSutra care & practitioner support team.',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-forest-900">
      <Navbar />

      {/* Hero Header matching app UI/UX */}
      <section className="relative overflow-hidden border-b border-sage-200/80 bg-white py-14 sm:py-20">
        <GradientBackground />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white/50 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12 text-center">
          <span className="pill-badge mb-4 inline-block border border-sage-200 bg-white/80 backdrop-blur-sm text-forest-700 text-xs font-bold tracking-wider">
            CONTACT &amp; SUPPORT
          </span>
          <h1
            className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.12] tracking-[-0.02em] text-forest-900 mb-4"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            We&apos;re Here to Help
          </h1>
          <p className="text-base sm:text-lg text-forest-700/85 max-w-2xl mx-auto leading-relaxed">
            Have questions about appointments, doctor onboarding, or clinic queue support? Reach out to our Bhilai support team anytime.
          </p>
        </div>
      </section>

      {/* Contact Cards */}
      <main className="flex-1 w-full py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-6 md:px-12">
          <div className="rounded-[2rem] border border-sage-200/90 bg-white p-6 sm:p-10 shadow-[0_1px_2px_rgba(10,46,26,0.04),0_20px_50px_-24px_rgba(16,185,129,0.18)]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {/* Email & Grievance */}
              <div className="rounded-2xl border border-sage-200/80 bg-sage-50/60 p-6 transition-all duration-200 hover:border-forest-400/50 hover:bg-sage-50">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sage-200 bg-white text-forest-600 shadow-xs">
                  <Mail className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-forest-600 mb-2">
                  Email &amp; Grievance
                </p>
                <div className="space-y-1.5">
                  <div>
                    <a
                      href="mailto:support@aurasutra.org"
                      className="text-base sm:text-lg font-bold text-forest-900 hover:text-forest-600 transition-colors"
                    >
                      support@aurasutra.org
                    </a>
                    <p className="text-xs text-forest-700/75">General patient &amp; clinic support</p>
                  </div>
                  <div className="pt-1">
                    <a
                      href="mailto:grievance@aurasutra.org"
                      className="text-sm font-semibold text-forest-800 hover:text-forest-600 transition-colors"
                    >
                      grievance@aurasutra.org
                    </a>
                    <p className="text-xs text-forest-700/75">Escalations &amp; grievance redressal</p>
                  </div>
                </div>
              </div>

              {/* Phone Helplines */}
              <div className="rounded-2xl border border-sage-200/80 bg-sage-50/60 p-6 transition-all duration-200 hover:border-forest-400/50 hover:bg-sage-50">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sage-200 bg-white text-forest-600 shadow-xs">
                  <Phone className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-forest-600 mb-2">
                  Support Helplines
                </p>
                <div className="space-y-2">
                  <div>
                    <a
                      href="tel:+919770075755"
                      className="text-base sm:text-lg font-bold text-forest-900 hover:text-forest-600 transition-colors [font-variant-numeric:tabular-nums]"
                    >
                      +91 97700 75755
                    </a>
                    <p className="text-xs text-forest-700/75">Primary Care &amp; Booking Desk</p>
                  </div>
                  <div className="pt-1">
                    <a
                      href="tel:+917582985761"
                      className="text-base font-bold text-forest-900 hover:text-forest-600 transition-colors [font-variant-numeric:tabular-nums]"
                    >
                      +91 75829 85761
                    </a>
                    <p className="text-xs text-forest-700/75">Practitioner &amp; Clinic Onboarding</p>
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="rounded-2xl border border-sage-200/80 bg-sage-50/60 p-6 transition-all duration-200 hover:border-forest-400/50 hover:bg-sage-50">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sage-200 bg-white text-forest-600 shadow-xs">
                  <MapPin className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-forest-600 mb-2">
                  Location
                </p>
                <p className="text-base sm:text-lg font-bold text-forest-900">
                  Bhilai, Chhattisgarh, India
                </p>
                <p className="mt-1 text-sm text-forest-700/80">
                  Serving Raipur, Bhilai, Durg, and surrounding regions.
                </p>
              </div>

              {/* Support Hours */}
              <div className="rounded-2xl border border-sage-200/80 bg-sage-50/60 p-6 transition-all duration-200 hover:border-forest-400/50 hover:bg-sage-50">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sage-200 bg-white text-forest-600 shadow-xs">
                  <Clock className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-forest-600 mb-2">
                  Support Hours
                </p>
                <p className="text-base sm:text-lg font-bold text-forest-900">
                  Monday – Saturday
                </p>
                <p className="mt-1 text-sm text-forest-700/80">
                  9:00 AM – 6:00 PM IST
                </p>
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-sage-200/80 bg-[#f6fbf8] px-6 py-5">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-forest-900">
                  Looking to onboard your clinic?
                </h2>
                <p className="text-sm text-forest-700/80">
                  Join AuraSutra&apos;s verified practitioner network across Chhattisgarh.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <ActionButton href="mailto:support@aurasutra.org">
                  Email Support
                </ActionButton>
                <ActionButton href="/" variant="secondary">
                  Back to Home
                </ActionButton>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
