"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Language, Translations, translations, toKannadaDigits } from "@/lib/translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  formatPrice: (amount: number) => string;
  formatNumber: (val: number | string | undefined | null) => string;
  showOnboarding: boolean;
  setShowOnboarding: (show: boolean) => void;
  dismissOnboarding: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({
  children,
  initialLanguage = "en",
}: {
  children: React.ReactNode;
  initialLanguage?: Language;
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    // Check stored language preference
    const storedLang = localStorage.getItem("aavora_language") as Language | null;
    if (storedLang === "en" || storedLang === "kn") {
      setLanguageState(storedLang);
      document.cookie = `aavora_language=${storedLang}; path=/; max-age=31536000; SameSite=Lax`;
    }

    // Check if onboarding was previously completed
    const onboarded = localStorage.getItem("aavora_onboarded");
    if (!onboarded) {
      // First-time visit
      setShowOnboarding(true);
    }
  }, []);

  useEffect(() => {
    // Synchronize HTML lang attribute and .lang-kn class for professional typography
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
      document.documentElement.setAttribute("data-lang", language);
      if (language === "kn") {
        document.documentElement.classList.add("lang-kn");
        document.body.classList.add("lang-kn");
      } else {
        document.documentElement.classList.remove("lang-kn");
        document.body.classList.remove("lang-kn");
      }
    }
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("aavora_language", lang);
    if (typeof document !== "undefined") {
      document.cookie = `aavora_language=${lang}; path=/; max-age=31536000; SameSite=Lax`;
    }
  };

  const dismissOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem("aavora_onboarded", "true");
  };

  const formatPrice = (amount: number): string => {
    const formatted = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

    if (language === "kn") {
      return toKannadaDigits(formatted);
    }
    return formatted;
  };

  const formatNumber = (val: number | string | undefined | null): string => {
    if (val === undefined || val === null) return "";
    if (language === "kn") {
      return toKannadaDigits(val);
    }
    return String(val);
  };

  const t = translations[language];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        formatPrice,
        formatNumber,
        showOnboarding,
        setShowOnboarding,
        dismissOnboarding,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
