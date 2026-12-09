import { Lock } from 'lucide-react';
import Footer from '@/app/components/Footer';
import Navbar from '@/app/components/Navbar';
import GradientBackground from '@/components/ui/gradient-backgrounds';
import { ActionButton } from '@/components/ui/action-button';

export const metadata = {
  title: 'Privacy Policy — AuraSutra',
  description: 'Read the Privacy Policy for AuraSutra services.',
};

const sections = [
  {
    heading: 'Information We Collect & Lawful Basis',
    content:
      'We collect your name, email, phone number, date of birth, and health-related data required for consultations. Under the Digital Personal Data Protection (DPDP) Act 2023, our lawful basis for processing this data is your explicit consent. You may withdraw consent at any time, though this may prevent us from providing certain Services.',
  },
  {
    heading: 'How We Use Your Information',
    content:
      'Your information is used to match you with practitioners, facilitate consultations, process payments, and send reminders. We may also use anonymized, aggregated data for research.',
  },
  {
    heading: 'Data Sharing & Cross-Border Transfers',
    content:
      'We share your information only with the practitioners you consult and our secure payment partners (e.g., Razorpay). We do not sell your personal data. All your data is stored securely on servers located within India. We do not transfer your health data outside of India.',
  },
  {
    heading: 'Data Retention',
    content:
      'As per the Telemedicine Practice Guidelines (2020), consultation records and prescriptions are retained for a minimum of 3 years. Payment data is retained for up to 1 year or as required by financial regulations.',
  },
  {
    heading: "Children's Data",
    content:
      'Our Services are not intended for use by individuals under the age of 18 without verifiable parental or guardian consent. If we discover we have collected data from a minor without consent, we will delete it promptly.',
  },
  {
    heading: 'Your Rights (DPDP Act 2023)',
    content:
      'You have the right to access your personal data, request correction of inaccuracies, and request the erasure of your data (Right to be Forgotten) subject to legal retention obligations. To exercise these rights or to nominate a representative in the event of death or incapacity, contact our Data Protection Officer at support@aurasutra.org.',
  },
  {
    heading: 'Data Breach Notification',
    content:
      'We implement industry-standard security measures. In the unlikely event of a data breach affecting your personal data, we will notify you and the Data Protection Board of India within the legally mandated timeframes.',
  },
  {
    heading: 'Changes to This Policy',
    content:
      'We may update this Privacy Policy from time to time. Continued use of our Services after changes constitutes your acceptance of the updated policy.',
  },
  {
    heading: 'Grievance Officer',
    content:
      'In compliance with the Telemedicine Practice Guidelines 2020 and the Information Technology Act, 2000, any grievances or complaints regarding the platform may be addressed to the Grievance Officer: Abeer Kapoor, Email: grievance@aurasutra.org. We will acknowledge receipt of your complaint within 48 hours and resolve it within 30 days.',
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-forest-900">
      <Navbar />

      {/* Hero Header matching app UI/UX */}
      <section className="relative overflow-hidden border-b border-sage-200/80 bg-white py-14 sm:py-20">
        <GradientBackground />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white/50 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12 text-center">
          <span className="pill-badge mb-4 inline-block border border-sage-200 bg-white/80 backdrop-blur-sm text-forest-700 text-xs font-bold tracking-wider">
            PRIVACY POLICY
          </span>
          <h1
            className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.12] tracking-[-0.02em] text-forest-900 mb-3"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Privacy Policy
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
            <p className="mb-8 text-base sm:text-lg leading-relaxed text-forest-800/85 max-w-3xl">
              At AuraSutra, we are committed to protecting your privacy. This Privacy Policy explains how we collect,
              use, and safeguard your personal information when you use our website and Services.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {sections.map((section, idx) => (
                <section
                  key={section.heading}
                  className={`rounded-2xl border border-sage-200/80 bg-sage-50/50 p-6 transition-colors hover:border-forest-400/50 hover:bg-sage-50/80 ${
                    idx === sections.length - 1 ? 'md:col-span-2' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sage-200 bg-white text-xs font-bold text-forest-700"
                      style={{ fontFamily: 'ui-monospace, SFMono-Regular, monospace' }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-forest-900">
                      {section.heading}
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
                  Questions about your data or DPDP rights?
                </h2>
                <p className="text-sm text-forest-700/80">
                  Contact our Data Protection &amp; Support team at{' '}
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
