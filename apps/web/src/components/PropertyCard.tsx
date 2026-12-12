"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { PropertySummary } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { translateCategory, translateDestination, translateAmenity, translatePropertyName, translatePropertyTagline } from "@/lib/translations";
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
  Trees,
  ChevronLeft,
  ChevronRight,
  Navigation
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
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [justToggledHeart, setJustToggledHeart] = useState(false);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);

  const stayUrl = `/stays/${property.slug}${queryString ? `?${queryString}` : ""}`;

  // Actual backend property gallery only (cover photo first, no unrelated stock padding)
  const propertyGallery = useMemo(() => {
    const raw = [
      ...(property.primaryImageUrl ? [property.primaryImageUrl] : []),
      ...(Array.isArray(property.imageUrls) ? property.imageUrls : []),
    ];
    const unique: string[] = [];
    for (const url of raw) {
      const clean = typeof url === "string" ? url.trim() : "";
      if (clean && !failedUrls.includes(clean) && !unique.includes(clean)) {
        unique.push(clean);
      }
    }
    return unique;
  }, [property.primaryImageUrl, property.imageUrls, failedUrls]);

  const safeImgIndex = propertyGallery.length > 0 ? currentImgIndex % propertyGallery.length : 0;

  // Automatic image sliding on desktop hover only — disabled when idle/mobile to prevent battery and CPU lag
  useEffect(() => {
    if (!isHovered || propertyGallery.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentImgIndex((prev) => (prev === propertyGallery.length - 1 ? 0 : prev + 1));
    }, 2800);

    return () => clearInterval(interval);
  }, [propertyGallery.length, isHovered]);

  const prevSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev === 0 ? propertyGallery.length - 1 : prev - 1));
  };

  const nextSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev === propertyGallery.length - 1 ? 0 : prev + 1));
  };

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    const previousState = isSaved;
    setIsSaved(!previousState);
    setJustToggledHeart(true);
    setTimeout(() => setJustToggledHeart(false), 500);

    try {
      await toggleSavedProperty(property.id);
    } catch {
      setIsSaved(previousState);
    }
  };

  return (
    <>
      <div
        className="group relative bg-white rounded-3xl border border-[#E8EFEA] hover:border-[#173D32]/40 shadow-xs hover:shadow-[0_24px_50px_-12px_rgba(23,61,50,0.18)] hover:-translate-y-2 transition-all duration-500 ease-out flex flex-col overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* 1. Automatic Transition Image Deck Container */}
        <div className="relative aspect-[16/10] w-full overflow-hidden block bg-[#E8EFEA]/60 select-none">
          
          {/* Cinematic Crossfade Transition Stack (No Sliding) */}
          <Link href={stayUrl} className="relative w-full h-full block overflow-hidden bg-[#173D32]/10">
            {propertyGallery.length === 0 ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#173D32]/15 via-[#E8EFEA] to-[#D8DFD9] text-[#173D32] px-4 text-center">
                <Trees className="w-8 h-8 opacity-60 mb-1.5" />
                <span className="text-[11px] font-bold tracking-wide">
                  {language === "kn" ? "ಮಾಲೀಕರ ಫೋಟೋಗಳು ಶೀಘ್ರದಲ್ಲೇ" : "Photos pending host upload"}
                </span>
              </div>
            ) : (
              propertyGallery.map((imgSrc, idx) => {
                const isActive = safeImgIndex === idx;
                return (
                  <div
                    key={imgSrc}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                      isActive ? "opacity-100 z-[1]" : "opacity-0 z-0 pointer-events-none"
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={`${property.name} - ${idx + 1}`}
                      className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out group-hover:scale-108 ${
                        isActive ? "scale-105" : "scale-100"
                      }`}
                      loading="lazy"
                      decoding="async"
                      onError={() => {
                        setFailedUrls((prev) => (prev.includes(imgSrc) ? prev : [...prev, imgSrc]));
                      }}
                    />
                  </div>
                );
              })
            )}
          </Link>

          {/* Vignette Layer for Text Legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25 opacity-80 group-hover:opacity-50 transition-opacity duration-500 pointer-events-none" />

          {/* Top Floating Badges */}
          <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5 items-center z-10 max-w-[calc(100%-60px)] pointer-events-none">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-md text-[#173D32] shadow-sm">
              {translateCategory(property.categoryName, language)}
            </span>

            {property.isInstantBookable && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#173D32]/90 backdrop-blur-md text-[#65E6B5] shadow-sm flex items-center gap-1.5 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-[#65E6B5] animate-pulse" />
                <Zap className="w-3 h-3 fill-current" />
                <span>{t.propertyCard.instantLock}</span>
              </span>
            )}
          </div>

          {/* Wishlist Heart Button with bouncy spring animation */}
          <button
            type="button"
            onClick={handleToggleSave}
            className="absolute top-3.5 right-3.5 p-2 rounded-full bg-white/90 backdrop-blur-md text-[#202722] hover:text-red-500 shadow-sm transition-all duration-200 hover:scale-115 active:scale-95 z-20 cursor-pointer"
            title={isSaved ? (language === "kn" ? "ಮೆಚ್ಚಿನವುಗಳಿಂದ ತೆಗೆದುಹಾಕಿ" : "Remove from saved") : (language === "kn" ? "ಉಳಿಸಿ" : "Save stay")}
          >
            <Heart
              className={`w-4 h-4 transition-all duration-300 ${
                isSaved ? "fill-red-500 text-red-500" : ""
              } ${justToggledHeart ? "heart-pop-active" : ""}`}
            />
          </button>

          {/* Manual Left/Right Arrows on Card Hover */}
          {propertyGallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous Image"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/60 hover:bg-[#173D32] text-white flex items-center justify-center backdrop-blur-md transition-all duration-300 opacity-0 group-hover:opacity-100 shadow-md cursor-pointer z-20 hover:scale-110 active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next Image"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/60 hover:bg-[#173D32] text-white flex items-center justify-center backdrop-blur-md transition-all duration-300 opacity-0 group-hover:opacity-100 shadow-md cursor-pointer z-20 hover:scale-110 active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Bottom Destination Tag & Slide Pagination Dots */}
          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between z-10 pointer-events-none">
            <div className="flex items-center gap-1.5 text-white text-xs font-semibold drop-shadow-md truncate mr-2">
              <MapPin className="w-3.5 h-3.5 text-[#65E6B5] shrink-0" />
              <span className="truncate">{translateDestination(property.destinationName, language)}, {t.propertyCard.karnataka}</span>
              {property.pincode && (
                <span className="text-[10px] text-emerald-200/90 font-mono shrink-0">({property.pincode})</span>
              )}
            </div>

            {/* Slide Pagination Indicator */}
            {propertyGallery.length > 1 && (
              <div className="flex items-center gap-1 shrink-0 bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/20">
                {propertyGallery.map((_, dotIdx) => (
                  <span
                    key={dotIdx}
                    className={`h-1 rounded-full transition-all duration-500 ${
                      safeImgIndex === dotIdx ? "w-3.5 bg-[#65E6B5]" : "w-1 bg-white/60"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 2. Content Body */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-3.5">
          <div className="space-y-1 sm:space-y-1.5">
            <Link href={stayUrl} className="block group/link">
              <h3 className="font-serif font-bold text-sm sm:text-base text-[#173D32] group-hover/link:text-emerald-700 transition-colors line-clamp-1 leading-snug">
                {translatePropertyName(property.name, language)}
              </h3>
            </Link>

            {property.tagline && (
              <p className="text-xs text-[#596A61] line-clamp-1 sm:line-clamp-2 leading-relaxed font-light">
                {translatePropertyTagline(property.tagline, language)}
              </p>
            )}

            {/* Rating / Vetted Tag */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2">
                {property.averageRating && property.averageRating > 0 ? (
                  <>
                    <div className="flex items-center gap-1 text-xs font-bold text-[#173D32]">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{property.averageRating.toFixed(1)}</span>
                    </div>
                    <span className="text-xs text-[#596A61]">•</span>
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

              {property.distanceKm !== undefined && (
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-900 border border-emerald-200/80 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 shadow-2xs">
                  <Navigation className="w-2.5 h-2.5 text-emerald-700" />
                  <span>{property.distanceKm < 1 ? "< 1 km" : `${property.distanceKm.toFixed(1)} km`}</span>
                </span>
              )}
            </div>
          </div>

          {/* Amenities Micro-Tags */}
          {property.amenities && property.amenities.length > 0 && (
            <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-1 border-t border-[#D8DFD9]/60">
              {property.amenities.slice(0, 3).map((amenity, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-medium text-[#596A61] bg-[#F8F6F0] px-2 py-0.5 rounded-md border border-[#D8DFD9]/70 group-hover:border-[#173D32]/20 transition-colors"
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
          <div className="flex items-end justify-between pt-2.5 sm:pt-3 border-t border-[#D8DFD9]/70">
            <div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#596A61] block">
                {t.propertyCard.startingRate}
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-xl sm:text-2xl font-serif font-extrabold text-[#173D32] tracking-tight">
                  {formatPrice(property.startingPrice)}
                </span>
                <span className="text-xs text-[#596A61] font-medium">{t.propertyCard.perNight}</span>
              </div>
            </div>

            <Link
              href={stayUrl}
              className="btn-spring shimmer-hover px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-[#173D32] to-[#204e40] hover:from-[#204e40] hover:to-[#2d6655] text-white text-[11px] sm:text-xs font-bold transition-all duration-300 shadow-xs hover:shadow-md flex items-center gap-1 group/btn"
            >
              <span>{t.propertyCard.exploreStay}</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform duration-300" />
            </Link>
          </div>
        </div>
      </div>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} initialMode="login" />
    </>
  );
}
