"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getSavedProperties } from "@/lib/api";
import { PropertySummary } from "@/types";
import PropertyCard from "@/components/PropertyCard";
import { Heart, Loader2 } from "lucide-react";
import AuthModal from "@/components/AuthModal";

export default function SavedStaysPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { t } = useLanguage();
  const [savedStays, setSavedStays] = useState<PropertySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(() => {
    if (user) {
      getSavedProperties()
        .then((data) => setSavedStays(data))
        .catch((err) => console.error("Failed to load saved stays", err))
        .finally(() => setLoading(false));
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  if (authLoading) {
    return <div className="p-16 text-center text-sm text-[#596A60]">{t.savedPage.loadingWishlist}</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-3xl bg-[#EBF1ED] text-red-500 flex items-center justify-center mx-auto mb-4">
          <Heart className="w-8 h-8 fill-current" />
        </div>
        <h2 className="text-2xl font-bold text-[#1A201C] mb-2">{t.savedPage.loginTitle}</h2>
        <p className="text-sm text-[#596A60] mb-6">
          {t.savedPage.loginDesc}
        </p>
        <button
          onClick={() => setIsAuthOpen(true)}
          className="px-8 py-3 rounded-full bg-[#1B3B2B] text-white text-xs font-bold shadow-md hover:bg-[#254F3A] transition-colors"
        >
          {t.savedPage.signInBtn}
        </button>
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#1A201C] tracking-tight">{t.savedPage.title}</h1>
        <p className="text-sm text-[#596A60] mt-1">
          {t.savedPage.countSubtitle(savedStays.length)}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-96 rounded-3xl bg-[#EBF1ED] animate-pulse" />
          ))}
        </div>
      ) : savedStays.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#D5E0D8] p-12 text-center max-w-lg mx-auto">
          <Heart className="w-12 h-12 text-[#596A60] mx-auto mb-3 opacity-40" />
          <h3 className="text-xl font-bold text-[#1A201C] mb-2">{t.savedPage.emptyTitle}</h3>
          <p className="text-sm text-[#596A60] mb-6 leading-relaxed">
            {t.savedPage.emptyDesc}
          </p>
          <Link
            href="/explore"
            className="px-6 py-2.5 rounded-full bg-[#1B3B2B] text-white text-xs font-bold shadow-sm hover:bg-[#254F3A] transition-colors inline-block"
          >
            {t.savedPage.exploreBtn}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {savedStays.map((property) => (
            <PropertyCard key={property.id} property={property} isSavedInitial={true} />
          ))}
        </div>
      )}
    </div>
  );
}
