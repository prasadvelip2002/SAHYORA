"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { MapPin, ShieldCheck, Heart, Trees } from "lucide-react";

export default function Footer() {
  const { t, language, setLanguage } = useLanguage();

  return (
    <footer className="bg-[#12261C] text-[#EBF1ED] border-t border-[#1B3B2B] pt-12 sm:pt-16 pb-28 md:pb-16 mt-16 sm:mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#2D5A43]/40">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white text-[#1B3B2B] flex items-center justify-center font-bold text-xl shadow-xs">
                A
              </div>
              <div>
                <span className="text-2xl font-extrabold tracking-tight text-white block">
                  AAVORA
                </span>
                <span className="text-xs text-[#9BB0A3] font-medium tracking-wider uppercase">
                  Find your place. Feel at home.
                </span>
              </div>
            </div>

            <p className="text-sm text-[#C2CEC6] leading-relaxed max-w-md">
              {t.footer.aboutText}
            </p>

            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-[#1B3B2B] px-3.5 py-2 rounded-xl w-fit border border-[#2D5A43]">
              <Trees className="w-4 h-4" />
              <span>{t.footer.joidaFocus}</span>
            </div>
          </div>

          {/* Western Ghats Destinations */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Destinations
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C2CEC6]">
              <li>
                <Link href="/explore?destination=joida" className="hover:text-white transition-colors">
                  Joida Stays (Launch Center)
                </Link>
              </li>
              <li>
                <Link href="/explore?destination=dandeli" className="hover:text-white transition-colors">
                  Dandeli River Resorts
                </Link>
              </li>
              <li>
                <Link href="/explore?destination=gokarna" className="hover:text-white transition-colors">
                  Gokarna Coastal Cottages
                </Link>
              </li>
              <li>
                <Link href="/explore?destination=karwar" className="hover:text-white transition-colors">
                  Karwar Nature Lodges
                </Link>
              </li>
              <li>
                <Link href="/explore" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
                  All Karnataka Stays →
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals & Support */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Platform & Hosts
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C2CEC6]">
              <li>
                <Link href="/owner" className="hover:text-white transition-colors">
                  Property Host Portal
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  Platform Administration
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="hover:text-white transition-colors">
                  Track Reservation
                </Link>
              </li>
              <li>
                <Link href="/saved" className="hover:text-white transition-colors">
                  Wishlist & Saved Stays
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About AAVORA & Joida
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Concierge & Support Desk
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms & Cancellation Rules
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy & Data Isolation
                </Link>
              </li>
              <li className="pt-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#9BB0A3]">Language:</span>
                  <button
                    type="button"
                    onClick={() => setLanguage(language === "en" ? "kn" : "en")}
                    className="text-xs font-bold text-white underline hover:text-emerald-400"
                  >
                    {language === "en" ? "ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಿ" : "Switch to English"}
                  </button>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#9BB0A3] gap-4">
          <p>{t.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <Link href="/terms" className="hover:text-white transition">Terms</Link>
            <Link href="/privacy" className="hover:text-white transition">Privacy</Link>
            <Link href="/contact" className="hover:text-white transition">Contact</Link>
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              Verified Inventory & Secure Bookings
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
