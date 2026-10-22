"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getOwnerReservations, updateReservationStatus } from "@/lib/api";
import { Booking } from "@/types";
import {
  CalendarCheck,
  ArrowLeft,
  CheckCircle2,
  Phone,
  Mail,
  Clock,
  XCircle,
  Loader2,
  Calendar,
  Building2,
  UserCheck,
  ChevronRight,
  ExternalLink
} from "lucide-react";

export default function OwnerReservationsPage() {
  const { user } = useAuth();
  const { formatPrice } = useLanguage();
  const [reservations, setReservations] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadReservations();
    }
  }, [user]);

  async function loadReservations() {
    setLoading(true);
    try {
      const data = await getOwnerReservations();
      setReservations(data);
    } catch (err) {
      console.error("Failed to load owner reservations", err);
    } finally {
      setLoading(false);
    }
  }

  const handleStatusChange = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await updateReservationStatus(id, status);
      await loadReservations();
    } catch (err: any) {
      alert(err.message || "Failed to update reservation status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-warm-ivory py-10 px-4 sm:px-6 lg:px-8 w-full space-y-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-sage-border/60">
          <div>
            <Link
              href="/owner"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-muted hover:text-forest-green mb-3 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Host Portal</span>
            </Link>
            <h1 className="text-3xl sm:text-4xl font-serif font-black text-forest-green tracking-tight">
              Guest Reservations & Allotments
            </h1>
            <p className="text-xs sm:text-sm text-slate-muted mt-1 font-light">
              Review upcoming arrivals, process check-in tokens, and manage guest communications.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/owner/calendar"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-sage-border bg-white text-xs font-bold text-forest-green hover:bg-forest-green/5 transition shadow-xs"
            >
              <Calendar className="w-4 h-4 text-emerald-700" />
              <span>Calendar View</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 rounded-[32px] bg-warm-sand/50 animate-pulse border border-sage-border/40" />
            ))}
          </div>
        ) : reservations.length === 0 ? (
          <div className="glass-panel rounded-[32px] p-16 text-center max-w-lg mx-auto space-y-3">
            <CalendarCheck className="w-12 h-12 text-slate-muted mx-auto opacity-40" />
            <h3 className="text-xl font-serif font-bold text-forest-green">No Bookings Found</h3>
            <p className="text-xs text-slate-muted max-w-sm mx-auto">
              As travelers explore and book your retreats in Joida and Uttara Kannada, their reservations will update here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {reservations.map((b) => (
              <div
                key={b.id}
                className="glass-panel p-6 sm:p-7 rounded-[32px] border border-white/80 shadow-sm hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-black text-forest-green bg-forest-green/10 border border-forest-green/20 px-3 py-1 rounded-xl">
                      {b.bookingReference}
                    </span>
                    <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${
                      b.status === "Confirmed"
                        ? "bg-emerald-500/10 text-emerald-900 border-emerald-500/25"
                        : b.status === "CheckedIn"
                        ? "bg-sky-500/10 text-sky-900 border-sky-500/25"
                        : b.status === "Completed"
                        ? "bg-slate-500/10 text-slate-800 border-slate-500/20"
                        : "bg-amber-500/10 text-amber-900 border-amber-500/25"
                    }`}>
                      {b.status === "CheckedIn" ? "In-House Guest" : b.status}
                    </span>
                    <span className="text-xs text-slate-muted font-medium flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-forest-green" />
                      <span>{b.propertyName} • <strong className="text-charcoal">{b.unitName}</strong></span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-muted font-medium">
                    <span className="font-serif font-bold text-sm text-forest-green">{b.primaryGuestName}</span>
                    <a
                      href={`tel:${b.primaryGuestPhone}`}
                      className="flex items-center gap-1 hover:text-forest-green transition text-charcoal font-semibold"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-700" /> {b.primaryGuestPhone}
                    </a>
                    <a
                      href={`mailto:${b.primaryGuestEmail}`}
                      className="flex items-center gap-1 hover:text-forest-green transition"
                    >
                      <Mail className="w-3.5 h-3.5 text-emerald-700" /> {b.primaryGuestEmail}
                    </a>
                    <span className="bg-white/80 px-2.5 py-0.5 rounded-full border border-sage-border text-charcoal font-semibold">
                      {b.totalGuests} {b.totalGuests === 1 ? "Guest" : "Guests"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-semibold text-forest-green pt-1">
                    <Calendar className="w-4 h-4 text-emerald-700" />
                    <span>
                      {new Date(b.checkInDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" })} -{" "}
                      {new Date(b.checkOutDate).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                    <span className="text-slate-muted font-normal">({b.totalNights} nights total)</span>
                  </div>

                  {b.specialRequests && (
                    <p className="text-xs text-slate-muted italic pt-0.5 font-light">
                      Special guest request: "{b.specialRequests}"
                    </p>
                  )}
                </div>

                {/* Status Actions */}
                <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-sage-border/50">
                  <div className="text-left lg:text-right mr-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-muted block">
                      Amount Settled
                    </span>
                    <span className="text-xl font-serif font-black text-forest-green block">
                      {formatPrice(b.totalAmount)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/bookings/${b.bookingReference}`}
                      target="_blank"
                      className="p-2.5 rounded-full border border-sage-border bg-white text-forest-green hover:bg-forest-green/5 transition shadow-2xs"
                      title="View Voucher"
                    >
                      <ExternalLink className="w-4 h-4 text-emerald-700" />
                    </Link>

                    {b.status === "Confirmed" && (
                      <button
                        type="button"
                        disabled={updatingId === b.id}
                        onClick={() => handleStatusChange(b.id, "CheckedIn")}
                        className="px-5 py-2.5 bg-forest-green hover:bg-forest-dark text-white text-xs font-bold rounded-full shadow-md transition"
                      >
                        {updatingId === b.id ? "Updating..." : "Process Check-in"}
                      </button>
                    )}

                    {b.status === "CheckedIn" && (
                      <button
                        type="button"
                        disabled={updatingId === b.id}
                        onClick={() => handleStatusChange(b.id, "Completed")}
                        className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-full shadow-md transition"
                      >
                        {updatingId === b.id ? "Updating..." : "Complete Check-out"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
