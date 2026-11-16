"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import {
  Download,
  X,
  Smartphone,
  Sparkles,
  ShieldCheck,
  Star,
  CheckCircle2,
  Compass,
  ArrowRight
} from "lucide-react";

export default function AppDownloadSuggestion() {
  const { language } = useLanguage();
  const isKn = language === "kn";

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  // Always true when opening the website as requested by the user
  const [showBanner, setShowBanner] = useState<boolean>(true);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [platform, setPlatform] = useState<"ios" | "android" | "desktop">("desktop");

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Detect Platform (iOS, Android, or Desktop)
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(userAgent);
    const isAndroid = /android/.test(userAgent);

    if (isIos) {
      setPlatform("ios");
    } else if (isAndroid) {
      setPlatform("android");
    } else {
      setPlatform("desktop");
    }

    // Capture native PWA install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Global listener to trigger install modal from anywhere (Navbar, Footer, etc.)
    const handleOpenModal = () => {
      setShowModal(true);
    };

    window.addEventListener("open-aavora-app-modal", handleOpenModal);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("open-aavora-app-modal", handleOpenModal);
    };
  }, []);

  // Dismiss for current view if user clicks X
  const handleDismiss = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setShowBanner(false);
  };

  // Trigger Install or Guide Modal
  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult.outcome === "accepted") {
          setShowBanner(false);
        }
        setDeferredPrompt(null);
      } catch (err) {
        setShowModal(true);
      }
    } else {
      setShowModal(true);
    }
  };

  return (
    <>
      {/* =========================================================================
          1. HIGH-VISIBILITY TOP SMART APP BANNER (Always shows on opening website)
         ========================================================================= */}
      {showBanner && (
        <div
          role="region"
          aria-label="App download announcement"
          className="w-full bg-gradient-to-r from-[#0C241D] via-[#173D32] to-[#0C241D] text-white border-b border-emerald-400/40 shadow-lg relative z-50 px-3 py-2.5 sm:py-2 transition-all animate-in fade-in duration-300"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            {/* Left: App Logo & Description */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#244D3E] to-[#0A201A] border border-emerald-400/60 p-1 flex items-center justify-center shrink-0 shadow-md relative">
                <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="2" y="2" width="44" height="44" rx="12" fill="#173D32" stroke="#2F5245" strokeWidth="1.2" />
                  <path d="M24 9L11 37H17L24 21L31 37H37L24 9Z" fill="#FAF8F5" />
                  <path d="M16 29C19 25 21 31 25 27C28 24 31 26 34 22" stroke="#65E6B5" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="24" cy="10" r="2" fill="#E8C98F" />
                </svg>
                <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold shadow-xs">
                  ✓
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-serif font-black text-xs sm:text-sm text-white tracking-tight">
                    {isKn ? "ಆವೋರಾ (AAVORA) ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ" : "Download AAVORA App"}
                  </span>
                  <span className="px-1.5 py-0.5 bg-[#65E6B5]/20 text-[#65E6B5] border border-[#65E6B5]/40 text-[9px] font-bold rounded uppercase tracking-wider">
                    Official App
                  </span>
                  <span className="hidden md:flex items-center gap-1 text-[11px] text-amber-300 font-bold ml-1">
                    ★★★★★ <span className="text-emerald-200 text-[10px] font-normal">4.9 • 100% Free</span>
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-emerald-100/90 truncate">
                  {isKn
                    ? "ವೇಗದ ಬುಕಿಂಗ್, ವಿಶೇಷ ರಿಯಾಯಿತಿ ಮತ್ತು ಆಫ್‌ಲೈನ್ ಮ್ಯಾಪ್‌ಗಳಿಗಾಗಿ ಅಧಿಕೃತ ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ."
                    : "Install our free app for instant 1-tap booking, offline forest maps & member discounts!"}
                </p>
              </div>
            </div>

            {/* Right: Download / Install Button & Dismiss */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleInstallClick}
                className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-[#65E6B5] to-[#42d49e] hover:from-[#7cf0c4] hover:to-[#55dfa9] text-[#0A201A] font-sans font-black text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                <span className="whitespace-nowrap">{isKn ? "ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ" : "Download App"}</span>
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="p-1 sm:p-1.5 rounded-lg text-emerald-200/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Dismiss banner"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          2. FLOATING BOTTOM APP CAPSULE (Visible on mobile/desktop as you browse)
         ========================================================================= */}
      {showBanner && (
        <aside
          aria-label="Floating app download pill"
          className="fixed bottom-20 md:bottom-6 right-3 sm:right-6 z-40 max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-500"
        >
          <div
            onClick={handleInstallClick}
            className="bg-[#173D32]/95 backdrop-blur-xl text-white px-3.5 py-2.5 rounded-2xl border border-emerald-400/40 shadow-2xl flex items-center gap-3 cursor-pointer hover:border-[#65E6B5] transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-[#0A201A] border border-emerald-500/40 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 text-[#65E6B5] group-hover:scale-110 transition-transform" />
            </div>
            <div className="min-w-0 pr-1">
              <p className="text-xs font-black text-white leading-tight flex items-center gap-1.5">
                <span>{isKn ? "ಆವೋರಾ ಆ್ಯಪ್ ಬಳಸಿ" : "Get AAVORA App"}</span>
                <span className="text-[9px] px-1 py-0.2 bg-[#65E6B5]/20 text-[#65E6B5] rounded font-bold">Free</span>
              </p>
              <p className="text-[10px] text-emerald-200/80 truncate">
                {isKn ? "ವೇಗವಾದ ಬುಕಿಂಗ್ & ಆಫ್‌ಲೈನ್ ಮ್ಯಾಪ್" : "Faster booking & offline stays"}
              </p>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-[#65E6B5] text-[#0A201A] font-bold text-[11px] shrink-0">
              {isKn ? "ಇನ್‌ಸ್ಟಾಲ್" : "Install"}
            </div>
          </div>
        </aside>
      )}

      {/* =========================================================================
          3. STEP-BY-STEP APP INSTALLATION MODAL (For iOS / Android / Desktop)
         ========================================================================= */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-[#F8F6F0] w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl border border-white space-y-6 relative animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-muted hover:text-charcoal hover:bg-black/5 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header with App Logo */}
            <div className="flex items-center gap-3.5 pt-2">
              <div className="w-14 h-14 rounded-2xl bg-[#173D32] border border-emerald-400/40 p-1 flex items-center justify-center shrink-0 shadow-lg">
                <svg width="40" height="40" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="2" y="2" width="44" height="44" rx="12" fill="#173D32" stroke="#2F5245" strokeWidth="1.2" />
                  <path d="M24 9L11 37H17L24 21L31 37H37L24 9Z" fill="#FAF8F5" />
                  <path d="M16 29C19 25 21 31 25 27C28 24 31 26 34 22" stroke="#65E6B5" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="24" cy="10" r="2" fill="#E8C98F" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-serif font-black text-[#173D32]">
                    {isKn ? "ಆವೋರಾ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ" : "Install AAVORA App"}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    Free
                  </span>
                </div>
                <p className="text-xs text-[#596A60] mt-0.5">
                  {isKn
                    ? "ನಿಮ್ಮ ಮೊಬೈಲ್ ಅಥವಾ ಡೆಸ್ಕ್‌ಟಾಪ್‌ಗೆ ಸೇರಿಸಿ ತಕ್ಷಣ ಬುಕಿಂಗ್ ಮಾಡಿ."
                    : "Add to your phone or desktop home screen for instant booking & offline wilderness passes."}
                </p>
              </div>
            </div>

            {/* Exclusive App Features Grid */}
            <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-white border border-[#DCE4DF]">
              <div className="flex items-center gap-2 text-xs text-[#173D32] font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>1-Tap Instant Booking</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#173D32] font-semibold">
                <Compass className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Offline Ghats Maps</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#173D32] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Zero Storage / Light PWA</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#173D32] font-semibold">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                <span>Member-Only Rates</span>
              </div>
            </div>

            {/* Platform-Specific Step-by-Step Instructions */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#596A60]">
                {platform === "ios"
                  ? (isKn ? "ಐಫೋನ್ (iOS Safari) ಸೂಚನೆಗಳು:" : "How to install on iPhone & iPad:")
                  : platform === "android"
                  ? (isKn ? "ಆಂಡ್ರಾಯ್ಡ್ (Android) ಸೂಚನೆಗಳು:" : "How to install on Android:")
                  : (isKn ? "ಡೆಸ್ಕ್‌ಟಾಪ್ ಸೂಚನೆಗಳು:" : "How to install on Chrome / Edge:")}
              </h4>

              {platform === "ios" ? (
                /* iOS Safari Steps */
                <div className="space-y-2.5 text-xs text-[#202722]">
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#DCE4DF]">
                    <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
                      1
                    </div>
                    <div>
                      <p className="font-bold">
                        {isKn ? "ಸಫಾರಿ ಬ್ರೌಸರ್‌ನ ಕೆಳಭಾಗದಲ್ಲಿ 'Share' (ಹಂಚಿಕೊಳ್ಳಿ) ಐಕಾನ್ ಒತ್ತಿ" : "Tap the Share button in Safari"}
                      </p>
                      <p className="text-[11px] text-[#596A60] mt-0.5">
                        {isKn ? "ಸ್ಕ್ರೀನ್ ಕೆಳಗೆ ಇರುವ ಚೌಕ ಮತ್ತು ಮೇಲ್ಮುಖ ಬಾಣದ ಐಕಾನ್ (⎋)." : "Look for the square icon with an upward arrow at the bottom of Safari."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#DCE4DF]">
                    <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
                      2
                    </div>
                    <div>
                      <p className="font-bold">
                        {isKn ? "ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ 'Add to Home Screen' ಒತ್ತಿ" : "Scroll down and tap 'Add to Home Screen'"}
                      </p>
                      <p className="text-[11px] text-[#596A60] mt-0.5">
                        {isKn ? "ಪ್ಲಸ್ (+) ಐಕಾನ್ ಇರುವ ಆಯ್ಕೆಯನ್ನು ಆರಿಸಿ." : "Tap the plus (+) icon labelled 'Add to Home Screen'."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#DCE4DF]">
                    <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                      3
                    </div>
                    <div>
                      <p className="font-bold">
                        {isKn ? "ಮೇಲ್ಭಾಗದ ಬಲಗಡೆ 'Add' (ಸೇರಿಸಿ) ಒತ್ತಿ — ಮುಗಿಯಿತು!" : "Tap 'Add' in the top right — Done!"}
                      </p>
                      <p className="text-[11px] text-[#596A60] mt-0.5">
                        {isKn ? "ಆವೋರಾ ಆ್ಯಪ್ ನಿಮ್ಮ ಮೊಬೈಲ್ ಮುಖಪುಟದಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ." : "AAVORA icon will appear right on your phone screen as a full app."}
                      </p>
                    </div>
                  </div>
                </div>
              ) : deferredPrompt ? (
                /* Android / Desktop with native prompt */
                <div className="space-y-3">
                  <p className="text-xs text-[#596A60]">
                    {isKn
                      ? "ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿ ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ತಕ್ಷಣ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ."
                      : "Tap the button below to install AAVORA directly on your device."}
                  </p>
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    className="w-full py-3.5 rounded-2xl bg-[#173D32] hover:bg-[#0A201A] text-white font-bold text-xs shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#65E6B5]" />
                    <span>{isKn ? "ಈಗಲೇ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ" : "Install App Now (1-Tap)"}</span>
                  </button>
                </div>
              ) : (
                /* Android / Desktop manual fallback steps */
                <div className="space-y-2.5 text-xs text-[#202722]">
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#DCE4DF]">
                    <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                      1
                    </div>
                    <div>
                      <p className="font-bold">
                        {isKn ? "ಬ್ರೌಸರ್‌ನ ಮೇಲ್ಭಾಗದಲ್ಲಿ ಮೂರು ಚುಕ್ಕೆಗಳನ್ನು (⋮) ಒತ್ತಿ" : "Open browser menu (⋮ or install icon in address bar)"}
                      </p>
                      <p className="text-[11px] text-[#596A60] mt-0.5">
                        {isKn ? "ಕ್ರೋಮ್ ಅಥವಾ ಎಡ್ಜ್ ಬ್ರೌಸರ್ ಮೆನು ತೆರೆಯಿರಿ." : "Click the 3 dots in Chrome/Edge or the install icon on the right side of the URL bar."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#DCE4DF]">
                    <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                      2
                    </div>
                    <div>
                      <p className="font-bold">
                        {isKn ? "'Install App' ಅಥವಾ 'Add to Home screen' ಒತ್ತಿ" : "Select 'Install AAVORA' or 'Add to Desktop / Phone'"}
                      </p>
                      <p className="text-[11px] text-[#596A60] mt-0.5">
                        {isKn ? "ತಕ್ಷಣ ನಿಮ್ಮ ಮೊಬೈಲ್ ಅಥವಾ ಡೆಸ್ಕ್‌ಟಾಪ್‌ಗೆ ಸೇರಿಕೊಳ್ಳುತ್ತದೆ." : "Instant setup with no download time and zero storage space."}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="pt-2 flex items-center justify-between border-t border-[#DCE4DF]">
              <span className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>PWA Certified & Secure</span>
              </span>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl bg-[#E8EFEA] hover:bg-[#D8DFD9] text-[#173D32] text-xs font-bold transition cursor-pointer"
              >
                {isKn ? "ಮುಚ್ಚಿ" : "Got It"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
