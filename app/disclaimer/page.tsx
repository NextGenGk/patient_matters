import { ShieldAlert, PhoneCall } from 'lucide-react';
import Footer from '@/app/components/Footer';
import Navbar from '@/app/components/Navbar';
import GradientBackground from '@/components/ui/gradient-backgrounds';
import { ActionButton } from '@/components/ui/action-button';

export const metadata = {
  title: 'Medical Disclaimer — AuraSutra',
  description: 'Read the Medical Disclaimer for using AuraSutra services.',
};

const sections = [
  {
    heading: 'Not a Healthcare Provider',
    content:
      'AuraSutra is a practitioner directory and technology facilitator. We are NOT a hospital, clinic, or healthcare provider. The practitioners listed on our platform are independent professionals. AuraSutra does not provide any medical advice, diagnosis, or treatment.',
  },
  {
    heading: 'No Doctor-Patient Relationship',
    content:
      'Your use of the platform does not create a doctor-patient relationship between you and AuraSutra. The doctor-patient relationship exists solely between you and the practitioner you choose to consult.',
  },
  {
    heading: 'Emergency Disclaimer',
    content:
      'This platform is NOT for medical emergencies. If you are experiencing a medical emergency (e.g., chest pain, difficulty breathing, severe bleeding, unconsciousness), please CALL 112 immediately or go to the nearest hospital emergency department.',
    highlight: true,
  },
  {
    heading: 'Limitations of Teleconsultation',
    content:
      'Teleconsultation has inherent limitations including but not limited to: inability to perform a complete physical examination, potential audio/video quality issues, and possible technical failures. Teleconsultation is NOT a substitute for in-person medical examination when such examination is necessary.',
  },
  {
    heading: 'Accuracy of Information',
    content:
      'While we strive to ensure the accuracy of practitioner profiles, qualifications, and availability, we make no representations or warranties regarding the accuracy, completeness, or reliability of any information provided on the platform.',
  },
  {
    heading: 'Third-Party Links & Services',
    content:
      'Our platform may contain links to third-party websites or services (e.g., payment processing by Razorpay). We are not responsible for the privacy practices or content of such third parties.',
  },
  {
    heading: 'User Responsibility',
    content:
      'You are responsible for providing accurate health information to your chosen practitioner. You should exercise your own judgment before making any health decisions based on information obtained through the platform.',
  },
  {
    heading: 'Contact Us',
    content:
      'If you have any questions about this disclaimer, please contact us at support@aurasutra.org.',
  },
];

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-forest-900">
      <Navbar />

      {/* Hero Header matching app UI/UX */}
      <section className="relative overflow-hidden border-b border-sage-200/80 bg-white py-14 sm:py-20">
        <GradientBackground />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white/50 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12 text-center">
          <span className="pill-badge mb-4 inline-block border border-sage-200 bg-white/80 backdrop-blur-sm text-forest-700 text-xs font-bold tracking-wider">
            MEDICAL DISCLAIMER
          </span>
          <h1
            className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.12] tracking-[-0.02em] text-forest-900 mb-3"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Medical Disclaimer
          </h1>
          <p className="text-sm sm:text-base font-medium text-forest-700/80">
            Last updated on 10-04-2026
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 w-full py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-6 md:px-12">
          <div className="rounded-[2rem] border border-sage-200/90 bg-white p-6 sm:p-10 shadow-[0_1px_2px_rgba(10,46,26,0.04),0_20px_50px_-24px_rgba(16,185,129,0.18)]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {sections.map((section, idx) => (
                <section
                  key={section.heading}
                  className={`rounded-2xl border p-6 transition-colors ${
                    section.highlight
                      ? 'border-amber-200 bg-amber-50/60'
                      : 'border-sage-200/80 bg-sage-50/50 hover:border-forest-400/50 hover:bg-sage-50/80'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        section.highlight
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-white text-forest-700 border border-sage-200'
                      }`}
                      style={{ fontFamily: 'ui-monospace, SFMono-Regular, monospace' }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-forest-900 flex items-center gap-2">
                      {section.heading}
                      {section.highlight ? (
                        <PhoneCall className="w-4 h-4 text-amber-700 shrink-0" />
                      ) : null}
                    </h2>
                  </div>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-forest-800/85">
                    {section.content}
                  </p>
                </section>
              ))}
            </div>

            {/* Bottom Support Strip */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-sage-200/80 bg-[#f6fbf8] px-6 py-5">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-forest-900">
                  Questions about our medical disclaimer?
                </h2>
                <p className="text-sm text-forest-700/80">
                  Reach out to our care support team at{' '}
                  <a
                    href="mailto:support@aurasutra.org"
                    className="font-semibold text-forest-700 underline underline-offset-2 hover:text-forest-900"
                  >
                    support@aurasutra.org
                  </a>
                  .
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
