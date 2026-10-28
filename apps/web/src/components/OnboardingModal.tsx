"use client";

import React, { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { X, Search, ShieldCheck, CalendarCheck, MapPin, ArrowRight } from "lucide-react";

export default function OnboardingModal() {
  const { showOnboarding, dismissOnboarding, t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);

  if (!showOnboarding) return null;

  const steps = [
    {
      icon: Search,
      title: t.onboarding.step1Title,
      description: t.onboarding.step1Desc,
      tag: t.onboarding.tagLaunch,
      accent: "bg-emerald-50 text-emerald-800",
    },
    {
      icon: ShieldCheck,
      title: t.onboarding.step2Title,
      description: t.onboarding.step2Desc,
      tag: t.onboarding.tagPricing,
      accent: "bg-amber-50 text-amber-800",
    },
    {
      icon: CalendarCheck,
      title: t.onboarding.step3Title,
      description: t.onboarding.step3Desc,
      tag: t.onboarding.tagBooking,
      accent: "bg-blue-50 text-blue-800",
    },
    {
      icon: MapPin,
      title: t.onboarding.step4Title,
      description: t.onboarding.step4Desc,
      tag: t.onboarding.tagVouchers,
      accent: "bg-purple-50 text-purple-800",
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      dismissOnboarding();
    }
  };

  const CurrentIcon = steps[currentStep].icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl border border-[#D5DFD8] p-6 sm:p-8 overflow-hidden">
        {/* Skip action */}
        <button
          type="button"
          onClick={dismissOnboarding}
          className="absolute top-5 right-5 text-xs font-semibold text-[#55665D] hover:text-[#163A29] px-3 py-1.5 rounded-full hover:bg-emerald-50 transition-colors"
        >
          {t.onboarding.skip}
        </button>

        {/* Header */}
        <div className="mb-6">
          <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-[#163A29] border border-emerald-100 mb-2">
            {t.onboarding.guideBadge}
          </span>
          <h2 className="text-2xl font-serif font-black text-[#0E241A] tracking-tight">
            {t.onboarding.welcomeTitle}
          </h2>
          <p className="text-sm text-[#55665D] mt-1 font-light">
            {t.onboarding.welcomeSubtitle}
          </p>
        </div>

        {/* Step Card */}
        <div className="p-6 rounded-2xl bg-[#FAFBF9] border border-[#D5DFD8] mb-6 transition-all">
          <div className="flex items-center gap-3 mb-3">
            <div className={`p-3 rounded-2xl ${steps[currentStep].accent} shadow-2xs`}>
              <CurrentIcon className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#55665D]">
                {steps[currentStep].tag}
              </span>
              <h3 className="text-lg font-serif font-bold text-[#0E241A] leading-snug">
                {steps[currentStep].title}
              </h3>
            </div>
          </div>
          <p className="text-sm text-[#55665D] leading-relaxed font-light">
            {steps[currentStep].description}
          </p>
        </div>

        {/* Step Indicators & Actions */}
        <div className="flex items-center justify-between pt-2">
          {/* Dots */}
          <div className="flex items-center gap-1.5">
            {steps.map((_, idx) => (
              <div
                key={idx}
                className={`h-2 rounded-full transition-all ${
                  idx === currentStep
                    ? "w-6 bg-[#173D32]"
                    : "w-2 bg-[#D8DFD9]"
                }`}
              />
            ))}
          </div>

          {/* Next / Start Button */}
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#173D32] hover:bg-[#244D3E] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all"
          >
            <span>
              {currentStep === steps.length - 1
                ? t.onboarding.getStarted
                : t.onboarding.next}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
