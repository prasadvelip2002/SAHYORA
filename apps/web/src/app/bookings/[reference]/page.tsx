"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { getBookingByReference, getPropertyBySlug } from "@/lib/api";
import { Booking } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import RazorpayModal from "@/components/RazorpayModal";
import {
  buildGoogleMapsUrl,
  isValidCoordinates,
  sanitizeWebsiteUrl,
} from "@/lib/externalLinks";
import {
  CheckCircle2,
  Calendar,
  Users,
  MapPin,
  Printer,
  ArrowLeft,
  ShieldCheck,
  Building2,
  Clock,
  Loader2,
  Phone,
  Mail,
  Compass,
  FileCheck,
  Share2,
  QrCode,
  CreditCard,
  Sparkles,
  AlertCircle,
  ExternalLink,
  Globe
} from "lucide-react";

export const dynamic = "force-dynamic";

export default function BookingVoucherPage({ params }: { params: Promise<{ reference: string }> }) {
  const resolvedParams = use(params);
  const { formatPrice, formatNumber, language, t } = useLanguage();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [resolvedLat, setResolvedLat] = useState<number | undefined>(undefined);
  const [resolvedLng, setResolvedLng] = useState<number | undefined>(undefined);
  const [resolvedWebsite, setResolvedWebsite] = useState<string | undefined>(undefined);
  const [resolvedMapsUri, setResolvedMapsUri] = useState<string | undefined>(undefined);

  useEffect(() => {
    getBookingByReference(resolvedParams.reference)
      .then(async (data) => {
        setBooking(data);
        setResolvedLat(data.propertyLatitude);
        setResolvedLng(data.propertyLongitude);
        setResolvedWebsite(data.propertyWebsiteUrl);
        setResolvedMapsUri(data.propertyGoogleMapsUri);

        if (
          data.propertySlug &&
          (!isValidCoordinates(data.propertyLatitude, data.propertyLongitude) || !data.propertyWebsiteUrl)
        ) {
          try {
            const prop = await getPropertyBySlug(data.propertySlug);
            if (!isValidCoordinates(data.propertyLatitude, data.propertyLongitude)) {
              setResolvedLat(prop.latitude);
              setResolvedLng(prop.longitude);
            }
            if (!data.propertyWebsiteUrl && prop.officialWebsiteUrl) {
              setResolvedWebsite(prop.officialWebsiteUrl);
            }
            if (!data.propertyGoogleMapsUri && prop.googleMapsUri) {
              setResolvedMapsUri(prop.googleMapsUri);
            }
          } catch {
            // Keep existing booking info if property lookup fails
          }
        }
      })
      .catch((err) => setError(err.message || "Failed to load booking voucher."))
      .finally(() => setLoading(false));
  }, [resolvedParams.reference]);

  if (loading) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center">
        <Loader2 className="w-9 h-9 animate-spin text-forest-green mx-auto mb-4" />
        <p className="text-xs font-semibold text-slate-muted">{t.voucherPage.retrieving}</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-md mx-auto py-20 text-center px-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-700 flex items-center justify-center mx-auto mb-4">
          <FileCheck className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-serif font-bold text-charcoal mb-2">{t.voucherPage.notFoundTitle}</h2>
        <p className="text-xs text-slate-muted mb-6">{error || t.voucherPage.notFoundDesc}</p>
        <Link href="/bookings" className="px-6 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold shadow-md hover:bg-forest-dark transition">
          {t.voucherPage.viewAllButton}
        </Link>
      </div>
    );
  }

  const checkInDate = new Date(booking.checkInDate);
  const checkOutDate = new Date(booking.checkOutDate);

  return (
    <div className="min-h-screen bg-warm-ivory py-10 px-4 sm:px-6 w-full">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Top Action Bar */}
        <div className="flex items-center justify-between print:hidden">
          <Link
            href="/bookings"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-muted hover:text-forest-green transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.voucherPage.backLink}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark transition shadow-md"
            >
              <Printer className="w-4 h-4" />
              <span>{t.voucherPage.printPass}</span>
            </button>
          </div>
        </div>

        {/* Official Boarding Pass / Sanctuary Travel Voucher */}
        <div className="glass-panel rounded-[36px] overflow-hidden border border-white/80 shadow-xl bg-white/90 print:shadow-none print:border-black/20">
          
          {/* Deep Forest Green Header */}
          <div className="bg-gradient-to-r from-forest-deep via-forest-dark to-forest-green p-6 sm:p-8 text-white relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-48 h-48 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-white/15 border border-white/20 text-white font-serif font-black flex items-center justify-center text-sm shadow-inner">
                    A
                  </span>
                  <span className="text-2xl font-serif font-bold tracking-wide text-white">
                    AAVORA
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 text-[10px] font-bold uppercase tracking-wider ml-1">
                    {t.voucherPage.badge}
                  </span>
                </div>
                <p className="text-xs text-emerald-100/70 font-light">
                  {t.brand.tagline} • {t.home.heroBadge}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-200/80 block">
                  {t.voucherPage.refLabel}
                </span>
                <span className="text-2xl sm:text-3xl font-mono font-black tracking-tight text-white block mt-0.5">
                  {booking.bookingReference}
                </span>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-[11px] font-bold text-emerald-100 mt-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{booking.status} • {t.propertyCard.inPersonVetted}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-10 space-y-8">
            {/* Sanctuary & Guest Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-[28px] bg-warm-sand/40 border border-sage-border/60">
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-forest-green bg-forest-green/10 px-2.5 py-0.5 rounded-full inline-block">
                  {t.voucherPage.unitReserved}
                </span>
                <h2 className="text-2xl font-serif font-black text-forest-green">
                  {booking.propertyName}
                </h2>
                <div className="flex items-center gap-2 text-xs font-semibold text-charcoal">
                  <Building2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{booking.unitName}</span>
                </div>
                <p className="text-xs text-slate-muted flex items-center gap-1.5 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{booking.propertyAddress || "Uttara Kannada, Karnataka"}</span>
                </p>
                {(() => {
                  const mapsUrl = buildGoogleMapsUrl(resolvedLat, resolvedLng, resolvedMapsUri);
                  const websiteUrl = sanitizeWebsiteUrl(resolvedWebsite);
                  return (
                    <div className="flex flex-wrap items-center gap-2 pt-2 print:hidden">
                      {mapsUrl ? (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-forest-green text-white text-[11px] font-bold hover:bg-forest-dark transition"
                        >
                          <MapPin className="w-3 h-3 text-emerald-300" />
                          <span>Open in Google Maps</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-muted">
                          Location coordinates unavailable
                        </span>
                      )}
                      {websiteUrl && (
                        <a
                          href={websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-sage-border text-[11px] font-bold text-forest-green hover:bg-forest-green/5 transition"
                        >
                          <Globe className="w-3 h-3 text-emerald-700" />
                          <span>Official Resort Website</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div className="space-y-2 md:text-right md:border-l md:border-sage-border/50 md:pl-6">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-muted bg-white/80 px-2.5 py-0.5 rounded-full inline-block">
                  {t.voucherPage.primaryGuest}
                </span>
                <h3 className="text-xl font-serif font-bold text-charcoal">
                  {booking.primaryGuestName}
                </h3>
                <div className="space-y-0.5 text-xs text-slate-muted font-medium">
                  <p>{booking.primaryGuestEmail}</p>
                  <p>{booking.primaryGuestPhone}</p>
                </div>
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-500/10 px-2.5 py-1 rounded-full mt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t.voucherPage.guarantee}</span>
                </div>
              </div>
            </div>

            {/* Check-In / Check-Out Schedule Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-sage-border/70 shadow-2xs space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-muted block">
                  {t.voucherPage.checkIn}
                </span>
                <span className="text-xl font-serif font-black text-forest-green block">
                  {formatNumber(checkInDate.toLocaleDateString(language === "kn" ? "kn-IN" : "en-IN", { month: "short", day: "numeric", year: "numeric" }))}
                </span>
                <span className="text-xs font-bold text-charcoal block">
                  {checkInDate.toLocaleDateString(language === "kn" ? "kn-IN" : "en-IN", { weekday: "long" })}
                </span>
                <span className="text-[11px] text-slate-muted block pt-1">
                  {language === "kn" ? "ಮಧ್ಯಾಹ್ನ ೧:೦೦" : "1:00 PM"}
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-sage-border/70 shadow-2xs space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-muted block">
                  {t.voucherPage.checkOut}
                </span>
                <span className="text-xl font-serif font-black text-forest-green block">
                  {formatNumber(checkOutDate.toLocaleDateString(language === "kn" ? "kn-IN" : "en-IN", { month: "short", day: "numeric", year: "numeric" }))}
                </span>
                <span className="text-xs font-bold text-charcoal block">
                  {checkOutDate.toLocaleDateString(language === "kn" ? "kn-IN" : "en-IN", { weekday: "long" })}
                </span>
                <span className="text-[11px] text-slate-muted block pt-1">
                  {language === "kn" ? "ಬೆಳಿಗ್ಗೆ ೧೧:೦೦" : "11:00 AM"}
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-sage-border/70 shadow-2xs space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-muted block">
                  {t.voucherPage.stayDates}
                </span>
                <span className="text-xl font-serif font-black text-forest-green block">
                  {t.voucherPage.duration(booking.totalNights)}
                </span>
                <span className="text-xs font-bold text-charcoal block">
                  {t.stayDetail.travelerOption(booking.totalGuests)}
                </span>
                <span className={`text-[11px] font-semibold block pt-1 ${booking.status === "Confirmed" ? "text-emerald-700" : "text-amber-700"}`}>
                  {booking.status === "Confirmed" ? (language === "kn" ? "ದೃಢೀಕರಿಸಲಾಗಿದೆ" : "Confirmed & Paid") : (language === "kn" ? "ಪಾವತಿ ಬಾಕಿ ಇದೆ" : "Payment Pending")}
                </span>
              </div>
            </div>

            {/* Perforated Divider */}
            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-dashed border-sage-border/80" />
              </div>
            </div>

            {/* Financial Breakdown & Verification QR */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
              <div className="md:col-span-2 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-forest-green">
                  {t.booking.summaryTitle}
                </h4>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between text-slate-muted">
                    <span>{t.booking.subtotal} ({formatNumber(booking.totalNights)} {t.booking.nights})</span>
                    <span className="font-semibold text-charcoal">{formatPrice(booking.baseAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-muted">
                    <span>{t.stayDetail.taxBreakdown}</span>
                    <span className="font-semibold text-charcoal">{formatPrice(booking.taxesAmount)}</span>
                  </div>
                  <div className="pt-3 border-t border-sage-border flex justify-between text-base font-serif font-black text-forest-green">
                    <span>{booking.status === "Confirmed" ? t.voucherPage.totalPaid : (language === "kn" ? "ಪಾವತಿಸಬೇಕಾದ ಒಟ್ಟು ಮೊತ್ತ" : "Total Payable")}</span>
                    <span className="text-lg">{formatPrice(booking.totalAmount)}</span>
                  </div>
                </div>

                {/* Razorpay Status / Action Card */}
                {booking.status === "PendingPayment" ? (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-800 flex items-center justify-center shrink-0">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-amber-900 block">
                          {language === "kn" ? "ಪಾವತಿ ಬಾಕಿ ಉಳಿದಿದೆ" : "Reservation Held - Payment Pending"}
                        </span>
                        <span className="text-[11px] text-amber-800">
                          {language === "kn" ? "UPI, ಕಾರ್ಡ್ ಅಥವಾ ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್ ಮೂಲಕ ಪಾವತಿಸಿ ಖಚಿತಪಡಿಸಿ" : "Pay securely via Razorpay to lock inventory"}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsPaymentModalOpen(true)}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#0C2340] hover:bg-[#143258] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer shrink-0"
                    >
                      <CreditCard className="w-4 h-4 text-[#3395FF]" />
                      <span>{language === "kn" ? "ಈಗಲೇ ಪಾವತಿಸಿ (Razorpay)" : "Pay Now with Razorpay"}</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-800 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-emerald-950">
                            {language === "kn" ? "ರೇಜರ್‌ಪೇ ಮೂಲಕ ಸುರಕ್ಷಿತವಾಗಿ ಪಾವತಿಸಲಾಗಿದೆ" : "Verified Payment via Razorpay Gateway"}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white text-emerald-800 border border-emerald-200">
                            {booking.payment?.provider || "Razorpay Secure"}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-emerald-800 block pt-0.5">
                          Ref: {booking.payment?.paymentReference || "PAY-RZP-VERIFIED"} • 256-bit SSL Protected
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Digital Check-In Code Graphic */}
              <div className="p-5 rounded-2xl bg-warm-sand/50 border border-sage-border/60 flex flex-col items-center text-center space-y-2">
                <div className="w-24 h-24 bg-white p-2.5 rounded-xl border border-sage-border shadow-2xs flex items-center justify-center">
                  <QrCode className="w-full h-full text-forest-green" />
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-muted uppercase tracking-wider block">
                  {t.voucherPage.refLabel}
                </span>
                <span className="text-[10px] text-slate-muted leading-tight">
                  {booking.bookingReference}
                </span>
              </div>
            </div>

            {/* Arrival & Forest Navigation Guide */}
            <div className="p-6 rounded-[28px] bg-forest-green/5 border border-forest-green/15 text-xs text-forest-green space-y-2">
              <div className="flex items-center gap-2 font-serif font-bold text-sm">
                <Compass className="w-4 h-4 text-emerald-700" />
                <span>{t.voucherPage.advisoryTitle}</span>
              </div>
              <p className="text-slate-muted leading-relaxed">
                {t.voucherPage.advisoryText}
              </p>
            </div>
          </div>
        </div>

        {isPaymentModalOpen && (
          <RazorpayModal
            isOpen={isPaymentModalOpen}
            booking={{
              id: booking.id,
              bookingReference: booking.bookingReference,
              propertyName: booking.propertyName,
              checkInDate: booking.checkInDate,
              checkOutDate: booking.checkOutDate,
              guests: booking.totalGuests,
              totalAmount: booking.totalAmount,
            }}
            onClose={() => setIsPaymentModalOpen(false)}
            onSuccess={(updatedBooking) => {
              setBooking(updatedBooking);
              setIsPaymentModalOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
}
