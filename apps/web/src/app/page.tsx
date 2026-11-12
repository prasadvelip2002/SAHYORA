"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { getDestinations, getCategories, searchProperties } from "@/lib/api";
import { Destination, Category, PropertySummary } from "@/types";
import SearchWidget from "@/components/SearchWidget";
import PropertyCard from "@/components/PropertyCard";
import nextDynamic from "next/dynamic";

const SanctuaryMap = nextDynamic(() => import("@/components/SanctuaryMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[480px] rounded-3xl bg-emerald-950/10 animate-pulse flex flex-col items-center justify-center text-emerald-800 text-xs font-semibold">
      <span>Loading Karnataka Sanctuary Map...</span>
    </div>
  ),
});
import { FALLBACK_SANCTUARIES } from "@/lib/fallbackData";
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
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ArrowUpRight,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Heart,
  Search,
  BedDouble,
  Leaf
} from "lucide-react";

export const dynamic = "force-dynamic";

// Curated nature video clips — Coastal sea waves, Western Ghats rainforest, rivers, forests
// Source: Mixkit CDN — verified 200 OK
const HERO_VIDEOS = [
  {
    // "aerial-shot-of-a-beach-with-sea-waves" — Mixkit ID 1087
    src: "https://assets.mixkit.co/videos/1087/1087-720.mp4",
    poster: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=75",
    label: "Coastal Sea Waves",
    labelKn: "ಕರಾವಳಿ ಸಮುದ್ರ ಅಲೆಗಳು",
  },
  {
    // "dreamlike-waterfalls-in-the-forest" — Mixkit ID 10993
    src: "https://assets.mixkit.co/videos/10993/10993-720.mp4",
    poster: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=75",
    label: "Forest Waterfall",
    labelKn: "ಕಾಡಿನ ಜಲಪಾತ",
  },
  {
    // "little-rocky-river-in-the-woods" — Mixkit ID 18162
    src: "https://assets.mixkit.co/videos/18162/18162-720.mp4",
    poster: "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1400&q=75",
    label: "River in the Woods",
    labelKn: "ಅರಣ್ಯ ನದಿ",
  },
  {
    // "the-camera-slowly-slides-into-the-tranquil-forest" — Mixkit ID 50847
    src: "https://assets.mixkit.co/videos/50847/50847-720.mp4",
    poster: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=75",
    label: "Tranquil Forest",
    labelKn: "ಶಾಂತ ಕಾಡು",
  },
  {
    // "fly-over-a-huge-canyon-covered-in-vegetation" — Mixkit ID 41401
    src: "https://assets.mixkit.co/videos/41401/41401-720.mp4",
    poster: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1400&q=75",
    label: "Aerial Jungle Vista",
    labelKn: "ದಟ್ಟಾರಣ್ಯದ ದೃಶ್ಯ",
  },
];

// Automatic Sliding Category Card with Crossfade Transitions
function AutoSlideCategoryCard({
  cat,
  interval = 4000,
}: {
  cat: {
    title: string;
    subtitle: string;
    badge: string;
    href: string;
    icon: React.ElementType;
    images: string[];
  };
  interval?: number;
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const Icon = cat.icon;

  useEffect(() => {
    if (!isHovered || cat.images.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev === cat.images.length - 1 ? 0 : prev + 1));
    }, interval);
    return () => clearInterval(timer);
  }, [cat.images.length, isHovered, interval]);

  return (
    <Link
      href={cat.href}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative rounded-[28px] overflow-hidden aspect-[4/5] flex flex-col justify-between p-4 sm:p-5 border border-[#D8DFD9]/80 shadow-sm hover:shadow-[0_24px_50px_-10px_rgba(23,61,50,0.25)] hover:-translate-y-2 transition-all duration-500 ease-out shimmer-hover"
    >
      {/* Background Auto-sliding Crossfade Images */}
      {cat.images.map((img, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            currentIdx === i ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"
          }`}
        >
          <img
            src={img}
            alt={`${cat.title} - ${i + 1}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80";
            }}
          />
        </div>
      ))}

      {/* Dark Vignette Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A1B14]/95 via-[#0A1B14]/35 to-black/20 group-hover:from-[#0A1B14]/98 transition-colors duration-300 pointer-events-none" />

      {/* Top Badge & Slide Indicators */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/25 shadow-xs">
          {cat.badge}
        </span>
        <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center group-hover:bg-[#65E6B5] group-hover:text-[#173D32] transition-all duration-300 shadow-sm">
          <Icon className="w-4 h-4" />
        </div>
      </div>

      {/* Bottom Title, Subtitle & Mini Progress Dots */}
      <div className="relative z-10 space-y-1.5">
        <h3 className="text-sm sm:text-base font-serif font-bold text-white group-hover:text-[#65E6B5] transition-colors leading-snug">
          {cat.title}
        </h3>
        <p className="text-[11px] text-white/85 line-clamp-2 font-light leading-relaxed">
          {cat.subtitle}
        </p>

        {/* Slide Indicator Dots */}
        {cat.images.length > 1 && (
          <div className="flex items-center gap-1 pt-1">
            {cat.images.map((_, dotI) => (
              <span
                key={dotI}
                className={`h-1 rounded-full transition-all duration-300 ${
                  currentIdx === dotI ? "w-3 bg-[#65E6B5]" : "w-1 bg-white/40"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}

// Automatic Sliding Destination Card with Smooth Crossfade & Ken Burns
function AutoSlideDestinationCard({
  dest,
  interval = 4200,
  exploreLabel,
}: {
  dest: {
    slug: string;
    name: string;
    district: string;
    description: string;
    propertiesCount: string;
    isLaunchHub?: boolean;
    images: string[];
  };
  interval?: number;
  exploreLabel: string;
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isHovered || dest.images.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev === dest.images.length - 1 ? 0 : prev + 1));
    }, interval);
    return () => clearInterval(timer);
  }, [dest.images.length, isHovered, interval]);

  return (
    <Link
      href={`/destinations/${dest.slug}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative rounded-[30px] overflow-hidden aspect-[3/4] flex flex-col justify-between p-6 border border-[#D8DFD9]/80 shadow-sm hover:shadow-[0_20px_40px_-10px_rgba(23,61,50,0.2)] transition-all duration-300"
    >
      {/* Background Auto-sliding Crossfade Images */}
      {dest.images.map((img, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            currentIdx === i ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"
          }`}
        >
          <img
            src={img}
            alt={`${dest.name} - ${i + 1}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80";
            }}
          />
        </div>
      ))}

      {/* Dark Vignette Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A1B14]/95 via-[#0A1B14]/40 to-black/20 group-hover:from-[#0A1B14]/98 transition-colors duration-300 pointer-events-none" />

      {/* Top Tag & Slide Indicators */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-black/40 backdrop-blur-md text-white border border-white/20 shadow-xs">
          {dest.propertiesCount}
        </span>
        {dest.isLaunchHub && (
          <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#65E6B5] text-[#173D32] shadow-sm">
            Launch Hub
          </span>
        )}
      </div>

      {/* Bottom Information & Progress Indicators */}
      <div className="relative z-10 space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="text-[10px] uppercase font-bold text-[#65E6B5] tracking-widest">
            {dest.district}
          </div>
          {dest.images.length > 1 && (
            <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-1.5 py-0.5 rounded-full border border-white/20">
              {dest.images.map((_, dotI) => (
                <span
                  key={dotI}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    currentIdx === dotI ? "w-3 bg-[#65E6B5]" : "w-1 bg-white/50"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <h3 className="text-xl sm:text-2xl font-serif font-bold text-white group-hover:text-[#65E6B5] transition-colors leading-tight">
          {dest.name}
        </h3>
        <p className="text-xs text-white/85 font-light line-clamp-2 leading-relaxed">
          {dest.description}
        </p>

        <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-[#65E6B5] transition-colors">
          <span>{exploreLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform duration-300" />
        </div>
      </div>
    </Link>
  );
}

// Automatic Sliding Experience Card with Dynamic Track
function AutoSlideExperienceCard({
  exp,
  interval = 3600,
  staysWithExpLabel,
}: {
  exp: {
    title: string;
    description: string;
    badge: string;
    location: string;
    duration: string;
    images: string[];
  };
  interval?: number;
  staysWithExpLabel: string;
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isHovered || exp.images.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev === exp.images.length - 1 ? 0 : prev + 1));
    }, interval);
    return () => clearInterval(timer);
  }, [exp.images.length, isHovered, interval]);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="bg-[#0A1B14]/80 backdrop-blur-md rounded-3xl overflow-hidden border border-white/10 hover:border-[#65E6B5]/60 hover:shadow-[0_22px_45px_-10px_rgba(101,230,181,0.15)] hover:-translate-y-2 flex flex-col justify-between group transition-all duration-500 shadow-md shimmer-hover w-[280px] sm:w-auto shrink-0 snap-center"
    >
      <div className="relative w-full h-44 sm:h-48 overflow-hidden select-none shrink-0" style={{ height: "180px" }}>
        {/* Sliding Images Track */}
        <div
          className="flex w-full h-full transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${currentIdx * 100}%)`, height: "180px" }}
        >
          {exp.images.map((img, i) => (
            <div key={i} className="min-w-full h-full relative shrink-0" style={{ height: "180px" }}>
              <img
                src={img}
                alt={`${exp.title} - ${i + 1}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                style={{ height: "180px", maxHeight: "180px" }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&h=500&q=80";
                }}
              />
            </div>
          ))}
        </div>

        {/* Top Floating Badge & Slide Dots */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
          <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/20">
            {exp.badge}
          </span>
          {exp.images.length > 1 && (
            <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md px-1.5 py-0.5 rounded-full border border-white/20">
              {exp.images.map((_, dotI) => (
                <span
                  key={dotI}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    currentIdx === dotI ? "w-2.5 bg-[#65E6B5]" : "w-1 bg-white/50"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-[10px] text-[#65E6B5] font-semibold mb-1">
            <span>{exp.location}</span>
            <span>•</span>
            <span>{exp.duration}</span>
          </div>
          <h3 className="text-sm font-serif font-bold text-white group-hover:text-[#65E6B5] transition-colors leading-snug">
            {exp.title}
          </h3>
          <p className="text-xs text-[#B5C4BC] mt-1 font-light leading-relaxed">
            {exp.description}
          </p>
        </div>

        <Link
          href={`/explore?destination=dandeli`}
          className="pt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#65E6B5] hover:text-white transition-colors"
        >
          <span>{staysWithExpLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// BESPOKE TOUR CATEGORIES INTERACTIVE SLIDER
// Smooth, draggable, arrow-controlled carousel with working dots
// -------------------------------------------------------------
// -------------------------------------------------------------
// INDIVIDUAL TOUR CATEGORY CARD WITH SMOOTH IMAGE TRANSITIONS
// -------------------------------------------------------------
function TourCategoryCard({
  cat,
  cardIdx,
  isCenter,
  isKn,
}: {
  cat: {
    title: string;
    subtitle: string;
    badge: string;
    href: string;
    images: string[];
    icon: any;
  };
  cardIdx: number;
  isCenter: boolean;
  isKn: boolean;
}) {
  const [currentImgIdx, setCurrentImgIdx] = useState(0);
  const Icon = cat.icon;

  useEffect(() => {
    if (!isCenter || !cat.images || cat.images.length <= 1) return;
    const intervalTime = 4000;
    const timer = setInterval(() => {
      setCurrentImgIdx((prev) => (prev + 1) % cat.images.length);
    }, intervalTime);
    return () => clearInterval(timer);
  }, [cat.images, isCenter]);

  return (
    <div
      className="group relative w-[76vw] max-w-[270px] sm:w-60 lg:w-64 aspect-[4/5] rounded-[28px] sm:rounded-[32px] overflow-hidden bg-[#173D32] border border-[#D8DFD9]/80 shadow-md flex flex-col justify-between p-4 sm:p-6 select-none shrink-0"
    >
      {/* Background Images with Layered Cross-Fade Transition */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {cat.images.map((img, i) => (
          <img
            key={img}
            src={img}
            alt={`${cat.title} - ${i + 1}`}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-in-out ${
              currentImgIdx === i ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"
            } group-hover:scale-110 transition-transform duration-700 ease-out`}
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=600&q=80";
            }}
          />
        ))}
        {/* Cinematic dark gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1B14]/98 via-[#0A1B14]/40 to-black/25 group-hover:from-[#0A1B14]/95 transition-colors duration-300" />
      </div>

      {/* Top Tag & Icon + Image Transition Progress Dots */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 sm:px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/25 shadow-xs">
            {cat.badge}
          </span>
          {cat.images.length > 1 && (
            <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-1.5 sm:px-2 py-1 rounded-full border border-white/20">
              {cat.images.map((_, dotIdx) => (
                <button
                  key={dotIdx}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setCurrentImgIdx(dotIdx);
                  }}
                  className={`h-1 rounded-full transition-all duration-500 cursor-pointer ${
                    currentImgIdx === dotIdx ? "w-2.5 bg-[#65E6B5]" : "w-1 bg-white/40 hover:bg-white/70"
                  }`}
                  aria-label={`Show image ${dotIdx + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center group-hover:bg-[#65E6B5] group-hover:text-[#173D32] transition-all duration-300 shadow-sm shrink-0">
          <Icon className="w-4 h-4" />
        </div>
      </div>

      {/* Bottom Content */}
      <div className="relative z-10 space-y-1 sm:space-y-1.5">
        <h3 className="text-base sm:text-lg lg:text-xl font-serif font-bold text-white group-hover:text-[#65E6B5] transition-colors leading-snug">
          {cat.title}
        </h3>
        <p className="text-xs text-white/85 line-clamp-2 font-light leading-relaxed">
          {cat.subtitle}
        </p>
        <Link
          href={cat.href}
          onClick={(e) => e.stopPropagation()}
          className="pt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#65E6B5] group-hover:text-white transition-colors"
        >
          <span>{isKn ? "ವಿವರಗಳನ್ನು ನೋಡಿ" : "Read More"}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// BESPOKE TOUR CATEGORIES ARCHED FANNED DECK WITH SMOOTH TRANSITIONS
// Exact @uiuxikbal fanned curve + interactive slideshow + spring motion
// -------------------------------------------------------------
function TourCategoriesSlider({
  categories,
  isKn,
}: {
  categories: {
    title: string;
    subtitle: string;
    badge: string;
    href: string;
    images: string[];
    icon: any;
  }[];
  isKn: boolean;
}) {
  const [centerIndex, setCenterIndex] = useState(2); // default center card (index 2: Kali River)
  const trackRef = useRef<HTMLDivElement>(null);

  const handlePrev = () => {
    setCenterIndex((prev) => (prev === 0 ? categories.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCenterIndex((prev) => (prev === categories.length - 1 ? 0 : prev + 1));
  };

  // Center active card smoothly in view when centerIndex changes
  useEffect(() => {
    if (trackRef.current) {
      const activeCard = trackRef.current.querySelector(`[data-card-index="${centerIndex}"]`) as HTMLElement;
      if (activeCard) {
        activeCard.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center",
        });
      }
    }
  }, [centerIndex]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8 overflow-hidden">
      {/* Centered Cursive Subtitle & Serif Header */}
      <div className="text-center max-w-xl mx-auto mb-6 sm:mb-12 space-y-1.5">
        <span className="font-serif italic text-base sm:text-xl text-emerald-800 tracking-wide font-normal block">
          {isKn ? "ನಿಮಗಾಗಿ ಆಯ್ದ ಅದ್ಭುತ ನಿಸರ್ಗ ತಾಣಗಳು" : "Wonderful Place For You"}
        </span>
        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-black tracking-tight text-[#202722]">
          {isKn ? "ನಿಸರ್ಗಧಾಮಗಳ ವಿಭಾಗಗಳು" : "Tour Categories"}
        </h2>
        <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-[#173D32] to-transparent mx-auto mt-2" />
      </div>

      {/* Interactive Carousel Container with Floating Arrow Navigation */}
      <div className="relative max-w-full mx-auto px-1 sm:px-4">
        {/* Navigation Arrow Controls */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous Category"
          className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 backdrop-blur-md shadow-md border border-[#D8DFD9] items-center justify-center text-[#173D32] hover:bg-[#173D32] hover:text-white transition-all active:scale-90 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next Category"
          className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 backdrop-blur-md shadow-md border border-[#D8DFD9] items-center justify-center text-[#173D32] hover:bg-[#173D32] hover:text-white transition-all active:scale-90 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Scrollable Track with Snap on Mobile & Arched Deck on Desktop */}
        <div
          ref={trackRef}
          className="relative flex items-center justify-start sm:justify-center pt-2 sm:pt-4 pb-8 overflow-x-auto scrollbar-none px-6 sm:px-4 snap-x snap-mandatory"
        >
          <div className="flex items-center justify-center gap-3 sm:gap-4 lg:gap-5 min-w-max sm:min-w-0 mx-auto">
            {categories.map((cat, idx) => {
              const diff = idx - centerIndex;
              const isCenter = diff === 0;

              // Arched fan angles on desktop; clean, aligned mobile cards
              let transformClass = "scale-95 opacity-70 sm:opacity-100";
              if (diff === -1) {
                transformClass = "scale-95 sm:-rotate-3 md:-rotate-2 sm:translate-y-1.5 z-10 opacity-80 sm:opacity-100";
              } else if (diff === 1) {
                transformClass = "scale-95 sm:rotate-3 md:rotate-2 sm:translate-y-1.5 z-10 opacity-80 sm:opacity-100";
              } else if (diff <= -2) {
                transformClass = "scale-90 sm:-rotate-6 md:-rotate-4 sm:translate-y-4 z-0 opacity-60 sm:opacity-95";
              } else if (diff >= 2) {
                transformClass = "scale-90 sm:rotate-6 md:rotate-4 sm:translate-y-4 z-0 opacity-60 sm:opacity-95";
              } else if (isCenter) {
                transformClass = "scale-100 sm:scale-105 sm:-translate-y-3 z-20 shadow-2xl opacity-100";
              }

              return (
                <div
                  key={cat.title}
                  data-card-index={idx}
                  onClick={() => setCenterIndex(idx)}
                  className={`snap-center shrink-0 transform transition-all duration-500 ease-out ${transformClass} hover:rotate-0 hover:-translate-y-2 sm:hover:-translate-y-5 hover:scale-105 hover:z-30 hover:shadow-2xl cursor-pointer`}
                >
                  <TourCategoryCard
                    cat={cat}
                    cardIdx={idx}
                    isCenter={isCenter}
                    isKn={isKn}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Pagination Dots (Matching Screenshot) */}
      <div className="flex items-center justify-center gap-2 pt-1 sm:pt-4">
        {categories.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setCenterIndex(i)}
            aria-label={`Jump to category ${i + 1}`}
            className={`h-2 rounded-full transition-all duration-500 cursor-pointer ${
              i === centerIndex ? "w-8 bg-[#173D32]" : "w-2 bg-[#D8DFD9] hover:bg-[#596A61]"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

// -------------------------------------------------------------
// BESPOKE TOP DESTINATIONS CINEMATIC SPOTLIGHT & HUB RAIL
// World-class editorial layout: Big cinematic stage + Interactive selector rail
// -------------------------------------------------------------
function TopDestinationsSpotlight({
  destinations,
  exploreLabel,
  isKn,
}: {
  destinations: {
    slug: string;
    name: string;
    district: string;
    description: string;
    propertiesCount: string;
    images: string[];
    isLaunchHub?: boolean;
  }[];
  exploreLabel: string;
  isKn: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  const activeDest = destinations[activeIndex] || destinations[0];

  useEffect(() => {
    setActiveImgIdx(0);
  }, [activeIndex]);

  useEffect(() => {
    if (!activeDest.images || activeDest.images.length <= 1) return;
    const timer = setInterval(() => {
      setActiveImgIdx((prev) => (prev + 1) % activeDest.images.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeDest]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? destinations.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === destinations.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8 overflow-hidden">
      {/* Header: Cursive Subtitle + Editorial Title + Destination Selector Pills */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-4 border-b border-[#D8DFD9]/60">
        <div>
          <span className="font-serif italic text-base sm:text-xl text-emerald-800 tracking-wide font-normal block mb-0.5">
            {isKn ? "ಪ್ರಮುಖ ತಾಣಗಳು" : "Top Destination"}
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-black tracking-tight text-[#202722]">
            {isKn ? "ಉತ್ತಮ ಪ್ರಾದೇಶಿಕ ನಿಸರ್ಗಧಾಮಗಳು" : "Top Regional Sanctuaries"}
          </h2>
        </div>

        {/* Quick Switcher Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full bg-white p-1.5 rounded-full border border-[#D8DFD9] shadow-2xs">
          {destinations.map((d, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={d.slug}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#173D32] text-[#65E6B5] shadow-xs"
                    : "text-[#596A61] hover:text-[#173D32] hover:bg-[#F8F6F0]"
                }`}
              >
                {d.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 12-Column Split: Big Panoramic Master Stage (8 Cols) + Interactive Selector Rail (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT 8 COLS: BIG CINEMATIC MASTER STAGE */}
        <div className="lg:col-span-8 relative rounded-[28px] sm:rounded-[36px] overflow-hidden min-h-[380px] sm:min-h-[520px] flex flex-col justify-between p-4 sm:p-10 border border-white/20 shadow-2xl bg-[#0A1B14] group">
          {/* Main Photos with Smooth Layered Cross-Fade Transition */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            {activeDest.images.map((img, i) => (
              <img
                key={img}
                src={img}
                alt={`${activeDest.name} - ${i + 1}`}
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-in-out ${
                  activeImgIdx === i ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"
                } group-hover:scale-106`}
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80";
                }}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1B14]/98 via-[#0A1B14]/40 to-black/30 pointer-events-none" />
          </div>

          {/* Top Bar Badges */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-[#65E6B5] text-[#173D32] shadow-sm uppercase tracking-wider">
                {isKn ? "ಪರಿಶೀಲಿಸಿದ ಕೇಂದ್ರ" : "Launch Hub"}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-black/40 backdrop-blur-md text-white border border-white/20">
                {activeDest.district}
              </span>
              {activeDest.images.length > 1 && (
                <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
                  {activeDest.images.map((_, dotI) => (
                    <button
                      key={dotI}
                      type="button"
                      onClick={() => setActiveImgIdx(dotI)}
                      className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                        activeImgIdx === dotI ? "w-4 bg-[#65E6B5]" : "w-1.5 bg-white/40 hover:bg-white/70"
                      }`}
                      aria-label={`View photo ${dotI + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>

            <span className="px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-white/20 backdrop-blur-md text-white border border-white/25">
              {activeDest.propertiesCount}
            </span>
          </div>

          {/* Bottom Editorial Content & Prominent CTA */}
          <div className="relative z-10 space-y-4 max-w-2xl pt-20">
            <h3 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-black text-white leading-[1.1] drop-shadow-md">
              {activeDest.name}
            </h3>
            <p className="text-xs sm:text-sm text-stone-200 line-clamp-3 leading-relaxed font-light drop-shadow">
              {activeDest.description}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                href={`/destinations/${activeDest.slug}`}
                className="px-6 py-3 rounded-full bg-[#65E6B5] hover:bg-white text-[#0A1B14] font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xl hover:shadow-[0_10px_25px_rgba(101,230,181,0.4)] transition-all hover:scale-105 active:scale-95"
              >
                <span>{exploreLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={`/explore?destination=${activeDest.slug}`}
                className="px-5 py-3 rounded-full bg-black/40 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/25 backdrop-blur-md transition-all hover:scale-105 active:scale-95"
              >
                <span>{isKn ? "ವಾಸ್ತವ್ಯಗಳನ್ನು ವೀಕ್ಷಿಸಿ" : "View Stays"}</span>
              </Link>
            </div>
          </div>

          {/* Floating Navigation Controls on Stage */}
          <div className="absolute bottom-6 right-6 z-20 hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous Destination"
              className="w-10 h-10 rounded-full bg-black/50 hover:bg-[#173D32] hover:text-[#65E6B5] text-white border border-white/30 backdrop-blur-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next Destination"
              className="w-10 h-10 rounded-full bg-black/50 hover:bg-[#173D32] hover:text-[#65E6B5] text-white border border-white/30 backdrop-blur-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* RIGHT 4 COLS: INTERACTIVE DESTINATION SELECTOR RAIL */}
        <div className="hidden lg:flex lg:col-span-4 flex-col justify-between gap-3">
          {destinations.map((dest, idx) => {
            const isActive = idx === activeIndex;

            return (
              <div
                key={dest.slug}
                onClick={() => setActiveIndex(idx)}
                className={`p-4 rounded-3xl border transition-all duration-300 flex items-center justify-between gap-4 cursor-pointer group ${
                  isActive
                    ? "bg-[#173D32] text-white border-[#173D32] shadow-xl ring-2 ring-[#65E6B5]/60 scale-[1.02]"
                    : "bg-white hover:bg-[#F6F4ED] text-[#202722] border-[#D8DFD9] shadow-xs"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-16 h-16 rounded-2xl overflow-hidden shrink-0 shadow-sm border border-white/20">
                    <img
                      src={dest.images[0]}
                      alt={dest.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4
                      className={`font-serif font-bold text-base sm:text-lg truncate ${
                        isActive ? "text-white" : "text-[#173D32]"
                      }`}
                    >
                      {dest.name}
                    </h4>
                    <p
                      className={`text-xs truncate ${
                        isActive ? "text-emerald-200" : "text-[#596A61]"
                      }`}
                    >
                      {dest.district}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0 gap-1">
                  <span
                    className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                      isActive ? "bg-black/40 text-[#65E6B5]" : "bg-[#E8EFEA] text-[#173D32]"
                    }`}
                  >
                    {dest.propertiesCount}
                  </span>
                  <span
                    className={`text-[10px] font-bold flex items-center gap-1 ${
                      isActive ? "text-[#65E6B5]" : "text-slate-400 group-hover:text-[#173D32]"
                    }`}
                  >
                    <span>{isKn ? "ಆಯ್ಕೆ ಮಾಡಿ" : "Select"}</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const FALLBACK_SANCTUARY_STAYS: PropertySummary[] = FALLBACK_SANCTUARIES;

export default function HomePage() {
  const { t, formatPrice, language } = useLanguage();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allStays, setAllStays] = useState<PropertySummary[]>(FALLBACK_SANCTUARY_STAYS);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 768);
    checkDesktop();
    window.addEventListener("resize", checkDesktop, { passive: true });
    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  // Video hero state
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentVideo = HERO_VIDEOS[currentVideoIndex];

  const handleVideoEnd = useCallback(() => {
    setIsVideoLoaded(false);
    setCurrentVideoIndex((prev) => (prev + 1) % HERO_VIDEOS.length);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      if (videoRef.current) videoRef.current.muted = !prev;
      return !prev;
    });
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (videoRef.current) {
        if (prev) videoRef.current.pause();
        else videoRef.current.play();
      }
      return !prev;
    });
  }, []);

  const handleVideoLoaded = useCallback(() => {
    setIsVideoLoaded(true);
  }, []);

  useEffect(() => {
    async function loadData() {
      try {
        const [dests, cats, staysRes] = await Promise.all([
          getDestinations().catch(() => []),
          getCategories().catch(() => []),
          searchProperties({ pageSize: 8 }).catch(() => ({ items: [], totalCount: 0 })),
        ]);
        if (dests && dests.length > 0) setDestinations(dests);
        if (cats && cats.length > 0) setCategories(cats);
        if (staysRes && staysRes.items && staysRes.items.length > 0) {
          setAllStays(staysRes.items);
        } else {
          setAllStays(FALLBACK_SANCTUARY_STAYS);
        }
      } catch (err) {
        console.error("Failed to load home page discovery data", err);
        setAllStays(FALLBACK_SANCTUARY_STAYS);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filtered stays based on active category tab
  const filteredStays =
    activeCategory === "all"
      ? allStays
      : allStays.filter(
          (s) =>
            s.categorySlug === activeCategory ||
            s.categoryName.toLowerCase().includes(activeCategory.toLowerCase())
        );

  const categoryIcons = [Waves, Coffee, Compass, Trees, Zap];
  const categoryImagesGroup = [
    [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=600&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=600&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=600&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=600&q=80",
    ],
  ];

  const discoveryCategories = t.home.curatedCategories.items.map((cat, idx) => ({
    ...cat,
    images: categoryImagesGroup[idx % categoryImagesGroup.length],
    icon: categoryIcons[idx % categoryIcons.length],
  }));

  const destinationImagesGroup = [
    [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1520255870062-bd79d3865de7?auto=format&fit=crop&w=800&q=80",
    ],
  ];

  const destinationsShowcase = t.home.destinationsSection.items.map((dest, idx) => ({
    ...dest,
    images: destinationImagesGroup[idx % destinationImagesGroup.length],
  }));

  const experienceImagesGroup = [
    [
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&h=500&q=80",
      "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&h=500&q=80",
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&h=500&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&h=500&q=80",
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&h=500&q=80",
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&h=500&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&h=500&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&h=500&q=80",
      "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=800&h=500&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&h=500&q=80",
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&h=500&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&h=500&q=80",
    ],
  ];

  const experiencesList = t.home.experiencesSection.items.map((exp, idx) => ({
    ...exp,
    images: experienceImagesGroup[idx % experienceImagesGroup.length],
  }));

  const travelerReviews = t.home.reviewsSection.items;
  const faqs = t.home.faqSection.items;

  return (
    <div className="flex flex-col gap-6 md:gap-24 pb-20 sm:pb-28 bg-[#F8F6F0]">
      
      {/* ======================================================== */}
      {/* MOBILE LUXURY DISCOVERY HERO (Matches Reference Design) */}
      {/* Visible only on Mobile (< md), Hidden on Desktop (md+) */}
      {/* ======================================================== */}
      <section className="block md:hidden px-4 pt-1 pb-2 space-y-4 relative overflow-hidden">
        {/* Top-Right Curved Nature Graphic seamlessly blending into #F8F6F0 canvas */}
        <div className="absolute top-0 right-0 w-[58%] h-[205px] pointer-events-none overflow-hidden select-none z-0">
          <img
            src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=500&q=75"
            alt="Extraordinary Nature"
            decoding="async"
            className="w-full h-full object-cover object-right-top rounded-bl-[72px]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F8F6F0] via-[#F8F6F0]/25 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#F8F6F0] via-transparent to-transparent" />
        </div>

        {/* Hero Typography floating cleanly on Ivory Canvas */}
        <div className="relative z-10 pt-2 max-w-[215px] space-y-1">
          <span className="font-serif italic text-2xl sm:text-3xl text-[#1E3F35] font-light leading-none block">
            {language === "kn" ? "ಅನ್ವೇಷಿಸಿ" : "Explore the"}
          </span>
          <h1 className="font-serif text-[32px] sm:text-4xl font-extrabold text-[#173D32] tracking-tight leading-none">
            {language === "kn" ? "ಅದ್ಭುತ ಲೋಕ" : "Extraordinary"}
          </h1>
          <p className="text-xs text-[#526358] font-normal leading-relaxed pt-1">
            {language === "kn"
              ? "ಪ್ರಕೃತಿಯ ಸೌಂದರ್ಯವನ್ನು ಪ್ರತಿ ಹೆಜ್ಜೆಯಲ್ಲೂ ಅನುಭವಿಸಿ."
              : "Discover India's natural beauty, one journey at a time."}
          </p>
        </div>

        {/* Single-Pill Deep Emerald Search Capsule */}
        <div className="relative z-10 pt-1">
          <Link
            href="/explore"
            className="w-full bg-[#173D32] hover:bg-[#1E4D3E] text-white rounded-full pl-5 pr-1.5 py-1.5 flex items-center justify-between shadow-[0_4px_16px_rgba(23,61,50,0.18)] border border-[#173D32] transition-all group"
          >
            <div className="flex items-center gap-2.5">
              <Search className="w-4 h-4 text-white/70 group-hover:text-[#65E6B5] transition-colors shrink-0" />
              <span className="text-xs font-medium text-white/90 tracking-wide">
                {language === "kn" ? "ನಿಸರ್ಗಧಾಮಗಳು, ವಾಸ್ತವ್ಯಗಳನ್ನು ಹುಡುಕಿ..." : "Search sanctuaries, stays..."}
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-white text-[#173D32] flex items-center justify-center shrink-0 shadow-sm group-hover:bg-[#65E6B5] transition-colors">
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        </div>

        {/* 4 Soft Sage Category Quick-Nav Pills */}
        <div className="relative z-10 grid grid-cols-4 gap-2 pt-0.5">
          <Link
            href="/explore"
            className="bg-[#E8EFEA] hover:bg-[#DFEAE2] rounded-2xl py-3 px-1 flex flex-col items-center justify-center text-center transition-all border border-[#D8DFD9]/70 shadow-2xs group"
          >
            <div className="text-[#173D32] group-hover:scale-110 transition-transform">
              <Leaf className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-[#173D32] mt-1.5 leading-tight">
              {language === "kn" ? "ಧಾಮಗಳು" : "Sanctuaries"}
            </span>
          </Link>

          <Link
            href="/explore?category=homestay"
            className="bg-[#E8EFEA] hover:bg-[#DFEAE2] rounded-2xl py-3 px-1 flex flex-col items-center justify-center text-center transition-all border border-[#D8DFD9]/70 shadow-2xs group"
          >
            <div className="text-[#173D32] group-hover:scale-110 transition-transform">
              <BedDouble className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-[#173D32] mt-1.5 leading-tight">
              {language === "kn" ? "ವಾಸ್ತವ್ಯಗಳು" : "Stays"}
            </span>
          </Link>

          <Link
            href="/activities"
            className="bg-[#E8EFEA] hover:bg-[#DFEAE2] rounded-2xl py-3 px-1 flex flex-col items-center justify-center text-center transition-all border border-[#D8DFD9]/70 shadow-2xs group"
          >
            <div className="text-[#173D32] group-hover:scale-110 transition-transform">
              <Waves className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-[#173D32] mt-1.5 leading-tight">
              {language === "kn" ? "ತಾಣಗಳು" : "Nature Spots"}
            </span>
          </Link>

          <Link
            href="/destinations/joida"
            className="bg-[#E8EFEA] hover:bg-[#DFEAE2] rounded-2xl py-3 px-1 flex flex-col items-center justify-center text-center transition-all border border-[#D8DFD9]/70 shadow-2xs group"
          >
            <div className="text-[#173D32] group-hover:scale-110 transition-transform">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-[#173D32] mt-1.5 leading-tight">
              {language === "kn" ? "ಇನ್ನಷ್ಟು" : "Explore More"}
            </span>
          </Link>
        </div>

        {/* Popular Destinations Swipe Section */}
        <div className="pt-2 space-y-2.5 relative z-10">
          <div className="flex items-center justify-between">
            <h2 className="font-serif font-bold text-lg text-[#173D32] flex items-center gap-1.5">
              <span className="text-sm font-light text-[#526358]">—</span>
              <span>{language === "kn" ? "ಜನಪ್ರಿಯ ತಾಣಗಳು" : "Popular Destinations"}</span>
            </h2>
            <Link
              href="/explore"
              className="text-xs font-bold text-[#173D32] hover:text-emerald-700 flex items-center gap-1 transition-colors"
            >
              <span>{language === "kn" ? "ಎಲ್ಲವನ್ನೂ ನೋಡಿ" : "View All"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Horizontal Snap Scrollable Track */}
          <div className="flex items-center gap-3 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1 snap-x snap-mandatory">
            {/* 1. Karwar - Sea Turtle */}
            <Link
              href="/destinations/karwar"
              className="relative shrink-0 w-[240px] aspect-[16/11] rounded-[22px] overflow-hidden shadow-md snap-start group"
            >
              <img
                src="https://images.unsplash.com/photo-1518467166778-b88f373ffec7?auto=format&fit=crop&w=480&q=75"
                alt="Karwar Sea Turtle"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                <span className="bg-white/95 backdrop-blur-md text-[#173D32] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                  Resorts
                </span>
                <div className="w-7 h-7 rounded-full bg-black/30 backdrop-blur-md text-white flex items-center justify-center">
                  <Heart className="w-3.5 h-3.5 text-white fill-transparent" />
                </div>
              </div>
              <div className="absolute bottom-2.5 left-2.5 text-white font-bold text-xs flex items-center gap-1 drop-shadow-md">
                <MapPin className="w-3.5 h-3.5 text-[#65E6B5]" />
                <span>Karwar, Karnataka</span>
              </div>
            </Link>

            {/* 2. Gokarna - Sunset Palm Beach */}
            <Link
              href="/destinations/gokarna"
              className="relative shrink-0 w-[240px] aspect-[16/11] rounded-[22px] overflow-hidden shadow-md snap-start group"
            >
              <img
                src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=480&q=75"
                alt="Gokarna Beach Sunset"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                <span className="bg-white/95 backdrop-blur-md text-[#173D32] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                  Stays
                </span>
                <div className="w-7 h-7 rounded-full bg-black/30 backdrop-blur-md text-white flex items-center justify-center">
                  <Heart className="w-3.5 h-3.5 text-white fill-transparent" />
                </div>
              </div>
              <div className="absolute bottom-2.5 left-2.5 text-white font-bold text-xs flex items-center gap-1 drop-shadow-md">
                <MapPin className="w-3.5 h-3.5 text-[#65E6B5]" />
                <span>Gokarna, Karnataka</span>
              </div>
            </Link>

            {/* 3. Dandeli - River Rapids & Wilderness */}
            <Link
              href="/destinations/dandeli"
              className="relative shrink-0 w-[240px] aspect-[16/11] rounded-[22px] overflow-hidden shadow-md snap-start group"
            >
              <img
                src="https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=480&q=75"
                alt="Dandeli Rainforest Rapids"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                <span className="bg-white/95 backdrop-blur-md text-[#173D32] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                  Adventure
                </span>
                <div className="w-7 h-7 rounded-full bg-black/30 backdrop-blur-md text-white flex items-center justify-center">
                  <Heart className="w-3.5 h-3.5 text-white fill-transparent" />
                </div>
              </div>
              <div className="absolute bottom-2.5 left-2.5 text-white font-bold text-xs flex items-center gap-1 drop-shadow-md">
                <MapPin className="w-3.5 h-3.5 text-[#65E6B5]" />
                <span>Dandeli, Karnataka</span>
              </div>
            </Link>

            {/* 4. Joida - Misty Mountain Canopy */}
            <Link
              href="/destinations/joida"
              className="relative shrink-0 w-[240px] aspect-[16/11] rounded-[22px] overflow-hidden shadow-md snap-start group"
            >
              <img
                src="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=480&q=75"
                alt="Joida Sanctuaries"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                <span className="bg-white/95 backdrop-blur-md text-[#173D32] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                  Sanctuaries
                </span>
                <div className="w-7 h-7 rounded-full bg-black/30 backdrop-blur-md text-white flex items-center justify-center">
                  <Heart className="w-3.5 h-3.5 text-white fill-transparent" />
                </div>
              </div>
              <div className="absolute bottom-2.5 left-2.5 text-white font-bold text-xs flex items-center gap-1 drop-shadow-md">
                <MapPin className="w-3.5 h-3.5 text-[#65E6B5]" />
                <span>Joida, Karnataka</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Plan Your Next Getaway Banner */}
        <Link
          href="/explore"
          className="relative block bg-[#E8EFEA] hover:bg-[#DFEAE2] rounded-[22px] p-3.5 border border-[#D8DFD9]/80 overflow-hidden shadow-2xs transition-all group"
        >
          <div className="absolute -right-3 -bottom-3 text-[#173D32]/10 pointer-events-none transform rotate-12">
            <Leaf className="w-24 h-24" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/90 text-[#173D32] flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-[#173D32] group-hover:text-[#65E6B5] transition-colors">
                <Leaf className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-sm text-[#173D32] leading-tight">
                  {language === "kn" ? "ನಿಮ್ಮ ಮುಂದಿನ ರಜೆಯನ್ನು ಯೋಜಿಸಿ" : "Plan Your Next Getaway"}
                </h3>
                <p className="text-[11px] text-[#526358] font-normal mt-0.5">
                  {language === "kn"
                    ? "ಶಾಂತ ಪರಿಸರ. ಅವಿಸ್ಮರಣೀಯ ಅನುಭವಗಳು."
                    : "Serene places. Unforgettable experiences."}
                </p>
              </div>
            </div>
            <div className="w-7 h-7 rounded-full bg-[#173D32] text-white flex items-center justify-center shrink-0 shadow-sm group-hover:bg-[#1E4D3E] group-hover:scale-105 transition-all">
              <ArrowRight className="w-3 h-3" />
            </div>
          </div>
        </Link>
      </section>

      {/* 1. CINEMATIC VIDEO HERO SECTION (DESKTOP) */}
      <section className="hidden md:block relative px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pt-2 sm:pt-6">
        <div className="relative rounded-[28px] sm:rounded-[48px] shadow-2xl border border-[#D8DFD9] min-h-[460px] sm:min-h-[640px]">
          
          {/* === CINEMATIC VIDEO BACKGROUND === */}
          <div className="absolute inset-0 z-0 rounded-[28px] sm:rounded-[48px] overflow-hidden hero-video-container">
            {/* Fallback poster image — always visible beneath video */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${currentVideo.poster})` }}
            />

            {/* Loading shimmer when switching videos */}
            {!isVideoLoaded && (
              <div className="absolute inset-0 bg-[#0A1B14]/60 animate-pulse z-[1]" />
            )}

            {/* The actual video — only mounted on desktop to prevent heavy mobile downloads and CPU lag */}
            {isDesktop && (
              <video
                ref={videoRef}
                key={currentVideo.src}
                src={currentVideo.src}
                poster={currentVideo.poster}
                autoPlay
                muted={isMuted}
                playsInline
                loop={false}
                onEnded={handleVideoEnd}
                onCanPlay={handleVideoLoaded}
                className={`absolute inset-0 w-full h-full object-cover z-[2] transition-opacity duration-1000 ${
                  isVideoLoaded ? "opacity-100 hero-video-in" : "opacity-0"
                }`}
                style={{ objectPosition: "center center" }}
              />
            )}

            {/* High-Contrast Editorial Cinematic Overlay */}
            <div className="absolute inset-0 z-[3] hero-gradient-overlay" />

            {/* Vignette edges for premium look */}
            <div
              className="absolute inset-0 z-[4] pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse at center, transparent 45%, rgba(10,27,20,0.45) 100%)",
              }}
            />
          </div>

          {/* === VIDEO CONTROLS (bottom-right) === */}
          <div className="absolute bottom-3 sm:bottom-5 right-3 sm:right-5 z-20 flex items-center gap-2">
            {/* Scene indicator pills */}
            <div className="hidden sm:flex items-center gap-1.5">
              {HERO_VIDEOS.map((v, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => { setIsVideoLoaded(false); setCurrentVideoIndex(i); }}
                  title={v.label}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === currentVideoIndex
                      ? "w-6 bg-[#65E6B5]"
                      : "w-1.5 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>

            {/* Play/Pause */}
            <button
              type="button"
              onClick={togglePlay}
              className="w-8 h-8 rounded-full bg-black/30 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/50 transition-colors"
              title={isPlaying ? (language === "kn" ? "ವಿರಾಮ" : "Pause video") : (language === "kn" ? "ಪ್ಲೇ ಮಾಡಿ" : "Play video")}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>

            {/* Mute/Unmute */}
            <button
              type="button"
              onClick={toggleMute}
              className="w-8 h-8 rounded-full bg-black/30 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/50 transition-colors"
              title={isMuted ? (language === "kn" ? "ಧ್ವನಿ ಆನ್ ಮಾಡಿ" : "Unmute") : (language === "kn" ? "ಮ್ಯೂಟ್ ಮಾಡಿ" : "Mute")}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* === SCENE LABEL (top-left) === */}
          <div className="absolute top-3 sm:top-5 left-3 sm:left-5 z-20">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/25 backdrop-blur-md border border-white/15">
              <div className="w-1.5 h-1.5 rounded-full bg-[#65E6B5] animate-pulse" />
              <span className="text-[10px] font-semibold text-white/90 uppercase tracking-widest">
                {language === "kn" ? currentVideo.labelKn : currentVideo.label}
              </span>
            </div>
          </div>

          {/* Hero Content */}
          <div className="relative z-10 px-3 sm:px-8 lg:px-12 pt-12 sm:pt-24 pb-14 sm:pb-36 max-w-5xl xl:max-w-6xl mx-auto text-center space-y-4 sm:space-y-6">
            
            {/* Top Nature Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-[#65E6B5]/30 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#65E6B5] shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span className="font-sans font-bold">{t.home.heroBadge}</span>
            </div>

            {/* Editorial Display Headline */}
            <h1 className="text-2xl sm:text-5xl lg:text-7xl font-sans font-bold tracking-tight text-white leading-tight sm:leading-[1.14] drop-shadow-[0_4px_30px_rgba(0,0,0,0.75)] max-w-4xl mx-auto">
              {t.home.heroHeadline1} <br />
              <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#65E6B5] via-[#A3F3D3] to-[#65E6B5] drop-shadow-md">
                {t.home.heroHeadline2}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="hidden sm:block text-sm sm:text-base lg:text-lg text-white/90 font-sans font-normal leading-relaxed max-w-2xl mx-auto drop-shadow-[0_2px_14px_rgba(0,0,0,0.7)] px-2 tracking-wide">
              {t.home.heroSubtitle}
            </p>

            {/* Twin Action CTA Pills (Inspired by @uiuxikbal adventure landing) */}
            <div className="hidden sm:flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/explore"
                className="px-6 py-2.5 sm:py-3 rounded-full bg-[#65E6B5] hover:bg-white text-[#0A1B14] font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xl hover:shadow-[0_10px_25px_rgba(101,230,181,0.4)] transition-all hover:scale-105 active:scale-95 group/heroBtn"
              >
                <span>{language === "kn" ? "ವಾಸ್ತವ್ಯಗಳನ್ನು ಅನ್ವೇಷಿಸಿ" : "Explore Sanctuaries"}</span>
                <ArrowRight className="w-4 h-4 group-hover/heroBtn:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/activities"
                className="px-6 py-2.5 sm:py-3 rounded-full bg-black/40 hover:bg-white/20 text-white font-bold text-xs sm:text-sm flex items-center gap-2 border border-white/30 backdrop-blur-md shadow-lg transition-all hover:scale-105 active:scale-95"
              >
                <span>{language === "kn" ? "ನಿಸರ್ಗ ಸಾಹಸ ಚಟುವಟಿಕೆಗಳು" : "Sanctuary Activities"}</span>
                <ArrowUpRight className="w-4 h-4 text-[#65E6B5]" />
              </Link>
            </div>

            {/* Quick Trending Tags (Placed cleanly above SearchWidget so dropdowns never overlap) */}
            <div className="hidden md:flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pt-1 pb-1 text-xs text-white/90">
              <span className="font-bold text-white text-[11px] sm:text-xs">{t.home.quickSearch}</span>
              {t.home.quickChips.map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white text-[11px] sm:text-xs font-medium hover:bg-white hover:text-[#173D32] transition-all shadow-xs"
                >
                  {chip.label}
                </Link>
              ))}
            </div>

            {/* Centered Search Capsule */}
            <div className="pt-1 sm:pt-4 pb-3 sm:pb-14 w-full relative z-30">
              <SearchWidget />
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE AAVORA TRUST & ASSURANCE PILLARS */}
      <section className="hidden md:block max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full -mt-8 sm:-mt-12 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 p-3.5 sm:p-7 bg-white/95 backdrop-blur-md rounded-[24px] sm:rounded-[32px] border border-[#D8DFD9]/80 shadow-[0_20px_45px_rgba(23,61,50,0.08)]">
          
          <div className="group flex flex-col sm:flex-row items-start gap-2.5 sm:gap-4 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl hover:bg-[#F8F6F0] hover:-translate-y-1 transition-all duration-300 border border-transparent hover:border-[#173D32]/10">
            <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#E8EFEA] text-[#173D32] flex items-center justify-center shrink-0 border border-[#D8DFD9] group-hover:bg-[#173D32] group-hover:text-[#65E6B5] transition-all duration-300 shadow-2xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-serif font-bold text-[#202722] group-hover:text-[#173D32] transition-colors">{t.home.pillars.vettedTitle}</h4>
              <p className="hidden sm:block text-xs text-[#596A61] mt-1 leading-relaxed">
                {t.home.pillars.vettedDesc}
              </p>
            </div>
          </div>

          <div className="group flex flex-col sm:flex-row items-start gap-2.5 sm:gap-4 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl hover:bg-[#F8F6F0] transition-all duration-300">
            <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#E8EFEA] text-[#173D32] flex items-center justify-center shrink-0 border border-[#D8DFD9] group-hover:bg-[#173D32] group-hover:text-[#65E6B5] transition-all duration-300 shadow-2xs">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-serif font-bold text-[#202722] group-hover:text-[#173D32] transition-colors">{t.home.pillars.dateLockTitle}</h4>
              <p className="hidden sm:block text-xs text-[#596A61] mt-1 leading-relaxed">
                {t.home.pillars.dateLockDesc}
              </p>
            </div>
          </div>

          <div className="group flex flex-col sm:flex-row items-start gap-2.5 sm:gap-4 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl hover:bg-[#F8F6F0] transition-all duration-300">
            <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#E8EFEA] text-[#173D32] flex items-center justify-center shrink-0 border border-[#D8DFD9] group-hover:bg-[#173D32] group-hover:text-[#65E6B5] transition-all duration-300 shadow-2xs">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-serif font-bold text-[#202722] group-hover:text-[#173D32] transition-colors">{t.home.pillars.directHostTitle}</h4>
              <p className="hidden sm:block text-xs text-[#596A61] mt-1 leading-relaxed">
                {t.home.pillars.directHostDesc}
              </p>
            </div>
          </div>

          <div className="group flex flex-col sm:flex-row items-start gap-2.5 sm:gap-4 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl hover:bg-[#F8F6F0] transition-all duration-300">
            <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#E8EFEA] text-[#173D32] flex items-center justify-center shrink-0 border border-[#D8DFD9] group-hover:bg-[#173D32] group-hover:text-amber-300 transition-all duration-300 shadow-2xs">
              <Sparkles className="w-5 h-5 text-amber-600 group-hover:text-amber-300" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-serif font-bold text-[#202722] group-hover:text-[#173D32] transition-colors">{t.home.pillars.transparentPricingTitle}</h4>
              <p className="hidden sm:block text-xs text-[#596A61] mt-1 leading-relaxed">
                {t.home.pillars.transparentPricingDesc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. POPULAR DISCOVERY CATEGORIES (INTERACTIVE SLIDER) */}
      <div className="hidden md:block">
        {isDesktop && (
          <TourCategoriesSlider
            categories={discoveryCategories}
            isKn={language === "kn"}
          />
        )}
      </div>

      {/* 4. FEATURED & RECOMMENDED STAYS (AUTHENTIC SEEDED DATA) */}
      <section id="stays-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8EFEA] border border-[#D8DFD9]/80 text-[10px] font-extrabold uppercase tracking-widest text-[#173D32] mb-2 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#173D32] animate-pulse" />
              <span>{t.home.featuredSection.badge}</span>
            </div>
            <h2 className="text-xl sm:text-3xl lg:text-4xl font-serif font-black tracking-tight text-[#202722] leading-tight">
              {t.home.featuredSection.title}
            </h2>
            <p className="block sm:hidden text-xs text-[#596A61] mt-1 font-normal">
              {language === "kn" ? "ಸ್ವೈಪ್ ಮಾಡಿ ಪರಿಶೀಲಿಸಿ" : "Swipe horizontally to explore stays →"}
            </p>
          </div>

          {/* Category Filter Tabs with horizontal smooth scrolling */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full py-1 -mx-1 px-1 sm:mx-0 sm:px-0">
            {t.home.featuredSection.tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  activeCategory === tab.id
                    ? "bg-[#173D32] text-white shadow-xs font-bold"
                    : "bg-white text-[#596A61] hover:text-[#173D32] border border-[#D8DFD9] hover:bg-[#F8F6F0]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Properties Grid / Horizontal Swipe Rail on Mobile */}
        {loading ? (
          <div className="flex md:grid md:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto md:overflow-visible pb-3 md:pb-0 scrollbar-none snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-[285px] sm:w-[320px] md:w-auto shrink-0 snap-start bg-white rounded-3xl p-4 border border-[#D8DFD9] animate-pulse space-y-4"
              >
                <div className="aspect-[16/10] bg-[#E8EFEA] rounded-2xl" />
                <div className="h-4 bg-[#E8EFEA] rounded w-3/4" />
                <div className="h-3 bg-[#E8EFEA] rounded w-1/2" />
                <div className="h-6 bg-[#E8EFEA] rounded w-1/3 pt-2" />
              </div>
            ))}
          </div>
        ) : filteredStays.length > 0 ? (
          <div className="flex md:grid md:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto md:overflow-visible pb-4 md:pb-0 scrollbar-none snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0">
            {filteredStays.slice(0, 4).map((property) => (
              <div key={property.id} className="w-[285px] sm:w-[320px] md:w-auto shrink-0 snap-start">
                <PropertyCard property={property} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-3xl border border-[#D8DFD9] p-8 space-y-3">
            <TreePine className="w-12 h-12 text-[#173D32] mx-auto opacity-40" />
            <h3 className="text-lg font-serif font-bold text-[#202722]">
              {t.home.featuredSection.noStaysTitle}
            </h3>
            <p className="text-xs text-[#596A61] max-w-sm mx-auto">
              {t.home.featuredSection.noStaysDesc}
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="px-4 py-2 rounded-full bg-[#173D32] text-white text-xs font-bold"
            >
              {t.home.featuredSection.resetFilter}
            </button>
          </div>
        )}

        <div className="text-center pt-8">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#F8F6F0] text-[#173D32] border border-[#D8DFD9] text-xs font-bold shadow-xs hover:shadow transition-all group"
          >
            <span>{t.home.featuredSection.exploreAll}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      {/* 4.5. INTERACTIVE KARNATAKA ECO-MAP EXPLORER */}
      <section id="map-explorer" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full scroll-mt-24">
        <div className="bg-white/90 backdrop-blur-md rounded-[32px] sm:rounded-[40px] p-5 sm:p-8 border border-sage-border/80 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-extrabold uppercase tracking-widest text-emerald-800 mb-2">
                <Compass className="w-3.5 h-3.5 text-emerald-700" />
                <span>Interactive Proximity Map</span>
              </div>
              <h2 className="text-xl sm:text-3xl font-serif font-black tracking-tight text-[#173D32]">
                Explore Verified Karnataka Sanctuaries On The Map
              </h2>
              <p className="text-xs sm:text-sm text-slate-muted mt-1 font-light">
                Discover rainforest homestays, riverfront cottages, and treehouses across Sirsi, Joida, Dandeli, Gokarna, and Karwar.
              </p>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#173D32] hover:bg-[#0A201A] text-white text-xs font-bold shadow-md transition-all self-start sm:self-auto cursor-pointer"
            >
              <span>Open Split Map & Filters</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#65E6B5]" />
            </Link>
          </div>

          <div className="rounded-2xl sm:rounded-3xl overflow-hidden border border-sage-border/60 shadow-inner">
            <SanctuaryMap
              properties={allStays.length > 0 ? allStays : FALLBACK_SANCTUARIES}
              height="480px"
              centerLat={14.8}
              centerLng={74.6}
              zoom={9}
            />
          </div>
        </div>
      </section>

      {/* 5. TOP REGIONAL SANCTUARIES (CINEMATIC SPOTLIGHT & RAIL) */}
      <div className="hidden md:block">
        {isDesktop && (
          <TopDestinationsSpotlight
            destinations={destinationsShowcase}
            exploreLabel={t.home.destinationsSection.exploreBtn}
            isKn={language === "kn"}
          />
        )}
      </div>

      {/* 6. UNIQUE LOCAL EXPERIENCES (KALI RIVER & RAINFOREST) */}
      <section id="experiences" className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full scroll-mt-24">
        <div className="bg-[#173D32] rounded-[36px] sm:rounded-[48px] p-6 sm:p-12 text-white border border-[#244D3E] shadow-2xl relative overflow-hidden">
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#65E6B5]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 relative z-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#65E6B5] block mb-1">
                {t.home.experiencesSection.badge}
              </span>
              <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-white">
                {t.home.experiencesSection.title}
              </h2>
            </div>
            <p className="text-xs text-[#B5C4BC] max-w-md">
              {t.home.experiencesSection.subtitle}
            </p>
          </div>

          {/* Experiences Grid with Automatic Smooth Sliding */}
          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto sm:overflow-visible pb-3 sm:pb-0 scrollbar-none snap-x snap-mandatory relative z-10 -mx-2 px-2 sm:mx-0 sm:px-0">
            {experiencesList.map((exp, idx) => (
              <AutoSlideExperienceCard
                key={exp.title}
                exp={exp}
                interval={3500 + (idx % 4) * 400}
                staysWithExpLabel={t.home.experiencesSection.staysWithExp}
              />
            ))}
          </div>

          {/* Direct link to dedicated Activities & Experiences */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 relative z-10">
            <Link
              href="/activities"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#65E6B5] hover:bg-[#85f3ca] text-[#0A1B14] text-xs sm:text-sm font-extrabold tracking-wide transition-all duration-300 hover:scale-102 shadow-lg"
            >
              <span>{language === "kn" ? "ಚಟುವಟಿಕೆಗಳು (ಏಕಾಂಗಿ, ಜೋಡಿ, ಗುಂಪು, ಕುಟುಂಬ)" : "Browse Activities (Solo, Couples, Squads & Family)"}</span>
              <ArrowUpRight className="w-4 h-4 text-[#0A1B14]" />
            </Link>

            <Link
              href="/experiences"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-bold tracking-wide transition-all duration-300 hover:scale-102"
            >
              <span>{language === "kn" ? "ಪ್ರವಾಸಿಗರ ನೈಜ ಕಥೆಗಳು & ದಿನಚರಿಗಳು" : "Read Traveler Stories & Journals"}</span>
              <ArrowUpRight className="w-4 h-4 text-[#65E6B5]" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. VERIFIED TRAVELER REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#173D32] block mb-1">
            {t.home.reviewsSection.badge}
          </span>
          <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[#202722]">
            {t.home.reviewsSection.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#596A61] mt-2">
            {t.home.reviewsSection.subtitle}
          </p>
        </div>

        <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto md:overflow-visible pb-3 md:pb-0 scrollbar-none snap-x snap-mandatory -mx-2 px-2 sm:mx-0 sm:px-0">
          {travelerReviews.map((rev, idx) => (
            <div
              key={idx}
              className="bg-white p-5 sm:p-6 rounded-3xl border border-[#D8DFD9] shadow-sm hover:shadow-md transition-shadow space-y-4 flex flex-col justify-between min-w-[280px] md:min-w-0 snap-center shrink-0"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-amber-500">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-[#202722] leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-4 border-t border-[#E8EFEA]">
                <div className="text-xs font-bold text-[#173D32]">
                  {rev.guestName}
                </div>
                <div className="text-[11px] text-[#596A61]">
                  {rev.origin} • {language === "kn" ? "ವಾಸ್ತವ್ಯ:" : "Stayed at"} {rev.stayName}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Stories Button */}
        <div className="mt-8 text-center">
          <Link
            href="/experiences#stories-section"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#173D32] hover:text-[#244D3E] underline underline-offset-4"
          >
            <span>Read all traveler journals & submit your own story →</span>
          </Link>
        </div>
      </section>

      {/* 8. HOST ONBOARDING BANNER (BECOME A STEWARD) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="relative rounded-[32px] overflow-hidden bg-gradient-to-r from-[#173D32] to-[#244D3E] text-white p-8 sm:p-14 border border-[#244D3E] shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center lg:text-left">
            <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-white/15 text-[#65E6B5] border border-white/20">
              {t.home.hostBanner.badge}
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-white leading-tight">
              {t.home.hostBanner.title}
            </h2>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed font-light">
              {t.home.hostBanner.description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
            <Link
              href="/owner/onboarding"
              className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-[#65E6B5] hover:bg-[#A3F3D3] text-[#173D32] text-xs font-bold tracking-wider uppercase text-center shadow-lg transition-all"
            >
              {t.home.hostBanner.listBtn}
            </Link>
            <Link
              href="/owner"
              className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold tracking-wider uppercase text-center border border-white/20 transition-all"
            >
              {t.home.hostBanner.pmsLoginBtn}
            </Link>
          </div>
        </div>
      </section>

      {/* 9. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#173D32] block mb-1">
            {t.home.faqSection.badge}
          </span>
          <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[#202722]">
            {t.home.faqSection.title}
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl border border-[#D8DFD9] overflow-hidden transition-all shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-serif font-bold text-sm sm:text-base text-[#202722] hover:text-[#173D32] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#596A61] shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-[#173D32]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 pt-0 text-xs sm:text-sm text-[#596A61] leading-relaxed border-t border-[#E8EFEA]/60 mt-1">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
