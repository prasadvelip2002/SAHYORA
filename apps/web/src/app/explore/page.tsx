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
  Home,
  Tent,
  Waves,
  Coffee,
  Sparkles
} from "lucide-react";

// Safe Dynamic Import of Leaflet Map with zero SSR runtime crashes
const SanctuaryMap = dynamic(() => import("@/components/SanctuaryMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[420px] rounded-3xl bg-[#E8EFEA] flex flex-col items-center justify-center text-[#173D32] animate-pulse p-6">
      <TreePine className="w-8 h-8 text-emerald-700 animate-bounce mb-2" />
      <span className="text-xs font-bold">Loading Karnataka Sanctuary Map...</span>
    </div>
  ),
});

// ACCOMMODATION / STAY TYPES (Room, Tent, Cottage, Treehouse, Homestay, Plantation)
const STAY_TYPE_CATEGORIES = [
  { slug: "", name: "All Sanctuaries", icon: "🌿", tag: "All Stays", count: 43 },
  { slug: "cottages", name: "Riverside Cottages", icon: "🛖", tag: "Waterfront", count: 14 },
  { slug: "glamping", name: "Luxury Tents & Glamping", icon: "⛺", tag: "Safari Tents", count: 8 },
  { slug: "nature-stays", name: "Treehouses & Canopies", icon: "🌲", tag: "Elevated", count: 9 },
  { slug: "homestays", name: "Heritage Homestays", icon: "🏡", tag: "Malnad & Courtyards", count: 12 },
  { slug: "plantation", name: "Plantation Estates", icon: "☕", tag: "Arecanut & Spice", count: 6 },
];

const POPULAR_DESTINATIONS = [
  { slug: "", name: "All Karnataka", pin: "" },
  { slug: "sirsi", name: "Sirsi", pin: "581401" },
  { slug: "joida", name: "Joida", pin: "581186" },
  { slug: "dandeli", name: "Dandeli", pin: "581325" },
  { slug: "gokarna", name: "Gokarna", pin: "581326" },
  { slug: "karwar", name: "Karwar", pin: "581301" },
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

  // Layout View State: "split" (Default) | "grid" | "map"
  const [viewMode, setViewMode] = useState<"split" | "grid" | "map">("split");
  const [hoveredPropertyId, setHoveredPropertyId] = useState<string | null>(null);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);

  // Mobile Map Mode toggle (false = clean list of cards; true = full-screen interactive map)
  const [mobileMapOpen, setMobileMapOpen] = useState<boolean>(false);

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

  // Load metadata
  useEffect(() => {
    Promise.all([getDestinations(), getCategories()]).then(([dests, cats]) => {
      setDestinations(dests);
      setCategories(cats);
    });
  }, []);

  // Fetch properties whenever filters or proximity change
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

  // Handle PIN Code lookup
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
  };

  // Safe client filter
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
    <div className="min-h-screen bg-warm-ivory pt-4 sm:pt-8 pb-28 sm:pb-16 px-3 sm:px-6 lg:px-8 w-full relative">
      <div className="max-w-[1540px] mx-auto space-y-5">
        
        {/* 1. TOP HEADER & VIEW MODE CONTROLS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-sage-border/50">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 bg-emerald-500/10 border border-emerald-500/20 px-3 py-0.5 rounded-full inline-block">
                {t.explorePage.badge}
              </span>
              <span className="text-[10px] font-bold text-slate-muted bg-white px-2 py-0.5 rounded-full border border-sage-border/80">
                Interactive Karnataka Eco-Map
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-black text-forest-green tracking-tight">
              {destination
                ? `Sanctuaries in ${translateDestination(destination, language)}`
                : category
                ? `Verified ${category} in Karnataka`
                : t.explorePage.title}
            </h1>
            <p className="text-xs text-slate-muted font-light">
              Showing {filteredProperties.length} verified eco-stays across Western Ghats & Coastal Karnataka
            </p>
          </div>

          {/* Desktop View Switcher & Sort */}
          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            {/* View Mode Switcher (Desktop) */}
            <div className="hidden lg:flex items-center bg-white/95 p-1 rounded-full border border-sage-border shadow-xs text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                  viewMode === "split"
                    ? "bg-[#173D32] text-white shadow-xs"
                    : "text-slate-muted hover:text-forest-green"
                }`}
                title="Side-by-side List & Map"
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Split Map</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#173D32] text-white shadow-xs"
                    : "text-slate-muted hover:text-forest-green"
                }`}
                title="Wide Grid without Map"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid Only</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("map")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                  viewMode === "map"
                    ? "bg-[#173D32] text-white shadow-xs"
                    : "text-slate-muted hover:text-forest-green"
                }`}
                title="Full-Screen Interactive Map"
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Full Map</span>
              </button>
            </div>

            {/* Mobile Filters Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-sage-border bg-white font-bold text-xs text-forest-green shadow-xs cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700" />
              <span>{t.explorePage.filters} ({activeFiltersCount})</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-white/95 px-3 py-1.5 rounded-full border border-sage-border text-xs font-semibold text-charcoal shadow-xs">
              <span className="text-slate-muted text-[11px]">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent focus:outline-none text-forest-green font-bold cursor-pointer text-xs"
              >
                <option value="featured">{t.explorePage.sortFeatured}</option>
                <option value="distance">Nearest to Location / PIN</option>
                <option value="price_asc">{t.explorePage.sortPriceAsc}</option>
                <option value="price_desc">{t.explorePage.sortPriceDesc}</option>
              </select>
            </div>
          </div>
        </div>

        {/* 2. ACCOMMODATION / STAY TYPE RIBBON (Room, Tent, Cottage, Treehouse, Homestay, Plantation) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-muted">
              Stay Type & Architecture:
            </span>
            {category && (
              <button
                type="button"
                onClick={() => setCategory("")}
                className="text-[10px] font-bold text-emerald-800 hover:underline cursor-pointer"
              >
                Show All Stay Types
              </button>
            )}
          </div>

          <div className="bg-white/95 backdrop-blur-md p-1.5 rounded-2xl border border-sage-border/80 shadow-xs flex items-center gap-2 overflow-x-auto scrollbar-none">
            {STAY_TYPE_CATEGORIES.map((cat) => {
              const isSelected = (!category && !cat.slug) || category.toLowerCase() === cat.slug.toLowerCase();
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setCategory(cat.slug)}
                  className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0 ${
                    isSelected
                      ? "bg-[#173D32] text-white shadow-sm ring-1 ring-emerald-500/30"
                      : "bg-[#F8FAF9] text-[#596A61] hover:text-[#173D32] hover:bg-emerald-50/50 border border-sage-border/40"
                  }`}
                >
                  <span className="text-base">{cat.icon}</span>
                  <div className="text-left">
                    <span className="block leading-tight text-xs">{cat.name}</span>
                    <span className={`text-[9px] font-normal leading-tight ${isSelected ? "text-emerald-200" : "text-slate-muted"}`}>
                      {cat.tag}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. UNIFIED HORIZONTAL SEARCH & PINCODE PROXIMITY TOOLBAR */}
        <div className="bg-white/95 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-sage-border/80 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
          {/* Left: Instant PIN / Town Search Input */}
          <form
            onSubmit={handlePincodeSubmit}
            className="flex items-center gap-2 flex-1 max-w-lg bg-[#F4F7F5] px-3.5 py-1.5 rounded-xl border border-sage-border/70 focus-within:border-emerald-700 transition"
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
              placeholder="Search destination or 6-digit PIN (e.g. 581401 for Sirsi, 581186 for Joida)..."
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
              className="px-3 py-1 rounded-lg bg-[#173D32] hover:bg-[#0A201A] text-white text-xs font-bold shrink-0 transition cursor-pointer"
            >
              Locate
            </button>
          </form>

          {/* Middle: Destination Quick Hubs Ribbon */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
            {POPULAR_DESTINATIONS.map((d) => {
              const isSelected = (destination === "" && d.slug === "") || destination.toLowerCase() === d.slug;
              return (
                <button
                  key={d.name}
                  type="button"
                  onClick={() => {
                    handleDestinationChange(d.slug);
                    if (d.pin) {
                      setPincodeInput(d.pin);
                      setActivePincode(d.pin);
                    } else {
                      handleClearLocation();
                    }
                  }}
                  className={`text-xs px-3 py-1 rounded-lg font-bold transition whitespace-nowrap cursor-pointer border ${
                    isSelected
                      ? "bg-[#173D32] text-white border-[#173D32]"
                      : "bg-[#F4F7F5] text-[#596A61] border-sage-border/60 hover:text-[#173D32] hover:bg-emerald-50/50"
                  }`}
                >
                  {d.name}
                </button>
              );
            })}
          </div>

          {/* Right: GPS Near Me button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleNearMeGPS}
              disabled={isLocating}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition shadow-2xs active:scale-95 cursor-pointer ${
                isLocating
                  ? "bg-emerald-100 text-emerald-800 border-emerald-300 animate-pulse"
                  : userCoords
                  ? "bg-[#173D32] text-[#65E6B5] border-[#173D32]"
                  : "bg-white text-forest-green border-sage-border hover:bg-emerald-50/50"
              }`}
              title="Locate stays nearest to my current GPS location"
            >
              <Navigation className="w-3.5 h-3.5 text-emerald-700 fill-current" />
              <span>{isLocating ? "Detecting..." : "Near Me (GPS)"}</span>
            </button>
          </div>
        </div>

        {/* ACTIVE FILTER BADGES */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap gap-2 items-center text-xs">
            <span className="text-slate-muted font-semibold">Active:</span>
            {destination && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold bg-forest-green/10 text-forest-green border border-forest-green/20">
                <span>{translateDestination(destination, language)}</span>
                <button type="button" onClick={() => handleDestinationChange("")} className="cursor-pointer"><X className="w-3 h-3" /></button>
              </span>
            )}
            {category && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold bg-forest-green/10 text-forest-green border border-forest-green/20">
                <span>{category}</span>
                <button type="button" onClick={() => setCategory("")} className="cursor-pointer"><X className="w-3 h-3" /></button>
              </span>
            )}
            {activePincode && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold bg-emerald-700 text-white shadow-xs">
                <span>PIN: {activePincode}</span>
                <button type="button" onClick={handleClearLocation} className="cursor-pointer"><X className="w-3 h-3" /></button>
              </span>
            )}
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-rose-600 hover:underline font-semibold ml-2 cursor-pointer"
            >
              Clear All
            </button>
          </div>
        )}

        {/* =========================================================================
            MAIN CONTENT AREA: SPLIT MAP (DEFAULT), GRID ONLY, OR FULL MAP
           ========================================================================= */}

        {/* 1. SPLIT VIEW (DEFAULT): 60% Left Cards, 40% Right Sticky Map */}
        {viewMode === "split" && (
          <div>
            {/* Desktop Split Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
              
              {/* Left Column: Stays List (7 cols on lg, 7 on xl) */}
              <div className="lg:col-span-7 space-y-5">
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
                    <h3 className="text-lg font-serif font-black text-forest-green">No Sanctuaries Found</h3>
                    <p className="text-xs text-slate-muted leading-relaxed">
                      No stays match your active combination of filters. Tap reset to explore all available Karnataka eco-retreats.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="px-5 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold shadow-md hover:bg-forest-dark transition cursor-pointer"
                    >
                      Reset All Filters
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

              {/* Right Column: Sticky Leaflet Map (5 cols) */}
              <div className="hidden lg:block lg:col-span-5 sticky top-24 self-start">
                <div className="h-[calc(100vh-140px)] min-h-[560px] rounded-3xl overflow-hidden shadow-xl border border-sage-border/80 bg-white">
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

        {/* 2. GRID ONLY VIEW (Full Width 4-Col Cards Grid) */}
        {viewMode === "grid" && (
          <div className="space-y-6">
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
                <h3 className="text-xl font-serif font-black text-forest-green">No Sanctuaries Found</h3>
                <p className="text-xs text-slate-muted leading-relaxed">
                  Try clearing specific filters or explore stays across other regions of Karnataka.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold shadow-md hover:bg-forest-dark transition cursor-pointer"
                >
                  Reset All Filters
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

        {/* 3. FULL MAP VIEW (100% Canvas Interactive Map) */}
        {viewMode === "map" && (
          <div className="space-y-4">
            <div className="h-[80vh] min-h-[520px] rounded-3xl overflow-hidden shadow-2xl border border-sage-border/80 bg-white relative">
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

        {/* MOBILE FULL-SCREEN MAP MODAL (Activated smoothly when mobile user taps "Show Map") */}
        {mobileMapOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-white flex flex-col animate-in fade-in duration-200">
            {/* Top Bar with Close */}
            <div className="p-3.5 bg-[#173D32] text-white flex items-center justify-between shadow-md">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#65E6B5]" />
                <span className="text-xs font-bold font-serif">Karnataka Eco-Map ({filteredProperties.length} Stays)</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMapOpen(false)}
                className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-bold cursor-pointer"
              >
                Close Map ✕
              </button>
            </div>
            {/* Map Canvas */}
            <div className="flex-1 w-full h-full relative">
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

        {/* FLOATING AIRBNB-STYLE MAP/LIST PILL BUTTON (Mobile & Desktop) */}
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
          {/* On Mobile: Toggles the dedicated full-screen map modal */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMapOpen(!mobileMapOpen)}
              className="flex items-center gap-2 px-5 py-3 rounded-full bg-[#173D32] hover:bg-[#0A201A] text-white text-xs font-bold shadow-[0_12px_30px_rgba(23,61,50,0.35)] border border-emerald-500/40 backdrop-blur-md transition-all active:scale-95 cursor-pointer btn-spring"
            >
              <MapIcon className="w-4 h-4 text-[#65E6B5]" />
              <span>{mobileMapOpen ? "Show List 📋" : "Show Map 🗺️"}</span>
            </button>
          </div>

          {/* On Desktop: Switches between Split Map and Grid Only */}
          <div className="hidden lg:block">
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
                  <span>Grid Only 📋</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Filters Bottom Sheet */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] p-6 max-h-[88vh] overflow-y-auto space-y-5 border border-sage-border/80 shadow-2xl animate-in slide-in-from-bottom duration-300">
              
              {/* Header */}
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
                  Destination:
                </label>
                <select
                  value={destination}
                  onChange={(e) => handleDestinationChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sage-border bg-white text-xs font-bold text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20 cursor-pointer"
                >
                  <option value="">All Karnataka</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.slug}>
                      {translateDestination(d.name, language)} ({translateDestination(d.district, language)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Accommodation Stay Type (Room, Tent, Cottage, etc.) */}
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-muted mb-1.5">
                  Stay Type (Room, Tent, Treehouse, etc.):
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sage-border bg-white text-xs font-bold text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20 cursor-pointer"
                >
                  <option value="">All Stay Types</option>
                  {STAY_TYPE_CATEGORIES.filter((c) => c.slug).map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name} ({c.tag})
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

              {/* Price Presets */}
              <div className="space-y-2 pt-1 border-t border-sage-border/60">
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-muted block">
                  Price Presets:
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => { setMinPrice(undefined); setMaxPrice(3000); }}
                    className={`flex-1 py-2 px-2 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      !minPrice && maxPrice === 3000
                        ? "bg-[#173D32] text-white border-[#173D32]"
                        : "bg-white border-sage-border text-[#596A61] hover:bg-[#F8F6F0]"
                    }`}
                  >
                    &lt; ₹3k
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMinPrice(3000); setMaxPrice(6000); }}
                    className={`flex-1 py-2 px-2 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      minPrice === 3000 && maxPrice === 6000
                        ? "bg-[#173D32] text-white border-[#173D32]"
                        : "bg-white border-sage-border text-[#596A61] hover:bg-[#F8F6F0]"
                    }`}
                  >
                    ₹3k - 6k
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMinPrice(6000); setMaxPrice(undefined); }}
                    className={`flex-1 py-2 px-2 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      minPrice === 6000 && !maxPrice
                        ? "bg-[#173D32] text-white border-[#173D32]"
                        : "bg-white border-sage-border text-[#596A61] hover:bg-[#F8F6F0]"
                    }`}
                  >
                    ₹6k+
                  </button>
                </div>
              </div>

              {/* Apply Button */}
              <div className="pt-2 sticky bottom-0 bg-white pb-1">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-full py-3.5 bg-[#173D32] hover:bg-[#1E4D3E] text-white font-bold text-xs rounded-full shadow-lg transition-all cursor-pointer"
                >
                  Show {filteredProperties.length} Sanctuaries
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
