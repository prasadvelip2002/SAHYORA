"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { MapPin, ShieldCheck, Heart, Trees, Compass, Sparkles, Mail, Phone, Lock, Smartphone, Download } from "lucide-react";
import AavoraLogo from "@/components/AavoraLogo";

import { useAuth } from "@/context/AuthContext";

export default function Footer() {
  const { t, language, setLanguage } = useLanguage();
  const { user } = useAuth();

  // =========================================================================
  // When signed in: footer is commented out / hidden so signed-in members have
  // a clean app view.
  // Before sign in: footer is fully visible for public visitors.
  // (Code kept completely intact for future use).
  // =========================================================================
  if (user) {
    /*
     * Signed-in footer commented out for future use:
     * <footer className="bg-[#0A1B14] ...">...</footer>
     */
    return null;
  }

  return (
    <footer className="bg-[#0A1B14] text-[#E8E1D5] border-t border-[#173D32] pt-14 sm:pt-20 pb-28 md:pb-16 mt-16 sm:mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-14 border-b border-[#244D3E]/50">
          
          {/* Brand Info & Mission */}
          <div className="md:col-span-2 space-y-4">
            <AavoraLogo variant="full" theme="light" size="lg" />

            <p className="text-xs sm:text-sm text-[#B5C4BC] leading-relaxed max-w-sm pt-2">
              {t.footer.aboutText}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#65E6B5] bg-[#173D32] px-3 py-1.5 rounded-full border border-[#244D3E]">
                <Trees className="w-3.5 h-3.5" />
                <span>{t.footer.forestBadge}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 bg-[#173D32] px-3 py-1.5 rounded-full border border-[#244D3E]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t.footer.vettedBadge}</span>
              </div>
            </div>

            {/* Install / Download App CTA */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("open-aavora-app-modal"));
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#173D32] hover:bg-[#244D3E] text-white text-xs font-bold border border-[#2F5245] shadow-sm transition-all cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-[#65E6B5]" />
                <span>{language === "kn" ? "ಆವೋರಾ ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ" : "Download AAVORA App"}</span>
                <span className="text-[10px] text-[#65E6B5] bg-[#0A1B14] px-1.5 py-0.5 rounded font-mono">App</span>
              </button>
            </div>
          </div>

          {/* Destinations */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {t.footer.destinationsTitle}
            </h4>
            <ul className="space-y-2.5 text-xs text-[#B5C4BC]">
              <li>
                <Link href="/explore?destination=joida" className="hover:text-white transition-colors flex items-center justify-between">
                  <span>{t.footer.destinationsList.joida}</span>
                  <span className="text-[10px] text-[#65E6B5] bg-[#173D32] px-1.5 py-0.5 rounded">{t.footer.destinationsList.joidaHub}</span>
                </Link>
              </li>
              <li>
                <Link href="/explore?destination=dandeli" className="hover:text-white transition-colors">
                  {t.footer.destinationsList.dandeli}
                </Link>
              </li>
              <li>
                <Link href="/explore?destination=gokarna" className="hover:text-white transition-colors">
                  {t.footer.destinationsList.gokarna}
                </Link>
              </li>
              <li>
                <Link href="/explore?destination=karwar" className="hover:text-white transition-colors">
                  {t.footer.destinationsList.karwar}
                </Link>
              </li>
              <li>
                <Link href="/explore" className="text-[#65E6B5] hover:text-[#A3F3D3] font-semibold transition-colors pt-1 block">
                  {t.footer.allSanctuaries}
                </Link>
              </li>
            </ul>
          </div>

          {/* Accommodations */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {t.footer.stayTypesTitle}
            </h4>
            <ul className="space-y-2.5 text-xs text-[#B5C4BC]">
              <li>
                <Link href="/explore?category=cottages" className="hover:text-white transition-colors">
                  {t.footer.stayTypesList.cottages}
                </Link>
              </li>
              <li>
                <Link href="/explore?category=homestays" className="hover:text-white transition-colors">
                  {t.footer.stayTypesList.homestays}
                </Link>
              </li>
              <li>
                <Link href="/explore?category=glamping" className="hover:text-white transition-colors">
                  {t.footer.stayTypesList.glamping}
                </Link>
              </li>
              <li>
                <Link href="/explore?instantOnly=true" className="hover:text-white transition-colors">
                  {t.footer.stayTypesList.instantStays}
                </Link>
              </li>
              <li>
                <Link href="/experiences" className="hover:text-white transition-colors">
                  {t.footer.stayTypesList.experiences}
                </Link>
              </li>
              <li>
                <Link href="/activities" className="text-[#65E6B5] hover:text-[#A3F3D3] transition-colors font-medium">
                  {language === "kn" ? "ಚಟುವಟಿಕೆಗಳು (ಏಕಾಂಗಿ, ಗುಂಪು & ಕುಟುಂಬ)" : "Activities (Solo, Group & Family)"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Hosts & Trust */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {t.footer.hostTitle}
            </h4>
            <ul className="space-y-2.5 text-xs text-[#B5C4BC]">
              <li>
                <Link href="/owner/onboarding" className="hover:text-white transition-colors font-semibold text-[#65E6B5]">
                  {t.nav.listProperty}
                </Link>
              </li>
              <li>
                <Link href="/owner" className="hover:text-white transition-colors">
                  {t.nav.ownerPortal}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  {t.nav.adminPortal}
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="hover:text-white transition-colors">
                  {t.nav.myBookings}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  {t.footer.privacy}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8A9C92]">
          <div className="flex flex-wrap items-center gap-4 text-center sm:text-left">
            <span>{t.footer.copyright}</span>
            <span className="hidden sm:inline">•</span>
            <span>{t.footer.joidaFocus}</span>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-white transition-colors">
              {t.footer.terms}
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              {t.footer.privacy}
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              {t.footer.support}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
