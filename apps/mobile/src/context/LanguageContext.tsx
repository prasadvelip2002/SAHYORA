import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Language, toKannadaDigits, Translations, translations } from "../lib/translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  t: Translations;
  formatNumber: (num: number | string | undefined | null) => string;
  formatPrice: (amount: number | undefined | null) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
const LANG_STORAGE_KEY = "sahyora_lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLangState] = useState<Language>("en");

  useEffect(() => {
    AsyncStorage.getItem(LANG_STORAGE_KEY)
      .then((saved) => {
        if (saved === "en" || saved === "kn") {
          setLangState(saved);
        }
      })
      .catch(() => {});
  }, []);

  const setLanguage = async (lang: Language) => {
    setLangState(lang);
    try {
      await AsyncStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
  };

  const formatNumber = (num: number | string | undefined | null): string => {
    if (num === undefined || num === null) return "";
    const formatted = typeof num === "number" ? num.toLocaleString("en-IN") : String(num);
    return language === "kn" ? toKannadaDigits(formatted) : formatted;
  };

  const formatPrice = (amount: number | undefined | null): string => {
    if (amount === undefined || amount === null) return "₹0";
    const formatted = Math.round(amount).toLocaleString("en-IN");
    return `₹${language === "kn" ? toKannadaDigits(formatted) : formatted}`;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: translations[language],
        formatNumber,
        formatPrice,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
