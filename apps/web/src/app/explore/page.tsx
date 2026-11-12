"use client";

import React, { useEffect, useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { searchProperties, getDestinations, getCategories } from "@/lib/api";
import { PropertySummary, Destination, Category } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { translateCategory, translateDestination, translateAmenity, toKannadaDigits } from "@/lib/translations";
import PropertyCard from "@/components/PropertyCard";
import { lookupPincode, findNearestPincode, KN_PINCODE_DIRECTORY } from "@/lib/geoUtils";
import {
  Filter,
  X,
  SlidersHorizontal,
  RotateCcw,
  Search,
  Check,
  Zap,
  MapPin,
  TreePine,
  LayoutGrid,
  Columns,
  ShieldCheck,
  Navigation,
  Map as MapIcon,
  Compass,
  Sparkles
} from "lucide-react";

// Safe Dynamic Import of Leaflet Map with zero SSR runtime crashes
const SanctuaryMap = dynamic(() => import("@/components/SanctuaryMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[360px] rounded-3xl bg-[#E8EFEA] flex flex-col items-center justify-center text-[#173D32] animate-pulse p-6">
      <TreePine className="w-8 h-8 text-emerald-700 animate-bounce mb-2" />
      <span className="text-xs font-bold">Loading Karnataka Sanctuary Map...</span>
    </div>
  ),
});

const BASE_DESTINATION_HUBS = [
  { slug: "", name: "All Karnataka", count: 43, icon: "🌿" },
  { slug: "joida", name: "Joida", district: "Uttara Kannada", count: 13, tag: "Supa Backwaters", icon: "🌲" },
  { slug: "dandeli", name: "Dandeli", district: "Uttara Kannada", count: 12, tag: "Kali River Rapids", icon: "🛶" },
  { slug: "gokarna", name: "Gokarna", district: "Uttara Kannada", count: 10, tag: "Om Beach Shores", icon: "🏖️" },
  { slug: "karwar", name: "Karwar", district: "Uttara Kannada", count: 8, tag: "Kurumgad Island", icon: "🏝️" },
  { slug: "sirsi", name: "Sirsi", district: "Uttara Kannada", count: 6, tag: "Unchalli & Yana Hills", icon: "⛰️" },
];

const POPULAR_PINCODES = [
  { pin: "581401", town: "Sirsi", tag: "Unchalli" },
  { pin: "581186", town: "Joida", tag: "Kali River" },
  { pin: "581325", town: "Dandeli", tag: "Rapids" },
  { pin: "581326", town: "Gokarna", tag: "Om Beach" },
  { pin: "581301", town: "Karwar", tag: "Coast" },
  { pin: "560001", town: "Bengaluru", tag: "Central" },
];

function ExploreContent() {
  const searchParams = useSearchParams();
  const { t, language, formatNumber } = useLanguage();

  // Filters State
  const initialDest = searchParams.get("destination") || "";
  const [destination, setDestination] = useState(initialDest.toLowerCase() === "siri" ? "sirsi" : initialDest);
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(searchParams.get("checkOut") || "");
  const [guests, setGuests] = useState<number>(Number(searchParams.get("guests")) || 1);
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [instantOnly, setInstantOnly] = useState<boolean>(searchParams.get("instantOnly") === "true");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>("featured");

  // Layout View State: "split" (Default: Map + List side-by-side) | "grid" (Full Width Cards) | "map" (Full Map)
  const [viewMode, setViewMode] = useState<"split" | "grid" | "map">("split");
  const [hoveredPropertyId, setHoveredPropertyId] = useState<string | null>(null);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);

  // Mobile Map toggle (when in split mode on mobile, user can toggle between seeing map vs list)
  const [mobileShowMap, setMobileShowMap] = useState<boolean>(true);

  // Pincode & GPS Proximity State
  const [pincodeInput, setPincodeInput] = useState<string>(searchParams.get("pincode") || "");
  const [activePincode, setActivePincode] = useState<string | null>(searchParams.get("pincode") || null);
  const [pincodeLocation, setPincodeLocation] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(100);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Data State
  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [total, setTotal] = useState(0);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [showAllAmenities, setShowAllAmenities] = useState(false);

  const availableAmenities = [
    "River Access",
    "Campfire",
    "Homecooked Meals",
    "Forest View",
    "WiFi",
    "Hot Water",
    "Free Parking",
    "Guided Trek",
    "Air Conditioning",
    "Kayak Rental"
  ];

  const displayedAmenities = showAllAmenities ? availableAmenities : availableAmenities.slice(0, 5);

  // Dynamically include custom destinations in Quick Hubs ribbon
  const displayedHubs = useMemo(() => {
    const knownSlugs = new Set(BASE_DESTINATION_HUBS.map((h) => h.slug.toLowerCase()));
    const extraHubs = (destinations || [])
      .filter((d) => d && d.slug && !knownSlugs.has(d.slug.toLowerCase()))
      .map((d) => ({
        slug: d.slug,
        name: d.name,
        district: d.district || "Uttara Kannada",
        count: d.propertiesCount || 2,
        tag: "Active Hub",
        icon: "🌲",
      }));
    return [...BASE_DESTINATION_HUBS, ...extraHubs];
  }, [destinations]);

  // Load destinations & categories metadata
  useEffect(() => {
    Promise.all([getDestinations(), getCategories()]).then(([dests, cats]) => {
      setDestinations(dests);
      setCategories(cats);
    });
  }, []);

  // Fetch properties whenever filters or proximity changes
  useEffect(() => {
    async function fetchResults() {
      setLoading(true);
      try {
        const cleanDest = destination === "siri" ? "sirsi" : destination;
        const res = await searchProperties({
          destination: cleanDest || undefined,
          pincode: activePincode || undefined,
          userLat: userCoords?.lat,
          userLng: userCoords?.lng,
          radiusKm: radiusKm,
          category: category || undefined,
          checkIn: checkIn || undefined,
          checkOut: checkOut || undefined,
          guests: guests > 1 ? guests : undefined,
          minPrice: minPrice,
          maxPrice: maxPrice,
          instantOnly: instantOnly || undefined,
          amenities: selectedAmenities.length > 0 ? selectedAmenities.join(",") : undefined,
          sortBy: sortBy !== "featured" ? sortBy : undefined,
          pageSize: 60,
        });

        setProperties(res.items);
        setTotal(res.total);
      } catch (err) {
        console.error("Search failed", err);
      } finally {
        setLoading(false);
      }
    }

    fetchResults();
  }, [destination, category, checkIn, checkOut, guests, minPrice, maxPrice, instantOnly, selectedAmenities, sortBy, activePincode, userCoords, radiusKm]);

  const handleDestinationChange = (newDest: string) => {
    let clean = (newDest || "").toLowerCase().trim();
    if (clean === "siri") clean = "sirsi";
    setDestination(clean);
  };

  const handleToggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  // Handle PIN Code lookup and proximity sorting
  const handlePincodeSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = (pincodeInput || "").trim().replace(/D/g, "");
    if (clean.length === 6) {
      const info = await lookupPincode(clean);
      if (info) {
        setActivePincode(clean);
        setPincodeLocation(`${info.town}, ${info.district}`);
        setUserCoords({ lat: info.latitude, lng: info.longitude });
        setSortBy("distance");
      } else {
        setActivePincode(clean);
        setPincodeLocation("Karnataka Region");
      }
    }
  };

  const handleSelectPopularPin = (pin: string) => {
    setPincodeInput(pin);
    const info = KN_PINCODE_DIRECTORY[pin];
    if (info) {
      setActivePincode(pin);
      setPincodeLocation(`${info.town}, ${info.district}`);
      setUserCoords({ lat: info.latitude, lng: info.longitude });
      setSortBy("distance");
    }
  };

  // Live GPS Near Me Button
  const handleNearMeGPS = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        const nearest = findNearestPincode(coords.lat, coords.lng);
        setActivePincode(nearest.pincode);
        setPincodeLocation(`${nearest.town} (Live GPS)`);
        setPincodeInput(nearest.pincode);
        setSortBy("distance");
      },
      (err) => {
        setIsLocating(false);
        alert("Location access was denied or timed out. You can still type any 6-digit PIN code like 581401.");
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleClearLocation = () => {
    setActivePincode(null);
    setPincodeLocation(null);
    setUserCoords(null);
    setPincodeInput("");
    if (sortBy === "distance") setSortBy("featured");
  };

  const handleResetFilters = () => {
    handleClearLocation();
    setDestination("");
    setCategory("");
    setCheckIn("");
    setCheckOut("");
    setGuests(1);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setInstantOnly(false);
    setSelectedAmenities([]);
    setSortBy("featured");
  };

  // Safe destination filter matching (treats "siri" and "sirsi" as identical)
  const filteredProperties = useMemo(() => {
    if (!destination) return properties;
    const destTarget = (destination === "siri" ? "sirsi" : destination).toLowerCase().trim();
    return properties.filter((p) => {
      const pSlug = (p.destinationSlug || "").toLowerCase().trim();
      const pName = (p.destinationName || "").toLowerCase().trim();
      return (
        pSlug === destTarget ||
        pName === destTarget ||
        pSlug.includes(destTarget) ||
        destTarget.includes(pSlug) ||
        (destTarget === "sirsi" && (pSlug.includes("sirsi") || pName.includes("sirsi")))
      );
    });
  }, [properties, destination]);

  const activeFiltersCount =
    (destination ? 1 : 0) +
    (category ? 1 : 0) +
    (instantOnly ? 1 : 0) +
    (minPrice || maxPrice ? 1 : 0) +
    selectedAmenities.length;

  return (
    <div className="min-h-screen bg-warm-ivory pt-6 sm:pt-10 pb-28 sm:pb-16 px-3 sm:px-6 lg:px-8 w-full relative">
      <div className="max-w-[1520px] mx-auto space-y-6">
        
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-sage-border/60">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1 rounded-full inline-block">
                {t.explorePage.badge}
              </span>
              <span className="text-[10px] font-bold text-slate-muted bg-white px-2.5 py-0.5 rounded-full border border-sage-border">
                📍 Live Map Enabled
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-black text-forest-green tracking-tight">
              {t.explorePage.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-muted mt-1 font-light">
              {(() => {
                const count = filteredProperties.length;
                if (destination) {
                  const destObj = destinations.find(
                    (d) => d.slug.toLowerCase() === destination.toLowerCase() || d.name.toLowerCase() === destination.toLowerCase()
                  );
                  const name = destObj ? translateDestination(destObj.name, language) : translateDestination(destination, language);
                  return language === "kn"
                    ? `${name} ನಲ್ಲಿ ${formatNumber(count)} ಪರಿಶೀಲಿಸಿದ ವಾಸ್ತವ್ಯಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ`
                    : `Showing ${count} verified ${count === 1 ? "sanctuary" : "sanctuaries"} in ${name}`;
                }
                return language === "kn"
                  ? `ಕರ್ನಾಟಕದಾದ್ಯಂತ ${formatNumber(count)} ಪರಿಶೀಲಿಸಿದ ವಾಸ್ತವ್ಯಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ`
                  : `Showing ${count} verified ${count === 1 ? "sanctuary" : "sanctuaries"} across Karnataka`;
              })()}
            </p>
          </div>

          {/* Controls: View Mode Switcher, Sorting & Mobile Filters */}
          <div className="flex items-center flex-wrap gap-2.5">
            {/* View Mode Switcher (Split Map, Grid, Full Map) */}
            <div className="flex items-center bg-white/95 p-1 rounded-full border border-sage-border shadow-xs text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                  viewMode === "split"
                    ? "bg-[#173D32] text-white shadow-xs"
                    : "text-slate-muted hover:text-forest-green"
                }`}
                title="Map and Stays List side-by-side"
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Split Map</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#173D32] text-white shadow-xs"
                    : "text-slate-muted hover:text-forest-green"
                }`}
                title="Full-Width Cards Grid"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid Only</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("map")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                  viewMode === "map"
                    ? "bg-[#173D32] text-white shadow-xs"
                    : "text-slate-muted hover:text-forest-green"
                }`}
                title="Interactive Full Map"
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Full Map</span>
              </button>
            </div>

            {/* Mobile Filter Button */}
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-sage-border bg-white font-bold text-xs text-forest-green shadow-xs cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700" />
              <span>{t.explorePage.filters} ({formatNumber(activeFiltersCount)})</span>
            </button>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-1.5 bg-white/95 px-3.5 py-2 rounded-full border border-sage-border text-xs font-semibold text-charcoal shadow-xs">
              <span className="text-slate-muted font-normal text-[11px]">{t.explorePage.sort}</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent focus:outline-none text-forest-green font-bold cursor-pointer text-xs"
              >
                <option value="featured">{t.explorePage.sortFeatured}</option>
                <option value="distance">Nearest to Location / PIN</option>
                <option value="price_asc">{t.explorePage.sortPriceAsc}</option>
                <option value="price_desc">{t.explorePage.sortPriceDesc}</option>
                <option value="newest">{t.explorePage.sortNewest}</option>
              </select>
            </div>
          </div>
        </div>

        {/* TOP QUICK DESTINATION CAROUSEL RIBBON */}
        <div className="bg-white/90 backdrop-blur-xs p-2 rounded-2xl border border-sage-border/60 shadow-xs flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-[11px] font-bold text-slate-muted uppercase tracking-wider px-3 whitespace-nowrap hidden sm:inline">
            {language === "kn" ? "ಮುಖ್ಯ ಕೇಂದ್ರಗಳು:" : "Quick Hubs:"}
          </span>
          {displayedHubs.map((hub: any) => {
            const isSelected = destination.toLowerCase() === hub.slug.toLowerCase();
            const hubLabel = hub.slug
              ? translateDestination(hub.slug, language)
              : language === "kn"
              ? "ಎಲ್ಲ ಕರ್ನಾಟಕ"
              : "All Karnataka";
            const displayCount = language === "kn" ? toKannadaDigits(hub.count) : hub.count;

            return (
              <button
                key={hub.name}
                type="button"
                onClick={() => handleDestinationChange(hub.slug)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all btn-spring cursor-pointer ${
                  isSelected
                    ? "bg-[#173D32] text-white shadow-sm"
                    : "bg-white text-[#596A61] hover:text-[#173D32] hover:bg-[#EBF1ED] border border-sage-border/50"
                }`}
              >
                <span>{hub.icon}</span>
                <span>{hubLabel}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                    isSelected
                      ? "bg-emerald-950 text-[#65E6B5]"
                      : "bg-[#EBF1ED] text-[#173D32]"
                  }`}
                >
                  {displayCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* PINCODE & NEARBY GPS PROXIMITY SEARCH BAR */}
        <div className="bg-white/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-sage-border/80 shadow-md space-y-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Left: PIN Code Input Form */}
            <form
              onSubmit={handlePincodeSubmit}
              className="flex items-center gap-2 flex-1 max-w-lg bg-[#F4F7F5] px-3.5 py-1.5 rounded-2xl border border-sage-border/70 focus-within:border-emerald-700 transition"
            >
              <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
              <input
                type="text"
                value={pincodeInput}
                onChange={(e) => {
                  setPincodeInput(e.target.value);
                  const clean = e.target.value.trim().replace(/D/g, "");
                  if (clean.length === 6) {
                    const info = KN_PINCODE_DIRECTORY[clean];
                    if (info) {
                      setActivePincode(info.pincode);
                      setPincodeLocation(`${info.town}, ${info.district}`);
                      setUserCoords({ lat: info.latitude, lng: info.longitude });
                      setSortBy("distance");
                    }
                  }
                }}
                placeholder="Search by 6-digit PIN code (e.g. 581401 for Sirsi, 581186 for Joida)..."
                className="bg-transparent text-xs sm:text-sm font-semibold text-charcoal placeholder:text-slate-muted focus:outline-none w-full"
              />
              {pincodeInput && (
                <button
                  type="button"
                  onClick={handleClearLocation}
                  className="p-1 rounded-full text-slate-muted hover:text-charcoal cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#173D32] hover:bg-[#0A201A] text-white text-xs font-bold shrink-0 transition cursor-pointer"
              >
                Find PIN
              </button>
            </form>

            {/* Right: GPS Near Me button + Radius Selector */}
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              {/* Live GPS Button */}
              <button
                type="button"
                onClick={handleNearMeGPS}
                disabled={isLocating}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition shadow-xs active:scale-95 cursor-pointer ${
                  isLocating
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300 animate-pulse"
                    : userCoords && !activePincode
                    ? "bg-[#173D32] text-[#65E6B5] border-[#173D32]"
                    : "bg-white text-forest-green border-sage-border hover:bg-emerald-50/50"
                }`}
                title="Use my live GPS location to find nearest stays"
              >
                <Navigation className="w-3.5 h-3.5 text-emerald-700 fill-current" />
                <span>{isLocating ? "Detecting GPS..." : "Near Me (Live GPS)"}</span>
              </button>

              {/* Radius Selector */}
              <div className="flex items-center gap-1.5 bg-[#F4F7F5] px-3 py-1.5 rounded-xl border border-sage-border/70 text-xs font-semibold text-charcoal">
                <span className="text-slate-muted text-[11px]">Radius:</span>
                <select
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="bg-transparent focus:outline-none font-bold text-forest-green cursor-pointer text-xs"
                >
                  <option value={25}>Within 25 km</option>
                  <option value={50}>Within 50 km</option>
                  <option value={100}>Within 100 km</option>
                  <option value={999}>Any Distance</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quick Western Ghats PIN Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-1">
            <span className="text-[10px] font-bold text-slate-muted uppercase tracking-wider shrink-0">
              Popular PINs:
            </span>
            {POPULAR_PINCODES.map((p) => (
              <button
                key={p.pin}
                type="button"
                onClick={() => handleSelectPopularPin(p.pin)}
                className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition cursor-pointer shrink-0 ${
                  activePincode === p.pin
                    ? "bg-[#173D32] text-white border-[#173D32]"
                    : "bg-white border-sage-border text-[#596A61] hover:border-emerald-700 hover:text-emerald-800"
                }`}
              >
                <strong>{p.town}</strong> ({p.pin})
              </button>
            ))}
          </div>

          {/* Active Proximity Badge */}
          {activePincode && (
            <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#173D32] text-white text-xs border border-emerald-700 shadow-sm animate-in fade-in">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-full bg-emerald-500/20 text-[#65E6B5]">
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <span>
                  <strong>Stays near PIN: {activePincode}</strong> ({pincodeLocation || "Karnataka"}) • Within {radiusKm < 900 ? `${radiusKm} km` : "any distance"} • Sorted by distance
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearLocation}
                className="text-emerald-300 hover:text-white underline font-semibold ml-3 cursor-pointer"
              >
                Clear PIN
              </button>
            </div>
          )}
        </div>

        {/* MOBILE QUICK FILTER CHIPS (Instant, Price Presets, Filters Button) */}
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto scrollbar-none py-1 -mx-3 px-3">
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-sage-border bg-white font-bold text-xs text-forest-green shadow-2xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700" />
            <span>{t.explorePage.filters} {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ""}</span>
          </button>

          <button
            type="button"
            onClick={() => setInstantOnly(!instantOnly)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all border cursor-pointer ${
              instantOnly
                ? "bg-amber-500/20 border-amber-600 text-amber-950 font-extrabold"
                : "bg-white border-sage-border text-[#596A61] hover:text-[#173D32]"
            }`}
          >
            <Zap className={`w-3.5 h-3.5 ${instantOnly ? "text-amber-600 fill-current" : "text-amber-500"}`} />
            <span>{t.explorePage.instantBookingOnly}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!minPrice && maxPrice === 3000) {
                setMaxPrice(undefined);
              } else {
                setMinPrice(undefined);
                setMaxPrice(3000);
              }
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all border cursor-pointer ${
              !minPrice && maxPrice === 3000
                ? "bg-[#173D32] text-white border-[#173D32]"
                : "bg-white border-sage-border text-[#596A61] hover:text-[#173D32]"
            }`}
          >
            {language === "kn" ? "< ₹೩k" : "< ₹3k"}
          </button>

          <button
            type="button"
            onClick={() => {
              if (minPrice === 3000 && maxPrice === 6000) {
                setMinPrice(undefined);
                setMaxPrice(undefined);
              } else {
                setMinPrice(3000);
                setMaxPrice(6000);
              }
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all border cursor-pointer ${
              minPrice === 3000 && maxPrice === 6000
                ? "bg-[#173D32] text-white border-[#173D32]"
                : "bg-white border-sage-border text-[#596A61] hover:text-[#173D32]"
            }`}
          >
            {language === "kn" ? "₹೩k - ೬k" : "₹3k - 6k"}
          </button>

          <button
            type="button"
            onClick={() => {
              if (minPrice === 6000 && !maxPrice) {
                setMinPrice(undefined);
              } else {
                setMinPrice(6000);
                setMaxPrice(undefined);
              }
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all border cursor-pointer ${
              minPrice === 6000 && !maxPrice
                ? "bg-[#173D32] text-white border-[#173D32]"
                : "bg-white border-sage-border text-[#596A61] hover:text-[#173D32]"
            }`}
          >
            {language === "kn" ? "₹೬k+" : "₹6k+"}
          </button>
        </div>

        {/* ACTIVE FILTER CHIPS */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-slate-muted font-semibold">
              {language === "kn" ? "ಸಕ್ರಿಯ ಫಿಲ್ಟರ್‌ಗಳು:" : "Active:"}
            </span>
            {destination && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-forest-green/10 text-forest-green border border-forest-green/20">
                <span>{translateDestination(destination, language)}</span>
                <button type="button" onClick={() => handleDestinationChange("")} className="cursor-pointer"><X className="w-3 h-3" /></button>
              </span>
            )}
            {category && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-forest-green/10 text-forest-green border border-forest-green/20">
                <span>{translateCategory(category, language)}</span>
                <button type="button" onClick={() => setCategory("")} className="cursor-pointer"><X className="w-3 h-3" /></button>
              </span>
            )}
            {instantOnly && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-900 border border-amber-500/25">
                <span>{t.explorePage.instantBookingOnly}</span>
                <button type="button" onClick={() => setInstantOnly(false)} className="cursor-pointer"><X className="w-3 h-3" /></button>
              </span>
            )}
            {selectedAmenities.map((a) => (
              <span key={a} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-forest-green/10 text-forest-green border border-forest-green/20">
                <span>{translateAmenity(a, language)}</span>
                <button type="button" onClick={() => handleToggleAmenity(a)} className="cursor-pointer"><X className="w-3 h-3" /></button>
              </span>
            ))}
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-rose-600 hover:underline font-semibold ml-2 cursor-pointer"
            >
              {t.explorePage.clearAll}
            </button>
          </div>
        )}

        {/* =========================================================================
            VIEW MODE 1: SPLIT VIEW (DEFAULT - MAP & STAYS LIST TOGETHER)
           ========================================================================= */}
        {viewMode === "split" && (
          <div className="space-y-6">
            {/* Mobile Map Card (Shown above stays on phones when mobileShowMap is true) */}
            <div className="lg:hidden">
              {mobileShowMap ? (
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-[#173D32] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Interactive Sanctuary Map ({filteredProperties.length} pins)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileShowMap(false)}
                      className="text-[11px] font-bold text-slate-muted hover:text-[#173D32] underline cursor-pointer"
                    >
                      Hide Map
                    </button>
                  </div>
                  <div className="h-[340px] rounded-2xl overflow-hidden border border-sage-border/80 shadow-md">
                    <SanctuaryMap
                      properties={filteredProperties}
                      selectedPropertyId={selectedPropertyId}
                      hoveredPropertyId={hoveredPropertyId}
                      userCoords={userCoords}
                      userPincode={activePincode}
                      radiusKm={radiusKm}
                      height="100%"
                      onSelectProperty={(p) => setSelectedPropertyId(p.id)}
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setMobileShowMap(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-white border border-sage-border shadow-xs text-xs font-bold text-[#173D32] flex items-center justify-center gap-2 mb-4 cursor-pointer hover:bg-emerald-50/50"
                >
                  <MapIcon className="w-4 h-4 text-emerald-700" />
                  <span>Show Interactive Map ({filteredProperties.length} Sanctuaries) 🗺️</span>
                </button>
              )}
            </div>

            {/* Desktop Split View: Stays List on Left (7 cols), Sticky Map on Right (5 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Stays List */}
              <div className="lg:col-span-7 xl:col-span-7 space-y-6">
                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-96 rounded-3xl bg-warm-sand/50 animate-pulse border border-sage-border/40" />
                    ))}
                  </div>
                ) : filteredProperties.length === 0 ? (
                  <div className="glass-panel rounded-3xl border border-white/80 p-12 text-center max-w-lg mx-auto space-y-4 shadow-sm">
                    <div className="w-14 h-14 rounded-2xl bg-forest-green/10 text-forest-green flex items-center justify-center mx-auto mb-2">
                      <Search className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-serif font-black text-forest-green">{t.explorePage.noResultsTitle}</h3>
                    <p className="text-xs text-slate-muted leading-relaxed">
                      No stays match your active filters. Try resetting price range or clearing specific amenities.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="px-5 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold shadow-md hover:bg-forest-dark transition cursor-pointer"
                    >
                      {t.explorePage.resetFilters}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {filteredProperties.map((p) => (
                      <div
                        key={p.id}
                        onMouseEnter={() => setHoveredPropertyId(p.id)}
                        onMouseLeave={() => setHoveredPropertyId(null)}
                        className={`transition-all ${
                          selectedPropertyId === p.id ? "ring-2 ring-emerald-600 rounded-3xl" : ""
                        }`}
                      >
                        <PropertyCard
                          property={p}
                          queryString={`guests=${guests}${checkIn ? `&checkIn=${checkIn}` : ""}${checkOut ? `&checkOut=${checkOut}` : ""}`}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Sticky Interactive Leaflet Map */}
              <div className="hidden lg:block lg:col-span-5 xl:col-span-5 sticky top-24 self-start">
                <div className="h-[calc(100vh-140px)] min-h-[520px] rounded-3xl overflow-hidden shadow-2xl border border-sage-border/80 bg-white">
                  <SanctuaryMap
                    properties={filteredProperties}
                    selectedPropertyId={selectedPropertyId}
                    hoveredPropertyId={hoveredPropertyId}
                    userCoords={userCoords}
                    userPincode={activePincode}
                    radiusKm={radiusKm}
                    height="100%"
                    onSelectProperty={(p) => setSelectedPropertyId(p.id)}
                  />
                </div>
              </div>

            </div>
          </div>
        )}

        {/* =========================================================================
            VIEW MODE 2: GRID ONLY (Full Width Cards with Top Map Banner)
           ========================================================================= */}
        {viewMode === "grid" && (
          <div className="space-y-6">
            {/* Top Interactive Map Banner */}
            <div className="bg-gradient-to-r from-[#173D32] to-[#244D3E] p-4 sm:p-5 rounded-2xl sm:rounded-3xl text-white shadow-lg flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#65E6B5]/20 flex items-center justify-center text-[#65E6B5] shrink-0">
                  <MapIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-serif font-bold">Interactive Karnataka Eco-Map</h3>
                  <p className="text-xs text-emerald-200/80 font-light">
                    View all {filteredProperties.length} verified sanctuaries plotted geographically with price pins.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewMode("split")}
                className="px-4 py-2 rounded-full bg-[#65E6B5] hover:bg-[#85f2c7] text-[#0A201A] text-xs font-bold shadow-md transition cursor-pointer shrink-0"
              >
                Open Map 🗺️
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div key={i} className="h-96 rounded-3xl bg-warm-sand/50 animate-pulse border border-sage-border/40" />
                ))}
              </div>
            ) : filteredProperties.length === 0 ? (
              <div className="glass-panel rounded-3xl border border-white/80 p-16 text-center max-w-lg mx-auto space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-3xl bg-forest-green/10 text-forest-green flex items-center justify-center mx-auto mb-2">
                  <Search className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-serif font-black text-forest-green">{t.explorePage.noResultsTitle}</h3>
                <p className="text-xs text-slate-muted leading-relaxed">
                  {t.explorePage.noResultsDesc}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold shadow-md hover:bg-forest-dark transition cursor-pointer"
                >
                  {t.explorePage.resetFilters}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredProperties.map((p) => (
                  <PropertyCard
                    key={p.id}
                    property={p}
                    queryString={`guests=${guests}${checkIn ? `&checkIn=${checkIn}` : ""}${checkOut ? `&checkOut=${checkOut}` : ""}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            VIEW MODE 3: FULL SCREEN MAP
           ========================================================================= */}
        {viewMode === "map" && (
          <div className="space-y-4">
            <div className="h-[80vh] min-h-[500px] rounded-3xl overflow-hidden shadow-2xl border border-sage-border/80 bg-white relative">
              <SanctuaryMap
                properties={filteredProperties}
                selectedPropertyId={selectedPropertyId}
                hoveredPropertyId={hoveredPropertyId}
                userCoords={userCoords}
                userPincode={activePincode}
                radiusKm={radiusKm}
                height="100%"
                onSelectProperty={(p) => setSelectedPropertyId(p.id)}
              />
            </div>
          </div>
        )}

        {/* FLOATING AIRBNB-STYLE MAP/LIST SWITCHER BUTTON */}
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
          <button
            type="button"
            onClick={() => setViewMode((prev) => (prev === "grid" ? "split" : "grid"))}
            className="flex items-center gap-2 px-5 py-3 rounded-full bg-[#173D32] hover:bg-[#0A201A] text-white text-xs sm:text-sm font-bold shadow-[0_12px_30px_rgba(23,61,50,0.35)] border border-emerald-500/40 backdrop-blur-md transition-all active:scale-95 cursor-pointer btn-spring"
          >
            {viewMode === "grid" ? (
              <>
                <MapIcon className="w-4 h-4 text-[#65E6B5]" />
                <span>Show Map 🗺️</span>
              </>
            ) : (
              <>
                <LayoutGrid className="w-4 h-4 text-[#65E6B5]" />
                <span>Show Grid 📋</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile Filters Bottom Sheet */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] p-6 max-h-[88vh] overflow-y-auto space-y-5 border border-sage-border/80 shadow-2xl animate-in slide-in-from-bottom duration-300">
              
              {/* Header with Title, Clear All, and Close */}
              <div className="flex items-center justify-between pb-3 border-b border-sage-border/60 sticky top-0 bg-white z-10 -mt-2 pt-2">
                <div className="flex items-center gap-2 font-bold text-base text-forest-green">
                  <Filter className="w-4 h-4 text-emerald-700" />
                  <h3 className="font-serif font-black">{t.explorePage.refineSearch}</h3>
                </div>
                <div className="flex items-center gap-3">
                  {activeFiltersCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-xs text-rose-600 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {t.explorePage.clearAll}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="p-1.5 rounded-full text-slate-muted hover:bg-forest-green/10 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Destination Dropdown */}
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-muted mb-1.5">
                  {t.explorePage.destinationFilter}
                </label>
                <select
                  value={destination}
                  onChange={(e) => handleDestinationChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sage-border bg-white text-xs font-bold text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20 cursor-pointer"
                >
                  <option value="">{t.explorePage.allDestinations}</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.slug}>
                      {translateDestination(d.name, language)} ({translateDestination(d.district, language)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Accommodation Category */}
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-muted mb-1.5">
                  {t.explorePage.categoryFilter}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sage-border bg-white text-xs font-bold text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20 cursor-pointer"
                >
                  <option value="">{t.explorePage.allCategories}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {translateCategory(c.name, language)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Instant Booking Only Toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => setInstantOnly(!instantOnly)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all text-xs font-bold cursor-pointer ${
                    instantOnly
                      ? "bg-amber-500/15 border-amber-500/40 text-amber-950 shadow-xs"
                      : "bg-[#F8F6F0] border-sage-border text-slate-muted hover:border-forest-green/40"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Zap className="w-4 h-4 text-amber-600 fill-current" />
                    <span className="text-xs font-extrabold text-[#173D32]">
                      {t.explorePage.instantBookingOnly}
                    </span>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                      instantOnly ? "bg-amber-600 border-amber-600 text-white" : "border-sage-border bg-white"
                    }`}
                  >
                    {instantOnly && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              </div>

              {/* Price Range & Presets */}
              <div className="space-y-2 pt-1 border-t border-sage-border/60">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black uppercase tracking-wider text-slate-muted">
                    {t.explorePage.priceRange}
                  </label>
                  {(minPrice || maxPrice) && (
                    <button
                      type="button"
                      onClick={() => { setMinPrice(undefined); setMaxPrice(undefined); }}
                      className="text-[11px] text-rose-600 hover:underline font-semibold cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-muted font-bold">₹</span>
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice || ""}
                      onChange={(e) => setMinPrice(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full pl-7 pr-3 py-2 rounded-xl border border-sage-border text-xs font-medium bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-muted font-bold">₹</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice || ""}
                      onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full pl-7 pr-3 py-2 rounded-xl border border-sage-border text-xs font-medium bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>
                </div>

                {/* Quick Price Preset Chips */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => { setMinPrice(undefined); setMaxPrice(3000); }}
                    className={`flex-1 py-1.5 px-2 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      !minPrice && maxPrice === 3000
                        ? "bg-[#173D32] text-white border-[#173D32]"
                        : "bg-white border-sage-border text-[#596A61] hover:bg-[#F8F6F0]"
                    }`}
                  >
                    {language === "kn" ? "< ₹೩k" : "< ₹3k"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMinPrice(3000); setMaxPrice(6000); }}
                    className={`flex-1 py-1.5 px-2 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      minPrice === 3000 && maxPrice === 6000
                        ? "bg-[#173D32] text-white border-[#173D32]"
                        : "bg-white border-sage-border text-[#596A61] hover:bg-[#F8F6F0]"
                    }`}
                  >
                    {language === "kn" ? "₹೩k - ೬k" : "₹3k - 6k"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMinPrice(6000); setMaxPrice(undefined); }}
                    className={`flex-1 py-1.5 px-2 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      minPrice === 6000 && !maxPrice
                        ? "bg-[#173D32] text-white border-[#173D32]"
                        : "bg-white border-sage-border text-[#596A61] hover:bg-[#F8F6F0]"
                    }`}
                  >
                    {language === "kn" ? "₹೬k+" : "₹6k+"}
                  </button>
                </div>
              </div>

              {/* Amenities Filter */}
              <div className="space-y-2 pt-1 border-t border-sage-border/60">
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-muted">
                  {t.explorePage.amenities}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {availableAmenities.map((amenity) => {
                    const isSelected = selectedAmenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => handleToggleAmenity(amenity)}
                        className={`flex items-center justify-between p-2 rounded-xl text-xs text-left transition-all border cursor-pointer ${
                          isSelected
                            ? "bg-[#173D32]/10 border-[#173D32]/30 text-[#173D32] font-bold"
                            : "bg-white border-sage-border text-[#596A61] hover:bg-[#F8F6F0]"
                        }`}
                      >
                        <span className="truncate mr-1">{translateAmenity(amenity, language)}</span>
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-all ${
                            isSelected ? "bg-[#173D32] border-[#173D32] text-white" : "border-sage-border bg-white"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Apply Button */}
              <div className="pt-2 sticky bottom-0 bg-white pb-1">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-full py-3.5 bg-[#173D32] hover:bg-[#1E4D3E] text-white font-bold text-xs rounded-full shadow-lg transition-all cursor-pointer"
                >
                  {t.explorePage.showingResults(filteredProperties.length)}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-xs font-semibold text-slate-muted">Loading sanctuary catalogue...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
