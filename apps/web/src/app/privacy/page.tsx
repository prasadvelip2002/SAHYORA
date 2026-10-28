"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function PrivacyPage() {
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
            {isKn ? "ಗೌಪ್ಯತೆ ನೀತಿ & ಡೇಟಾ ಭದ್ರತೆ" : "Privacy Policy & Data Security"}
          </h1>
          <p className="text-xs text-slate-muted mt-2">
            {isKn
              ? "ಕೊನೆಯ ನವೀಕರಣ: ಅಕ್ಟೋಬರ್ ೨೦೨೬ • ಬಳಕೆದಾರರ ಗೌಪ್ಯತೆ ಮತ್ತು ಸುರಕ್ಷತೆಗೆ ಬದ್ಧತೆ"
              : "Last updated: October 2026 • Commitment to privacy and user data isolation"}
          </p>
        </div>

        <div className="space-y-6 text-sm text-charcoal leading-relaxed divide-y divide-black/5">
          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">
              {isKn ? "೧. ನಾವು ಸಂಗ್ರಹಿಸುವ ಮಾಹಿತಿ" : "1. Information We Collect"}
            </h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              {isKn
                ? "ಬುಕಿಂಗ್‌ಗಳು, ಡಿಜಿಟಲ್ ವೋಚರ್‌ಗಳು ಮತ್ತು ಆತಿಥೇಯರ ಸಂವಹನವನ್ನು ಸುಲಭಗೊಳಿಸಲು ನಾವು ನಿಮ್ಮ ಹೆಸರು, ಇಮೇಲ್ ವಿಳಾಸ, ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಆದ್ಯತೆಗಳನ್ನು ಮಾತ್ರ ಸಂಗ್ರಹಿಸುತ್ತೇವೆ. ನಿಮ್ಮ ಡೇಟಾವನ್ನು ನಾವು ಮೂರನೇ ವ್ಯಕ್ತಿಯ ಜಾಹೀರಾತುದಾರರಿಗೆ ಮಾರಾಟ ಮಾಡುವುದಿಲ್ಲ."
                : "We collect your name, email address, phone number, and stay preferences strictly to facilitate reservations, travel vouchers, and host communications. We do not sell your personal data to third-party ad networks."}
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">
              {isKn ? "೨. ಸುರಕ್ಷಿತ ಆಸ್ತಿ ಪ್ರತ್ಯೇಕತೆ" : "2. Multi-Tenant Organization Isolation"}
            </h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              {isKn
                ? "ಆವೋರಾ ಕಟ್ಟುನಿಟ್ಟಾದ ಡೇಟಾಬೇಸ್ ಪ್ರತ್ಯೇಕತೆಯನ್ನು ನಿರ್ವಹಿಸುತ್ತದೆ. ವಾಸ್ತವ್ಯದ ಮಾಲೀಕರು ತಮ್ಮ ಸ್ವಂತ ವಾಸ್ತವ್ಯಗಳ ವಿವರಗಳನ್ನು ಮಾತ್ರ ವೀಕ್ಷಿಸಬಹುದು."
                : "AAVORA enforces cryptographic and database-level multi-tenant isolation. Property hosts can only access reservations, guest names, and enquiries for their own authorized properties."}
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">
              {isKn ? "೩. ಪಾವತಿ ಭದ್ರತೆ" : "3. Payment Security & Tokenization"}
            </h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              {isKn
                ? "ಆವೋರಾ ನಿಮ್ಮ ಕಾರ್ಡ್ ವಿವರಗಳು ಅಥವಾ ಬ್ಯಾಂಕಿಂಗ್ ಪಾಸ್‌ವರ್ಡ್‌ಗಳನ್ನು ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ. ಎಲ್ಲಾ ಆನ್‌ಲೈನ್ ಪಾವತಿಗಳು PCI-DSS ಕಂಪ್ಲೈಂಟ್ ಪಾವತಿ ಗೇಟ್‌ವೇ ಮೂಲಕ ಸುರಕ್ಷಿತವಾಗಿ ನಡೆಯುತ್ತವೆ."
                : "AAVORA does not store raw credit card numbers or banking passwords. All online payments are handled via PCI-DSS compliant payment gateways with cryptographic signature verification."}
            </p>
          </section>

          <section className="space-y-2 pt-4">
            <h2 className="text-lg font-bold text-forest-green">
              {isKn ? "೪. ಖಾತೆ ನಿರ್ವಹಣೆ ಮತ್ತು ಡೇಟಾ ಹಕ್ಕುಗಳು" : "4. Account Deletion & Data Rights"}
            </h2>
            <p className="text-xs text-slate-muted leading-relaxed">
              {isKn
                ? "ಬಳಕೆದಾರರು ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ತಮ್ಮ ಪ್ರೊಫೈಲ್ ಡೇಟಾವನ್ನು ಅಳಿಸಲು ಅಥವಾ ವಿನಂತಿಸಲು support@aavora.in ಸಂಪರ್ಕಿಸಬಹುದು."
                : "Users have the right to request deletion or export of their profile data and saved stays at any time via their account settings or by contacting support@aavora.in."}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
