import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";

export const metadata = {
  title: "Privacy Policy — AAVORA",
  description: "AAVORA data privacy policy, customer data protection, and multi-tenant isolation principles.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-warm-ivory py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white p-8 sm:p-12 rounded-3xl shadow-sm border border-black/5 space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center text-xs font-bold text-slate-muted hover:text-forest-green mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-serif font-black text-forest-green">
            Privacy Policy & Data Security
          </h1>
          <p className="text-xs text-slate-muted mt-2">
            Last updated: October 2026 • Commitment to privacy and user data isolation
          </p>
        </div>

        <div className="space-y-6 text-sm text-charcoal leading-relaxed divide-y divide-black/5">
          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">1. Information We Collect</h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              We collect your name, email address, phone number, and stay preferences strictly to facilitate reservations, travel vouchers, and host communications. We do not sell your personal data to third-party ad networks.
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">2. Multi-Tenant Organization Isolation</h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              AAVORA enforces cryptographic and database-level multi-tenant isolation. Property hosts can only access reservations, guest names, and enquiries for their own authorized properties. Under no circumstances can one accommodation business inspect another business&apos;s customer records or revenue.
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">3. Payment Security & Tokenization</h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              AAVORA does not store raw credit card numbers or banking passwords. All online payments are handled via PCI-DSS compliant payment gateways with cryptographic signature verification.
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">4. Account Deletion & Data Rights</h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              Users have the right to request deletion or export of their profile data and saved stays at any time via their account settings or by contacting <code className="text-forest-green font-mono">support@aavora.in</code>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
