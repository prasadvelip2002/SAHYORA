"use client";

import React, { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { getPropertyBySlug, calculateQuote, createBooking, submitEnquiry, toggleSavedProperty } from "@/lib/api";
import { PropertyDetail, AccommodationUnit, QuoteResponse } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import AuthModal from "@/components/AuthModal";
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
  X
} from "lucide-react";

export const dynamic = "force-dynamic";

export default function PropertyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { formatPrice, t } = useLanguage();
  const { user } = useAuth();

  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking Form State
  const [selectedUnit, setSelectedUnit] = useState<AccommodationUnit | null>(null);
  const [checkIn, setCheckIn] = useState<string>("");
  const [checkOut, setCheckOut] = useState<string>("");
  const [guests, setGuests] = useState<number>(2);
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [isCalculatingQuote, setIsCalculatingQuote] = useState(false);
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Enquiry Modal State
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [enquiryMessage, setEnquiryMessage] = useState("");
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  // Initialize dates to tomorrow & 3 days later
  useEffect(() => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 2);

    setCheckIn(tomorrow.toISOString().split("T")[0]);
    setCheckOut(dayAfter.toISOString().split("T")[0]);
  }, []);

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

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    if (!property || !selectedUnit || !quote) return;

    setIsBookingSubmitting(true);
    try {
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

      router.push(`/bookings/${booking.bookingReference}?success=true`);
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

  const primaryImage =
    property.images.find((i) => i.isPrimary)?.imageUrl ||
    property.images[0]?.imageUrl ||
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80";

  return (
    <div className="min-h-screen bg-warm-ivory pt-4 sm:pt-10 pb-28 sm:pb-16 px-3 sm:px-6 lg:px-8 w-full">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* 1. Header Information & Editorial Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-sage-border/60">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-forest-green/10 text-forest-green border border-forest-green/15 uppercase tracking-wider">
                {property.categoryName}
              </span>
              {property.isInstantBookable && (
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-900 flex items-center gap-1.5 border border-amber-500/25">
                  <Zap className="w-3.5 h-3.5 fill-current text-amber-600" />
                  <span>Instant Confirmation</span>
                </span>
              )}
              <span className="text-xs text-slate-muted font-medium">
                Hosted by <strong className="text-forest-green font-bold">{property.organizationName}</strong>
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-serif font-black text-forest-green tracking-tight leading-tight">
              {property.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-muted font-medium">
              <div className="flex items-center gap-1.5 text-forest-green font-semibold">
                <MapPin className="w-4 h-4 shrink-0 text-emerald-700" />
                <span>{property.addressLine}</span>
              </div>

              {property.reviewCount > 0 ? (
                <div className="flex items-center gap-1.5 text-charcoal font-bold">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>{property.averageRating.toFixed(1)}</span>
                  <span className="text-slate-muted font-normal">
                    ({property.reviewCount} verified {property.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </div>
              ) : (
                <span className="bg-emerald-500/10 text-emerald-800 px-3 py-0.5 rounded-full text-xs font-bold border border-emerald-500/20">
                  ✨ Verified Western Ghats Sanctuary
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
              <span>Direct Host Inquiry</span>
            </button>
          </div>
        </div>

        {/* 2. Photo Gallery Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-[32px] overflow-hidden shadow-lg bg-warm-sand/50 p-2 border border-white/60">
          <div className="md:col-span-2 aspect-16/10 relative overflow-hidden rounded-[26px]">
            <img
              src={primaryImage}
              alt={property.name}
              className="w-full h-full object-cover hover:scale-103 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/40 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-4 bg-forest-deep/70 backdrop-blur-md px-3.5 py-1.5 rounded-full text-white text-xs font-serif font-bold border border-white/20">
              Primary Sanctuary View
            </div>
          </div>
          <div className="hidden md:grid grid-rows-2 gap-4">
            {property.images.slice(1, 3).map((img, idx) => (
              <div key={idx} className="relative aspect-16/10 overflow-hidden rounded-[26px]">
                <img
                  src={img.imageUrl}
                  alt={img.caption || property.name}
                  className="w-full h-full object-cover hover:scale-103 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/30 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-3 bg-forest-deep/70 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-[11px] font-medium border border-white/20">
                  {img.caption || `View ${idx + 2}`}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Main Details & Sticky Booking Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Left Column: Details, Units, Policies, Reviews */}
          <div className="lg:col-span-2 space-y-10">
            
            {/* Tagline & Description */}
            <div className="glass-panel p-8 rounded-[32px] space-y-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 bg-forest-green/10 px-3 py-1 rounded-full inline-block">
                Atmosphere & Heritage
              </span>
              <h2 className="text-2xl font-serif font-black text-forest-green">
                About this Sanctuary
              </h2>
              {property.tagline && (
                <p className="text-base font-serif italic text-forest-green/90 border-l-2 border-emerald-600 pl-4 py-1">
                  "{property.tagline}"
                </p>
              )}
              <p className="text-xs sm:text-sm text-slate-muted leading-relaxed whitespace-pre-line font-light">
                {property.description}
              </p>
            </div>

            {/* Amenities Grid */}
            <div className="glass-panel p-8 rounded-[32px] space-y-4">
              <h2 className="text-xl font-serif font-bold text-forest-green">
                Sanctuary Amenities & Forest Experiences
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/80 border border-sage-border/80 text-xs font-semibold text-charcoal shadow-2xs"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Accommodation Units Selection */}
            <div className="glass-panel p-8 rounded-[32px] space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-serif font-bold text-forest-green">
                    Select Your Accommodation
                  </h2>
                  <p className="text-xs text-slate-muted">
                    {property.units.length} distinct {property.units.length === 1 ? "cottage/suite" : "cottages/suites"} available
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
                          <h4 className="text-lg font-serif font-black text-forest-green">{unit.name}</h4>
                          {isSelected && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-forest-green text-white">
                              Selected Option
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
                            Up to {unit.maxGuests} guests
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
                        <span className="text-[11px] text-slate-muted font-medium">per night + tax</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* House Rules & Policies */}
            <div className="glass-panel p-8 rounded-[32px] space-y-6">
              <h2 className="text-xl font-serif font-bold text-forest-green">
                Sanctuary Policies & Check-in Advisory
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-white/80 border border-sage-border/80 flex items-start gap-3">
                  <Clock className="w-4 h-4 text-forest-green shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-forest-green block font-serif font-bold text-sm">Arrival & Departure</strong>
                    <span className="text-slate-muted">Check-in: {property.checkInTime} • Check-out: {property.checkOutTime}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/80 border border-sage-border/80 flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-forest-green shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-forest-green block font-serif font-bold text-sm">Cancellation Protocol</strong>
                    <span className="text-slate-muted">{property.cancellationPolicy}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-sage-border/60 text-xs text-slate-muted">
                <strong className="text-charcoal block font-bold mb-1">Eco-Zone Guidelines</strong>
                <p>{property.houseRules}</p>
              </div>
            </div>

            {/* Verified Guest Reviews */}
            <div className="glass-panel p-8 rounded-[32px] space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-serif font-bold text-forest-green">
                    Guest Memories & Reviews
                  </h2>
                  <p className="text-xs text-slate-muted">
                    Verified stays from travelers across Karnataka & India
                  </p>
                </div>
                {property.reviewCount > 0 && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-900">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{property.averageRating.toFixed(1)} / 5.0</span>
                  </div>
                )}
              </div>

              {property.reviews.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white/80 border border-sage-border/80 text-xs text-slate-muted text-center">
                  No guest reviews recorded yet for this sanctuary. Be one of the first travelers to discover it!
                </div>
              ) : (
                <div className="space-y-4">
                  {property.reviews.map((rev) => (
                    <div key={rev.id} className="p-5 rounded-2xl bg-white/90 border border-sage-border/80 space-y-2 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-charcoal">{rev.customerName}</span>
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{rev.rating}.0</span>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm font-serif italic text-slate-muted leading-relaxed">
                        "{rev.comment}"
                      </p>
                      {rev.ownerResponse && (
                        <div className="mt-3 p-3 rounded-xl bg-forest-green/5 border-l-2 border-forest-green text-xs text-forest-green">
                          <strong className="block font-bold">Host Response:</strong>
                          <span className="text-slate-muted">{rev.ownerResponse}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Floating Interactive Booking Widget */}
          <div className="hidden lg:block">
            <div className="sticky top-28 glass-panel p-7 rounded-[32px] shadow-2xl border border-white/80 space-y-6">
              
              <div className="flex items-baseline justify-between pb-4 border-b border-sage-border/60">
                <div>
                  <span className="text-3xl font-serif font-black text-forest-green">
                    {formatPrice(selectedUnit?.baseNightlyRate || 0)}
                  </span>
                  <span className="text-xs text-slate-muted font-medium"> / night</span>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                  Direct Rate
                </span>
              </div>

              {/* Stay Dates Picker */}
              <div className="grid grid-cols-2 gap-3 p-2 rounded-2xl bg-warm-sand/50 border border-sage-border/70">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1 px-1">
                    Check-in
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
                    Check-out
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
                  Travelers
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-sage-border bg-white text-xs font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                >
                  {Array.from({ length: selectedUnit?.maxGuests || 4 }, (_, i) => i + 1).map((g) => (
                    <option key={g} value={g}>
                      {g} {g === 1 ? "Traveler" : "Travelers"}
                    </option>
                  ))}
                </select>
              </div>

              {/* Real-time Server Quote Breakdown */}
              {isCalculatingQuote ? (
                <div className="py-4 text-center text-xs text-slate-muted flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-forest-green" />
                  <span>Verifying live inventory...</span>
                </div>
              ) : quote ? (
                <div className="p-4 rounded-2xl bg-warm-sand/40 border border-sage-border/60 space-y-2.5 text-xs">
                  <div className="flex justify-between text-slate-muted">
                    <span>{formatPrice(quote.basePricePerNight)} × {quote.totalNights} nights</span>
                    <span className="font-semibold text-charcoal">{formatPrice(quote.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-muted">
                    <span>Hospitality GST & State Eco-Tax (12%)</span>
                    <span className="font-semibold text-charcoal">{formatPrice(quote.taxAmount)}</span>
                  </div>
                  <div className="pt-2 border-t border-sage-border flex justify-between text-base font-serif font-black text-forest-green">
                    <span>Total Payable</span>
                    <span>{formatPrice(quote.totalPayable)}</span>
                  </div>
                </div>
              ) : null}

              {/* Action Buttons */}
              <form onSubmit={handleBookingSubmit} className="space-y-3">
                <button
                  type="submit"
                  disabled={isBookingSubmitting || !quote?.isAvailable}
                  className="w-full py-4 px-4 bg-gradient-to-r from-forest-green via-forest-light to-forest-green hover:from-forest-dark hover:to-forest-dark text-white font-serif font-bold text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isBookingSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Locking inventory...</span>
                    </>
                  ) : property.isInstantBookable ? (
                    <>
                      <Zap className="w-4 h-4 fill-current text-amber-300" />
                      <span>Reserve Instantly</span>
                    </>
                  ) : (
                    <span>Request Reservation</span>
                  )}
                </button>

                <p className="text-[10px] text-slate-muted text-center flex items-center justify-center gap-1 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  Pessimistic concurrency lock protects against double-booking.
                </p>
              </form>
            </div>
          </div>

        </div>

        {/* Sticky Mobile Bottom CTA Bar */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-xl border-t border-sage-border p-4 flex items-center justify-between shadow-xl pb-safe">
          <div>
            <span className="text-xl font-serif font-black text-forest-green block">
              {formatPrice(quote?.totalPayable || selectedUnit?.baseNightlyRate || 0)}
            </span>
            <span className="text-[10px] text-slate-muted font-medium">
              {quote ? `${quote.totalNights} nights total` : "per night"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleBookingSubmit}
            disabled={isBookingSubmitting}
            className="px-6 py-2.5 bg-forest-green text-white text-xs font-bold rounded-full shadow-md"
          >
            {property.isInstantBookable ? "Reserve Now" : "Request Stay"}
          </button>
        </div>

        {/* Direct Host Enquiry Modal */}
        {isEnquiryModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/40 backdrop-blur-md">
            <div className="glass-panel bg-white/95 rounded-[32px] p-7 max-w-md w-full shadow-2xl border border-white/80 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-sage-border/60">
                <h3 className="text-lg font-serif font-bold text-forest-green">
                  Inquire with {property.organizationName}
                </h3>
                <button
                  onClick={() => setIsEnquiryModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-muted hover:bg-forest-green/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-muted mt-2 mb-4">
                Send a direct note regarding custom dietary preferences, guided treks, or group bookings.
              </p>

              {enquirySuccess ? (
                <div className="p-4 bg-emerald-500/10 text-emerald-900 rounded-2xl text-xs font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Your inquiry has been relayed to the sanctuary manager!</span>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-4">
                  <textarea
                    required
                    rows={4}
                    value={enquiryMessage}
                    onChange={(e) => setEnquiryMessage(e.target.value)}
                    placeholder="Hello, we are planning a 2-night nature escape. Could you advise on river kayaking timings and birdwatching guides?"
                    className="w-full p-3.5 rounded-2xl border border-sage-border text-xs font-medium bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  />
                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEnquiryModalOpen(false)}
                      className="px-4 py-2 text-xs font-bold text-slate-muted hover:bg-forest-green/5 rounded-full"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-forest-green text-white text-xs font-bold rounded-full shadow-md hover:bg-forest-dark transition"
                    >
                      Send Inquiry
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {isAuthOpen && <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />}
      </div>
    </div>
  );
}
