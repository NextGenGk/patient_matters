import Link from 'next/link';
import Footer from '@/app/components/Footer';
import Navbar from '@/app/components/Navbar';

export const metadata = {
  title: 'Delete Account — AuraSutra Doctor (Sarthi)',
  description: 'How to delete your AuraSutra Doctor (Sarthi) account and associated personal data.',
};

export default function DoctorDeleteAccountPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-forest-900">
      <Navbar />
      <main className="mx-auto max-w-2xl flex-1 px-6 py-12 text-slate-800">
        <span className="pill-badge mb-3 inline-block border border-sage-200 bg-white text-forest-700 text-xs font-bold tracking-wider">
          AURASUTRA DOCTOR (SARTHI)
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          AuraSutra Doctor — Account Deletion
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-600">
          Practitioners can permanently delete their AuraSutra Doctor (Sarthi) account directly
          inside the mobile app or by submitting a request to our support team.
        </p>

        <section className="mt-8 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-lg font-semibold text-slate-900">1. Delete Inside the Mobile App</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-slate-700">
            <li>Open the AuraSutra Doctor (Sarthi) app and sign in.</li>
            <li>Go to the <strong>Profile</strong> tab.</li>
            <li>Scroll to the bottom, tap <strong>Delete Account</strong>, and confirm.</li>
          </ol>
        </section>

        <section className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">2. Request Deletion via Email</h2>
          <p className="text-sm leading-6 text-slate-700">
            If you cannot access the app, email{' '}
            <a
              className="font-medium text-emerald-700 underline"
              href="mailto:support@aurasutra.org?subject=Account%20Deletion%20Request%20-%20AuraSutra%20Doctor"
            >
              support@aurasutra.org
            </a>{' '}
            from your registered email address with the subject{' '}
            <strong>Account Deletion Request - AuraSutra Doctor</strong>. Requests are processed
            within 7 business days after identity verification.
          </p>
        </section>

        <section className="mt-6 space-y-2 text-sm leading-6 text-slate-600">
          <h2 className="text-lg font-semibold text-slate-900">What Is Deleted vs. Retained</h2>
          <p>
            <strong>Deleted immediately:</strong> Your authentication login (Clerk), push
            notification tokens, in-app notifications, and personal contact details (name, email,
            phone, and profile image).
          </p>
          <p>
            <strong>Lawfully retained:</strong> Where you have conducted consultations, issued
            prescriptions, or received payouts, de-identified clinical and prescription records (3
            years under Telemedicine Practice Guidelines 2020) and financial payout ledger records
            (8 years under Indian tax laws) are retained.
          </p>
        </section>

        <div className="mt-8 flex flex-wrap items-center gap-4 text-sm">
          <Link href="/doctor/privacy-policy" className="font-medium text-emerald-700 underline">
            View Doctor Privacy Policy
          </Link>
          <Link
            href="/delete-account"
            className="inline-flex items-center rounded-full border border-emerald-700/30 bg-emerald-50 px-4 py-1.5 font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            Are you a Patient? Go to Patient Account Deletion
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
