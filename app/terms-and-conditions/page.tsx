import { FileText, ShieldCheck } from 'lucide-react';
import Footer from '@/app/components/Footer';
import Navbar from '@/app/components/Navbar';
import GradientBackground from '@/components/ui/gradient-backgrounds';
import { ActionButton } from '@/components/ui/action-button';

export const metadata = {
  title: 'Terms & Conditions — AuraSutra',
  description: 'Read the Terms and Conditions for AuraSutra services.',
};

const terms = [
  'To access and use the Services, you agree to provide true, accurate and complete information to us during and after registration.',
  'AuraSutra acts solely as a technology facilitator and directory. We are NOT a healthcare provider, hospital, or clinic.',
  'The practitioners listed on our platform are independent professionals. AuraSutra is not liable for any medical advice, diagnosis, prescription, or treatment provided by them.',
  'This platform is NOT intended for medical emergencies. If you are experiencing a medical emergency, please call 112 or visit the nearest hospital immediately.',
  'You acknowledge that teleconsultation has inherent limitations and is not a complete replacement for an in-person physical examination.',
  'The responsibility for prescriptions, medical advice, and treatment plans lies entirely with the registered medical practitioner you consult.',
  'As per the Telemedicine Practice Guidelines (2020), consultation records, including prescriptions and chat histories, may be retained for a minimum of 3 years.',
  'Neither we nor any third parties provide any warranty or guarantee as to the accuracy, timeliness, performance, completeness or suitability of the information and materials offered on this website.',
  'Your use of our Services and the website is solely at your own risk and discretion.',
  'You agree to pay us the charges associated with availing the Services.',
  'You understand that upon initiating a transaction for availing the Services you are entering into a legally binding and enforceable contract.',
  'These Terms and any dispute or claim relating to it shall be governed by and construed in accordance with the laws of India.',
  'All disputes arising out of or in connection with these Terms shall be subject to the exclusive jurisdiction of the courts in Bhilai, Chhattisgarh.',
];

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-forest-900">
      <Navbar />

      {/* Hero Header matching app UI/UX */}
      <section className="relative overflow-hidden border-b border-sage-200/80 bg-white py-14 sm:py-20">
        <GradientBackground />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white/50 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12 text-center">
          <span className="pill-badge mb-4 inline-block border border-sage-200 bg-white/80 backdrop-blur-sm text-forest-700 text-xs font-bold tracking-wider">
            TERMS &amp; CONDITIONS
          </span>
          <h1
            className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.12] tracking-[-0.02em] text-forest-900 mb-3"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Terms &amp; Conditions
          </h1>
          <p className="text-sm sm:text-base font-medium text-forest-700/80">
            Last updated on 10-04-2026
          </p>
        </div>
      </section>

      {/* Content */}
      <main className="flex-1 w-full py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-6 md:px-12">
          <div className="rounded-[2rem] border border-sage-200/90 bg-white p-6 sm:p-10 shadow-[0_1px_2px_rgba(10,46,26,0.04),0_20px_50px_-24px_rgba(16,185,129,0.18)]">
            <div className="space-y-4 mb-8 text-sm sm:text-base leading-relaxed text-forest-800/85 max-w-4xl">
              <p>
                These Terms and Conditions, along with privacy policy or other terms (&quot;Terms&quot;) constitute a binding
                agreement by and between <strong className="text-forest-900">AuraSutra</strong> (&quot;Platform&quot;, &quot;Website Owner&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) and you
                (&quot;you&quot; or &quot;your&quot;) and relate to your use of our website, goods (as applicable) or services (as applicable) (collectively, &quot;Services&quot;).
              </p>
              <p>
                By using our website and availing the Services, you agree that you have read and accepted these Terms
                (including the Privacy Policy). We reserve the right to modify these Terms at any time and without
                assigning any reason. It is your responsibility to periodically review these Terms to stay informed of updates.
              </p>
              <p className="font-semibold text-forest-900">
                The use of this website or availing of our Services is subject to the following terms of use:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {terms.map((term, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3.5 rounded-2xl border border-sage-200/80 bg-sage-50/50 p-5 transition-colors hover:border-forest-400/50 hover:bg-sage-50/80"
                >
                  <span
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sage-200 bg-white text-xs font-bold text-forest-700"
                    style={{ fontFamily: 'ui-monospace, SFMono-Regular, monospace' }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-forest-800/85">
                    {term}
                  </p>
                </div>
              ))}
            </div>

            {/* Grievance Officer */}
            <div className="mt-8 rounded-2xl border border-sage-200/90 bg-sage-50/80 p-6">
              <div className="flex items-center gap-2.5 mb-2">
                <ShieldCheck className="w-5 h-5 text-forest-600 shrink-0" />
                <h2 className="text-base sm:text-lg font-bold text-forest-900">
                  Grievance Officer
                </h2>
              </div>
              <p className="text-sm sm:text-[15px] leading-relaxed text-forest-800/85">
                In compliance with the Telemedicine Practice Guidelines 2020, the Information Technology Act, 2000, and the DPDP Act, 2023, any grievances or complaints regarding the platform may be addressed to the{' '}
                <strong className="text-forest-900">Grievance Officer (Jurisdiction: Chhattisgarh, India)</strong>, Email:{' '}
                <a
                  href="mailto:grievance@aurasutra.org"
                  className="font-semibold text-forest-700 underline underline-offset-2 hover:text-forest-900"
                >
                  grievance@aurasutra.org
                </a>
                . We will acknowledge receipt of your complaint within 48 hours and resolve it within 30 days.
              </p>
            </div>

            {/* Bottom Support Strip */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-sage-200/80 bg-[#f6fbf8] px-6 py-5">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-forest-900">
                  Need clarification on our terms?
                </h2>
                <p className="text-sm text-forest-700/80">
                  Reach out to our support team anytime.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <ActionButton href="/contact">
                  Contact Support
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
