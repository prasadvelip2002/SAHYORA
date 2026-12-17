"use client";

import React, { useEffect, useState, use, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getPropertyBySlug, calculateQuote, createBooking, submitEnquiry, toggleSavedProperty } from "@/lib/api";
import { PropertyDetail, AccommodationUnit, QuoteResponse } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { translateCategory, toKannadaDigits, translatePropertyName, translatePropertyTagline, translateAmenity, translateUnitName } from "@/lib/translations";
import { useAuth } from "@/context/AuthContext";
import AuthModal from "@/components/AuthModal";
import RazorpayModal from "@/components/RazorpayModal";
import nextDynamic from "next/dynamic";

const SanctuaryMap = nextDynamic(() => import("@/components/SanctuaryMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-80 rounded-3xl bg-emerald-950/10 animate-pulse flex flex-col items-center justify-center text-emerald-800 text-xs font-semibold">
      <span>Loading Sanctuary Location Map...</span>
    </div>
  ),
});
import { getNearbyLandmarks } from "@/lib/geoUtils";
import { buildGoogleMapsUrl, sanitizeWebsiteUrl } from "@/lib/externalLinks";
import {
  MapPin,
  Star,
  ShieldCheck,
  Zap,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  Heart,
  MessageSquare,
  Building2,
  Share2,
  Loader2,
  Check,
  BedDouble,
  Sparkles,
  TreePine,
  Coffee,
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  ExternalLink,
  Globe,
  Phone
} from "lucide-react";

export const dynamic = "force-dynamic";

interface GalleryImage {
  url: string;
  caption?: string;
}

function AutoSlidingSanctuaryGallery({
  images,
  propertyName,
  primaryViewLabel,
  isKn,
}: {
  images: GalleryImage[];
  propertyName: string;
  primaryViewLabel: string;
  isKn: boolean;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isAutoplay, setIsAutoplay] = useState(true);

  // Automatic slide rotation every 4 seconds
  useEffect(() => {
    if (!isAutoplay || images.length <= 1) return;
    const interval = setInterval(() => {
      if (!isHovered) {
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [images.length, isHovered, isAutoplay]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const currentItem = images[currentIndex] || images[0];
  const nextItem1 = images.length > 1 ? images[(currentIndex + 1) % images.length] : null;
  const nextItem2 = images.length > 2 ? images[(currentIndex + 2) % images.length] : null;

  if (images.length === 0) {
    return (
      <div className="rounded-[32px] overflow-hidden shadow-xl bg-warm-sand/50 p-2.5 border border-white/60">
        <div className="aspect-[16/7] rounded-[26px] bg-forest-green/10 border border-dashed border-sage-border flex flex-col items-center justify-center text-center p-8 gap-2">
          <MapPin className="w-8 h-8 text-forest-green/50" />
          <p className="text-sm font-serif font-bold text-forest-green">{propertyName}</p>
          <p className="text-xs text-slate-muted">
            {isKn ? "ಮಾಲೀಕರು ಫೋಟೋಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡುತ್ತಿದ್ದಾರೆ" : "Host property photos pending upload"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-[32px] overflow-hidden shadow-xl bg-warm-sand/50 p-2.5 border border-white/60 select-none"
    >
      {/* 1. Primary Full-Featured Auto-Transitioning Frame */}
      <div className={`${images.length === 1 ? "md:col-span-3" : "md:col-span-2"} aspect-[16/10] relative overflow-hidden rounded-[26px] bg-stone-950 group/gallery`}>
        
        {/* Cinematic Crossfade Transition Stack (No Sliding) */}
        <div className="relative w-full h-full overflow-hidden">
          {images.map((img, idx) => {
            const isActive = currentIndex === idx;
            return (
              <div
                key={idx}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  isActive
                    ? "opacity-100 z-[1] pointer-events-auto"
                    : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                <img
                  src={img.url}
                  alt={img.caption || `${propertyName} - View ${idx + 1}`}
                  className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
                    isActive ? "scale-105" : "scale-100"
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Ambient Gradient Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />

        {/* Manual Arrow Buttons */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous Photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-[#173D32] text-white flex items-center justify-center backdrop-blur-md transition-all opacity-0 group-hover/gallery:opacity-100 shadow-lg cursor-pointer z-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next Photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-[#173D32] text-white flex items-center justify-center backdrop-blur-md transition-all opacity-0 group-hover/gallery:opacity-100 shadow-lg cursor-pointer z-10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Top Controls Bar: Counter Badge & Play/Pause */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-none">
          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1 rounded-full text-white text-[11px] font-mono font-bold bg-black/60 backdrop-blur-md border border-white/20 shadow-sm">
              {isKn ? `${toKannadaDigits(currentIndex + 1)} / ${toKannadaDigits(images.length)}` : `${currentIndex + 1} / ${images.length}`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsAutoplay((prev) => !prev)}
            aria-label={isAutoplay ? "Pause Slideshow" : "Play Slideshow"}
            className="w-8 h-8 rounded-full bg-black/60 hover:bg-[#173D32] text-white flex items-center justify-center backdrop-blur-md border border-white/20 shadow-sm pointer-events-auto cursor-pointer transition-colors"
          >
            {isAutoplay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Bottom Bar: Image Caption & Progress Dots */}
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between z-10 pointer-events-none">
          <div className="bg-[#173D32]/85 backdrop-blur-md px-4 py-1.5 rounded-full text-white text-xs font-serif font-bold border border-white/20 shadow-md max-w-[70%] truncate">
            {currentItem.caption || primaryViewLabel}
          </div>

          {/* Interactive Slide Dots */}
          {images.length > 1 && (
            <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md px-2 py-1 rounded-full border border-white/20 pointer-events-auto">
              {images.map((_, dotIdx) => (
                <button
                  key={dotIdx}
                  type="button"
                  onClick={() => setCurrentIndex(dotIdx)}
                  aria-label={`Jump to photo ${dotIdx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    currentIndex === dotIdx ? "w-5 bg-[#65E6B5]" : "w-1.5 bg-white/50 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. Secondary Stacked Interactive Frames on the Right */}
      {nextItem1 && (
      <div className={`hidden md:grid ${nextItem2 ? "grid-rows-2" : "grid-rows-1"} gap-4`}>
        {/* Next Slide 1 */}
        <div
          onClick={() => setCurrentIndex((prev) => (prev + 1) % images.length)}
          className={`relative ${nextItem2 ? "aspect-[16/10]" : "h-full"} overflow-hidden rounded-[26px] bg-stone-900 group/sec cursor-pointer border border-white/30 shadow-sm`}
        >
          <img
            key={nextItem1.url}
            src={nextItem1.url}
            alt={nextItem1.caption || `${propertyName} Preview`}
            className="w-full h-full object-cover group-hover/sec:scale-106 transition-all duration-1000 ease-in-out animate-in fade-in"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
          
          <div className="absolute top-3 right-3 opacity-0 group-hover/sec:opacity-100 transition-opacity bg-black/60 backdrop-blur-md text-[#65E6B5] px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-white/20">
            {isKn ? "ವೀಕ್ಷಿಸಲು ಕ್ಲಿಕ್ ಮಾಡಿ" : "Click to view"}
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <span className="bg-[#173D32]/85 backdrop-blur-md px-3 py-1 rounded-full text-white text-[11px] font-medium border border-white/20 truncate max-w-[85%]">
              {nextItem1.caption || (isKn ? "ಮುಂದಿನ ನೋಟ" : "Next in tour")}
            </span>
          </div>
        </div>

        {/* Next Slide 2 */}
        {nextItem2 && (
        <div
          onClick={() => setCurrentIndex((prev) => (prev + 2) % images.length)}
          className="relative aspect-[16/10] overflow-hidden rounded-[26px] bg-stone-900 group/sec cursor-pointer border border-white/30 shadow-sm"
        >
          <img
            key={nextItem2.url}
            src={nextItem2.url}
            alt={nextItem2.caption || `${propertyName} Preview`}
            className="w-full h-full object-cover group-hover/sec:scale-106 transition-all duration-1000 ease-in-out animate-in fade-in"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />

          <div className="absolute top-3 right-3 opacity-0 group-hover/sec:opacity-100 transition-opacity bg-black/60 backdrop-blur-md text-[#65E6B5] px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-white/20">
            {isKn ? "ವೀಕ್ಷಿಸಲು ಕ್ಲಿಕ್ ಮಾಡಿ" : "Click to view"}
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <span className="bg-[#173D32]/85 backdrop-blur-md px-3 py-1 rounded-full text-white text-[11px] font-medium border border-white/20 truncate max-w-[85%]">
              {nextItem2.caption || (isKn ? "ಮುಂದಿನ ನೋಟ" : "Next in tour")}
            </span>
          </div>
        </div>
        )}
      </div>
      )}
    </div>
  );
}

export default function PropertyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { formatPrice, formatNumber, t, language } = useLanguage();
  const { user } = useAuth();

  const urlGuests = Number(searchParams?.get("guests"));
  const urlCheckIn = searchParams?.get("checkIn");
  const urlCheckOut = searchParams?.get("checkOut");

  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking Form State
  const [selectedUnit, setSelectedUnit] = useState<AccommodationUnit | null>(null);
  const [checkIn, setCheckIn] = useState<string>(urlCheckIn || "");
  const [checkOut, setCheckOut] = useState<string>(urlCheckOut || "");
  const [guests, setGuests] = useState<number>(urlGuests >= 1 ? urlGuests : 2);
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [isCalculatingQuote, setIsCalculatingQuote] = useState(false);
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Enquiry Modal State
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [enquiryMessage, setEnquiryMessage] = useState("");
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  // Razorpay Checkout Modal State
  const [activePendingBooking, setActivePendingBooking] = useState<{
    id: string;
    bookingReference: string;
    propertyName: string;
    checkInDate: string;
    checkOutDate: string;
    guests: number;
    totalAmount: number;
  } | null>(null);

  // Initialize dates to tomorrow & 3 days later if not in params
  useEffect(() => {
    if (urlCheckIn && urlCheckOut) {
      setCheckIn(urlCheckIn);
      setCheckOut(urlCheckOut);
      return;
    }
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 2);

    if (!checkIn) setCheckIn(tomorrow.toISOString().split("T")[0]);
    if (!checkOut) setCheckOut(dayAfter.toISOString().split("T")[0]);
    if (urlGuests >= 1) setGuests(urlGuests);
  }, [urlCheckIn, urlCheckOut, urlGuests]);

  // Fetch property
  useEffect(() => {
    async function loadProperty() {
      setLoading(true);
      try {
        const data = await getPropertyBySlug(resolvedParams.slug);
        setProperty(data);
        if (data.units.length > 0) {
          setSelectedUnit(data.units[0]);
        }
      } catch (err: any) {
        setError(err.message || "Failed to load stay details.");
      } finally {
        setLoading(false);
      }
    }
    loadProperty();
  }, [resolvedParams.slug]);

  // Recalculate quote whenever unit or dates change
  useEffect(() => {
    if (!property || !selectedUnit || !checkIn || !checkOut) return;

    if (new Date(checkOut) <= new Date(checkIn)) {
      setQuote(null);
      return;
    }

    setIsCalculatingQuote(true);
    calculateQuote({
      propertyId: property.id,
      unitId: selectedUnit.id,
      checkIn,
      checkOut,
      guests,
    })
      .then((res) => {
        setQuote(res);
      })
      .catch((err) => {
        console.error("Quote error", err);
        setQuote(null);
      })
      .finally(() => {
        setIsCalculatingQuote(false);
      });
  }, [property, selectedUnit, checkIn, checkOut, guests]);

  // Real multi-image sanctuary gallery (never pads with unrelated stock images)
  const allImages = useMemo(() => {
    if (!property || !property.images || property.images.length === 0) return [];
    const sorted = [...property.images].sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0));
    return sorted.map((img) => ({
      url: img.imageUrl,
      caption: img.caption || property.name,
    }));
  }, [property]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    if (!property || !selectedUnit) return;

    setIsBookingSubmitting(true);
    try {
      let activeQuote = quote;
      if (!activeQuote) {
        activeQuote = await calculateQuote({
          propertyId: property.id,
          unitId: selectedUnit.id,
          checkIn,
          checkOut,
          guests,
        });
        setQuote(activeQuote);
      }

      const booking = await createBooking({
        propertyId: property.id,
        unitId: selectedUnit.id,
        checkIn,
        checkOut,
        guests,
        primaryGuestName: user.fullName,
        primaryGuestEmail: user.email,
        primaryGuestPhone: user.phoneNumber || "+91 99000 00000",
        specialRequests: "Booked via AAVORA Web",
      });

      // Open authentic Razorpay checkout gateway
      setActivePendingBooking({
        id: booking.id,
        bookingReference: booking.bookingReference,
        propertyName: property.name,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guests,
        totalAmount: activeQuote.totalPayable,
      });
    } catch (err: any) {
      alert(err.message || "Unable to complete reservation.");
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    if (!property) return;

    try {
      await submitEnquiry({
        propertyId: property.id,
        checkIn,
        checkOut,
        guests,
        message: enquiryMessage,
      });
      setEnquirySuccess(true);
      setTimeout(() => {
        setIsEnquiryModalOpen(false);
        setEnquirySuccess(false);
        setEnquiryMessage("");
      }, 2500);
    } catch (err: any) {
      alert(err.message || "Failed to send enquiry.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <Loader2 className="w-10 h-10 animate-spin text-forest-green mx-auto mb-4" />
        <p className="text-xs font-semibold text-slate-muted">Loading sanctuary details & authentic rates...</p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <div className="w-16 h-16 rounded-3xl bg-rose-500/10 text-rose-700 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-serif font-black text-forest-green mb-2">Sanctuary Unavailable</h2>
        <p className="text-xs text-slate-muted mb-6">{error || "Property not found."}</p>
        <button
          onClick={() => router.push("/explore")}
          className="px-6 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark transition shadow-md"
        >
          Explore Other Stays
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-ivory pt-4 sm:pt-10 pb-28 sm:pb-16 px-3 sm:px-6 lg:px-8 w-full">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* 1. Header Information & Editorial Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-sage-border/60">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-forest-green/10 text-forest-green border border-forest-green/15 uppercase tracking-wider">
                {translateCategory(property.categoryName, language)}
              </span>
              {property.isInstantBookable && (
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-900 flex items-center gap-1.5 border border-amber-500/25">
                  <Zap className="w-3.5 h-3.5 fill-current text-amber-600" />
                  <span>{t.stays.instantBook}</span>
                </span>
              )}
              <span className="text-xs text-slate-muted font-medium">
                {t.propertyCard.inPersonVetted} • <strong className="text-forest-green font-bold">{property.organizationName}</strong>
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-serif font-black text-forest-green tracking-tight leading-tight">
              {translatePropertyName(property.name, language)}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-muted font-medium">
              <div className="flex items-center gap-1.5 text-forest-green font-semibold">
                <MapPin className="w-4 h-4 shrink-0 text-emerald-700" />
                <span>{property.addressLine}</span>
              </div>

              {property.reviewCount > 0 ? (
                <div className="flex items-center gap-1.5 text-charcoal font-bold">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>{formatNumber(property.averageRating.toFixed(1))}</span>
                  <span className="text-slate-muted font-normal">
                    ({t.propertyCard.verifiedReviews(property.reviewCount)})
                  </span>
                </div>
              ) : (
                <span className="bg-emerald-500/10 text-emerald-800 px-3 py-0.5 rounded-full text-xs font-bold border border-emerald-500/20">
                  {t.stayDetail.verifiedBadge}
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsEnquiryModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-sage-border bg-white text-xs font-bold text-forest-green hover:bg-forest-green/5 transition shadow-xs"
            >
              <MessageSquare className="w-4 h-4 text-emerald-700" />
              <span>{t.stayDetail.directInquiry}</span>
            </button>
          </div>
        </div>

        {/* 2. Photo Gallery Showcase with Automatic Sliding Transitions */}
        <AutoSlidingSanctuaryGallery
          images={allImages}
          propertyName={translatePropertyName(property.name, language)}
          primaryViewLabel={t.stayDetail.primaryView}
          isKn={language === "kn"}
        />

        {/* 3. Main Details & Sticky Booking Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Left Column: Details, Units, Policies, Reviews */}
          <div className="lg:col-span-2 space-y-10">
            
            {/* Tagline & Description */}
            <div className="glass-panel p-8 rounded-[32px] space-y-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 bg-forest-green/10 px-3 py-1 rounded-full inline-block">
                {t.stayDetail.atmosphereHeritage}
              </span>
              <h2 className="text-2xl font-serif font-black text-forest-green">
                {t.stayDetail.aboutTitle}
              </h2>
              {property.tagline && (
                <p className="text-base font-serif italic text-forest-green/90 border-l-2 border-emerald-600 pl-4 py-1">
                  "{translatePropertyTagline(property.tagline, language)}"
                </p>
              )}
              <p className="text-xs sm:text-sm text-slate-muted leading-relaxed whitespace-pre-line font-light">
                {property.description}
              </p>
            </div>

            {/* Amenities Grid */}
            <div className="glass-panel p-8 rounded-[32px] space-y-4">
              <h2 className="text-xl font-serif font-bold text-forest-green">
                {t.stayDetail.amenitiesTitle}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/80 border border-sage-border/80 text-xs font-semibold text-charcoal shadow-2xs"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{translateAmenity(amenity, language)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Accommodation Units Selection */}
            <div className="glass-panel p-8 rounded-[32px] space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-serif font-bold text-forest-green">
                    {t.stayDetail.selectAccommodation}
                  </h2>
                  <p className="text-xs text-slate-muted">
                    {t.stayDetail.availableUnits(property.units.length)}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {property.units.map((unit) => {
                  const isSelected = selectedUnit?.id === unit.id;
                  return (
                    <div
                      key={unit.id}
                      onClick={() => setSelectedUnit(unit)}
                      className={`p-6 rounded-[28px] border-2 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isSelected
                          ? "border-forest-green bg-forest-green/5 shadow-md"
                          : "border-sage-border/70 bg-white/70 hover:border-forest-green/40 hover:bg-white"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5">
                          <h4 className="text-lg font-serif font-black text-forest-green">{translateUnitName(unit.name, language)}</h4>
                          {isSelected && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-forest-green text-white">
                              ✓
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-muted font-medium">
                          <span className="flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5 text-forest-green" />
                            {unit.bedConfiguration}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-forest-green" />
                            {t.stayDetail.travelerOption(unit.maxGuests)}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {unit.amenities.map((a) => (
                            <span key={a} className="text-[10px] font-semibold bg-white px-2.5 py-0.5 rounded-full border border-sage-border text-slate-muted">
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="text-left sm:text-right shrink-0">
                        <span className="text-2xl font-serif font-black text-forest-green block">
                          {formatPrice(unit.baseNightlyRate)}
                        </span>
                        <span className="text-[11px] text-slate-muted font-medium">{t.stayDetail.perNightTax}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Location, Google Maps & Official Resort Website */}
            <div className="glass-panel p-8 rounded-[32px] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-serif font-bold text-forest-green">
                    Location &amp; Official Links
                  </h2>
                  <p className="text-xs text-slate-muted">{property.addressLine}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {(() => {
                    const mapsUrl = buildGoogleMapsUrl(
                      property.latitude,
                      property.longitude,
                      property.googleMapsUri
                    );
                    const websiteUrl = sanitizeWebsiteUrl(property.officialWebsiteUrl);
                    return (
                      <>
                        {mapsUrl ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark transition shadow-xs"
                          >
                            <MapPin className="w-3.5 h-3.5 text-emerald-300" />
                            <span>Open in Google Maps</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-xs text-slate-muted">
                            Location coordinates unavailable
                          </span>
                        )}
                        {websiteUrl && (
                          <a
                            href={websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-sage-border text-xs font-bold text-forest-green hover:bg-forest-green/5 transition shadow-xs"
                          >
                            <Globe className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Official Resort Website</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {property.contactPhone && property.contactPhone.trim().length > 0 && (
                          <a
                            href={`tel:${property.contactPhone.replace(/[^+\d]/g, "")}`}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-sage-border text-xs font-bold text-forest-green hover:bg-forest-green/5 transition shadow-xs"
                          >
                            <Phone className="w-3.5 h-3.5 text-emerald-700" />
                            <span>{property.contactPhone}</span>
                          </a>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>

              {property.latitude && property.longitude ? (
                <div className="w-full h-72 rounded-2xl overflow-hidden border border-sage-border/70">
                  <SanctuaryMap
                    properties={[
                      {
                        id: property.id,
                        name: property.name,
                        slug: property.slug,
                        tagline: property.tagline,
                        categoryName: property.categoryName,
                        categorySlug: property.categoryName.toLowerCase(),
                        destinationName: property.destinationName,
                        destinationSlug: property.destinationName.toLowerCase(),
                        addressLine: property.addressLine,
                        primaryImageUrl: property.images[0]?.imageUrl,
                        startingPrice: selectedUnit?.baseNightlyRate || 3500,
                        averageRating: property.averageRating,
                        reviewCount: property.reviewCount,
                        isInstantBookable: property.isInstantBookable,
                        amenities: property.amenities,
                        latitude: property.latitude,
                        longitude: property.longitude,
                      },
                    ]}
                  />
                </div>
              ) : null}
            </div>

            {/* House Rules & Policies */}
            <div className="glass-panel p-8 rounded-[32px] space-y-6">
              <h2 className="text-xl font-serif font-bold text-forest-green">
                {t.stayDetail.policiesTitle}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-white/80 border border-sage-border/80 flex items-start gap-3">
                  <Clock className="w-4 h-4 text-forest-green shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-forest-green block font-serif font-bold text-sm">{t.stayDetail.arrivalDeparture}</strong>
                    <span className="text-slate-muted">{t.stayDetail.checkInTime}: {property.checkInTime} • {t.stayDetail.checkOutTime}: {property.checkOutTime}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/80 border border-sage-border/80 flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-forest-green shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-forest-green block font-serif font-bold text-sm">{t.stayDetail.cancellationProtocol}</strong>
                    <span className="text-slate-muted">{property.cancellationPolicy}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-sage-border/60 text-xs text-slate-muted">
                <strong className="text-charcoal block font-bold mb-1">{t.stayDetail.ecoGuidelines}</strong>
                <p>{property.houseRules}</p>
              </div>
            </div>

            {/* Verified Guest Reviews */}
            <div className="glass-panel p-8 rounded-[32px] space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-serif font-bold text-forest-green">
                    {t.stayDetail.guestReviewsTitle}
                  </h2>
                  <p className="text-xs text-slate-muted">
                    {t.stayDetail.guestReviewsSubtitle}
                  </p>
                </div>
                {property.reviewCount > 0 && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-900">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{formatNumber(property.averageRating.toFixed(1))} / {formatNumber("5.0")}</span>
                  </div>
                )}
              </div>

              {property.reviews.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white/80 border border-sage-border/80 text-xs text-slate-muted text-center">
                  {t.stayDetail.noReviewsYet}
                </div>
              ) : (
                <div className="space-y-4">
                  {property.reviews.map((rev) => (
                    <div key={rev.id} className="p-5 rounded-2xl bg-white/90 border border-sage-border/80 space-y-2 shadow-2xs hover-lift-luxury transition-all">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-charcoal">{rev.customerName}</span>
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{formatNumber(rev.rating + ".0")}</span>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm font-serif italic text-slate-muted leading-relaxed">
                        "{rev.comment}"
                      </p>
                      {rev.ownerResponse && (
                        <div className="mt-3 p-3 rounded-xl bg-forest-green/5 border-l-2 border-forest-green text-xs text-forest-green">
                          <strong className="block font-bold">{t.stayDetail.hostResponse}</strong>
                          <span className="text-slate-muted">{rev.ownerResponse}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right Column / Mobile Booking Section: Interactive Booking Widget */}
          <div className="w-full lg:w-96 shrink-0 mt-8 lg:mt-0">
            <div className="lg:sticky lg:top-28 glass-panel p-5 sm:p-7 rounded-[32px] shadow-2xl border border-white/80 space-y-5 sm:space-y-6">
              
              <div className="flex items-baseline justify-between pb-4 border-b border-sage-border/60">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-serif font-black text-forest-green">
                      {formatPrice(quote ? quote.basePricePerNight : (selectedUnit?.baseNightlyRate || 0))}
                    </span>
                    <span className="text-xs text-slate-muted font-medium">{t.stayDetail.perNight}</span>
                  </div>
                  {guests === 1 && (
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-500/15 border border-emerald-500/20 px-2 py-0.5 rounded-full inline-block w-fit">
                      {language === "kn" ? "ಏಕವ್ಯಕ್ತಿ ರಿಯಾಯಿತಿ -೧೫%" : "15% Single Occupancy Savings"}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                  {t.stayDetail.directRate}
                </span>
              </div>

              {/* Stay Dates Picker */}
              <div className="grid grid-cols-2 gap-3 p-2 rounded-2xl bg-warm-sand/50 border border-sage-border/70">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1 px-1">
                    {t.stayDetail.checkInLabel}
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-sage-border bg-white text-xs font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1 px-1">
                    {t.stayDetail.checkOutLabel}
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-sage-border bg-white text-xs font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  />
                </div>
              </div>

              {/* Guests Selector */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1">
                  {t.stayDetail.travelersLabel}
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-sage-border bg-white text-xs font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                >
                  {Array.from({ length: selectedUnit?.maxGuests || 4 }, (_, i) => i + 1).map((g) => (
                    <option key={g} value={g}>
                      {t.stayDetail.travelerOption(g)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Real-time Server Quote Breakdown */}
              {isCalculatingQuote ? (
                <div className="py-4 text-center text-xs text-slate-muted flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-forest-green" />
                  <span>{t.stayDetail.verifyingInventory}</span>
                </div>
              ) : quote ? (
                <div className="p-4 rounded-2xl bg-warm-sand/40 border border-sage-border/60 space-y-2.5 text-xs">
                  <div className="flex justify-between text-slate-muted">
                    <span>
                      {formatPrice(quote.basePricePerNight)} × {formatNumber(quote.totalNights)} {t.booking.nights} ({formatNumber(guests)} {guests === 1 ? (language === "kn" ? "ಅತಿಥಿ" : "Guest") : (language === "kn" ? "ಅತಿಥಿಗಳು" : "Guests")})
                    </span>
                    <span className="font-semibold text-charcoal">{formatPrice(quote.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-muted">
                    <span>{language === "kn" ? "ತೆರಿಗೆಗಳು ಮತ್ತು ಆತಿಥ್ಯ ಶುಲ್ಕಗಳು" : "Taxes & Hospitality Charges"}</span>
                    <span className="font-semibold text-charcoal">{formatPrice((quote.taxAmount || 0) + (quote.feesAmount || 0))}</span>
                  </div>
                  <div className="pt-2 border-t border-sage-border flex justify-between text-base font-serif font-black text-forest-green">
                    <span>{t.stayDetail.totalPayable}</span>
                    <span>{formatPrice(quote.totalPayable)}</span>
                  </div>
                </div>
              ) : null}

              {/* Action Buttons */}
              <form onSubmit={handleBookingSubmit} className="space-y-3">
                <button
                  type="submit"
                  disabled={isBookingSubmitting}
                  className="w-full py-4 px-4 bg-gradient-to-r from-forest-green via-forest-light to-forest-green hover:from-forest-dark hover:to-forest-dark text-white font-serif font-bold text-sm rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 btn-spring shimmer-hover cursor-pointer"
                >
                  {isBookingSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t.stayDetail.lockingInventory}</span>
                    </>
                  ) : property.isInstantBookable ? (
                    <>
                      <Zap className="w-4 h-4 fill-current text-amber-300" />
                      <span>{t.stayDetail.reserveInstantly}</span>
                    </>
                  ) : (
                    <span>{t.stayDetail.requestReservation}</span>
                  )}
                </button>

                <p className="text-[10px] text-slate-muted text-center flex items-center justify-center gap-1 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  {t.stayDetail.concurrencyNotice}
                </p>
              </form>
            </div>
          </div>

        </div>

        {/* Sticky Mobile Bottom CTA Bar */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-sage-border px-4 py-3 flex items-center justify-between shadow-[0_-8px_30px_rgba(23,61,50,0.15)] pb-safe">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-serif font-black text-forest-green block">
                {formatPrice(quote?.totalPayable || selectedUnit?.baseNightlyRate || 0)}
              </span>
              <span className="text-[10px] text-slate-muted font-normal">
                {quote ? t.stayDetail.nightsTotal(quote.totalNights) : t.stayDetail.perNight}
              </span>
            </div>
            <span className="text-[10px] text-emerald-800 font-bold block">
              {checkIn && checkOut ? `${checkIn.slice(5)} to ${checkOut.slice(5)}` : "Instant Confirmation"} • {guests} {guests === 1 ? "Guest" : "Guests"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleBookingSubmit}
            disabled={isBookingSubmitting}
            className="px-5 py-2.5 bg-gradient-to-r from-forest-green via-forest-light to-forest-green hover:from-forest-dark hover:to-forest-dark text-white font-serif font-bold text-xs rounded-full shadow-md flex items-center gap-1.5 cursor-pointer btn-spring"
          >
            {isBookingSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{t.stayDetail.lockingInventory}</span>
              </>
            ) : property.isInstantBookable ? (
              <>
                <Zap className="w-3.5 h-3.5 fill-current text-amber-300" />
                <span>{t.stayDetail.reserveInstantly}</span>
              </>
            ) : (
              <span>{t.stayDetail.requestReservation}</span>
            )}
          </button>
        </div>

        {/* Direct Host Enquiry Modal */}
        {isEnquiryModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/40 backdrop-blur-md">
            <div className="glass-panel bg-white/95 rounded-[32px] p-7 max-w-md w-full shadow-2xl border border-white/80 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-sage-border/60">
                <h3 className="text-lg font-serif font-bold text-forest-green">
                  {t.stayDetail.inquiryModalTitle(property.organizationName)}
                </h3>
                <button
                  onClick={() => setIsEnquiryModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-muted hover:bg-forest-green/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-muted mt-2 mb-4">
                {t.stayDetail.inquiryModalDesc}
              </p>

              {enquirySuccess ? (
                <div className="p-4 bg-emerald-500/10 text-emerald-900 rounded-2xl text-xs font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>{t.stayDetail.inquirySuccessMsg}</span>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-4">
                  <textarea
                    required
                    rows={4}
                    value={enquiryMessage}
                    onChange={(e) => setEnquiryMessage(e.target.value)}
                    placeholder={t.stayDetail.inquiryPlaceholder}
                    className="w-full p-3.5 rounded-2xl border border-sage-border text-xs font-medium bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  />
                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEnquiryModalOpen(false)}
                      className="px-4 py-2 text-xs font-bold text-slate-muted hover:bg-forest-green/5 rounded-full"
                    >
                      {t.stayDetail.cancel}
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-forest-green text-white text-xs font-bold rounded-full shadow-md hover:bg-forest-dark transition"
                    >
                      {t.stayDetail.sendInquiry}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {isAuthOpen && <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />}

        {activePendingBooking && (
          <RazorpayModal
            isOpen={!!activePendingBooking}
            booking={activePendingBooking}
            onClose={() => {
              const ref = activePendingBooking.bookingReference;
              setActivePendingBooking(null);
              router.push(`/bookings/${ref}`);
            }}
            onSuccess={(updatedBooking) => {
              const ref = updatedBooking.bookingReference || activePendingBooking.bookingReference;
              setActivePendingBooking(null);
              router.push(`/bookings/${ref}?success=true`);
            }}
          />
        )}
      </div>
    </div>
  );
}
