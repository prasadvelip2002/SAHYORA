"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { searchProperties, getDestinations, getCategories } from "@/lib/api";
import { PropertySummary, Destination, Category } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { translateCategory, translateDestination, translateAmenity, toKannadaDigits } from "@/lib/translations";
import PropertyCard from "@/components/PropertyCard";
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
  ArrowRight
} from "lucide-react";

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

  // Data State
  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [total, setTotal] = useState(0);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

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

  // Destination Metadata with stay counts for quick filter
  const DESTINATION_HUBS = [
    { slug: "", name: "All Karnataka", count: 43, icon: "🌿" },
    { slug: "joida", name: "Joida", district: "Uttara Kannada", count: 13, tag: "Supa Backwaters", icon: "🌲" },
    { slug: "dandeli", name: "Dandeli", district: "Uttara Kannada", count: 12, tag: "Kali River Rapids", icon: "🛶" },
    { slug: "gokarna", name: "Gokarna", district: "Uttara Kannada", count: 10, tag: "Om Beach Shores", icon: "🏖️" },
    { slug: "karwar", name: "Karwar", district: "Uttara Kannada", count: 8, tag: "Kurumgad Island", icon: "🏝️" },
  ];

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
  }, [destination, category, checkIn, checkOut, guests, minPrice, maxPrice, instantOnly, selectedAmenities, sortBy]);

  const handleDestinationChange = (newDest: string) => {
    const clean = (newDest || "").toLowerCase().trim();
    setDestination(clean);
  };

  const handleToggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const handleResetFilters = () => {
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
          {DESTINATION_HUBS.map((hub) => {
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

        {/* MAIN LAYOUT: STICKY SIDEBAR + PROPERTY GRID */}
        <div className={isFullWidth ? "block" : "grid grid-cols-1 lg:grid-cols-4 gap-8 items-start"}>
          
          {/* DESKTOP STICKY SIDEBAR FILTERS (Pinned cleanly beside the long list of stays) */}
          {!isFullWidth && (
            <aside className="hidden lg:block sticky top-24 self-start space-y-6 glass-panel p-6 sm:p-7 rounded-[32px] border border-white/90 shadow-sm max-h-[calc(100vh-6.5rem)] overflow-y-auto scrollbar-none">
              {/* Header with Clear All */}
              <div className="flex items-center justify-between pb-4 border-b border-sage-border/60">
                <div className="flex items-center gap-2 font-bold text-sm text-forest-green">
                  <Filter className="w-4 h-4 text-emerald-700" />
                  <span className="font-serif font-black">{t.explorePage.refineSearch}</span>
                </div>
                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs text-rose-600 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    {t.explorePage.clearAll}
                  </button>
                )}
              </div>

              {/* Destination Dropdown */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1.5">
                  {t.explorePage.destinationFilter}
                </label>
                <select
                  value={destination}
                  onChange={(e) => handleDestinationChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sage-border text-xs font-bold bg-white text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                >
                  <option value="">{t.explorePage.allDestinations}</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.slug}>
                      {translateDestination(d.name, language)} ({translateDestination(d.district, language)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick Regional Destination Cards inside Sidebar */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-2">
                  {language === "kn" ? "ಕರ್ನಾಟಕ ಮುಖ್ಯ ಕೇಂದ್ರಗಳು" : "Karnataka Launch Hubs"}
                </label>
                <div className="space-y-1.5">
                  {[
                    {
                      slug: "joida",
                      name: language === "kn" ? "ಜೋಯಿಡಾ" : "Joida",
                      desc: language === "kn" ? "ಸೂಪಾ ನಿತ್ಯಹರಿದ್ವರ್ಣ ಅರಣ್ಯ" : "Supa Evergreen Canopy",
                      count: 13,
                    },
                    {
                      slug: "dandeli",
                      name: language === "kn" ? "ದಾಂಡೇಲಿ" : "Dandeli",
                      desc: language === "kn" ? "ಕಾಳಿ ರ‍್ಯಾಪಿಡ್ಸ್ & ತೇಗದ ಕಾಡು" : "Kali Rapids & Teak Forest",
                      count: 12,
                    },
                    {
                      slug: "gokarna",
                      name: language === "kn" ? "ಗೋಕರ್ಣ" : "Gokarna",
                      desc: language === "kn" ? "ಓಂ ಬೀಚ್ ಕಡಿದಾದ ಬೆಟ್ಟ" : "Om Beach Cliffside",
                      count: 10,
                    },
                    {
                      slug: "karwar",
                      name: language === "kn" ? "ಕಾರವಾರ" : "Karwar",
                      desc: language === "kn" ? "ಕೂರ್ಮಗಡ ದ್ವೀಪ & ಸಾಗರ ಕೊಲ್ಲಿ" : "Kurumgad Island & Bay",
                      count: 8,
                    },
                  ].map((h) => {
                    const active = destination.toLowerCase() === h.slug.toLowerCase();
                    const displayCount = language === "kn" ? toKannadaDigits(h.count) : h.count;

                    return (
                      <button
                        key={h.slug}
                        type="button"
                        onClick={() => handleDestinationChange(active ? "" : h.slug)}
                        className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all duration-300 hover:translate-x-1 flex items-center justify-between cursor-pointer ${
                          active
                            ? "bg-[#173D32] text-white border-[#173D32] shadow-xs"
                            : "bg-white hover:bg-[#F2EFE9] border-sage-border/70 text-[#202722]"
                        }`}
                      >
                        <div>
                          <div className="font-bold">{h.name}</div>
                          <div className={`text-[10px] ${active ? "text-emerald-200" : "text-slate-muted"}`}>
                            {h.desc}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                            active ? "bg-emerald-950 text-[#65E6B5]" : "bg-[#EBF1ED] text-forest-green"
                          }`}
                        >
                          {displayCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accommodation Category */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1.5">
                  {t.explorePage.categoryFilter}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sage-border text-xs font-bold bg-white text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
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
                  className={`w-full flex items-center justify-between p-3 rounded-2xl border transition-all text-xs font-bold cursor-pointer ${
                    instantOnly
                      ? "bg-amber-500/15 border-amber-500/30 text-amber-950"
                      : "bg-white/70 border-sage-border/80 text-slate-muted hover:border-forest-green/40"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-600 fill-current" />
                    <span>{t.explorePage.instantBookingOnly}</span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-md flex items-center justify-center border ${
                      instantOnly ? "bg-amber-600 border-amber-600 text-white" : "border-sage-border bg-white"
                    }`}
                  >
                    {instantOnly && <Check className="w-3 h-3" />}
                  </div>
                </button>
              </div>

              {/* Price Range & Quick Presets */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1.5">
                  {t.explorePage.priceRange}
                </label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <input
                    type="number"
                    placeholder={t.explorePage.minPrice}
                    value={minPrice || ""}
                    onChange={(e) => setMinPrice(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs font-medium bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  />
                  <input
                    type="number"
                    placeholder={t.explorePage.maxPrice}
                    value={maxPrice || ""}
                    onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs font-medium bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  />
                </div>
                {/* Price Presets */}
                <div className="flex items-center gap-1.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => { setMinPrice(undefined); setMaxPrice(3000); }}
                    className="flex-1 py-1 px-1.5 rounded-lg border border-sage-border bg-white hover:bg-forest-green/10 text-slate-muted font-bold text-center"
                  >
                    {language === "kn" ? "< ₹೩,೦೦೦" : "< ₹3k"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMinPrice(3000); setMaxPrice(6000); }}
                    className="flex-1 py-1 px-1.5 rounded-lg border border-sage-border bg-white hover:bg-forest-green/10 text-slate-muted font-bold text-center"
                  >
                    {language === "kn" ? "₹೩,೦೦೦ - ₹೬,೦೦೦" : "₹3k - ₹6k"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMinPrice(6000); setMaxPrice(undefined); }}
                    className="flex-1 py-1 px-1.5 rounded-lg border border-sage-border bg-white hover:bg-forest-green/10 text-slate-muted font-bold text-center"
                  >
                    {language === "kn" ? "₹೬,೦೦೦+ ಐಷಾರಾಮಿ" : "₹6k+ Luxury"}
                  </button>
                </div>
              </div>

              {/* Amenities Filter */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-2">
                  {t.explorePage.amenities}
                </label>
                <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                  {availableAmenities.map((amenity) => {
                    const isSelected = selectedAmenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => handleToggleAmenity(amenity)}
                        className={`w-full flex items-center justify-between py-1.5 px-2.5 rounded-xl text-xs text-left transition-colors cursor-pointer ${
                          isSelected ? "bg-forest-green/10 text-forest-green font-bold" : "text-slate-muted hover:bg-forest-green/5"
                        }`}
                      >
                        <span>{translateAmenity(amenity, language)}</span>
                        <div
                          className={`w-4 h-4 rounded-md flex items-center justify-center border ${
                            isSelected ? "bg-forest-green border-forest-green text-white" : "border-sage-border bg-white"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* AAVORA Sanctuary Guarantee Card (Keeps sidebar rich and trustworthy) */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#173D32] to-[#0F2921] text-white space-y-2.5 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold text-[#65E6B5]">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{language === "kn" ? "ಆವೋರಾ ನಿಸರ್ಗಧಾಮ ಭರವಸೆ" : "AAVORA Sanctuary Guarantee"}</span>
                </div>
                <ul className="text-[11px] text-emerald-100/80 space-y-1.5 font-light">
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-[#65E6B5]" />
                    <span>{language === "kn" ? "೧೦೦% ಸ್ಥಳದಲ್ಲೇ ಪರಿಶೀಲಿಸಿದ ಆತಿಥೇಯರು" : "100% In-Person Vetted Hosts"}</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-[#65E6B5]" />
                    <span>{language === "kn" ? "ಯಾವುದೇ ಗುಪ್ತ ಶುಲ್ಕಗಳಿಲ್ಲ ಅಥವಾ ಹೆಚ್ಚುವರಿ ದರವಿಲ್ಲ" : "Zero Hidden Fees or Service Markups"}</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-[#65E6B5]" />
                    <span>{language === "kn" ? "ನೇರ ಪರಿಸರ ಸಂರಕ್ಷಣಾ ಕೊಡುಗೆ" : "Direct Eco-Conservation Pledged"}</span>
                  </li>
                </ul>
              </div>

              {/* Local Concierge Assistance Card */}
              <div className="p-4 rounded-2xl bg-[#EBF1ED]/80 border border-[#D5E0D8] text-xs">
                <div className="flex items-center gap-2 font-bold text-[#173D32] mb-1">
                  <Compass className="w-4 h-4 text-emerald-700" />
                  <span>{language === "kn" ? "ವಿಶೇಷ ಮಾರ್ಗದರ್ಶನ ಬೇಕೇ?" : "Need Custom Guidance?"}</span>
                </div>
                <p className="text-[11px] text-[#596A61] leading-relaxed">
                  {language === "kn"
                    ? "ನದಿತೀರದ ಕಾಟೇಜ್‌ಗಳು ಅಥವಾ ತೋಟದ ವಿಲ್ಲಾಗಳಿಗಾಗಿ ನಮ್ಮ ಉತ್ತರ ಕನ್ನಡ ಸ್ಥಳೀಯ ಮಾರ್ಗದರ್ಶಕರನ್ನು ಸಂಪರ್ಕಿಸಿ."
                    : "Connect with our Uttara Kannada local curator for bespoke plantation villas or river hideaways."}
                </p>
                <a
                  href="tel:+919876543210"
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#173D32] hover:underline"
                >
                  <PhoneCall className="w-3 h-3" />
                  <span>{language === "kn" ? "ಸ್ಥಳೀಯ ಸಹಾಯಕರನ್ನು ಸಂಪರ್ಕಿಸಿ" : "Call Resident Concierge"}</span>
                </a>
              </div>
            </aside>
          )}

          {/* PROPERTY GRID (Either 3 Columns beside sticky sidebar, OR 4 Columns full-width) */}
          <main className={isFullWidth ? "w-full" : "lg:col-span-3 w-full"}>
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
                    : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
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
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-forest-dark/40 backdrop-blur-md p-0 sm:p-4">
            <div className="glass-panel bg-white/95 w-full max-w-md rounded-t-[32px] sm:rounded-[32px] p-7 max-h-[85vh] overflow-y-auto space-y-5 border border-white/80 shadow-2xl animate-in slide-in-from-bottom">
              <div className="flex items-center justify-between pb-3 border-b border-sage-border/60">
                <h3 className="text-lg font-serif font-bold text-forest-green">{t.explorePage.refineSearch}</h3>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1 rounded-full text-slate-muted hover:bg-forest-green/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">{t.explorePage.destinationFilter}</label>
                <select
                  value={destination}
                  onChange={(e) => handleDestinationChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-sage-border bg-white text-xs font-bold"
                >
                  <option value="">{t.explorePage.allDestinations}</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.slug}>{translateDestination(d.name, language)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">{t.explorePage.categoryFilter}</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-sage-border bg-white text-xs font-bold"
                >
                  <option value="">{t.explorePage.allCategories}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{translateCategory(c.name, language)}</option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-full py-3.5 bg-forest-green text-white font-bold text-xs rounded-full shadow-md hover:bg-forest-dark"
              >
                {t.explorePage.showingResults(total)}
              </button>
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
