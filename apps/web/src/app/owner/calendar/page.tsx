"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getOwnerCalendar,
  addAvailabilityBlock,
  deleteAvailabilityBlock,
  setRateOverride,
  getOwnerIcalFeeds,
  connectOwnerIcalFeed,
  syncOwnerIcalFeedNow,
  toggleOwnerIcalFeed,
  deleteOwnerIcalFeed
} from "@/lib/api";
import type { IcalFeedItem } from "@/types";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Lock,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  X,
  ArrowLeft,
  Building2,
  Clock,
  Sparkles,
  BedDouble,
  BarChart3,
  Percent,
  Layers,
  Sliders,
  Check,
  RefreshCw,
  Link2,
  Pause,
  Play,
  Trash2,
  AlertTriangle
} from "lucide-react";

export const dynamic = "force-dynamic";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function OwnerCalendarPage() {
  const router = useRouter();
  const { user, isHost, isAdmin, isLoading: authLoading } = useAuth();
  const { formatPrice } = useLanguage();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>("");

  // Modals state
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Form states
  const [targetUnitId, setTargetUnitId] = useState<string>("");
  const [blockStart, setBlockStart] = useState("");
  const [blockEnd, setBlockEnd] = useState("");
  const [blockReason, setBlockReason] = useState("Private Reserve / Maintenance");

  const [rateStart, setRateStart] = useState("");
  const [rateEnd, setRateEnd] = useState("");
  const [newRate, setNewRate] = useState<number>(3500);
  const [isClosed, setIsClosed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // External iCal Sync states
  const [icalFeeds, setIcalFeeds] = useState<IcalFeedItem[]>([]);
  const [loadingFeeds, setLoadingFeeds] = useState(false);
  const [isIcalModalOpen, setIsIcalModalOpen] = useState(false);
  const [icalUnitId, setIcalUnitId] = useState("");
  const [icalProvider, setIcalProvider] = useState("Airbnb");
  const [icalFeedUrl, setIcalFeedUrl] = useState("");
  const [syncingFeedId, setSyncingFeedId] = useState<string | null>(null);

  const month = currentDate.getMonth() + 1;
  const year = currentDate.getFullYear();

  useEffect(() => {
    if (!authLoading && !isHost && !isAdmin) {
      router.push("/");
    }
  }, [user, isHost, isAdmin, authLoading, router]);

  const fetchCalendar = async () => {
    try {
      setLoading(true);
      const data = await getOwnerCalendar(month, year);
      setCalendarData(data);
      if (data.length > 0 && !selectedPropertyId) {
        setSelectedPropertyId(data[0].propertyId);
      }
    } catch (err: any) {
      console.error("Failed to load calendar", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeeds = async () => {
    try {
      setLoadingFeeds(true);
      const feeds = await getOwnerIcalFeeds();
      setIcalFeeds(feeds);
    } catch {
      // Ignore if backend iCal routes unavailable
    } finally {
      setLoadingFeeds(false);
    }
  };

  useEffect(() => {
    if (user && (isHost || isAdmin)) {
      fetchCalendar();
      fetchFeeds();
    }
  }, [user, isHost, isAdmin, month, year]);

  const handleConnectIcalFeed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!icalUnitId || !icalFeedUrl.trim()) return;
    try {
      setSubmitting(true);
      setActionError(null);
      const result = await connectOwnerIcalFeed({
        accommodationUnitId: icalUnitId,
        providerName: icalProvider,
        feedUrl: icalFeedUrl.trim(),
      });
      setIsIcalModalOpen(false);
      setIcalFeedUrl("");
      if (result.errorMessage) {
        setActionError(result.errorMessage);
      } else {
        setActionSuccess(
          `Connected & synced ${result.eventsSyncedCount} blocked reservation range(s).` +
            (result.conflictNote ? ` Conflict warning: ${result.conflictNote}` : "")
        );
      }
      await Promise.all([fetchFeeds(), fetchCalendar()]);
    } catch (err: any) {
      setActionError(err?.message || "Failed to connect iCal calendar feed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSyncFeedNow = async (feedId: string) => {
    setSyncingFeedId(feedId);
    setActionError(null);
    try {
      const result = await syncOwnerIcalFeedNow(feedId);
      if (result.errorMessage) {
        setActionError(result.errorMessage);
      } else {
        setActionSuccess(
          `Synced ${result.eventsSyncedCount} iCal event(s).` +
            (result.conflictNote ? ` Notice: ${result.conflictNote}` : "")
        );
      }
      await Promise.all([fetchFeeds(), fetchCalendar()]);
    } catch (err: any) {
      setActionError(err?.message || "Sync failed.");
    } finally {
      setSyncingFeedId(null);
    }
  };

  const handleToggleFeed = async (feedId: string) => {
    try {
      await toggleOwnerIcalFeed(feedId);
      await fetchFeeds();
    } catch (err: any) {
      setActionError(err?.message || "Could not update feed status.");
    }
  };

  const handleDeleteFeed = async (feedId: string) => {
    try {
      await deleteOwnerIcalFeed(feedId);
      setActionSuccess("Disconnected external iCal feed and cleared synced blocks.");
      await Promise.all([fetchFeeds(), fetchCalendar()]);
    } catch (err: any) {
      setActionError(err?.message || "Could not remove iCal feed.");
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 2, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month, 1));
  };

  const handleCreateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUnitId || !blockStart || !blockEnd) return;
    try {
      setSubmitting(true);
      setActionError(null);
      await addAvailabilityBlock({
        accommodationUnitId: targetUnitId,
        startDate: blockStart,
        endDate: blockEnd,
        reason: blockReason,
      });
      setActionSuccess("Dates blocked from booking successfully.");
      setIsBlockModalOpen(false);
      fetchCalendar();
    } catch (err: any) {
      setActionError(err.message || "Failed to block dates.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUnitId || !rateStart || !rateEnd || !newRate) return;
    try {
      setSubmitting(true);
      setActionError(null);
      await setRateOverride({
        accommodationUnitId: targetUnitId,
        startDate: rateStart,
        endDate: rateEnd,
        price: Number(newRate),
        isClosed: isClosed,
      });
      setActionSuccess("Custom nightly rates published successfully.");
      setIsRateModalOpen(false);
      fetchCalendar();
    } catch (err: any) {
      setActionError(err.message || "Failed to update rates.");
    } finally {
      setSubmitting(false);
    }
  };

  const monthName = currentDate.toLocaleString("default", { month: "long" });
  const activeProperty = calendarData.find((p) => p.propertyId === selectedPropertyId) || calendarData[0];

  // Calculate first day of month Monday-based offset (0 = Mon, ..., 6 = Sun)
  const firstDay = new Date(year, month - 1, 1);
  const startingDayOfWeek = firstDay.getDay(); // 0 is Sunday
  const startOffset = (startingDayOfWeek + 6) % 7;

  // Aggregate stats across units for active property
  const totalUnits = activeProperty?.units?.length || 0;
  let totalDays = 0;
  let bookedDays = 0;
  let blockedDays = 0;

  activeProperty?.units?.forEach((u: any) => {
    u.days?.forEach((d: any) => {
      totalDays++;
      if (d.hasBooking) bookedDays++;
      if (d.isBlocked) blockedDays++;
    });
  });

  const occupancyRate = totalDays > 0 ? Math.round((bookedDays / totalDays) * 100) : 0;

  const handleQuickDayClick = (unitId: string, dayDate: string, currentPrice: number) => {
    setTargetUnitId(unitId);
    setBlockStart(dayDate);
    setBlockEnd(dayDate);
    setRateStart(dayDate);
    setRateEnd(dayDate);
    setNewRate(currentPrice || 3500);
    setIsRateModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-warm-ivory py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Top Header & Breadcrumb */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-sage-border/60">
          <div>
            <Link
              href="/owner"
              className="inline-flex items-center text-xs font-semibold text-slate-muted hover:text-forest-green mb-3 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back to Host Portal
            </Link>
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-forest-green/10 text-forest-green flex items-center justify-center">
                <CalendarIcon className="w-5 h-5" />
              </span>
              <div>
                <h1 className="text-3xl sm:text-4xl font-serif font-black text-forest-green tracking-tight">
                  Inventory & Dynamic Pricing
                </h1>
                <p className="text-xs sm:text-sm text-slate-muted mt-0.5">
                  Real-time rate management, holiday adjustments, and inventory controls across your sanctuary.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                if (activeProperty?.units?.[0]) {
                  setTargetUnitId(activeProperty.units[0].unitId);
                }
                setIsBlockModalOpen(true);
              }}
              className="inline-flex items-center px-4 py-2.5 rounded-full border border-sage-border bg-white text-forest-green text-xs font-bold hover:bg-forest-green/5 transition shadow-xs"
            >
              <Lock className="w-3.5 h-3.5 mr-2 text-red-500" />
              <span>Block Dates</span>
            </button>
            <button
              onClick={() => {
                if (activeProperty?.units?.[0]) {
                  setTargetUnitId(activeProperty.units[0].unitId);
                  setNewRate(activeProperty.units[0].baseRate || 3500);
                }
                setIsRateModalOpen(true);
              }}
              className="inline-flex items-center px-5 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark transition shadow-md"
            >
              <DollarSign className="w-3.5 h-3.5 mr-1.5 text-emerald-300" />
              <span>Set Custom Rates</span>
            </button>
            <button
              onClick={() => {
                if (activeProperty?.units?.[0]) {
                  setIcalUnitId(activeProperty.units[0].unitId);
                }
                setIsIcalModalOpen(true);
              }}
              className="inline-flex items-center px-4 py-2.5 rounded-full border border-emerald-700/30 bg-emerald-50 text-forest-green text-xs font-bold hover:bg-emerald-100 transition shadow-xs"
            >
              <Link2 className="w-3.5 h-3.5 mr-1.5 text-emerald-700" />
              <span>Connect iCal Feed</span>
            </button>
          </div>
        </div>

        {/* Notifications */}
        {actionSuccess && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-900 text-xs font-semibold flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{actionSuccess}</span>
            </div>
            <button onClick={() => setActionSuccess(null)} className="text-emerald-700 hover:text-emerald-900">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {actionError && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-900 text-xs font-semibold flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{actionError}</span>
            </div>
            <button onClick={() => setActionError(null)} className="text-red-700 hover:text-red-900">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Controls Bar: Sanctuary Selection & Month Navigator */}
        <div className="glass-panel p-5 rounded-[28px] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-forest-green/10 flex items-center justify-center text-forest-green shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-muted block">
                Active Property
              </span>
              <div className="relative inline-block mt-0.5">
                <select
                  value={selectedPropertyId}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                  className="appearance-none bg-white/90 border border-sage-border rounded-xl px-3.5 py-1.5 pr-8 text-xs font-bold text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20 cursor-pointer shadow-2xs"
                >
                  {calendarData.map((p) => (
                    <option key={p.propertyId} value={p.propertyId}>
                      {p.propertyName}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-forest-green">
                  <ChevronRight className="w-3.5 h-3.5 rotate-90" />
                </div>
              </div>
            </div>
          </div>

          {/* Month Switcher */}
          <div className="flex items-center justify-between md:justify-end gap-3">
            <button
              onClick={handlePrevMonth}
              className="p-2.5 rounded-full border border-sage-border bg-white text-forest-green hover:bg-forest-green/5 transition shadow-2xs"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="px-5 py-2 rounded-full bg-forest-green text-white font-serif font-bold text-sm tracking-wide shadow-xs min-w-[170px] text-center">
              {monthName} {year}
            </div>
            <button
              onClick={handleNextMonth}
              className="p-2.5 rounded-full border border-sage-border bg-white text-forest-green hover:bg-forest-green/5 transition shadow-2xs"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Executive KPI Overview Bar */}
        {activeProperty && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-muted block">
                  Accommodation Units
                </span>
                <span className="text-2xl font-serif font-black text-forest-green mt-1 block">
                  {totalUnits}
                </span>
                <span className="text-[11px] text-slate-muted">Rooms & Cottages</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-forest-green/10 text-forest-green flex items-center justify-center">
                <BedDouble className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-muted block">
                  Est. Occupancy
                </span>
                <span className="text-2xl font-serif font-black text-forest-green mt-1 block">
                  {occupancyRate}%
                </span>
                <span className="text-[11px] text-emerald-700 font-medium">In {monthName}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center">
                <Percent className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-muted block">
                  Reserved Nights
                </span>
                <span className="text-2xl font-serif font-black text-amber-800 mt-1 block">
                  {bookedDays}
                </span>
                <span className="text-[11px] text-slate-muted">Confirmed guest stays</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-muted block">
                  Maintenance Holds
                </span>
                <span className="text-2xl font-serif font-black text-rose-800 mt-1 block">
                  {blockedDays}
                </span>
                <span className="text-[11px] text-slate-muted">Unavailable nights</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-700 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
            </div>
          </div>
        )}

        {/* Calendar Grid Display */}
        {loading ? (
          <div className="glass-panel p-16 text-center rounded-[32px]">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-3 border-forest-green border-t-transparent"></div>
            <p className="mt-3 text-xs font-semibold text-slate-muted">
              Syncing live availability & nightly rates...
            </p>
          </div>
        ) : !activeProperty || !activeProperty.units || activeProperty.units.length === 0 ? (
          <div className="glass-panel p-16 text-center rounded-[32px] space-y-3">
            <CalendarIcon className="w-12 h-12 text-slate-muted mx-auto opacity-40" />
            <h3 className="text-lg font-serif font-bold text-forest-green">No Accommodation Units Found</h3>
            <p className="text-xs text-slate-muted max-w-sm mx-auto">
              Add rooms, luxury tents, or heritage villas to this property in the Listings Manager to configure inventory and calendar rates.
            </p>
            <Link
              href="/owner/properties"
              className="inline-flex items-center px-4 py-2 rounded-full bg-forest-green text-white text-xs font-bold mt-2 hover:bg-forest-dark"
            >
              Manage Listings
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {activeProperty.units.map((unit: any) => (
              <div
                key={unit.unitId}
                className="glass-panel rounded-[32px] overflow-hidden shadow-sm border border-white/60"
              >
                {/* Unit Header & Legend */}
                <div className="p-5 sm:p-6 bg-white/70 border-b border-sage-border/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-2xl bg-forest-green/10 text-forest-green flex items-center justify-center shrink-0">
                      <BedDouble className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="text-lg font-serif font-bold text-forest-green">
                        {unit.unitName}
                      </h3>
                      <p className="text-xs text-slate-muted font-medium">
                        Standard Baseline: <strong className="text-forest-green font-bold">{formatPrice(unit.baseRate)}</strong> / night
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-800 font-semibold border border-emerald-500/20">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Available
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-900 font-semibold border border-amber-500/25">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span> Reserved
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-900 font-semibold border border-rose-500/20">
                      <span className="w-2 h-2 rounded-full bg-rose-500"></span> Blocked
                    </span>
                  </div>
                </div>

                {/* Calendar Table with Weekday Headers */}
                <div className="p-5 sm:p-6 overflow-x-auto">
                  <div className="min-w-[760px]">
                    {/* Weekday Row */}
                    <div className="grid grid-cols-7 gap-2.5 mb-2.5">
                      {WEEKDAYS.map((dayName, idx) => (
                        <div
                          key={dayName}
                          className={`text-center py-2 text-[11px] font-black uppercase tracking-wider ${
                            idx >= 5 ? "text-amber-800 bg-amber-500/10 rounded-xl" : "text-slate-muted"
                          }`}
                        >
                          {dayName}
                        </div>
                      ))}
                    </div>

                    {/* Day Matrix */}
                    <div className="grid grid-cols-7 gap-2.5">
                      {/* Leading Empty Cells for Calendar Alignment */}
                      {Array.from({ length: startOffset }).map((_, emptyIdx) => (
                        <div
                          key={`empty-${emptyIdx}`}
                          className="min-h-[88px] rounded-2xl border border-dashed border-sage-border/40 bg-warm-sand/30 opacity-40"
                        />
                      ))}

                      {/* Actual Month Days */}
                      {unit.days.map((day: any, idx: number) => {
                        const dayNum = new Date(day.date).getDate();
                        const isWeekend = new Date(day.date).getDay() === 0 || new Date(day.date).getDay() === 6;

                        return (
                          <div
                            key={idx}
                            onClick={() => handleQuickDayClick(unit.unitId, day.date, day.price)}
                            role="button"
                            tabIndex={0}
                            title="Click to set rate or block"
                            className={`group relative p-3 rounded-2xl border text-xs flex flex-col justify-between transition-all duration-200 min-h-[88px] cursor-pointer select-none ${
                              day.isBlocked
                                ? "bg-rose-50/80 border-rose-200/80 text-rose-950 shadow-2xs hover:border-rose-400"
                                : day.hasBooking
                                ? "bg-amber-50/90 border-amber-200/90 text-amber-950 shadow-2xs hover:border-amber-400"
                                : isWeekend
                                ? "bg-forest-green/5 border-forest-green/20 text-forest-green hover:border-forest-green/50 hover:bg-forest-green/10"
                                : "bg-white/90 border-sage-border/80 text-charcoal hover:border-forest-green/40 hover:bg-white hover:shadow-sm"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-serif font-black text-sm tracking-tight">{dayNum}</span>
                              {day.isBlocked && (
                                <span className="p-1 rounded-full bg-rose-200/60 text-rose-700">
                                  <Lock className="w-3 h-3" />
                                </span>
                              )}
                              {day.hasBooking && (
                                <span className="p-1 rounded-full bg-amber-200/60 text-amber-800">
                                  <Clock className="w-3 h-3" />
                                </span>
                              )}
                              {!day.isBlocked && !day.hasBooking && isWeekend && (
                                <span className="text-[9px] font-bold uppercase tracking-wider text-forest-green/60">
                                  Wkd
                                </span>
                              )}
                            </div>

                            <div className="mt-2">
                              {day.isBlocked ? (
                                <span className="text-[10px] font-bold text-rose-700 truncate block">
                                  {day.blockReason || "Blocked"}
                                </span>
                              ) : day.hasBooking ? (
                                <div>
                                  <span className="text-[10px] font-bold text-amber-900 truncate block">
                                    {day.bookingGuestName || "Reserved"}
                                  </span>
                                  <span className="text-[9px] text-amber-700/80 block">Guest Stay</span>
                                </div>
                              ) : (
                                <div>
                                  <span className="text-xs font-serif font-black text-forest-green block">
                                    {formatPrice(day.price)}
                                  </span>
                                  <span className="text-[9px] text-slate-muted block font-medium">nightly</span>
                                </div>
                              )}
                            </div>

                            {/* Hover Quick Edit Icon Indicator */}
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="p-1 rounded-full bg-forest-green text-white block">
                                <DollarSign className="w-2.5 h-2.5" />
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Phase 3: External iCal Availability Synchronization */}
        <div className="glass-panel rounded-[32px] p-6 sm:p-8 border border-white/80 shadow-md space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 bg-emerald-500/10 px-2.5 py-0.5 rounded-full inline-block mb-1">
                Auto-Sync Every 20 Mins
              </span>
              <h2 className="text-xl font-serif font-black text-forest-green">
                External Channel iCal Synchronization
              </h2>
              <p className="text-xs text-slate-muted">
                Connect Airbnb, Booking.com, Goibibo, or Google Calendar (.ics) feeds to automatically block booked dates and prevent double-bookings. Confirmed Karavali Go reservations are never overwritten.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (activeProperty?.units?.[0]) {
                  setIcalUnitId(activeProperty.units[0].unitId);
                }
                setIsIcalModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark transition shrink-0"
            >
              <Link2 className="w-3.5 h-3.5 text-emerald-300" />
              <span>Add iCal Feed</span>
            </button>
          </div>

          {loadingFeeds ? (
            <div className="text-xs text-slate-muted">Loading connected calendar feeds...</div>
          ) : icalFeeds.length === 0 ? (
            <div className="p-6 rounded-2xl bg-warm-sand/50 border border-sage-border/60 text-xs text-slate-muted text-center">
              No external iCal feeds connected yet. Connect your Airbnb, Booking.com, or Google Calendar `.ics` export link to sync blocked dates automatically.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {icalFeeds.map((feed) => (
                <div key={feed.id} className="p-4 rounded-2xl bg-white border border-sage-border space-y-3 shadow-2xs">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-forest-green">{feed.providerName}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            feed.status === "Connected"
                              ? "bg-emerald-100 text-emerald-800"
                              : feed.status === "Error"
                                ? "bg-rose-100 text-rose-800"
                                : feed.status === "Paused"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {feed.status}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-charcoal mt-0.5">
                        {feed.propertyName} — {feed.unitName}
                      </p>
                      <p className="text-[11px] text-slate-muted truncate max-w-xs">{feed.feedUrl}</p>
                    </div>
                    <span className="text-[11px] font-bold text-forest-green bg-forest-green/5 px-2.5 py-1 rounded-full shrink-0">
                      {feed.eventsSyncedCount} synced
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-muted">
                    Last synchronized:{" "}
                    <strong className="text-charcoal">
                      {feed.lastSyncedAtUtc
                        ? new Date(feed.lastSyncedAtUtc).toLocaleString()
                        : "Pending initial sync"}
                    </strong>
                  </div>

                  {feed.lastSyncError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-1.5 text-[11px] text-rose-800">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                      <span>{feed.lastSyncError}</span>
                    </div>
                  )}

                  {feed.lastConflictNote && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-1.5 text-[11px] text-amber-900">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                      <span>{feed.lastConflictNote}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-sage-border/50">
                    <button
                      type="button"
                      disabled={syncingFeedId === feed.id}
                      onClick={() => handleSyncFeedNow(feed.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-forest-green text-white text-[11px] font-bold hover:bg-forest-dark transition"
                    >
                      <RefreshCw className={`w-3 h-3 ${syncingFeedId === feed.id ? "animate-spin" : ""}`} />
                      <span>{syncingFeedId === feed.id ? "Syncing..." : "Sync Now"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFeed(feed.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-sage-border bg-white text-[11px] font-bold text-charcoal hover:bg-warm-sand/50 transition"
                    >
                      {feed.isActive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      <span>{feed.isActive ? "Pause" : "Resume"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFeed(feed.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-rose-200 bg-rose-50 text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition ml-auto"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal: Connect External iCal Feed */}
        {isIcalModalOpen && (
          <div className="fixed inset-0 z-50 bg-forest-dark/40 backdrop-blur-md flex items-center justify-center p-4">
            <div className="glass-panel bg-white/95 rounded-[32px] max-w-md w-full p-7 shadow-2xl border border-white/80">
              <div className="flex items-center justify-between pb-4 border-b border-sage-border/60">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center">
                    <Link2 className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-lg font-serif font-black text-forest-green">Connect iCal Feed</h3>
                    <p className="text-xs text-slate-muted">Airbnb, Booking.com, Goibibo, or Google .ics link</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsIcalModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-sage-border/30"
                >
                  <X className="w-4 h-4 text-slate-muted" />
                </button>
              </div>

              <form onSubmit={handleConnectIcalFeed} className="space-y-4 mt-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Accommodation Unit</label>
                  <select
                    required
                    value={icalUnitId}
                    onChange={(e) => setIcalUnitId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs font-bold text-forest-green bg-white"
                  >
                    <option value="">Select unit...</option>
                    {calendarData.flatMap((prop) =>
                      (prop.units || []).map((u: any) => (
                        <option key={u.unitId} value={u.unitId}>
                          {prop.propertyName} — {u.unitName}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">External Calendar Provider</label>
                  <select
                    value={icalProvider}
                    onChange={(e) => setIcalProvider(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs font-bold text-charcoal bg-white"
                  >
                    <option value="Airbnb">Airbnb</option>
                    <option value="Booking.com">Booking.com</option>
                    <option value="Goibibo">Goibibo / MakeMyTrip</option>
                    <option value="Google Calendar">Google Calendar</option>
                    <option value="Custom iCal">Custom iCal (.ics)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">iCal (.ics) Feed URL</label>
                  <input
                    type="url"
                    required
                    placeholder="https://www.airbnb.com/calendar/ical/..."
                    value={icalFeedUrl}
                    onChange={(e) => setIcalFeedUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsIcalModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-sage-border text-xs font-bold text-slate-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark transition"
                  >
                    {submitting ? "Connecting & Syncing..." : "Connect & Sync Now"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Block Dates */}
        {isBlockModalOpen && (
          <div className="fixed inset-0 z-50 bg-forest-dark/40 backdrop-blur-md flex items-center justify-center p-4">
            <div className="glass-panel bg-white/95 rounded-[32px] max-w-md w-full p-7 shadow-2xl border border-white/80 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-4 border-b border-sage-border/60">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-700 flex items-center justify-center">
                    <Lock className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-lg font-serif font-black text-forest-green">
                      Block Unit Dates
                    </h3>
                    <p className="text-[11px] text-slate-muted">Prevent bookings for maintenance or private holds.</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsBlockModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-muted hover:bg-forest-green/10 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateBlock} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1.5">Accommodation Unit</label>
                  <select
                    value={targetUnitId}
                    onChange={(e) => setTargetUnitId(e.target.value)}
                    required
                    className="w-full border border-sage-border rounded-xl p-2.5 text-xs font-bold bg-white text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  >
                    {activeProperty?.units?.map((u: any) => (
                      <option key={u.unitId} value={u.unitId}>
                        {u.unitName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1.5">Start Date</label>
                    <input
                      type="date"
                      value={blockStart}
                      onChange={(e) => setBlockStart(e.target.value)}
                      required
                      className="w-full border border-sage-border rounded-xl p-2.5 text-xs font-semibold bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1.5">End Date</label>
                    <input
                      type="date"
                      value={blockEnd}
                      onChange={(e) => setBlockEnd(e.target.value)}
                      required
                      className="w-full border border-sage-border rounded-xl p-2.5 text-xs font-semibold bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1.5">Hold Reason</label>
                  <input
                    type="text"
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    placeholder="e.g. Scheduled monsoon shutdown, family reserve"
                    className="w-full border border-sage-border rounded-xl p-2.5 text-xs font-medium bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsBlockModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-sage-border text-xs font-bold text-slate-muted hover:bg-forest-green/5 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 bg-rose-600 text-white rounded-full text-xs font-bold hover:bg-rose-700 transition shadow-sm"
                  >
                    {submitting ? "Applying Block..." : "Confirm Hold"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Custom Rates */}
        {isRateModalOpen && (
          <div className="fixed inset-0 z-50 bg-forest-dark/40 backdrop-blur-md flex items-center justify-center p-4">
            <div className="glass-panel bg-white/95 rounded-[32px] max-w-md w-full p-7 shadow-2xl border border-white/80 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-4 border-b border-sage-border/60">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-forest-green/10 text-forest-green flex items-center justify-center">
                    <DollarSign className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-lg font-serif font-black text-forest-green">
                      Set Custom Nightly Rate
                    </h3>
                    <p className="text-[11px] text-slate-muted">Seasonal adjustments or holiday surcharges.</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsRateModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-muted hover:bg-forest-green/10 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSetRate} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1.5">Accommodation Unit</label>
                  <select
                    value={targetUnitId}
                    onChange={(e) => setTargetUnitId(e.target.value)}
                    required
                    className="w-full border border-sage-border rounded-xl p-2.5 text-xs font-bold bg-white text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  >
                    {activeProperty?.units?.map((u: any) => (
                      <option key={u.unitId} value={u.unitId}>
                        {u.unitName} (Default: {formatPrice(u.baseRate)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1.5">Start Date</label>
                    <input
                      type="date"
                      value={rateStart}
                      onChange={(e) => setRateStart(e.target.value)}
                      required
                      className="w-full border border-sage-border rounded-xl p-2.5 text-xs font-semibold bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1.5">End Date</label>
                    <input
                      type="date"
                      value={rateEnd}
                      onChange={(e) => setRateEnd(e.target.value)}
                      required
                      className="w-full border border-sage-border rounded-xl p-2.5 text-xs font-semibold bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1.5">Custom Nightly Rate (INR ₹)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-serif font-bold text-forest-green">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="1"
                      value={newRate}
                      onChange={(e) => setNewRate(Number(e.target.value))}
                      required
                      className="w-full border border-sage-border rounded-xl pl-8 p-2.5 text-sm font-serif font-bold bg-white text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>
                  <p className="text-[10px] text-slate-muted mt-1 font-medium">
                    Applicable to all dates in the range. Instant calculations will reflect on guest search.
                  </p>
                </div>

                <div className="pt-3 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsRateModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-sage-border text-xs font-bold text-slate-muted hover:bg-forest-green/5 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 bg-forest-green text-white rounded-full text-xs font-bold hover:bg-forest-dark transition shadow-md"
                  >
                    {submitting ? "Publishing..." : "Publish Rates"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
