"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function TermsPage() {
  const { language } = useLanguage();
  const isKn = language === "kn";

  return (
    <div className="min-h-screen bg-warm-ivory py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white p-8 sm:p-12 rounded-3xl shadow-sm border border-black/5 space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center text-xs font-bold text-slate-muted hover:text-forest-green mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            {isKn ? "ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ" : "Back to Home"}
          </Link>
          <h1 className="text-3xl sm:text-4xl font-serif font-black text-forest-green">
            {isKn ? "ಸೇವಾ ನಿಯಮಗಳು & ಬುಕಿಂಗ್ ನೀತಿಗಳು" : "Terms of Service & Booking Policies"}
          </h1>
          <p className="text-xs text-slate-muted mt-2">
            {isKn
              ? "ಕೊನೆಯ ನವೀಕರಣ: ಅಕ್ಟೋಬರ್ ೨೦೨೬ • ಕರ್ನಾಟಕ, ಭಾರತದ ಕಾನೂನುಗಳಿಗೆ ಒಳಪಟ್ಟಿದೆ"
              : "Last updated: October 2026 • Governed under the laws of Karnataka, India"}
          </p>
        </div>

        <div className="space-y-6 text-sm text-charcoal leading-relaxed divide-y divide-black/5">
          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">
              {isKn ? "೧. ವೇದಿಕೆಯ ಉದ್ದೇಶ ಮತ್ತು ವ್ಯಾಪ್ತಿ" : "1. Platform Scope & Purpose"}
            </h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              {isKn
                ? "ಆವೋರಾ (AAVORA) ಕರ್ನಾಟಕದ ಜೋಯಿಡಾ ಮತ್ತು ಉತ್ತರ ಕನ್ನಡದ ಪರಿಶೀಲಿಸಿದ ವಾಸ್ತವ್ಯಗಳನ್ನು ಪ್ರಯಾಣಿಕರಿಗೆ ಒದಗಿಸುವ ಸುಧಾರಿತ ವಾಸ್ತವ್ಯ ಕಾಯ್ದಿರಿಸುವಿಕೆ ವೇದಿಕೆಯಾಗಿದೆ. ಆವೋರಾ ನೇರ ದಾಸ್ತಾನು ನಿರ್ವಹಣೆ, ಅಧಿಕೃತ ದರ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ಬುಕಿಂಗ್ ಪ್ರಕ್ರಿಯೆಯನ್ನು ಒದಗಿಸುತ್ತದೆ."
                : "AAVORA operates an accommodation discovery and reservation facilitation platform connecting travelers with verified accommodation operators in Joida, Uttara Kannada, and across Karnataka. AAVORA provides inventory management, authoritative price calculations, and booking workflows."}
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">
              {isKn ? "೨. ವಾಸ್ತವ್ಯದ ಸಮಯ ಮತ್ತು ಚೆಕ್-ಇನ್" : "2. Half-Open Stay Intervals & Check-In"}
            </h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              {isKn
                ? "ಆವೋರಾದ ಎಲ್ಲಾ ಬುಕಿಂಗ್‌ಗಳು ಪ್ರಮಾಣಿತ ಸಮಯವನ್ನು ಅನುಸರಿಸುತ್ತವೆ [CheckInDate, CheckOutDate). ಚೆಕ್-ಇನ್ ಮಧ್ಯಾಹ್ನ ೧:೦೦ ಗಂಟೆಯಿಂದ ಮತ್ತು ಚೆಕ್-ಔಟ್ ಬೆಳಿಗ್ಗೆ ೧೧:೦೦ ಗಂಟೆಯ ಒಳಗೆ ಇರುತ್ತದೆ."
                : "All reservations on AAVORA adhere to standard half-open intervals [CheckInDate, CheckOutDate). Check-in is effective from the property's specified check-in time (standard 1:00 PM), and check-out is required by check-out time (standard 11:00 AM) to allow necessary housekeeping for incoming guests."}
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">
              {isKn ? "೩. ಡಬಲ್ ಬುಕಿಂಗ್ ತಡೆಗಟ್ಟುವಿಕೆ ಖಾತರಿ" : "3. Concurrency Protection & Overbooking Guarantee"}
            </h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              {isKn
                ? "ಆವೋರಾ ಪರವಾನಗಿ ಪಡೆದ ಕೊಠಡಿಗಳು ಡಬಲ್-ಬುಕ್ ಆಗದಂತೆ ತಡೆಗಟ್ಟಲು ನೈಜ-ಸಮಯದ ಡೇಟಾಬೇಸ್ ಲಾಕಿಂಗ್ ತಂತ್ರಜ್ಞಾನವನ್ನು ಬಳಸುತ್ತದೆ. ಒಮ್ಮೆ ದೃಢೀಕರಿಸಲ್ಪಟ್ಟ ಬುಕಿಂಗ್ ಅಧಿಕೃತವಾಗಿರುತ್ತದೆ."
                : "AAVORA executes atomic database transactions to ensure exclusive accommodation units cannot be double-booked. Once a booking is confirmed, your reservation is authoritative and locked against all other requests."}
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">
              {isKn ? "೪. ರದ್ದತಿ ಮತ್ತು ಮರುಪಾವತಿ ನೀತಿ" : "4. Cancellation & Refund Policy"}
            </h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              {isKn
                ? "ಚೆಕ್-ಇನ್‌ಗೆ ೪೮ ಗಂಟೆಗಳ ಮೊದಲು ರದ್ದುಗೊಳಿಸಿದರೆ ಪೂರ್ಣ ಮರುಪಾವತಿ ಲಭ್ಯವಿದೆ. ೪೮ ಗಂಟೆಗಳ ಒಳಗೆ ರದ್ದುಗೊಳಿಸಿದರೆ ವಾಸ್ತವ್ಯದ ನೀತಿಯಂತೆ ಶುಲ್ಕ ಅನ್ವಯವಾಗಬಹುದು."
                : "Standard cancellation policies permit full refunds when cancelled at least 48 hours prior to check-in. Cancellations within 48 hours may incur a one-night tariff fee depending on the individual property's published policy."}
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">
              {isKn ? "೫. ಪರಿಸರ ಸೂಕ್ಷ್ಮ ಪ್ರದೇಶಗಳ ಗೌರವ" : "5. Respect for Ecological Reserves"}
            </h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              {isKn
                ? "ಎಲ್ಲಾ ವಾಸ್ತವ್ಯಗಳು ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಪರಿಸರ ಸೂಕ್ಷ್ಮ ವಲಯದಲ್ಲಿರುವುದರಿಂದ, ಅತಿಥಿಗಳು ವನ್ಯಜೀವಿಗಳನ್ನು ಗೌರವಿಸಬೇಕು, ರಾತ್ರಿ ೧೦:೦೦ ರ ನಂತರ ಶಾಂತತೆ ಕಾಪಾಡಬೇಕು ಮತ್ತು ಪ್ಲಾಸ್ಟಿಕ್ ತ್ಯಾಜ್ಯವನ್ನು ಎಸೆಯಬಾರದು."
                : "As many stays are situated within Western Ghats eco-sensitive zones, guests agree to respect local wildlife, adhere to silence hours after 10:00 PM, and strictly refrain from littering non-biodegradable plastics in forest streams."}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
