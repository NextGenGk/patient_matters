import { RotateCcw } from 'lucide-react';
import Footer from '@/app/components/Footer';
import Navbar from '@/app/components/Navbar';
import GradientBackground from '@/components/ui/gradient-backgrounds';
import { ActionButton } from '@/components/ui/action-button';

export const metadata = {
  title: 'Refund & Cancellation Policy — AuraSutra',
  description: 'Read the Cancellation and Refund Policy for AuraSutra services.',
};

const policies = [
  {
    title: 'Consultation Not Started',
    body: 'If you cancel the appointment before the consultation begins, you are eligible for a full refund. The refund request must be made within 7 days of cancellation.',
  },
  {
    title: 'Call Dropped or Technical Failure',
    body: 'If the consultation could not be completed due to technical issues or a dropped call on the platform, you are eligible for a full refund or a free reschedule.',
  },
  {
    title: 'Consultation Completed',
    body: 'Once the teleconsultation is completed and the service is delivered, no refunds will be provided.',
  },
  {
    title: 'Doctor No-Show',
    body: 'If the doctor does not join the call within 10 minutes of the scheduled time, an automatic full refund will be triggered.',
  },
  {
    title: 'Patient Cancellation > 2 Hours Before',
    body: 'If you cancel the appointment more than 2 hours before the scheduled time, a full refund will be provided.',
  },
  {
    title: 'Patient Cancellation < 2 Hours Before',
    body: "If you cancel the appointment less than 2 hours before the scheduled time, a 50% refund will be provided, as the doctor's time was blocked.",
  },
  {
    title: 'Refund Processing Timeline',
    body: 'Approved refunds will take 5-7 business days to be processed and credited back to the original payment method.',
  },
];

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-forest-900">
      <Navbar />

      {/* Hero Header matching app UI/UX */}
      <section className="relative overflow-hidden border-b border-sage-200/80 bg-white py-14 sm:py-20">
        <GradientBackground />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white/50 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12 text-center">
          <span className="pill-badge mb-4 inline-block border border-sage-200 bg-white/80 backdrop-blur-sm text-forest-700 text-xs font-bold tracking-wider">
            REFUND &amp; CANCELLATION POLICY
          </span>
          <h1
            className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.12] tracking-[-0.02em] text-forest-900 mb-3"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Refund &amp; Cancellation Policy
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
              AuraSutra believes in helping its customers as far as possible, and has therefore a liberal cancellation policy. Under this policy:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {policies.map((policy, idx) => (
                <section
                  key={policy.title}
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
                      {policy.title}
                    </h2>
                  </div>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-forest-800/85">
                    {policy.body}
                  </p>
                </section>
              ))}
            </div>

            {/* Bottom Support Strip */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-sage-200/80 bg-[#f6fbf8] px-6 py-5">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-forest-900">
                  Have a refund or cancellation query?
                </h2>
                <p className="text-sm text-forest-700/80">
                  Our support team is available Monday – Saturday, 9:00 AM – 6:00 PM IST.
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
