import Footer from '@/app/components/Footer';
import Navbar from '@/app/components/Navbar';
import GradientBackground from '@/components/ui/gradient-backgrounds';
import { ActionButton } from '@/components/ui/action-button';

export const metadata = {
  title: 'Doctor Privacy Policy — AuraSutra Doctor (Sarthi)',
  description:
    'Privacy Policy for practitioners using the AuraSutra Doctor (Sarthi) mobile application.',
};

const sections = [
  {
    heading: 'Information We Collect & Lawful Basis (DPDP Act 2023)',
    content:
      'We collect personal and professional data you provide during practitioner onboarding and use of AuraSutra Doctor (Sarthi), including your name, email address, phone number, medical registration/council credentials, specialization, clinic details, and payout/bank or UPI details. With your permission, we also process foreground location (only when you choose to pin your clinic address), camera and microphone streams (for live patient video/audio consultations), and device push tokens. Under the Digital Personal Data Protection (DPDP) Act, 2023, we process your data based on your explicit consent and for contractual and regulatory verification obligations.',
  },
  {
    heading: 'How We Use Your Information',
    content:
      'Your information is used to verify your practitioner credentials, display your professional profile to patients, facilitate live one-to-one consultations and digital prescriptions, process earnings and manual bank-transfer payouts, and deliver appointment notifications. Real-time consultations are not recorded or made available for replay by the platform. We do not sell your personal data.',
  },
  {
    heading: 'Platform Role & Intermediary Disclaimer (Section 79 IT Act)',
    content:
      'AuraSutra operates solely as a technology-enabled digital intermediary under Section 2(1)(w) and Section 79 of the Information Technology Act, 2000. The platform does not practice medicine or direct clinical judgment. All clinical consultations, diagnoses, prescriptions, and patient-care outcomes are strictly between you (the independent Registered Medical Practitioner) and the Patient.',
  },
  {
    heading: 'Patient Data Confidentiality',
    content:
      'As a registered practitioner, you receive access to patient health records solely to deliver clinical care. You must handle all patient Sensitive Personal Data or Information (SPDI) in strict confidence and in compliance with the Telemedicine Practice Guidelines (2020), the IT Rules (2011), and the DPDP Act (2023).',
  },
  {
    heading: 'Cookies, Local Storage & Session Tokens',
    content:
      'Our web services use strictly necessary cookies for authentication and security, while the AuraSutra Doctor mobile app uses encrypted device storage (Expo SecureStore and AsyncStorage) for authentication tokens and language/UI preferences. We do not use third-party advertising or cross-site tracking cookies.',
  },
  {
    heading: 'Data Storage, Processors & Cross-Border Transfers',
    content:
      'Our primary practitioner, patient, and financial databases are hosted in India (Supabase, Mumbai region — ap-south-1). To provide authentication, live video/audio consultations, push notifications, and API hosting, we use trusted service providers—including Clerk (authentication), LiveKit Cloud (real-time WebRTC media routing), Google Firebase / Expo Push (notifications), and Vercel (API hosting)—which may process limited account, routing, or technical metadata outside India under contractual safeguards and in compliance with Section 16 of the DPDP Act, 2023.',
  },
  {
    heading: 'Data Retention',
    content:
      'Clinical consultation and prescription records are retained for a minimum of 3 years under the Telemedicine Practice Guidelines (2020). Financial payout, settlement, and tax-related records are retained for 8 years under Indian tax and accounting laws.',
  },
  {
    heading: 'Security Safeguards & Breach Notification',
    content:
      'We apply reasonable security practices under Section 43A of the Information Technology Act, 2000 and the IT Rules, 2011, including TLS encryption in transit, encrypted storage, and strict role-based access controls. In the event of a personal data breach, we will notify the Data Protection Board of India and affected individuals as required under the DPDP Act, 2023.',
  },
  {
    heading: 'Your Rights & Account Deletion (DPDP Act 2023)',
    content:
      'You may access, correct, or request erasure of your personal data, withdraw consent, or nominate a representative under the DPDP Act, 2023. You can initiate account deletion directly inside the AuraSutra Doctor mobile app (Profile -> Delete Account) or via https://www.aurasutra.org/doctor/delete-account, or by emailing support@aurasutra.org. Upon deletion, your authentication login and personal contact details are removed, while legally mandated clinical, prescription, and payout ledger records are retained in de-identified form.',
  },
  {
    heading: 'Grievance Officer (India)',
    content:
      'In compliance with the Information Technology Act, 2000, the IT Rules, 2011, the Telemedicine Practice Guidelines, 2020, and the DPDP Act, 2023, grievances or complaints may be addressed to our Grievance Officer (Jurisdiction: Chhattisgarh, India) at grievance@aurasutra.org (or support@aurasutra.org). We acknowledge complaints within 48 hours and aim to resolve them within 30 days.',
  },
];

export default function DoctorPrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-forest-900">
      <Navbar />

      <section className="relative overflow-hidden border-b border-sage-200/80 bg-white py-14 sm:py-20">
        <GradientBackground />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white/50 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12 text-center">
          <span className="pill-badge mb-4 inline-block border border-sage-200 bg-white/80 backdrop-blur-sm text-forest-700 text-xs font-bold tracking-wider">
            AURASUTRA DOCTOR (SARTHI)
          </span>
          <h1
            className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.12] tracking-[-0.02em] text-forest-900 mb-3"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Doctor Privacy Policy
          </h1>
          <p className="text-sm sm:text-base font-medium text-forest-700/80">
            Last updated on 22-12-2026
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <ActionButton href="/privacy-policy" size="sm">
              Patient Privacy Policy
            </ActionButton>
            <ActionButton href="/doctor/delete-account" variant="secondary" size="sm">
              Doctor Account Deletion
            </ActionButton>
          </div>
        </div>
      </section>

      <main className="flex-1 w-full py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-6 md:px-12">
          <div className="rounded-[2rem] border border-sage-200/90 bg-white p-6 sm:p-10 shadow-[0_1px_2px_rgba(10,46,26,0.04),0_20px_50px_-24px_rgba(16,185,129,0.18)]">
            <p className="mb-8 text-base sm:text-lg leading-relaxed text-forest-800/85 max-w-3xl">
              This Privacy Policy explains how AuraSutra collects, uses, and protects personal and
              professional information for practitioners using the{' '}
              <strong className="text-forest-900">AuraSutra Doctor (Sarthi)</strong> application.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {sections.map((section, idx) => (
                <section
                  key={section.heading}
                  className="rounded-2xl border border-sage-200/80 bg-sage-50/50 p-6 transition-colors hover:border-forest-400/50 hover:bg-sage-50/80"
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

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-sage-200/80 bg-[#f6fbf8] px-6 py-5">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-forest-900">
                  Practitioner Account Deletion &amp; Support
                </h2>
                <p className="text-sm text-forest-700/80">
                  Manage account erasure at{' '}
                  <a
                    href="/doctor/delete-account"
                    className="font-semibold text-forest-700 underline underline-offset-2 hover:text-forest-900"
                  >
                    /doctor/delete-account
                  </a>{' '}
                  or contact{' '}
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
                <ActionButton href="/doctor/delete-account">
                  Account Deletion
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
