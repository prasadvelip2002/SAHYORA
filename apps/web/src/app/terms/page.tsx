import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

export const metadata = {
  title: "Terms of Service — AAVORA",
  description: "AAVORA terms of service, customer booking terms, cancellation policies, and host guidelines.",
};

export default function TermsPage() {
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
            Terms of Service & Booking Policies
          </h1>
          <p className="text-xs text-slate-muted mt-2">
            Last updated: October 2026 • Governed under the laws of Karnataka, India
          </p>
        </div>

        <div className="space-y-6 text-sm text-charcoal leading-relaxed divide-y divide-black/5">
          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">1. Platform Scope & Purpose</h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              AAVORA operates an accommodation discovery and reservation facilitation platform connecting travelers with verified accommodation operators in Joida, Uttara Kannada, and across Karnataka. AAVORA provides inventory management, authoritative price calculations, and booking workflows.
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">2. Half-Open Stay Intervals & Check-In</h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              All reservations on AAVORA adhere to standard half-open intervals <code className="bg-muted-sage px-1.5 py-0.5 rounded text-[11px] font-mono">[CheckInDate, CheckOutDate)</code>. Check-in is effective from the property&apos;s specified check-in time (standard 1:00 PM), and check-out is required by check-out time (standard 11:00 AM) to allow necessary housekeeping for incoming guests.
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">3. Concurrency Protection & Overbooking Guarantee</h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              AAVORA executes atomic database transactions to ensure exclusive accommodation units cannot be double-booked. Once a booking is confirmed, your reservation is authoritative and locked against all other requests.
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">4. Cancellation & Refund Policy</h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              Standard cancellation policies permit full refunds when cancelled at least 48 hours prior to check-in. Cancellations within 48 hours may incur a one-night tariff fee depending on the individual property&apos;s published policy. Any applicable refund calculations are authoritatively determined by server-side rules.
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">5. Respect for Ecological Reserves</h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              As many stays are situated within Western Ghats eco-sensitive zones, guests agree to respect local wildlife, adhere to silence hours after 10:00 PM, and strictly refrain from littering non-biodegradable plastics in forest streams.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
