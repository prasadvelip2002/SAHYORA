"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getCustomerBookings, cancelBooking, submitReview } from "@/lib/api";
import { Booking } from "@/types";
import { Calendar, MapPin, CheckCircle2, Clock, XCircle, ChevronRight, Loader2, AlertCircle, Star, X, CreditCard } from "lucide-react";
import AuthModal from "@/components/AuthModal";
import RazorpayModal from "@/components/RazorpayModal";

export default function MyBookingsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { formatPrice, formatNumber, language, t } = useLanguage();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [payingBooking, setPayingBooking] = useState<any | null>(null);

  // Review Modal State
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadBookings();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  async function loadBookings() {
    setLoading(true);
    try {
      const data = await getCustomerBookings();
      setBookings(data);
    } catch (err) {
      console.error("Failed to load customer bookings", err);
    } finally {
      setLoading(false);
    }
  }

  const handleCancel = async (bookingId: string) => {
    const reason = prompt("Please provide a reason for cancellation:");
    if (!reason) return;

    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId, reason);
      await loadBookings();
    } catch (err: any) {
      alert(err.message || "Unable to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Confirmed":
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> {t.myBookings.statusConfirmed}</span>;
      case "Completed":
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">{t.myBookings.statusCompleted}</span>;
      case "PendingPayment":
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {t.myBookings.statusPending}</span>;
      case "Cancelled":
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> {t.myBookings.statusCancelled}</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  if (authLoading) {
    return <div className="p-16 text-center text-sm text-[#596A60]">{t.myBookings.loading}</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-3xl bg-[#EBF1ED] text-[#1B3B2B] flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-[#1A201C] mb-2">{t.myBookings.signInPromptTitle}</h2>
        <p className="text-sm text-[#596A60] mb-6">
          {t.myBookings.signInPromptSubtitle}
        </p>
        <button
          onClick={() => setIsAuthOpen(true)}
          className="px-8 py-3 rounded-full bg-[#1B3B2B] text-white text-xs font-bold shadow-md"
        >
          {t.myBookings.signInButton}
        </button>
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-28 sm:pb-12 w-full">
      <div className="mb-8">
        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block mb-2">
          {t.nav.myBookings}
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-black text-[#0E241A] tracking-tight">{t.myBookings.title}</h1>
        <p className="text-sm text-[#55665D] mt-1 font-light">
          {t.myBookings.subtitle}
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 rounded-3xl bg-[#EBF1ED] animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#D5E0D8] p-12 text-center max-w-lg mx-auto">
          <Calendar className="w-12 h-12 text-[#1B3B2B] mx-auto mb-3 opacity-60" />
          <h3 className="text-xl font-bold text-[#1A201C] mb-2">{t.myBookings.noBookingsTitle}</h3>
          <p className="text-sm text-[#596A60] mb-6 leading-relaxed">
            {t.myBookings.noBookingsSubtitle}
          </p>
          <Link
            href="/explore"
            className="px-6 py-2.5 rounded-full bg-[#1B3B2B] text-white text-xs font-bold shadow-sm"
          >
            {t.myBookings.exploreButton}
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-[28px] border border-[#D5DFD8] p-6 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-4">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-emerald-50 shrink-0 border border-[#D5DFD8]">
                  <img
                    src={b.primaryImageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80"}
                    alt={b.propertyName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-[#55665D]">
                      {b.bookingReference}
                    </span>
                    {getStatusBadge(b.status)}
                  </div>

                  <h3 className="text-lg font-serif font-bold text-[#0E241A] leading-snug">
                    {b.propertyName}
                  </h3>
                  <p className="text-xs text-[#55665D] font-medium">
                    {b.unitName} • {formatNumber(b.totalGuests)} {language === "kn" ? "ಅತಿಥಿಗಳು" : "Guests"}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1B3B2B] pt-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {formatNumber(new Date(b.checkInDate).toLocaleDateString(language === "kn" ? "kn-IN" : "en-IN", { month: "short", day: "numeric" }))} -{" "}
                      {formatNumber(new Date(b.checkOutDate).toLocaleDateString(language === "kn" ? "kn-IN" : "en-IN", { month: "short", day: "numeric", year: "numeric" }))}
                    </span>
                    <span className="text-[#596A60] font-normal">({formatNumber(b.totalNights)} {t.booking.nights})</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-between w-full md:w-auto gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-[#EBF1ED]">
                <div className="text-left md:text-right">
                  <span className="text-xs text-[#596A60] block font-medium">{t.booking.total}</span>
                  <span className="text-xl font-extrabold text-[#1B3B2B]">
                    {formatPrice(b.totalAmount)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {b.status === "PendingPayment" && (
                    <button
                      type="button"
                      onClick={() => setPayingBooking({
                        id: b.id,
                        bookingReference: b.bookingReference,
                        propertyName: b.propertyName,
                        checkInDate: b.checkInDate,
                        checkOutDate: b.checkOutDate,
                        guests: b.totalGuests,
                        totalAmount: b.totalAmount,
                      })}
                      className="px-3.5 py-2 rounded-full bg-[#0C2340] hover:bg-[#143258] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-[#3395FF]" />
                      <span>{language === "kn" ? "ಪಾವತಿಸಿ (Razorpay)" : "Pay with Razorpay"}</span>
                    </button>
                  )}
                  <Link
                    href={`/bookings/${b.bookingReference}`}
                    className="px-4 py-2 rounded-full bg-[#EBF1ED] hover:bg-[#D5E0D8] text-xs font-bold text-[#1B3B2B] transition-colors"
                  >
                    {t.myBookings.viewVoucher}
                  </Link>

                  {(b.status === "Completed" || b.status === "Confirmed") && (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewBooking(b);
                        setReviewRating(5);
                        setReviewComment("");
                        setReviewError(null);
                        setReviewSuccess(null);
                      }}
                      className="px-3.5 py-2 rounded-full border border-forest-green/20 bg-forest-green/5 text-xs font-bold text-forest-green hover:bg-forest-green/10 transition-colors flex items-center gap-1"
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{t.myBookings.reviewModalTitle}</span>
                    </button>
                  )}

                  {b.status === "Confirmed" && (
                    <button
                      type="button"
                      disabled={cancellingId === b.id}
                      onClick={() => handleCancel(b.id)}
                      className="px-3 py-2 rounded-full border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                    >
                      {cancellingId === b.id ? t.myBookings.cancelling : t.myBookings.cancelButton}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {payingBooking && (
        <RazorpayModal
          isOpen={!!payingBooking}
          booking={payingBooking}
          onClose={() => setPayingBooking(null)}
          onSuccess={() => {
            setPayingBooking(null);
            loadBookings();
          }}
        />
      )}

      {/* Write Review Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-black/5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-black/5">
              <div>
                <h3 className="text-lg font-serif font-bold text-forest-green">
                  {language === "kn" ? "ನಿಮ್ಮ ವಾಸ್ತವ್ಯವನ್ನು ವಿಮರ್ಶಿಸಿ" : "Review Your Stay"}
                </h3>
                <p className="text-xs text-slate-muted">{reviewBooking.propertyName}</p>
              </div>
              <button
                onClick={() => setReviewBooking(null)}
                className="p-1 rounded-full text-slate-muted hover:bg-black/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {reviewSuccess ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="text-base font-bold text-charcoal">{language === "kn" ? "ಧನ್ಯವಾದಗಳು!" : "Thank You!"}</h4>
                <p className="text-xs text-slate-muted max-w-xs mx-auto">
                  {reviewSuccess}
                </p>
                <button
                  onClick={() => setReviewBooking(null)}
                  className="px-5 py-2 rounded-full bg-forest-green text-white text-xs font-bold"
                >
                  {language === "kn" ? "ಮುಚ್ಚಿ" : "Close"}
                </button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!reviewComment.trim()) return;
                  try {
                    setReviewSubmitting(true);
                    setReviewError(null);
                    const res = await submitReview({
                      bookingId: reviewBooking.id,
                      rating: reviewRating,
                      comment: reviewComment,
                    });
                    setReviewSuccess(res.message || (language === "kn" ? "ವಿಮರ್ಶೆಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ!" : "Review submitted successfully!"));
                  } catch (err: any) {
                    setReviewError(err.message || (language === "kn" ? "ವಿಮರ್ಶೆ ಸಲ್ಲಿಸಲು ವಿಫಲವಾಗಿದೆ." : "Failed to submit review."));
                  } finally {
                    setReviewSubmitting(false);
                  }
                }}
                className="mt-4 space-y-4"
              >
                {reviewError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{reviewError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-2">
                    {language === "kn" ? "ನಿಮ್ಮ ಅನುಭವ ಹೇಗಿತ್ತು?" : "How was your experience?"}
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="p-1 text-2xl transition hover:scale-110"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            star <= reviewRating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-charcoal ml-2">
                      {formatNumber(reviewRating)} / {formatNumber(5)} {language === "kn" ? "ನಕ್ಷತ್ರಗಳು" : "Stars"}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    {language === "kn" ? "ನಿಮ್ಮ ಅನಿಸಿಕೆ / ವಿಮರ್ಶೆ" : "Your Feedback"}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder={language === "kn" ? "ಈ ವಾಸ್ತವ್ಯದ ಆತಿಥ್ಯ, ಪರಿಸರ, ನಿಸರ್ಗ ಮತ್ತು ಊಟದ ಬಗ್ಗೆ ನಿಮ್ಮ ಅನುಭವವನ್ನು ಹಂಚಿಕೊಳ್ಳಿ..." : "Share what you loved about this stay, the hospitality, surroundings, and food..."}
                    className="w-full border border-black/10 rounded-2xl p-3 text-xs bg-warm-ivory text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  ></textarea>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewBooking(null)}
                    className="px-4 py-2 border border-black/10 rounded-full text-xs font-semibold text-charcoal hover:bg-black/5"
                  >
                    {language === "kn" ? "ರದ್ದುಮಾಡಿ" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="px-5 py-2 bg-forest-green text-white rounded-full text-xs font-bold hover:bg-forest-green/90 transition shadow-sm"
                  >
                    {reviewSubmitting ? (language === "kn" ? "ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ..." : "Submitting...") : (language === "kn" ? "ವಿಮರ್ಶೆ ಸಲ್ಲಿಸಿ" : "Submit Review")}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
