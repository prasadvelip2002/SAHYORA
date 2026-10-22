"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PropertySummary } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { toggleSavedProperty } from "@/lib/api";
import { Star, MapPin, Zap, Heart, CheckCircle2, Sparkles, ArrowUpRight } from "lucide-react";
import AuthModal from "@/components/AuthModal";

interface PropertyCardProps {
  property: PropertySummary;
  isSavedInitial?: boolean;
}

export default function PropertyCard({ property, isSavedInitial = false }: PropertyCardProps) {
  const { formatPrice, t } = useLanguage();
  const { user } = useAuth();
  const [isSaved, setIsSaved] = useState(isSavedInitial);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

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
      <div className="group relative bg-white rounded-[26px] border border-sage-border/80 overflow-hidden shadow-[0_4px_20px_rgba(20,36,26,0.04)] hover:shadow-[0_20px_40px_-10px_rgba(20,36,26,0.12)] transition-all duration-300 flex flex-col luxury-card">
        {/* Image Container with Vignette */}
        <Link href={`/stays/${property.slug}`} className="relative aspect-[16/11] w-full overflow-hidden block bg-muted-sage/60">
          <img
            src={imageSrc}
            alt={property.name}
            className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700 ease-out"
            loading="lazy"
          />

          {/* Soft Bottom Vignette for text contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-80 group-hover:opacity-60 transition-opacity duration-300" />

          {/* Top Floating Glass Badges */}
          <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2 items-center z-10 max-w-[calc(100%-60px)]">
            <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-white/95 backdrop-blur-md text-forest-green shadow-sm">
              {property.categoryName}
            </span>

            {property.isInstantBookable && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/95 backdrop-blur-md text-white shadow-sm flex items-center gap-1">
                <Zap className="w-3 h-3 fill-current" />
                <span>Instant Book</span>
              </span>
            )}
          </div>

          {/* Wishlist Heart Toggle */}
          <button
            type="button"
            onClick={handleToggleSave}
            className="absolute top-3.5 right-3.5 p-2.5 rounded-full bg-white/90 backdrop-blur-md text-charcoal hover:text-red-500 shadow-md transition-all duration-200 hover:scale-110 active:scale-95 z-10"
            title={isSaved ? "Remove from wishlist" : "Save stay"}
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isSaved ? "fill-red-500 text-red-500" : ""
              }`}
            />
          </button>

          {/* Bottom Destination Tag on Image */}
          <div className="absolute bottom-3 left-3.5 flex items-center gap-1 text-white text-xs font-semibold drop-shadow-md">
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{property.destinationName}, Karnataka</span>
          </div>
        </Link>

        {/* Content Body */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            {/* Title & Arrow */}
            <div className="flex items-start justify-between gap-2">
              <Link href={`/stays/${property.slug}`} className="group-hover:text-forest-green transition-colors">
                <h3 className="text-base sm:text-lg font-serif font-bold text-charcoal leading-snug">
                  {property.name}
                </h3>
              </Link>
              <div className="p-1 rounded-full text-slate-muted group-hover:text-forest-green group-hover:bg-forest-green/5 transition shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>

            {property.tagline && (
              <p className="text-xs text-slate-muted line-clamp-1 font-normal">
                {property.tagline}
              </p>
            )}

            {/* Ratings & Reviews */}
            <div className="flex items-center gap-1.5 pt-0.5">
              {property.reviewCount > 0 ? (
                <>
                  <div className="flex items-center text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="text-xs font-bold text-charcoal ml-1">
                      {property.averageRating.toFixed(1)}
                    </span>
                  </div>
                  <span className="text-xs text-slate-muted font-normal">
                    ({property.reviewCount} verified stays)
                  </span>
                </>
              ) : (
                <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                  ✨ Verified Joida Host
                </span>
              )}
            </div>
          </div>

          {/* Amenities Micro-Tags */}
          {property.amenities && property.amenities.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-sage-border/40">
              {property.amenities.slice(0, 3).map((amenity, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-medium text-slate-muted bg-warm-ivory px-2 py-0.5 rounded-md border border-sage-border/60"
                >
                  {amenity}
                </span>
              ))}
              {property.amenities.length > 3 && (
                <span className="text-[10px] text-slate-muted self-center">
                  +{property.amenities.length - 3} more
                </span>
              )}
            </div>
          )}

          {/* Pricing & CTA */}
          <div className="flex items-end justify-between pt-3 border-t border-sage-border/50">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#55665D] block">
                Starting from
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-2xl font-serif font-black text-[#163A29]">
                  {formatPrice(property.startingPrice)}
                </span>
                <span className="text-xs text-[#55665D] font-medium">/ night</span>
              </div>
            </div>

            <Link
              href={`/stays/${property.slug}`}
              className="px-4 py-2 rounded-full bg-[#163A29] hover:bg-[#0E241A] text-white text-xs font-bold transition-all duration-200 shadow-xs hover:shadow-md hover:scale-102 flex items-center gap-1 group/btn"
            >
              <span>View Details</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} initialMode="login" />
    </>
  );
}
