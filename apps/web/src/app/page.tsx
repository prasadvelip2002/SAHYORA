"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { getDestinations, getCategories, searchProperties } from "@/lib/api";
import { Destination, Category, PropertySummary } from "@/types";
import SearchWidget from "@/components/SearchWidget";
import PropertyCard from "@/components/PropertyCard";
import {
  Compass,
  Trees,
  ShieldCheck,
  HeartHandshake,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Sparkles,
  Home,
  Tent,
  Building2,
  Hotel,
  ChevronRight,
  MapPin,
  CalendarCheck,
  Lock,
  Award,
  Waves,
  Coffee,
  TreePine,
  Sun,
  ShieldAlert,
  Star,
  Users,
  Check,
  Zap,
  PhoneCall,
  SlidersHorizontal
} from "lucide-react";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { t, formatPrice } = useLanguage();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allStays, setAllStays] = useState<PropertySummary[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [dests, cats, staysRes] = await Promise.all([
          getDestinations(),
          getCategories(),
          searchProperties({ pageSize: 12 }),
        ]);
        setDestinations(dests);
        setCategories(cats);
        setAllStays(staysRes.items);
      } catch (err) {
        console.error("Failed to load home page discovery data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filtered stays based on active category tab
  const filteredStays =
    activeCategory === "all"
      ? allStays.slice(0, 6)
      : allStays.filter((s) => s.categorySlug === activeCategory || s.categoryName.toLowerCase().includes(activeCategory));

  const destinationsShowcase = [
    {
      name: "Joida Basin",
      district: "Uttara Kannada",
      slug: "joida",
      tagline: "The Rainforest Heartland",
      description: "85% pristine forest cover, Supa backwaters & calm riverfront homestays.",
      propertiesCount: "8 Sanctuaries",
      image: "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Dandeli Corridors",
      district: "Uttara Kannada",
      slug: "dandeli",
      tagline: "Wild Waters & Hornbills",
      description: "Grade III Kali river rafting, Syntheri monolith rocks & nature camps.",
      propertiesCount: "6 Sanctuaries",
      image: "https://images.unsplash.com/photo-1544552866-d3ed42536cfd?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Karwar Estuary",
      district: "Uttara Kannada",
      slug: "karwar",
      tagline: "Where River Meets Sea",
      description: "Mangrove boat trails, secluded island stays & authentic coastal food.",
      propertiesCount: "4 Sanctuaries",
      image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Gokarna Coast",
      district: "Uttara Kannada",
      slug: "gokarna",
      tagline: "Clifftops & Sacred Groves",
      description: "Quiet clifftop cottages, pristine cove walks & sunset view verandahs.",
      propertiesCount: "4 Sanctuaries",
      image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
    },
  ];

  const travelerReviews = [
    {
      guestName: "Ananya & Rohan Kulkarni",
      origin: "Bengaluru, Karnataka",
      stayName: "River Mist Luxury Retreat, Joida",
      rating: 5,
      date: "October 2026",
      comment:
        "Booking through AAVORA was so refreshing. The riverside timber cottage was exactly as shown in the photos, the local meals were extraordinary, and having direct communication with the host gave us complete peace of mind.",
    },
    {
      guestName: "Vikramaditya Hegde",
      origin: "Hubballi, Karnataka",
      stayName: "Heritage Betel Palm Homestay",
      rating: 5,
      date: "September 2026",
      comment:
        "Most portals list commercial hotels in Dandeli, but AAVORA found us a genuine family-run heritage home surrounded by pepper vines. Transparent pricing with zero surprise charges at checkout.",
    },
    {
      guestName: "Meera & Siddharth Nair",
      origin: "Pune, Maharashtra",
      stayName: "Kali Canopy Eco Glamping",
      rating: 5,
      date: "August 2026",
      comment:
        "The instant booking lock worked flawlessly. We did backwater kayaking in the morning and campfire under the stars at night. Truly professional standards for eco-tourism.",
    },
  ];

  const faqs = [
    {
      q: "What makes AAVORA different from generic travel aggregator portals?",
      a: "AAVORA is a dedicated regional accommodation network focused on authentic Western Ghats nature stays. Every property is physically visited and vetted by our local team. We enforce strict multi-unit inventory locks to prevent double-bookings and provide 100% price transparency with no hidden checkout markups.",
    },
    {
      q: "How does AAVORA prevent double-bookings?",
      a: "Our platform uses pessimistic concurrency locks directly integrated into our Host Property Management System (PMS). When you initiate a reservation, dates and units are locked authoritatively in real-time.",
    },
    {
      q: "Are the displayed prices final, or will there be surprise fees upon arrival?",
      a: "All prices on AAVORA are fully itemized upfront. Your quote includes the nightly rate, applicable statutory GST, and stated inclusions (such as homecooked breakfast or campfire where noted). You will never be asked for unauthorized booking surcharges.",
    },
    {
      q: "How can property owners in Uttara Kannada list their stays?",
      a: "Property hosts and homestay stewards can apply through our Host Onboarding portal. Our local team conducts a physical verification inspection, configures your room units and rates in the host PMS, and activates your live booking listing.",
    },
  ];

  return (
    <div className="flex flex-col gap-12 sm:gap-24 pb-28 bg-[#FAFBF9]">
      
      {/* 1. CINEMATIC LUXURY HERO SECTION */}
      <section className="relative px-2 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pt-2 sm:pt-6">
        <div className="relative rounded-[28px] sm:rounded-[44px] overflow-hidden shadow-2xl border border-[#D5DFD8]">
          {/* Background Photography with Depth */}
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=2000&q=85"
              alt="Western Ghats Rainforest Canopy & Kali River Basin"
              className="w-full h-full object-cover object-center scale-102"
            />
            {/* Dark Editorial Gradient Layer - High Contrast */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(8, 22, 16, 0.90) 0%, rgba(14, 36, 26, 0.78) 45%, rgba(8, 22, 16, 0.95) 100%)",
              }}
            />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 px-3 sm:px-12 lg:px-16 pt-10 sm:pt-20 pb-8 sm:pb-16 max-w-4xl mx-auto text-center space-y-4 sm:space-y-6">
            {/* Top Micro-Tag */}
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-semibold text-emerald-200 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Western Ghats Escapes • Joida & Uttara Kannada</span>
            </div>

            {/* Display Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-7xl font-serif font-black tracking-tight text-white leading-[1.12] drop-shadow-md">
              Find your place. <br />
              <span className="font-serif italic font-normal text-emerald-300">
                Feel at home.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xs sm:text-base text-white/90 font-light leading-relaxed max-w-xl mx-auto drop-shadow-sm px-2">
              Discover verified riverfront cottages, heritage plantation homestays, and serene forest sanctuaries in Karnataka. Authoritative rates, vetted local hosts, and guaranteed dates.
            </p>

            {/* Centered Search Capsule */}
            <div className="pt-2 sm:pt-4 w-full">
              <SearchWidget />
            </div>

            {/* Quick Trending Nature Search Chips */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pt-1 text-xs text-white/80">
              <span className="font-bold text-white text-[11px] sm:text-xs">Popular:</span>
              {[
                { label: "Riverside Cottages", href: "/explore?category=cottages" },
                { label: "Plantation Homestays", href: "/explore?category=homestays" },
                { label: "Kali River Rafting", href: "/explore?destination=dandeli" },
                { label: "Supa Stays", href: "/explore?destination=joida" },
                { label: "Instant Book", href: "/explore?instantOnly=true" },
              ].map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="px-2.5 sm:px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-[11px] sm:text-xs font-medium hover:bg-white hover:text-[#163A29] transition-all shadow-xs"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE AAVORA HOSPITALITY TRUST STRIP (4-PILLARS) */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full -mt-6 sm:-mt-10 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-6 bg-white rounded-3xl border border-[#D5DFD8] shadow-lg">
          <div className="flex items-start gap-3.5 p-3 sm:p-4 rounded-2xl hover:bg-[#FAFBF9] transition-colors">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#163A29] flex items-center justify-center shrink-0 border border-emerald-100">
              <ShieldCheck className="w-5 h-5 text-emerald-800" />
            </div>
            <div>
              <h4 className="text-sm font-serif font-bold text-[#0E241A]">100% In-Person Vetted</h4>
              <p className="text-xs text-[#55665D] mt-0.5 leading-relaxed font-normal">
                Every property inspected in Uttara Kannada. No ghost listings.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-3 sm:p-4 rounded-2xl hover:bg-[#FAFBF9] transition-colors">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#163A29] flex items-center justify-center shrink-0 border border-emerald-100">
              <Lock className="w-5 h-5 text-emerald-800" />
            </div>
            <div>
              <h4 className="text-sm font-serif font-bold text-[#0E241A]">Guaranteed Date Lock</h4>
              <p className="text-xs text-[#55665D] mt-0.5 leading-relaxed font-normal">
                Pessimistic concurrency lock completely prevents double bookings.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-3 sm:p-4 rounded-2xl hover:bg-[#FAFBF9] transition-colors">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#163A29] flex items-center justify-center shrink-0 border border-emerald-100">
              <HeartHandshake className="w-5 h-5 text-emerald-800" />
            </div>
            <div>
              <h4 className="text-sm font-serif font-bold text-[#0E241A]">Direct Local Rates</h4>
              <p className="text-xs text-[#55665D] mt-0.5 leading-relaxed font-normal">
                Transparent itemized pricing directly empowering host families.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-3 sm:p-4 rounded-2xl hover:bg-[#FAFBF9] transition-colors">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#163A29] flex items-center justify-center shrink-0 border border-emerald-100">
              <PhoneCall className="w-5 h-5 text-emerald-800" />
            </div>
            <div>
              <h4 className="text-sm font-serif font-bold text-[#0E241A]">Regional Concierge</h4>
              <p className="text-xs text-[#55665D] mt-0.5 leading-relaxed font-normal">
                Direct on-ground guidance for route, safari & forest permits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE CATEGORY TABS & FEATURED SANCTUARIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#163A29] mb-1.5">
              <Award className="w-4 h-4 text-emerald-700" />
              <span>Curated Discoveries</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0E241A] tracking-tight">
              Featured Stays in Joida & Uttara Kannada
            </h2>
            <p className="text-sm text-[#475569] mt-1 font-light">
              Each sanctuary is personally vetted for verified ownership, natural surroundings, and authentic hospitality.
            </p>
          </div>

          <Link
            href="/explore"
            className="text-xs sm:text-sm font-bold text-[#163A29] hover:underline flex items-center gap-1 group pb-1 shrink-0"
          >
            <span>Explore All 20+ Stays</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Live Filter Tabs Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-6">
          {[
            { id: "all", label: "All Stays", icon: Trees },
            { id: "cottages", label: "Riverside Cottages", icon: Waves },
            { id: "homestays", label: "Plantation Homestays", icon: Home },
            { id: "tents-glamping", label: "Eco Glamping", icon: Tent },
            { id: "resorts", label: "River Resorts", icon: Building2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 border ${
                  isActive
                    ? "bg-[#163A29] text-white border-[#163A29] shadow-xs"
                    : "bg-white text-[#55665D] border-[#D5DFD8] hover:border-[#163A29] hover:text-[#163A29]"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-emerald-300" : "text-[#55665D]"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Stays Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-[28px] bg-emerald-50/50 animate-pulse border border-[#E2EAE5]" />
            ))}
          </div>
        ) : filteredStays.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-[#D5DFD8] p-8">
            <TreePine className="w-12 h-12 text-[#163A29] mx-auto mb-3 opacity-50" />
            <h3 className="text-lg font-serif font-bold text-[#0E241A] mb-1">
              No stays found in this category
            </h3>
            <p className="text-xs text-[#55665D] mb-4">
              Try switching back to all stays or view our full inventory across Karnataka.
            </p>
            <button
              onClick={() => setActiveCategory("all")}
              className="px-5 py-2 rounded-full bg-[#163A29] text-white text-xs font-bold"
            >
              Show All Stays
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredStays.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </section>

      {/* 4. CURATED DESTINATION CORRIDORS (VISUAL EXPLORER) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#163A29] mb-1.5">
              <Compass className="w-4 h-4 text-emerald-700" />
              <span>Regional Focus</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0E241A] tracking-tight">
              Explore by Destination Corridor
            </h2>
            <p className="text-sm text-[#475569] mt-1 font-light">
              From the dense rainforests of Joida to the sacred cliffs of Gokarna.
            </p>
          </div>

          <Link
            href="/destinations/joida"
            className="text-xs sm:text-sm font-bold text-[#163A29] hover:underline flex items-center gap-1 group pb-1"
          >
            <span>Read Joida Destination Guide</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {destinationsShowcase.map((dest) => (
            <Link
              key={dest.name}
              href={`/explore?destination=${dest.slug}`}
              className="group bg-white rounded-[28px] border border-[#D5DFD8] overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-emerald-50">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[10px] font-bold uppercase tracking-wider text-[#163A29] shadow-xs">
                  {dest.propertiesCount}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-800 block">
                    {dest.tagline}
                  </span>
                  <h3 className="text-lg font-serif font-bold text-[#0E241A] group-hover:text-emerald-800 transition-colors mt-0.5">
                    {dest.name}
                  </h3>
                  <p className="text-xs text-[#55665D] mt-1.5 leading-relaxed font-light">
                    {dest.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F1F5F2] flex items-center justify-between text-xs font-bold">
                  <span className="text-[#163A29] font-medium">{dest.district}</span>
                  <span className="text-emerald-700 group-hover:translate-x-1 transition-transform flex items-center">
                    Discover Stays <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. AAVORA VS TRADITIONAL BOOKINGS (PROFESSIONAL COMPARISON MATRIX) */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full">
        <div className="bg-white rounded-3xl sm:rounded-[36px] border border-[#D5DFD8] p-4 sm:p-12 shadow-sm space-y-6 sm:space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#163A29] block">
              The AAVORA Assurance
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-black text-[#0E241A] tracking-tight">
              Why Discerning Travelers Choose AAVORA
            </h2>
            <p className="text-xs sm:text-sm text-[#55665D] font-light">
              We eliminated middlemen, opaque markups, and unverified listings to create Karnataka's most dependable nature stay experience.
            </p>
          </div>

          <div className="overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-0">
            <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[520px]">
              <thead>
                <tr className="border-b border-[#D5DFD8] text-xs font-bold uppercase tracking-wider text-[#55665D]">
                  <th className="py-4 px-4">Platform Feature</th>
                  <th className="py-4 px-4 text-[#163A29] bg-emerald-50/60 rounded-t-xl font-black">
                    AAVORA Standards
                  </th>
                  <th className="py-4 px-4 text-[#55665D]">Generic Portals & Agents</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2EAE5]">
                <tr>
                  <td className="py-4 px-4 font-bold text-[#0E241A]">Physical Property Verification</td>
                  <td className="py-4 px-4 font-semibold text-[#163A29] bg-emerald-50/60">
                    ✅ 100% in-person inspected by regional stewards
                  </td>
                  <td className="py-4 px-4 text-[#55665D]">
                    ❌ Unverified self-uploaded photos
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-bold text-[#0E241A]">Double Booking Prevention</td>
                  <td className="py-4 px-4 font-semibold text-[#163A29] bg-emerald-50/60">
                    ✅ Pessimistic concurrency database locks
                  </td>
                  <td className="py-4 px-4 text-[#55665D]">
                    ❌ Frequent manual booking conflicts
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-bold text-[#0E241A]">Pricing & Fee Transparency</td>
                  <td className="py-4 px-4 font-semibold text-[#163A29] bg-emerald-50/60">
                    ✅ Exact rate breakdown with statutory GST
                  </td>
                  <td className="py-4 px-4 text-[#55665D]">
                    ❌ Hidden convenience charges & agent commissions
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-bold text-[#0E241A]">Local Host Economics</td>
                  <td className="py-4 px-4 font-semibold text-[#163A29] bg-emerald-50/60">
                    ✅ 100% of room tariff directly benefits family estates
                  </td>
                  <td className="py-4 px-4 text-[#55665D]">
                    ❌ Heavy 20-30% middleman deduction
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-bold text-[#0E241A]">On-Ground Support in Joida</td>
                  <td className="py-4 px-4 font-semibold text-[#163A29] bg-emerald-50/60 rounded-b-xl">
                    ✅ Local team for forest safari, route & permit help
                  </td>
                  <td className="py-4 px-4 text-[#55665D]">
                    ❌ Automated chatbot / call center outside state
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6. VERIFIED TRAVELER EXPERIENCES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#163A29] block">
            Guest Testimonials
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0E241A] tracking-tight">
            Stories from the Western Ghats
          </h2>
          <p className="text-sm text-[#55665D] font-light">
            Read real accounts from travelers who discovered peace and hospitality through AAVORA.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {travelerReviews.map((rev, idx) => (
            <div
              key={idx}
              className="p-8 rounded-[32px] bg-white border border-[#D5DFD8] flex flex-col justify-between shadow-2xs space-y-4 hover:shadow-md transition-shadow"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm font-serif italic text-[#334155] leading-relaxed">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-4 border-t border-[#F1F5F2]">
                <strong className="text-xs font-bold text-[#0E241A] block">
                  {rev.guestName}
                </strong>
                <span className="text-[11px] text-[#55665D] block">
                  {rev.origin}
                </span>
                <span className="text-[10px] text-emerald-800 font-medium block mt-1">
                  Stayed at {rev.stayName}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. HOST PARTNERSHIP CALLOUT (EXECUTIVE INVITATION) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="rounded-[36px] border border-[#D5DFD8] bg-white p-8 sm:p-14 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#163A29] bg-emerald-50 px-3.5 py-1 rounded-full inline-block border border-emerald-800/10">
              For Accommodation Hosts & Homestays
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0E241A] tracking-tight">
              List Your Sanctuary on AAVORA
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed font-light">
              Partner with Karnataka&apos;s mindful travel platform. Enjoy multi-unit room management, date-specific rate overrides, direct guest inquiries, and complete tenant data privacy.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <Link
              href="/owner/onboarding"
              className="px-8 py-4 rounded-full bg-[#163A29] hover:bg-[#0E241A] text-white font-bold text-xs tracking-wide shadow-md hover:shadow-xl transition-all duration-300 w-full sm:w-auto text-center"
            >
              Apply as a Host →
            </Link>
            <Link
              href="/owner"
              className="px-6 py-4 rounded-full border border-[#D5DFD8] bg-[#FAFBF9] hover:bg-white text-[#163A29] font-bold text-xs tracking-wide transition-all w-full sm:w-auto text-center"
            >
              Host Portal
            </Link>
          </div>
        </div>
      </section>

      {/* 8. TRAVELER FAQS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-10 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#163A29]">
            <HelpCircle className="w-4 h-4 text-emerald-700" />
            <span>Traveler Inquiries</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0E241A] tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="p-6 sm:p-8 rounded-[24px] bg-white border border-[#D5DFD8] shadow-2xs hover:shadow-sm transition-shadow"
            >
              <h3 className="text-base sm:text-lg font-serif font-bold text-[#163A29] mb-2">
                {faq.q}
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed font-light">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
