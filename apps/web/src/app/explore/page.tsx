"use client";

import React, { useEffect, useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { searchProperties, getDestinations, getCategories } from "@/lib/api";
import { PropertySummary, Destination, Category } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { translateCategory, translateDestination, translateAmenity, toKannadaDigits } from "@/lib/translations";
import PropertyCard from "@/components/PropertyCard";
import SanctuaryMap from "@/components/SanctuaryMap";
import { lookupPincode, findNearestPincode, KN_PINCODE_DIRECTORY, calculateDistanceKm } from "@/lib/geoUtils";
import {
  Filter,
  X,
  SlidersHorizontal,
  RotateCcw,
  Search,
  Check,
  Zap,
  Loader2,
  MapPin,
  ChevronDown,
  Sparkles,
  TreePine,
  LayoutGrid,
  Columns,
  ShieldCheck,
  Compass,
  PhoneCall,
  Heart,
  ArrowRight,
  Navigation,
  Map as MapIcon,
  LocateFixed
} from "lucide-react";

const BASE_DESTINATION_HUBS = [
  { slug: "", name: "All Karnataka", count: 43, icon: "🌿" },
  { slug: "joida", name: "Joida", district: "Uttara Kannada", count: 13, tag: "Supa Backwaters", icon: "🌲" },
  { slug: "dandeli", name: "Dandeli", district: "Uttara Kannada", count: 12, tag: "Kali River Rapids", icon: "🛶" },
  { slug: "gokarna", name: "Gokarna", district: "Uttara Kannada", count: 10, tag: "Om Beach Shores", icon: "🏖️" },
  { slug: "karwar", name: "Karwar", district: "Uttara Kannada", count: 8, tag: "Kurumgad Island", icon: "🏝️" },
  { slug: "sirsi", name: "Sirsi", district: "Uttara Kannada", count: 6, tag: "Unchalli & Yana Hills", icon: "⛰️" },
];

function ExploreContent() {
  const searchParams = useSearchParams();
  const { t, language, formatNumber } = useLanguage();

  // Filters State
  const [destination, setDestination] = useState(searchParams.get("destination") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(searchParams.get("checkOut") || "");
  const [guests, setGuests] = useState<number>(Number(searchParams.get("guests")) || 1);
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [instantOnly, setInstantOnly] = useState<boolean>(searchParams.get("instantOnly") === "true");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [travelStyle, setTravelStyle] = useState<string>("");

  // Layout View State: Split with Sticky Sidebar (false) vs Full-Width Grid (true)
  const [isFullWidth, setIsFullWidth] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"grid" | "split" | "map">("grid");
  const [hoveredPropertyId, setHoveredPropertyId] = useState<string | null>(null);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);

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

  // Fetch properties whenever filters change
  useEffect(() => {
    async function fetchResults() {
      setLoading(true);
      try {
        const res = await searchProperties({
          destination: destination || undefined,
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
    const clean = (newDest || "").toLowerCase().trim();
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
    const clean = (pincodeInput || "").trim().replace(/\D/g, "");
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
    setTravelStyle("");
  };

  // Client-side safeguard to ensure STRICT destination isolation
  const filteredProperties = properties.filter((p) => {
    if (!destination) return true;
    const destTarget = destination.toLowerCase().trim();
    const pSlug = (p.destinationSlug || "").toLowerCase().trim();
    const pName = (p.destinationName || "").toLowerCase().trim();
    return pSlug === destTarget || pName === destTarget || pSlug.includes(destTarget) || destTarget.includes(pSlug);
  });

  const activeFiltersCount =
    (destination ? 1 : 0) +
    (category ? 1 : 0) +
    (instantOnly ? 1 : 0) +
    (minPrice || maxPrice ? 1 : 0) +
    (travelStyle ? 1 : 0) +
    selectedAmenities.length;

  return (
    <div className="min-h-screen bg-warm-ivory pt-6 sm:pt-10 pb-28 sm:pb-16 px-4 sm:px-6 lg:px-10 w-full">
      <div className="max-w-[1420px] mx-auto space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-sage-border/60">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1 rounded-full inline-block mb-2.5">
              {t.explorePage.badge}
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif font-black text-forest-green tracking-tight">
              {t.explorePage.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-muted mt-1.5 font-light">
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

          {/* Controls: Layout Toggle, Sorting & Mobile Filters */}
          <div className="flex items-center flex-wrap gap-3">
            {/* Desktop Layout View Switcher (3-Col with Sidebar vs 4-Col Wide Grid) */}
            <div className="hidden lg:flex items-center bg-white/90 p-1 rounded-full border border-sage-border shadow-xs text-xs font-semibold">
              <button
                type="button"
                onClick={() => setIsFullWidth(false)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
                  !isFullWidth
                    ? "bg-[#173D32] text-white shadow-xs"
                    : "text-slate-muted hover:text-forest-green"
                }`}
                title="Sidebar with 3 Columns"
              >
                <Columns className="w-3.5 h-3.5" />
                <span>{language === "kn" ? "ವಿಭಜಿತ ನೋಟ" : "Split View"}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFullWidth(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
                  isFullWidth
                    ? "bg-[#173D32] text-white shadow-xs"
                    : "text-slate-muted hover:text-forest-green"
                }`}
                title="Full-Width 4 Columns"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{language === "kn" ? "ವಿಸ್ತಾರ ಗ್ರಿಡ್ (೪ ಕಾಲಮ್)" : "Wide Grid (4 Cols)"}</span>
              </button>
            </div>

            {/* Mobile Filter Button */}
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-full border border-sage-border bg-white font-bold text-xs text-forest-green shadow-xs"
            >
              <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
              <span>{t.explorePage.filters} ({formatNumber(activeFiltersCount)})</span>
            </button>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2 bg-white/95 px-4 py-2 rounded-full border border-sage-border text-xs font-semibold text-charcoal shadow-xs">
              <span className="text-slate-muted font-normal">{t.explorePage.sort}</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent focus:outline-none text-forest-green font-bold cursor-pointer"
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
        <div className="bg-white/80 backdrop-blur-xs p-2 rounded-2xl border border-sage-border/60 shadow-xs flex items-center gap-2 overflow-x-auto scrollbar-none">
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
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all btn-spring cursor-pointer ${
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
                  const clean = e.target.value.trim().replace(/\D/g, "");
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
                  className="p-1 rounded-full text-slate-muted hover:text-charcoal"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#173D32] hover:bg-[#0A201A] text-white text-xs font-bold shrink-0 transition"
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
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition shadow-xs active:scale-95 ${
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
                  className="bg-transparent focus:outline-none font-bold text-forest-green cursor-pointer"
                >
                  <option value={25}>Within 25 km</option>
                  <option value={50}>Within 50 km</option>
                  <option value={100}>Within 100 km</option>
                  <option value={999}>Any Distance</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Proximity Badge */}
          {activePincode && (
            <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-[#173D32] text-white text-xs border border-emerald-700 shadow-sm animate-in fade-in">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-full bg-emerald-500/20 text-[#65E6B5]">
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <span>
                  <strong>Showing stays near PIN: {activePincode}</strong> ({pincodeLocation || "Karnataka"}) • Within {radiusKm < 900 ? `${radiusKm} km` : "any distance"} • Sorted by nearest
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearLocation}
                className="text-emerald-300 hover:text-white underline font-semibold ml-3"
              >
                Clear PIN
              </button>
            </div>
          )}
        </div>


        {/* MOBILE QUICK FILTER CHIPS (Instant, Price Presets, Filters Button) */}
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto scrollbar-none py-1 -mx-4 px-4">
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-sage-border bg-white font-bold text-xs text-forest-green shadow-2xs whitespace-nowrap shrink-0 cursor-pointer"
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

        {/* MAIN LAYOUT: STICKY SIDEBAR + PROPERTY GRID */}
        <div className={isFullWidth ? "block" : "flex flex-col lg:flex-row items-start gap-6 lg:gap-8"}>
          
          {/* DESKTOP STICKY SIDEBAR FILTERS (Pinned cleanly beside the long list of stays) */}
          {!isFullWidth && (
            <aside className="hidden lg:block w-72 xl:w-80 shrink-0 sticky top-24 self-start space-y-4 bg-white/95 backdrop-blur-md p-5 rounded-[24px] border border-[#DCE4DF] shadow-[0_4px_24px_rgba(23,61,50,0.04)]">
              {/* Header with Clear All */}
              <div className="flex items-center justify-between pb-3 border-b border-sage-border/60">
                <div className="flex items-center gap-2 font-bold text-sm text-forest-green">
                  <Filter className="w-4 h-4 text-emerald-700" />
                  <span className="font-serif font-black">{t.explorePage.refineSearch}</span>
                </div>
                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-[11px] text-rose-600 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    {t.explorePage.clearAll}
                  </button>
                )}
              </div>

              {/* Destination Dropdown */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1">
                  {t.explorePage.destinationFilter}
                </label>
                <select
                  value={destination}
                  onChange={(e) => handleDestinationChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs font-semibold bg-white text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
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
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1">
                  {t.explorePage.categoryFilter}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs font-semibold bg-white text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                >
                  <option value="">{t.explorePage.allCategories}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {translateCategory(c.name, language)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Instant Booking Toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => setInstantOnly(!instantOnly)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-xs font-bold cursor-pointer ${
                    instantOnly
                      ? "bg-amber-500/15 border-amber-500/40 text-amber-950"
                      : "bg-white border-sage-border text-slate-muted hover:border-forest-green/40"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-amber-600 fill-current" />
                    <span>{t.explorePage.instantBookingOnly}</span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-md flex items-center justify-center border transition-all ${
                      instantOnly ? "bg-amber-600 border-amber-600 text-white" : "border-sage-border bg-white"
                    }`}
                  >
                    {instantOnly && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>
              </div>

              {/* Price Range & Quick Presets */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-muted">
                    {t.explorePage.priceRange}
                  </label>
                  {(minPrice || maxPrice) && (
                    <button
                      type="button"
                      onClick={() => { setMinPrice(undefined); setMaxPrice(undefined); }}
                      className="text-[10px] text-slate-muted hover:text-rose-600 underline"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-muted font-bold">₹</span>
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice || ""}
                      onChange={(e) => setMinPrice(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full pl-6 pr-2 py-1.5 rounded-xl border border-sage-border text-xs font-medium bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-muted font-bold">₹</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice || ""}
                      onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full pl-6 pr-2 py-1.5 rounded-xl border border-sage-border text-xs font-medium bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>
                </div>
                {/* Price Presets */}
                <div className="flex items-center gap-1 text-[10px]">
                  <button
                    type="button"
                    onClick={() => { setMinPrice(undefined); setMaxPrice(3000); }}
                    className={`flex-1 py-1 px-1 rounded-lg border text-center font-bold transition-all ${
                      !minPrice && maxPrice === 3000
                        ? "bg-forest-green text-white border-forest-green"
                        : "bg-white border-sage-border text-slate-muted hover:bg-forest-green/5"
                    }`}
                  >
                    {language === "kn" ? "< ₹೩k" : "< ₹3k"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMinPrice(3000); setMaxPrice(6000); }}
                    className={`flex-1 py-1 px-1 rounded-lg border text-center font-bold transition-all ${
                      minPrice === 3000 && maxPrice === 6000
                        ? "bg-forest-green text-white border-forest-green"
                        : "bg-white border-sage-border text-slate-muted hover:bg-forest-green/5"
                    }`}
                  >
                    {language === "kn" ? "₹೩k - ೬k" : "₹3k - 6k"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMinPrice(6000); setMaxPrice(undefined); }}
                    className={`flex-1 py-1 px-1 rounded-lg border text-center font-bold transition-all ${
                      minPrice === 6000 && !maxPrice
                        ? "bg-forest-green text-white border-forest-green"
                        : "bg-white border-sage-border text-slate-muted hover:bg-forest-green/5"
                    }`}
                  >
                    {language === "kn" ? "₹೬k+" : "₹6k+"}
                  </button>
                </div>
              </div>

              {/* Amenities Filter */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1.5">
                  {t.explorePage.amenities}
                </label>
                <div className="space-y-1">
                  {displayedAmenities.map((amenity) => {
                    const isSelected = selectedAmenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => handleToggleAmenity(amenity)}
                        className={`w-full flex items-center justify-between py-1 px-2 rounded-lg text-xs text-left transition-colors cursor-pointer ${
                          isSelected ? "bg-forest-green/10 text-forest-green font-bold" : "text-slate-muted hover:bg-forest-green/5"
                        }`}
                      >
                        <span>{translateAmenity(amenity, language)}</span>
                        <div
                          className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-all ${
                            isSelected ? "bg-forest-green border-forest-green text-white" : "border-sage-border bg-white"
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {availableAmenities.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setShowAllAmenities(!showAllAmenities)}
                    className="mt-1.5 text-[11px] font-bold text-forest-green hover:underline cursor-pointer"
                  >
                    {showAllAmenities
                      ? (language === "kn" ? "- ಕಡಿಮೆ ತೋರಿಸಿ" : "- Show Less")
                      : (language === "kn" ? `+ ಇನ್ನಷ್ಟು (${availableAmenities.length - 5})` : `+ Show More (${availableAmenities.length - 5})`)}
                  </button>
                )}
              </div>

              {/* Verified Trust Badge */}
              <div className="pt-3 border-t border-sage-border/50 flex items-center gap-2 text-[11px] text-emerald-800 font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{language === "kn" ? "೧೦೦% ನೈಜ ಪರಿಶೀಲಿಸಿದ ನಿಸರ್ಗಧಾಮಗಳು" : "100% In-Person Verified Karnataka Stays"}</span>
              </div>
            </aside>
          )}

          {/* PROPERTY GRID (Either 3 Columns beside sticky sidebar, OR 4 Columns full-width) */}
          <main className="flex-1 min-w-0 w-full">
            {/* Active Filter Chips */}
            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap gap-2 items-center mb-6">
                <span className="text-xs text-slate-muted font-semibold">
                  {language === "kn" ? "ಸಕ್ರಿಯ ಫಿಲ್ಟರ್‌ಗಳು:" : "Active:"}
                </span>
                {destination && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-forest-green/10 text-forest-green border border-forest-green/20">
                    <span>{translateDestination(destination, language)}</span>
                    <button type="button" onClick={() => handleDestinationChange("")}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {category && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-forest-green/10 text-forest-green border border-forest-green/20">
                    <span>{translateCategory(category, language)}</span>
                    <button type="button" onClick={() => setCategory("")}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {instantOnly && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-900 border border-amber-500/25">
                    <span>{t.explorePage.instantBookingOnly}</span>
                    <button type="button" onClick={() => setInstantOnly(false)}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {selectedAmenities.map((a) => (
                  <span key={a} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-forest-green/10 text-forest-green border border-forest-green/20">
                    <span>{translateAmenity(a, language)}</span>
                    <button type="button" onClick={() => handleToggleAmenity(a)}><X className="w-3 h-3" /></button>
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

            {loading ? (
              <div
                className={`grid gap-6 ${
                  isFullWidth
                    ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                    : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
                }`}
              >
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-96 rounded-[32px] bg-warm-sand/50 animate-pulse border border-sage-border/40" />
                ))}
              </div>
            ) : filteredProperties.length === 0 ? (
              <div className="glass-panel rounded-[32px] border border-white/80 p-16 text-center max-w-lg mx-auto space-y-4 shadow-sm">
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
              <div
                className={`grid gap-6 ${
                  isFullWidth
                    ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                    : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                }`}
              >
                {filteredProperties.map((p) => (
                  <PropertyCard
                    key={p.id}
                    property={p}
                    queryString={`guests=${guests}${checkIn ? `&checkIn=${checkIn}` : ""}${checkOut ? `&checkOut=${checkOut}` : ""}`}
                  />
                ))}
              </div>
            )}
          </main>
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sage-border bg-white text-xs font-bold text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sage-border bg-white text-xs font-bold text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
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

              {/* Price Range (per night) & Quick Presets */}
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

              {/* Apply / Showing Results Button */}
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
