"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { searchProperties, getDestinations, getCategories } from "@/lib/api";
import { PropertySummary, Destination, Category } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { translateCategory, translateDestination, translateAmenity } from "@/lib/translations";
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
  TreePine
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
          pageSize: 50,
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
    selectedAmenities.length;

  return (
    <div className="min-h-screen bg-warm-ivory pt-6 sm:pt-10 pb-28 sm:pb-12 px-3 sm:px-6 lg:px-8 w-full">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-sage-border/60">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full inline-block mb-2">
              {t.explorePage.badge}
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif font-black text-forest-green tracking-tight">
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

          {/* Sorting & Mobile Filter Toggle */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-full border border-sage-border bg-white font-bold text-xs text-forest-green shadow-2xs"
            >
              <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
              <span>{t.explorePage.filters} ({formatNumber(activeFiltersCount)})</span>
            </button>

            <div className="flex items-center gap-2 bg-white/90 px-4 py-2 rounded-full border border-sage-border text-xs font-semibold text-charcoal shadow-2xs">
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

        {/* Main Layout: Sidebar Filters + Property Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block space-y-6 glass-panel p-6 rounded-[32px] border border-white/80 h-fit sticky top-28 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-sage-border/60">
              <div className="flex items-center gap-2 font-bold text-sm text-forest-green">
                <Filter className="w-4 h-4 text-emerald-700" />
                <span className="font-serif font-black">{t.explorePage.refineSearch}</span>
              </div>
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs text-rose-600 hover:underline flex items-center gap-1 font-semibold"
                >
                  <RotateCcw className="w-3 h-3" />
                  {t.explorePage.clearAll}
                </button>
              )}
            </div>

            {/* Destination Selector */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1.5">
                {t.explorePage.destinationFilter}
              </label>
              <select
                value={destination}
                onChange={(e) => handleDestinationChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs font-bold bg-white text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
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
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1.5">
                {t.explorePage.categoryFilter}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs font-bold bg-white text-forest-green focus:outline-none focus:ring-2 focus:ring-forest-green/20"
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
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setInstantOnly(!instantOnly)}
                className={`w-full flex items-center justify-between p-3 rounded-2xl border transition-all text-xs font-bold ${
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

            {/* Price Range */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-1.5">
                {t.explorePage.priceRange}
              </label>
              <div className="grid grid-cols-2 gap-2">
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
            </div>

            {/* Amenities Filter */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-muted mb-2">
                {t.explorePage.amenities}
              </label>
              <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
                {availableAmenities.map((amenity) => {
                  const isSelected = selectedAmenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => handleToggleAmenity(amenity)}
                      className={`w-full flex items-center justify-between py-1.5 px-2.5 rounded-xl text-xs text-left transition-colors ${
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
          </aside>

          {/* Property Grid */}
          <main className="lg:col-span-3">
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
                  className="text-xs text-rose-600 hover:underline font-semibold ml-2"
                >
                  {t.explorePage.clearAll}
                </button>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-96 rounded-[32px] bg-warm-sand/50 animate-pulse border border-sage-border/40" />
                ))}
              </div>
            ) : properties.length === 0 ? (
              <div className="glass-panel rounded-[32px] border border-white/80 p-16 text-center max-w-lg mx-auto space-y-4">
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
                  className="px-6 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold shadow-md hover:bg-forest-dark transition"
                >
                  {t.explorePage.resetFilters}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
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
