"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import {
  Search,
  Calendar,
  Users,
  MapPin,
  ChevronDown,
  X,
  Plus,
  Minus,
  Sparkles,
  Compass
} from "lucide-react";

interface SearchWidgetProps {
  initialDestination?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  compact?: boolean;
}

export default function SearchWidget({
  initialDestination = "",
  initialCheckIn = "",
  initialCheckOut = "",
  initialGuests = 2,
  compact = false,
}: SearchWidgetProps) {
  const router = useRouter();
  const { t, formatNumber, language } = useLanguage();

  const [destination, setDestination] = useState(initialDestination);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [adults, setAdults] = useState(initialGuests >= 1 ? initialGuests : 2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);
  const [showGuestPicker, setShowGuestPicker] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const destPickerRef = useRef<HTMLDivElement>(null);
  const guestPickerRef = useRef<HTMLDivElement>(null);
  const checkInInputRef = useRef<HTMLInputElement>(null);
  const checkOutInputRef = useRef<HTMLInputElement>(null);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        destPickerRef.current &&
        !destPickerRef.current.contains(event.target as Node)
      ) {
        setShowDestSuggestions(false);
      }
      if (
        guestPickerRef.current &&
        !guestPickerRef.current.contains(event.target as Node)
      ) {
        setShowGuestPicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Set default initial dates if not provided (tomorrow to 2 nights later)
  useEffect(() => {
    const today = new Date();
    if (!initialCheckIn) {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      setCheckIn(tomorrow.toISOString().split("T")[0]);
    }
    if (!initialCheckOut) {
      const dayAfter = new Date(today);
      dayAfter.setDate(dayAfter.getDate() + 3);
      setCheckOut(dayAfter.toISOString().split("T")[0]);
    }
  }, [initialCheckIn, initialCheckOut]);

  // Ensure checkout is after checkin
  const handleCheckInChange = (newCheckIn: string) => {
    setCheckIn(newCheckIn);
    if (newCheckIn && checkOut && newCheckIn >= checkOut) {
      const nextDay = new Date(newCheckIn);
      nextDay.setDate(nextDay.getDate() + 1);
      setCheckOut(nextDay.toISOString().split("T")[0]);
    }
  };

  // Calculate nights
  const nightsCount =
    checkIn && checkOut
      ? Math.max(
          1,
          Math.round(
            (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
              (1000 * 60 * 60 * 24)
          )
        )
      : 2;

  // Format readable luxury date display: "Thu, 29 Oct" or Kannada equivalent
  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return language === "kn" ? "ದಿನಾಂಕ ಆಯ್ಕೆಮಾಡಿ" : "Select date";
    try {
      const parts = dateStr.split("-").map(Number);
      if (parts.length < 3) return dateStr;
      const [year, month, day] = parts;
      const date = new Date(year, month - 1, day);
      if (isNaN(date.getTime())) return dateStr;

      if (language === "kn") {
        const knDays = ["ಭಾನು", "ಸೋಮ", "ಮಂಗಳ", "ಬುಧ", "ಗುರು", "ಶುಕ್ರ", "ಶನಿ"];
        const knMonths = [
          "ಜನ", "ಫೆಬ್ರ", "ಮಾರ್ಚ್", "ಏಪ್ರಿ", "ಮೇ", "ಜೂನ್",
          "ಜುಲೈ", "ಆಗ", "ಸೆಪ್ಟೆಂ", "ಅಕ್ಟೋ", "ನವೆಂ", "ಡಿಸೆಂ"
        ];
        return `${knDays[date.getDay()]}, ${formatNumber(day)} ${knMonths[date.getMonth()]}`;
      }

      const enDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const enMonths = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
      ];
      return `${enDays[date.getDay()]}, ${day} ${enMonths[date.getMonth()]}`;
    } catch {
      return dateStr;
    }
  };

  const popularDestinations = t.searchWidget.destinations;
  const totalGuests = adults + childrenCount;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (destination.trim()) query.set("destination", destination.trim());
    if (checkIn) query.set("checkIn", checkIn);
    if (checkOut) query.set("checkOut", checkOut);
    query.set("guests", totalGuests.toString());

    router.push(`/explore?${query.toString()}`);
  };

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div ref={containerRef} className="relative w-full max-w-4xl lg:max-w-[960px] xl:max-w-[1000px] mx-auto">
      {/* Refined Emerald/Amber Aura Glow */}
      <div className="absolute -inset-1.5 bg-gradient-to-r from-emerald-500/20 via-[#65E6B5]/25 to-amber-300/15 rounded-full blur-2xl opacity-75 pointer-events-none" />

      <form
        onSubmit={handleSearch}
        className="relative w-full bg-white/95 backdrop-blur-xl rounded-[28px] lg:rounded-full p-2 lg:p-2.5 border border-[#D8DFD9] shadow-[0_22px_50px_-12px_rgba(23,61,50,0.16)] transition-all duration-300 hover:border-[#173D32]/35"
      >
        <div className="flex flex-col gap-2 lg:gap-0 lg:flex-row items-stretch lg:items-center">
          
          {/* ======================================================== */}
          {/* 1. DESTINATION SEGMENT */}
          {/* ======================================================== */}
          <div
            ref={destPickerRef}
            className="relative flex-[1.6] px-3.5 lg:px-5 py-2.5 lg:py-3 rounded-2xl lg:rounded-full bg-[#F8F6F0]/70 lg:bg-transparent border border-[#E2DED5] lg:border-none hover:bg-[#F6F4ED] transition-colors duration-200 cursor-pointer group text-left min-w-0"
            onClick={() => setShowDestSuggestions(true)}
          >
            <label className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#596A61] group-hover:text-[#173D32] transition-colors mb-0.5 cursor-pointer">
              {t.searchWidget.destination}
            </label>
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-[#173D32] shrink-0" />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                onFocus={() => setShowDestSuggestions(true)}
                placeholder="Destination or 6-digit PIN (e.g. 581401)..."
                className="w-full bg-transparent text-xs sm:text-sm font-bold text-[#173D32] placeholder-[#73847B] focus:outline-none truncate"
              />
              {destination && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDestination("");
                  }}
                  className="p-1 text-[#73847B] hover:text-[#173D32] hover:bg-black/5 rounded-full transition-colors shrink-0"
                  title="Clear destination"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Suggestions Dropdown */}
            {showDestSuggestions && (
              <div
                className="absolute left-0 top-full mt-2 w-[330px] sm:w-[390px] max-w-[94vw] bg-white rounded-2xl shadow-[0_25px_60px_-15px_rgba(23,61,50,0.22)] border border-[#D8DFD9] p-3.5 z-50 animate-in fade-in zoom-in-95"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#E8EFEA] mb-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase font-extrabold tracking-wider text-[#596A61]">
                    <Compass className="w-3.5 h-3.5 text-[#173D32]" />
                    <span>{t.searchWidget.exploreGhats}</span>
                  </div>
                  <span className="text-[10px] font-bold text-[#173D32] bg-[#E8EFEA] px-2.5 py-0.5 rounded-full">
                    {t.searchWidget.karnataka}
                  </span>
                </div>

                {/* Scrollable Destination List */}
                <div className="flex flex-col gap-1 mt-1 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-[#173D32]/25 hover:scrollbar-thumb-[#173D32]/50 pr-1">
                  {popularDestinations.map((d) => (
                    <button
                      key={d.name}
                      type="button"
                      onClick={() => {
                        setDestination(d.name);
                        setShowDestSuggestions(false);
                      }}
                      className="flex items-center justify-between p-2.5 hover:bg-[#F6F4ED] rounded-xl text-left transition-colors group/item"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[#E8EFEA] group-hover/item:bg-[#173D32] flex items-center justify-center transition-colors shrink-0">
                          <MapPin className="w-3.5 h-3.5 text-[#173D32] group-hover/item:text-[#65E6B5] transition-colors" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#173D32] group-hover/item:text-[#173D32]">
                            {d.name}
                          </div>
                          <div className="text-[10px] text-[#596A61] line-clamp-1">{d.badge}</div>
                        </div>
                      </div>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#E8EFEA] text-[#173D32] group-hover/item:bg-[#173D32] group-hover/item:text-white transition-colors shrink-0">
                        {d.highlight}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Scroll Helper Hint */}
                <div className="pt-2 mt-1.5 border-t border-[#E8EFEA] px-2 flex items-center justify-between text-[10px] text-[#596A61]">
                  <span>{language === "kn" ? "ಹೆಚ್ಚಿನ ತಾಣಗಳಿಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ ↓" : "Scroll for more destinations ↓"}</span>
                  <span className="font-semibold text-[#173D32]">
                    {popularDestinations.length} {language === "kn" ? "ತಾಣಗಳು" : "destinations"}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Hairline Divider */}
          <div className="w-px h-8 bg-[#E2DED5] my-auto hidden lg:block shrink-0" />

          {/* ======================================================== */}
          {/* MOBILE 2-COL GRID FOR DATES (SIDE-BY-SIDE ON MOBILE) */}
          {/* ======================================================== */}
          <div className="grid grid-cols-2 lg:contents gap-2 lg:gap-0">
            {/* 2. CHECK-IN DATE SEGMENT */}
            <div
              className="relative flex-1 px-3.5 lg:px-5 py-2.5 lg:py-3 rounded-2xl lg:rounded-full bg-[#F8F6F0]/70 lg:bg-transparent border border-[#E2DED5] lg:border-none hover:bg-[#F6F4ED] transition-colors duration-200 cursor-pointer group/checkin text-left min-w-0"
              onClick={() => checkInInputRef.current?.showPicker?.()}
            >
              <label className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#596A61] group-hover/checkin:text-[#173D32] transition-colors mb-0.5 cursor-pointer">
                {t.searchWidget.checkIn}
              </label>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#173D32] shrink-0" />
                <span className="text-[11px] sm:text-sm font-bold text-[#173D32] whitespace-nowrap truncate">
                  {formatDisplayDate(checkIn)}
                </span>
              </div>

              {/* Native Date Input */}
              <input
                ref={checkInInputRef}
                type="date"
                value={checkIn}
                min={todayStr}
                onChange={(e) => handleCheckInChange(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                title="Select Check-In Date"
              />
            </div>

            {/* Hairline Divider */}
            <div className="w-px h-8 bg-[#E2DED5] my-auto hidden lg:block shrink-0" />

            {/* 3. CHECK-OUT DATE & NIGHTS PILL SEGMENT */}
            <div
              className="relative flex-[1.1] px-3.5 lg:px-5 py-2.5 lg:py-3 rounded-2xl lg:rounded-full bg-[#F8F6F0]/70 lg:bg-transparent border border-[#E2DED5] lg:border-none hover:bg-[#F6F4ED] transition-colors duration-200 cursor-pointer group/checkout text-left min-w-0"
              onClick={() => checkOutInputRef.current?.showPicker?.()}
            >
              <div className="flex items-center justify-between gap-1 mb-0.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#596A61] group-hover/checkout:text-[#173D32] transition-colors cursor-pointer">
                  {t.searchWidget.checkOut}
                </label>
                {nightsCount > 0 && (
                  <span className="text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider text-[#173D32] bg-[#E2EDE6] px-1.5 sm:px-2 py-0.5 rounded-full shrink-0">
                    {t.searchWidget.nights(nightsCount)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#173D32] shrink-0" />
                <span className="text-[11px] sm:text-sm font-bold text-[#173D32] whitespace-nowrap truncate">
                  {formatDisplayDate(checkOut)}
                </span>
              </div>

              {/* Native Date Input */}
              <input
                ref={checkOutInputRef}
                type="date"
                value={checkOut}
                min={checkIn || todayStr}
                onChange={(e) => setCheckOut(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                title="Select Check-Out Date"
              />
            </div>
          </div>

          {/* Hairline Divider */}
          <div className="w-px h-8 bg-[#E2DED5] my-auto hidden lg:block shrink-0" />

          {/* ======================================================== */}
          {/* 4. GUESTS PICKER SEGMENT */}
          {/* ======================================================== */}
          <div
            ref={guestPickerRef}
            className="relative flex-1 px-3.5 lg:px-5 py-2.5 lg:py-3 rounded-2xl lg:rounded-full bg-[#F8F6F0]/70 lg:bg-transparent border border-[#E2DED5] lg:border-none hover:bg-[#F6F4ED] transition-colors duration-200 cursor-pointer group/guests text-left min-w-0"
            onClick={() => setShowGuestPicker(!showGuestPicker)}
          >
            <label className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#596A61] group-hover/guests:text-[#173D32] transition-colors mb-0.5 cursor-pointer">
              {t.searchWidget.guests}
            </label>
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <Users className="w-4 h-4 text-[#173D32] shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-[#173D32] truncate">
                  {t.searchWidget.guestCount(totalGuests)}
                </span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#596A61] group-hover/guests:text-[#173D32] transition-transform duration-200 shrink-0 ${
                  showGuestPicker ? "rotate-180 text-[#173D32]" : ""
                }`}
              />
            </div>

            {/* Interactive Guest Dropdown */}
            {showGuestPicker && (
              <div
                className="absolute right-0 top-full mt-3 w-76 max-w-[92vw] bg-white rounded-2xl shadow-[0_25px_60px_-15px_rgba(23,61,50,0.22)] border border-[#D8DFD9] p-4 z-50 animate-in fade-in zoom-in-95 space-y-3.5"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-[#E8EFEA] pb-2">
                  <p className="text-xs font-bold text-[#173D32]">
                    {t.searchWidget.selectTravelers}
                  </p>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8EFEA] text-[#173D32]">
                    {formatNumber(totalGuests)} {totalGuests === 1 ? (language === "kn" ? "ಅತಿಥಿ" : "Guest") : (language === "kn" ? "ಅತಿಥಿಗಳು" : "Guests")}
                  </span>
                </div>

                {/* Adults */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-[#173D32]">{t.searchWidget.adults}</div>
                    <div className="text-[10px] text-[#596A61]">{t.searchWidget.adultsDesc}</div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={adults <= 1}
                      onClick={() => setAdults(Math.max(1, adults - 1))}
                      className="w-7 h-7 rounded-full border border-[#D8DFD9] flex items-center justify-center text-[#173D32] hover:bg-[#E8EFEA] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      title="Decrease Adults"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold w-4 text-center text-[#173D32]">{formatNumber(adults)}</span>
                    <button
                      type="button"
                      onClick={() => setAdults(adults + 1)}
                      className="w-7 h-7 rounded-full border border-[#D8DFD9] flex items-center justify-center text-[#173D32] hover:bg-[#E8EFEA] transition-colors"
                      title="Increase Adults"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Children */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-[#173D32]">{t.searchWidget.children}</div>
                    <div className="text-[10px] text-[#596A61]">{t.searchWidget.childrenDesc}</div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={childrenCount <= 0}
                      onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                      className="w-7 h-7 rounded-full border border-[#D8DFD9] flex items-center justify-center text-[#173D32] hover:bg-[#E8EFEA] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      title="Decrease Children"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold w-4 text-center text-[#173D32]">{formatNumber(childrenCount)}</span>
                    <button
                      type="button"
                      onClick={() => setChildrenCount(childrenCount + 1)}
                      className="w-7 h-7 rounded-full border border-[#D8DFD9] flex items-center justify-center text-[#173D32] hover:bg-[#E8EFEA] transition-colors"
                      title="Increase Children"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* OK Action Button */}
                <div className="pt-2.5 border-t border-[#E8EFEA]">
                  <button
                    type="button"
                    onClick={() => setShowGuestPicker(false)}
                    className="w-full py-2 px-4 rounded-xl bg-[#173D32] hover:bg-[#244D3E] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5 active:scale-98"
                  >
                    <span>{language === "kn" ? "ಸರಿ (OK)" : "OK"}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* 5. LUXURY CTA DISCOVER BUTTON (DESKTOP) */}
          {/* ======================================================== */}
          <div className="hidden lg:flex items-center pl-2 pr-1 py-1 shrink-0">
            <button
              type="submit"
              className="relative group/btn px-6 py-3.5 rounded-full bg-gradient-to-r from-[#173D32] via-[#1E4D3F] to-[#173D32] text-white shadow-[0_8px_20px_-4px_rgba(23,61,50,0.35)] hover:shadow-[0_12px_28px_-3px_rgba(23,61,50,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2.5 shrink-0 overflow-hidden"
            >
              {/* Subtle hover shimmer */}
              <div className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
              
              <span className="w-7 h-7 rounded-full bg-[#65E6B5]/20 flex items-center justify-center group-hover/btn:bg-[#65E6B5]/30 group-hover/btn:scale-105 transition-all">
                <Search className="w-3.5 h-3.5 text-[#65E6B5] stroke-[2.5]" />
              </span>
              <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-white whitespace-nowrap">
                {t.searchWidget.discoverStays}
              </span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* MOBILE CTA SEARCH BUTTON */}
        {/* ======================================================== */}
        <div className="lg:hidden pt-3 px-1">
          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-2xl text-white text-sm font-bold tracking-wide flex items-center justify-center gap-2 bg-gradient-to-r from-[#173D32] to-[#244D3E] shadow-md active:scale-[0.99] transition-all"
          >
            <Search className="w-4 h-4 stroke-[2.5] text-[#65E6B5]" />
            <span>{t.searchWidget.discoverWesternGhatsStays}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
