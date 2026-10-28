"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PropertySummary } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { translateCategory, translateDestination, translateAmenity } from "@/lib/translations";
import { useAuth } from "@/context/AuthContext";
import { toggleSavedProperty } from "@/lib/api";
import {
  Star,
  MapPin,
  Zap,
  Heart,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  Trees
} from "lucide-react";
import AuthModal from "@/components/AuthModal";

interface PropertyCardProps {
  property: PropertySummary;
  isSavedInitial?: boolean;
  queryString?: string;
}

export default function PropertyCard({ property, isSavedInitial = false, queryString = "" }: PropertyCardProps) {
  const { formatPrice, formatNumber, t, language } = useLanguage();
  const { user } = useAuth();
  const [isSaved, setIsSaved] = useState(isSavedInitial);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const stayUrl = `/stays/${property.slug}${queryString ? `?${queryString}` : ""}`;

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    try {
      const res = await toggleSavedProperty(property.id);
      setIsSaved(res.saved);
    } catch {
      // Revert if error
    }
  };

  const imageSrc =
    property.primaryImageUrl ||
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80";

  return (
    <>
      <div className="group relative bg-white rounded-[26px] border border-[#D8DFD9] overflow-hidden shadow-[0_4px_25px_rgba(23,61,50,0.05)] hover:shadow-[0_20px_45px_-10px_rgba(23,61,50,0.14)] transition-all duration-300 flex flex-col luxury-card">
        {/* 1. Image Container */}
        <Link href={stayUrl} className="relative aspect-[16/10] w-full overflow-hidden block bg-[#E8EFEA]/60">
          <img
            src={imageSrc}
            alt={property.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />

          {/* Vignette Layer for Text Legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25 opacity-80 group-hover:opacity-60 transition-opacity duration-300" />

          {/* Top Floating Badges */}
          <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5 items-center z-10 max-w-[calc(100%-60px)]">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-md text-[#173D32] shadow-sm">
              {translateCategory(property.categoryName, language)}
            </span>

            {property.isInstantBookable && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#173D32]/90 backdrop-blur-md text-[#65E6B5] shadow-sm flex items-center gap-1">
                <Zap className="w-3 h-3 fill-current" />
                <span>{t.propertyCard.instantLock}</span>
              </span>
            )}
          </div>

          {/* Wishlist Heart Button */}
          <button
            type="button"
            onClick={handleToggleSave}
            className="absolute top-3.5 right-3.5 p-2 rounded-full bg-white/90 backdrop-blur-md text-[#202722] hover:text-red-500 shadow-sm transition-all duration-200 hover:scale-110 active:scale-95 z-10"
            title={isSaved ? (language === "kn" ? "ಮೆಚ್ಚಿನವುಗಳಿಂದ ತೆಗೆದುಹಾಕಿ" : "Remove from saved") : (language === "kn" ? "ಉಳಿಸಿ" : "Save stay")}
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isSaved ? "fill-red-500 text-red-500" : ""
              }`}
            />
          </button>

          {/* Bottom Destination Tag */}
          <div className="absolute bottom-3 left-3.5 flex items-center gap-1.5 text-white text-xs font-semibold drop-shadow-md">
            <MapPin className="w-3.5 h-3.5 text-[#65E6B5] shrink-0" />
            <span>{translateDestination(property.destinationName, language)}, {t.propertyCard.karnataka}</span>
          </div>
        </Link>

        {/* 2. Content Body */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-3.5">
          <div className="space-y-1.5">
            {/* Title & Arrow */}
            <div className="flex items-start justify-between gap-2">
              <Link href={stayUrl} className="group-hover:text-[#173D32] transition-colors">
                <h3 className="text-base sm:text-lg font-serif font-bold text-[#202722] leading-snug line-clamp-1">
                  {property.name}
                </h3>
              </Link>
              <div className="p-1 rounded-full text-[#596A61] group-hover:text-[#173D32] group-hover:bg-[#173D32]/5 transition shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>

            {property.tagline && (
              <p className="text-xs text-[#596A61] line-clamp-1 font-normal">
                {property.tagline}
              </p>
            )}

            {/* Ratings & Verification */}
            <div className="flex items-center gap-2 pt-0.5">
              {property.reviewCount > 0 ? (
                <>
                  <div className="flex items-center text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="text-xs font-bold text-[#202722] ml-1">
                      {formatNumber(property.averageRating.toFixed(1))}
                    </span>
                  </div>
                  <span className="text-xs text-[#596A61]">
                    {t.propertyCard.verifiedReviews(property.reviewCount)}
                  </span>
                </>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#173D32] bg-[#E8EFEA] px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3 text-[#173D32]" />
                  <span>{t.propertyCard.inPersonVetted}</span>
                </span>
              )}
            </div>
          </div>

          {/* Amenities Micro-Tags */}
          {property.amenities && property.amenities.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#D8DFD9]/60">
              {property.amenities.slice(0, 3).map((amenity, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-medium text-[#596A61] bg-[#F8F6F0] px-2 py-0.5 rounded-md border border-[#D8DFD9]/70"
                >
                  {translateAmenity(amenity, language)}
                </span>
              ))}
              {property.amenities.length > 3 && (
                <span className="text-[10px] text-[#596A61] self-center">
                  {t.propertyCard.moreAmenities(property.amenities.length - 3)}
                </span>
              )}
            </div>
          )}

          {/* Pricing & CTA */}
          <div className="flex items-end justify-between pt-3 border-t border-[#D8DFD9]/70">
            <div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#596A61] block">
                {t.propertyCard.startingRate}
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-2xl font-serif font-extrabold text-[#173D32] tracking-tight">
                  {formatPrice(property.startingPrice)}
                </span>
                <span className="text-xs text-[#596A61] font-medium">{t.propertyCard.perNight}</span>
              </div>
            </div>

            <Link
              href={stayUrl}
              className="px-4 py-2 rounded-full bg-[#173D32] hover:bg-[#244D3E] text-white text-xs font-bold transition-all duration-200 shadow-xs hover:shadow-md hover:scale-102 flex items-center gap-1 group/btn"
            >
              <span>{t.propertyCard.exploreStay}</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} initialMode="login" />
    </>
  );
}
