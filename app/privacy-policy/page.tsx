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
    heading: 'Information We Collect & Lawful Basis (DPDP Act 2023)',
    content:
      'We collect personal and Sensitive Personal Data or Information (SPDI) that you provide, including your name, email address, phone number, date of birth, gender, blood group, allergies, current medications, chronic conditions, and consultation details. When you use optional device features, we also process foreground location (to find nearby practitioners), camera and microphone streams (for live audio/video consultations or voice search), and device push tokens (for appointment and medication reminders). Under the Digital Personal Data Protection (DPDP) Act, 2023, we process your personal data based on your explicit, informed consent or for certain legitimate uses permitted by law. You may withdraw consent at any time, though withdrawing essential consent may prevent us from providing consultations or reminders.',
  },
  {
    heading: 'How We Use Your Information',
    content:
      'Your information is used strictly to authenticate your account, match you with verified practitioners, schedule and conduct live one-to-one consultations, deliver prescriptions and medication-adherence reminders, process consultation payments and refunds, and provide customer support. Real-time audio/video consultations are not recorded or made available for replay by the platform. We do not sell your personal or health data.',
  },
  {
    heading: 'Platform Role & Intermediary Disclaimer (Section 79 IT Act)',
    content:
      'AuraSutra operates solely as a technology-enabled digital intermediary under Section 2(1)(w) and Section 79 of the Information Technology Act, 2000. We connect patients with independent Registered Medical Practitioners (RMPs) and do not practice medicine, control clinical judgment, or assume liability for diagnoses, prescriptions, or treatment outcomes. All clinical care and medical decisions are strictly between you (the Patient) and your consulted Practitioner.',
  },
  {
    heading: 'Cookies, Local Storage & Session Tokens',
    content:
      'Our web portal uses strictly necessary cookies to maintain authenticated sessions and security, while our mobile app uses encrypted local storage (Expo SecureStore and AsyncStorage) to store your authentication token and language preferences. We do not use third-party advertising or cross-site tracking cookies.',
  },
  {
    heading: 'Data Storage, Processors & Cross-Border Transfers',
    content:
      'Our primary application, patient health, and transaction databases are hosted within India (Supabase, Mumbai region — ap-south-1), and payments are processed in India by Razorpay. To operate authentication, real-time video/audio consultations, push notifications, and web/API delivery, we engage trusted service providers—including Clerk (authentication), LiveKit Cloud (real-time WebRTC media routing), Google Firebase / Expo Push (notification delivery), and Vercel (web/API hosting)—which may process limited account, routing, or technical metadata outside India. All such processing is governed by contractual data-protection safeguards and complies with cross-border transfer rules under Section 16 of the DPDP Act, 2023 (subject to any Central Government restricted-territory notifications).',
  },
  {
    heading: 'Data Retention',
    content:
      'In accordance with the Telemedicine Practice Guidelines (2020), clinical consultation records and prescriptions are retained for a minimum of 3 years from the date of consultation. Financial, payment, and refund ledger records are retained for 8 years to comply with Indian tax, GST, and accounting regulations. Authentication and notification tokens are deleted promptly upon account deletion.',
  },
  {
    heading: "Children's Data",
    content:
      'Our Services are not intended for individuals under 18 years of age without verifiable parental or lawful guardian consent, as required under Section 9 of the DPDP Act, 2023. We do not knowingly undertake tracking, behavioural monitoring, or targeted advertising directed at children. If we learn that personal data of a minor was collected without verifiable guardian consent, we will delete it promptly.',
  },
  {
    heading: 'Your Rights & Account Deletion (DPDP Act 2023)',
    content:
      'You have the right to access a summary of your personal data, request correction or updating of inaccurate data, withdraw consent, nominate another individual to exercise your rights in the event of death or incapacity, and request erasure of your account and personal data. You can initiate account deletion directly inside the AuraSutra Patient mobile app (Profile -> Delete Account) or via https://www.aurasutra.org/delete-account, or by emailing support@aurasutra.org. Upon deletion, your authentication account and contact profile are permanently removed, while legally mandated clinical and financial records are retained in de-identified form for the statutory periods above.',
  },
  {
    heading: 'Security Safeguards & Breach Notification',
    content:
      'We implement reasonable security practices and procedures under Section 43A of the Information Technology Act, 2000 and the IT (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, including TLS encryption in transit, encrypted storage, role-based access controls, and row-level security. In the event of a personal data breach, we will notify the Data Protection Board of India and affected individuals in the form and manner prescribed under the DPDP Act, 2023.',
  },
  {
    heading: 'Changes to This Policy',
    content:
      'We may update this Privacy Policy from time to time to reflect legal, technical, or operational changes. The updated date at the top of this page indicates the latest revision.',
  },
  {
    heading: 'Grievance Officer (India)',
    content:
      'In compliance with the Information Technology Act, 2000, the IT Rules, 2011, the Telemedicine Practice Guidelines, 2020, and the DPDP Act, 2023, grievances or privacy complaints may be addressed to our Grievance Officer (Jurisdiction: Chhattisgarh, India) at grievance@aurasutra.org (or support@aurasutra.org). We acknowledge complaints within 48 hours and aim to resolve them within 30 days.',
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
            Last updated on 22-12-2026
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <ActionButton href="/doctor/privacy-policy" size="sm">
              Doctor Privacy Policy
            </ActionButton>
            <ActionButton href="/delete-account" variant="secondary" size="sm">
              Account Deletion
            </ActionButton>
          </div>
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
