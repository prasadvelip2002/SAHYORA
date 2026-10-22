"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getOwnerDashboard, getOwnerProperties } from "@/lib/api";
import { OwnerDashboardStats, PropertySummary } from "@/types";
import {
  Building2,
  CalendarCheck,
  Users,
  IndianRupee,
  TrendingUp,
  MessageSquare,
  ArrowRight,
  Plus,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Calendar,
  Sparkles,
  BarChart3
} from "lucide-react";

export default function OwnerDashboardPage() {
  const { user, isHost } = useAuth();
  const { formatPrice } = useLanguage();
  const [stats, setStats] = useState<OwnerDashboardStats | null>(null);
  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      Promise.all([getOwnerDashboard(), getOwnerProperties()])
        .then(([statsData, propsData]) => {
          setStats(statsData);
          setProperties(propsData);
        })
        .catch((err) => console.error("Owner dashboard error", err))
        .finally(() => setLoading(false));
    }
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-24 text-center px-4">
        <div className="w-16 h-16 rounded-3xl bg-forest-green/10 text-forest-green flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-serif font-black text-forest-green mb-2">Host Portal Login</h2>
        <p className="text-xs text-slate-muted mb-6">
          Sign in with your host organization account to manage your sanctuaries, reservations, and inventory.
        </p>
        <Link href="/" className="px-6 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold shadow-md hover:bg-forest-dark transition">
          Return to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-ivory py-10 px-4 sm:px-6 lg:px-8 w-full space-y-10">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header with Navigation Pills */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-sage-border/60">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                Host Command Center
              </span>
              <span className="text-xs text-slate-muted">
                {user.memberships?.[0]?.organizationName || `${user.fullName}'s Hospitality`}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-black text-forest-green tracking-tight">
              Operational Sanctuary Overview
            </h1>
            <p className="text-xs sm:text-sm text-slate-muted mt-1 font-light">
              Live reservations, occupancy metrics, and guest communications across your Karnataka properties.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/owner/calendar"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-sage-border bg-white text-xs font-bold text-forest-green hover:bg-forest-green/5 transition shadow-2xs"
            >
              <Calendar className="w-4 h-4 text-emerald-700" />
              <span>Calendar & Rates</span>
            </Link>

            <Link
              href="/owner/reservations"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark transition shadow-md"
            >
              <CalendarCheck className="w-4 h-4 text-emerald-300" />
              <span>Reservations</span>
            </Link>

            <Link
              href="/owner/reports"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-sage-border bg-white text-xs font-bold text-forest-green hover:bg-forest-green/5 transition shadow-2xs"
            >
              <BarChart3 className="w-4 h-4 text-emerald-700" />
              <span>Analytics</span>
            </Link>

            <Link
              href="/owner/properties"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-sage-border bg-white text-xs font-bold text-forest-green hover:bg-forest-green/5 transition shadow-2xs"
            >
              <Building2 className="w-4 h-4 text-emerald-700" />
              <span>Listings</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-36 rounded-[28px] bg-warm-sand/50 animate-pulse border border-sage-border/40" />
            ))}
          </div>
        ) : (
          <>
            {/* Executive Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="glass-panel p-6 rounded-[28px] border border-white/80 shadow-sm relative overflow-hidden">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-muted block">
                  Gross Bookings Value
                </span>
                <span className="text-3xl font-serif font-black text-forest-green block mt-2">
                  {formatPrice(stats?.totalRevenue || 0)}
                </span>
                <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-2">
                  <TrendingUp className="w-3.5 h-3.5" /> Direct payments confirmed
                </span>
              </div>

              <div className="glass-panel p-6 rounded-[28px] border border-white/80 shadow-sm relative overflow-hidden">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-muted block">
                  Upcoming Stays
                </span>
                <span className="text-3xl font-serif font-black text-forest-green block mt-2">
                  {stats?.upcomingBookings || 0}
                </span>
                <span className="text-[11px] text-slate-muted mt-2 block font-medium">
                  Confirmed reservations
                </span>
              </div>

              <div className="glass-panel p-6 rounded-[28px] border border-white/80 shadow-sm relative overflow-hidden">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-muted block">
                  Arrivals Scheduled Today
                </span>
                <span className="text-3xl font-serif font-black text-emerald-800 block mt-2">
                  {stats?.arrivalsToday || 0}
                </span>
                <span className="text-[11px] text-slate-muted mt-2 block font-medium">
                  {stats?.departuresToday || 0} guest departures
                </span>
              </div>

              <div className="glass-panel p-6 rounded-[28px] border border-white/80 shadow-sm relative overflow-hidden">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-muted block">
                  Guest Inquiries
                </span>
                <span className="text-3xl font-serif font-black text-amber-800 block mt-2">
                  {stats?.pendingEnquiries || 0}
                </span>
                <Link
                  href="/owner/enquiries"
                  className="text-[11px] text-forest-green font-bold hover:underline mt-2 inline-flex items-center gap-1"
                >
                  <span>Review & respond</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Properties Section */}
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-serif font-black text-forest-green">
                    Managed Accommodation Sanctuaries
                  </h2>
                  <p className="text-xs text-slate-muted">
                    Active listings under {user.memberships?.[0]?.organizationName || "your management"}
                  </p>
                </div>
                <Link
                  href="/owner/onboarding"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark transition shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Onboard New Stay</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {properties.map((p) => (
                  <div
                    key={p.id}
                    className="glass-panel p-6 rounded-[32px] border border-white/80 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-warm-sand shrink-0 shadow-inner">
                        <img
                          src={p.primaryImageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80"}
                          alt={p.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-forest-green/10 text-forest-green border border-forest-green/15">
                            {p.categoryName}
                          </span>
                          <span className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Active
                          </span>
                        </div>
                        <h3 className="text-lg font-serif font-bold text-forest-green">{p.name}</h3>
                        <p className="text-xs text-slate-muted">{p.destinationName}, Karnataka</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <Link
                        href={`/stays/${p.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-sage-border bg-white text-xs font-bold text-forest-green hover:bg-forest-green/5 transition shadow-2xs"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3 h-3 text-emerald-700" />
                      </Link>
                      <Link
                        href="/owner/calendar"
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark transition shadow-xs"
                      >
                        <span>Rates</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
