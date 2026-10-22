"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { Search, Calendar, Users, MapPin, Sparkles, ChevronDown } from "lucide-react";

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
  const { t } = useLanguage();

  const [destination, setDestination] = useState(initialDestination);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(initialGuests);
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);

  React.useEffect(() => {
    if (!initialCheckIn) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setCheckIn(tomorrow.toISOString().split("T")[0]);
    }
    if (!initialCheckOut) {
      const dayAfter = new Date();
      dayAfter.setDate(dayAfter.getDate() + 3);
      setCheckOut(dayAfter.toISOString().split("T")[0]);
    }
  }, [initialCheckIn, initialCheckOut]);

  const popularDestinations = [
    { name: "Joida", district: "Uttara Kannada", slug: "joida", badge: "Nature Hub" },
    { name: "Dandeli", district: "Uttara Kannada", slug: "dandeli", badge: "River Rafting" },
    { name: "Gokarna", district: "Uttara Kannada", slug: "gokarna", badge: "Coastal Cliffs" },
    { name: "Karwar", district: "Uttara Kannada", slug: "karwar", badge: "Island Stays" },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (destination) query.set("destination", destination.trim());
    if (checkIn) query.set("checkIn", checkIn);
    if (checkOut) query.set("checkOut", checkOut);
    if (guests > 1) query.set("guests", guests.toString());

    router.push(`/explore?${query.toString()}`);
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      {/* Ambient background glow */}
      <div className="absolute -inset-1.5 bg-gradient-to-r from-emerald-600/20 via-forest-green/20 to-amber-600/10 rounded-full blur-xl opacity-75 pointer-events-none"></div>

      <form
        onSubmit={handleSearch}
        className="relative w-full bg-white rounded-3xl lg:rounded-full p-2.5 lg:p-3 transition-all duration-300 border border-[#D5DFD8] shadow-2xl"
      >
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center divide-y lg:divide-y-0 lg:divide-x divide-sage-border/60">
          {/* Destination */}
          <div className="relative flex-1 px-4 lg:px-5 py-2.5">
            <span className="block text-[10px] font-black uppercase tracking-wider text-[#55665D]">
              Where to?
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <MapPin className="w-4 h-4 text-[#1B3B2B] shrink-0" />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                onFocus={() => setShowDestSuggestions(true)}
                onBlur={() => setTimeout(() => setShowDestSuggestions(false), 250)}
                placeholder="Search Joida, Dandeli, Gokarna..."
                className="w-full bg-transparent text-sm font-bold text-[#141A16] placeholder-[#55665D]/70 focus:outline-none"
              />
            </div>

            {/* Quick Destination Dropdown */}
            {showDestSuggestions && (
              <div className="absolute left-0 right-0 top-full mt-3 bg-white rounded-2xl shadow-2xl border border-sage-border p-3 z-50 animate-in fade-in zoom-in-95">
                <p className="text-[10px] uppercase font-bold tracking-wider text-[#55665D] px-3 py-1 flex items-center justify-between">
                  <span>Recommended Destinations</span>
                  <span className="text-emerald-700 font-bold">Karnataka</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1">
                  {popularDestinations.map((d) => (
                    <button
                      key={d.slug}
                      type="button"
                      onClick={() => {
                        setDestination(d.name);
                        setShowDestSuggestions(false);
                      }}
                      className="flex items-center justify-between p-2.5 hover:bg-[#E8EFEA] rounded-xl text-left transition-colors group"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#141A16] group-hover:text-[#1B3B2B]">
                          {d.name}
                        </div>
                        <div className="text-[10px] text-[#55665D]">{d.district}</div>
                      </div>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-forest-green/10 text-[#1B3B2B]">
                        {d.badge}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Dates */}
          <div className="flex-[1.2] grid grid-cols-2 divide-x divide-sage-border/60">
            <div className="px-4 lg:px-5 py-2.5">
              <span className="block text-[10px] font-black uppercase tracking-wider text-[#55665D]">
                Check In
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-[#1B3B2B] shrink-0" />
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full bg-transparent text-xs sm:text-sm font-bold text-[#141A16] focus:outline-none cursor-pointer"
                />
              </div>
            </div>

            <div className="px-4 lg:px-5 py-2.5">
              <span className="block text-[10px] font-black uppercase tracking-wider text-[#55665D]">
                Check Out
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-[#1B3B2B] shrink-0" />
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full bg-transparent text-xs sm:text-sm font-bold text-[#141A16] focus:outline-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Guests */}
          <div className="px-4 lg:px-5 py-2.5 flex-1 lg:flex-initial">
            <span className="block text-[10px] font-black uppercase tracking-wider text-[#55665D]">
              Guests
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Users className="w-3.5 h-3.5 text-[#1B3B2B] shrink-0" />
              <select
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full bg-transparent text-xs sm:text-sm font-bold text-[#141A16] focus:outline-none cursor-pointer pr-1"
              >
                {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Desktop Search Button (Inline) */}
          <div className="hidden lg:flex items-center pr-2 py-1.5">
            <button
              type="submit"
              className="px-6 py-3.5 rounded-full text-white text-xs font-bold tracking-wide flex items-center justify-center gap-2 transition-all duration-300 shadow-md hover:shadow-lg hover:scale-102 active:scale-98 shrink-0"
              style={{
                backgroundColor: "#163A29",
                backgroundImage: "linear-gradient(135deg, #163A29 0%, #2D5A43 100%)",
                color: "#ffffff"
              }}
            >
              <Search className="w-4 h-4 stroke-[2.5]" />
              <span>Discover Stays</span>
            </button>
          </div>
        </div>

        {/* Mobile Search Button (Full Width, Easy Thumb Tap) */}
        <div className="lg:hidden pt-3 px-1">
          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-2xl text-white text-sm font-bold tracking-wide flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition-all"
            style={{
              backgroundColor: "#163A29",
              backgroundImage: "linear-gradient(135deg, #163A29 0%, #2D5A43 100%)",
              color: "#ffffff"
            }}
          >
            <Search className="w-4 h-4 stroke-[2.5]" />
            <span>Discover Western Ghats Stays</span>
          </button>
        </div>
      </form>
    </div>
  );
}
