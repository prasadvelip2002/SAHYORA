"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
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
  SlidersHorizontal,
  ChevronDown,
  ArrowUpRight,
  Volume2,
  VolumeX,
  Play,
  Pause
} from "lucide-react";

export const dynamic = "force-dynamic";

// Curated nature video clips — Coastal sea waves, Western Ghats rainforest, rivers, forests
// Source: Mixkit CDN — verified 200 OK
const HERO_VIDEOS = [
  {
    // "aerial-shot-of-a-beach-with-sea-waves" — Mixkit ID 1087
    src: "https://assets.mixkit.co/videos/1087/1087-720.mp4",
    poster: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2400&q=85",
    label: "Coastal Sea Waves",
    labelKn: "ಕರಾವಳಿ ಸಮುದ್ರ ಅಲೆಗಳು",
  },
  {
    // "dreamlike-waterfalls-in-the-forest" — Mixkit ID 10993
    src: "https://assets.mixkit.co/videos/10993/10993-720.mp4",
    poster: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=2400&q=85",
    label: "Forest Waterfall",
    labelKn: "ಕಾಡಿನ ಜಲಪಾತ",
  },
  {
    // "little-rocky-river-in-the-woods" — Mixkit ID 18162
    src: "https://assets.mixkit.co/videos/18162/18162-720.mp4",
    poster: "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=2400&q=85",
    label: "River in the Woods",
    labelKn: "ಅರಣ್ಯ ನದಿ",
  },
  {
    // "the-camera-slowly-slides-into-the-tranquil-forest" — Mixkit ID 50847
    src: "https://assets.mixkit.co/videos/50847/50847-720.mp4",
    poster: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2400&q=85",
    label: "Tranquil Forest",
    labelKn: "ಶಾಂತ ಕಾಡು",
  },
  {
    // "fly-over-a-huge-canyon-covered-in-vegetation" — Mixkit ID 41401
    src: "https://assets.mixkit.co/videos/41401/41401-720.mp4",
    poster: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=2400&q=85",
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
    if (cat.images.length <= 1) return;
    const timer = setInterval(() => {
      if (!isHovered) {
        setCurrentIdx((prev) => (prev === cat.images.length - 1 ? 0 : prev + 1));
      }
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
    if (dest.images.length <= 1) return;
    const timer = setInterval(() => {
      if (!isHovered) {
        setCurrentIdx((prev) => (prev === dest.images.length - 1 ? 0 : prev + 1));
      }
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
    if (exp.images.length <= 1) return;
    const timer = setInterval(() => {
      if (!isHovered) {
        setCurrentIdx((prev) => (prev === exp.images.length - 1 ? 0 : prev + 1));
      }
    }, interval);
    return () => clearInterval(timer);
  }, [exp.images.length, isHovered, interval]);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="bg-[#0A1B14]/80 backdrop-blur-md rounded-3xl overflow-hidden border border-white/10 hover:border-[#65E6B5]/60 hover:shadow-[0_22px_45px_-10px_rgba(101,230,181,0.15)] hover:-translate-y-2 flex flex-col justify-between group transition-all duration-500 shadow-md shimmer-hover"
    >
      <div className="relative aspect-[16/10] overflow-hidden select-none">
        {/* Sliding Images Track */}
        <div
          className="flex w-full h-full transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${currentIdx * 100}%)` }}
        >
          {exp.images.map((img, i) => (
            <div key={i} className="min-w-full h-full relative shrink-0">
              <img
                src={img}
                alt={`${exp.title} - ${i + 1}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80";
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

export default function HomePage() {
  const { t, formatPrice, language } = useLanguage();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allStays, setAllStays] = useState<PropertySummary[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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
          getDestinations(),
          getCategories(),
          searchProperties({ pageSize: 8 }),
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
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=800&q=80",
    ],
    [
      "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    ],
  ];

  const experiencesList = t.home.experiencesSection.items.map((exp, idx) => ({
    ...exp,
    images: experienceImagesGroup[idx % experienceImagesGroup.length],
  }));

  const travelerReviews = t.home.reviewsSection.items;
  const faqs = t.home.faqSection.items;

  return (
    <div className="flex flex-col gap-14 sm:gap-24 pb-28 bg-[#F8F6F0]">
      
      {/* 1. CINEMATIC VIDEO HERO SECTION */}
      <section className="relative px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pt-3 sm:pt-6">
        <div className="relative rounded-[32px] sm:rounded-[48px] overflow-hidden shadow-2xl border border-[#D8DFD9]" style={{ minHeight: "640px" }}>
          
          {/* === CINEMATIC VIDEO BACKGROUND === */}
          <div className="absolute inset-0 z-0 hero-video-container">
            {/* Fallback poster image — always visible beneath video */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${currentVideo.poster})` }}
            />

            {/* Loading shimmer when switching videos */}
            {!isVideoLoaded && (
              <div className="absolute inset-0 bg-[#0A1B14]/60 animate-pulse z-[1]" />
            )}

            {/* The actual video */}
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
          <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2">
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
          <div className="absolute top-5 left-5 z-20">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/25 backdrop-blur-md border border-white/15">
              <div className="w-1.5 h-1.5 rounded-full bg-[#65E6B5] animate-pulse" />
              <span className="text-[10px] font-semibold text-white/90 uppercase tracking-widest">
                {language === "kn" ? currentVideo.labelKn : currentVideo.label}
              </span>
            </div>
          </div>

          {/* Hero Content */}
          <div className="relative z-10 px-3 sm:px-8 lg:px-12 pt-16 sm:pt-28 pb-32 sm:pb-44 max-w-5xl xl:max-w-6xl mx-auto text-center space-y-5 sm:space-y-6">
            
            {/* Top Nature Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-[#65E6B5]/30 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#65E6B5] shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span className="font-sans font-bold">{t.home.heroBadge}</span>
            </div>

            {/* Editorial Display Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-sans font-bold tracking-tight text-white leading-[1.14] drop-shadow-[0_4px_30px_rgba(0,0,0,0.75)] max-w-4xl mx-auto">
              {t.home.heroHeadline1} <br />
              <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#65E6B5] via-[#A3F3D3] to-[#65E6B5] drop-shadow-md">
                {t.home.heroHeadline2}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base lg:text-lg text-white/90 font-sans font-normal leading-relaxed max-w-2xl mx-auto drop-shadow-[0_2px_14px_rgba(0,0,0,0.7)] px-2 tracking-wide">
              {t.home.heroSubtitle}
            </p>

            {/* Quick Trending Tags (Placed cleanly above SearchWidget so dropdowns never overlap) */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pt-1 pb-1 text-xs text-white/90">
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
            <div className="pt-2 sm:pt-4 pb-8 sm:pb-14 w-full relative z-30">
              <SearchWidget />
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE AAVORA TRUST & ASSURANCE PILLARS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full -mt-6 sm:-mt-12 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 sm:p-7 bg-white/95 backdrop-blur-md rounded-[32px] border border-[#D8DFD9]/80 shadow-[0_20px_45px_rgba(23,61,50,0.08)]">
          
          <div className="group flex items-start gap-4 p-4 rounded-2xl hover:bg-[#F8F6F0] hover:-translate-y-1 transition-all duration-300 border border-transparent hover:border-[#173D32]/10">
            <div className="w-11 h-11 rounded-2xl bg-[#E8EFEA] text-[#173D32] flex items-center justify-center shrink-0 border border-[#D8DFD9] group-hover:bg-[#173D32] group-hover:text-[#65E6B5] transition-all duration-300 shadow-2xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-serif font-bold text-[#202722] group-hover:text-[#173D32] transition-colors">{t.home.pillars.vettedTitle}</h4>
              <p className="text-xs text-[#596A61] mt-1 leading-relaxed">
                {t.home.pillars.vettedDesc}
              </p>
            </div>
          </div>

          <div className="group flex items-start gap-4 p-3.5 rounded-2xl hover:bg-[#F8F6F0] transition-all duration-300">
            <div className="w-11 h-11 rounded-2xl bg-[#E8EFEA] text-[#173D32] flex items-center justify-center shrink-0 border border-[#D8DFD9] group-hover:bg-[#173D32] group-hover:text-[#65E6B5] transition-all duration-300 shadow-2xs">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-serif font-bold text-[#202722] group-hover:text-[#173D32] transition-colors">{t.home.pillars.dateLockTitle}</h4>
              <p className="text-xs text-[#596A61] mt-1 leading-relaxed">
                {t.home.pillars.dateLockDesc}
              </p>
            </div>
          </div>

          <div className="group flex items-start gap-4 p-3.5 rounded-2xl hover:bg-[#F8F6F0] transition-all duration-300">
            <div className="w-11 h-11 rounded-2xl bg-[#E8EFEA] text-[#173D32] flex items-center justify-center shrink-0 border border-[#D8DFD9] group-hover:bg-[#173D32] group-hover:text-[#65E6B5] transition-all duration-300 shadow-2xs">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-serif font-bold text-[#202722] group-hover:text-[#173D32] transition-colors">{t.home.pillars.directHostTitle}</h4>
              <p className="text-xs text-[#596A61] mt-1 leading-relaxed">
                {t.home.pillars.directHostDesc}
              </p>
            </div>
          </div>

          <div className="group flex items-start gap-4 p-3.5 rounded-2xl hover:bg-[#F8F6F0] transition-all duration-300">
            <div className="w-11 h-11 rounded-2xl bg-[#E8EFEA] text-[#173D32] flex items-center justify-center shrink-0 border border-[#D8DFD9] group-hover:bg-[#173D32] group-hover:text-amber-300 transition-all duration-300 shadow-2xs">
              <Sparkles className="w-5 h-5 text-amber-600 group-hover:text-amber-300" />
            </div>
            <div>
              <h4 className="text-sm font-serif font-bold text-[#202722] group-hover:text-[#173D32] transition-colors">{t.home.pillars.transparentPricingTitle}</h4>
              <p className="text-xs text-[#596A61] mt-1 leading-relaxed">
                {t.home.pillars.transparentPricingDesc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. POPULAR DISCOVERY CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#173D32] block mb-1">
              {t.home.curatedCategories.badge}
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[#202722]">
              {t.home.curatedCategories.title}
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-xs font-bold text-[#173D32] hover:text-[#244D3E] flex items-center gap-1 group self-start sm:self-auto"
          >
            <span>{t.home.curatedCategories.viewAll}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Visual Category Cards Grid with Automatic Image Transitions */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {discoveryCategories.map((cat, idx) => (
            <AutoSlideCategoryCard
              key={cat.title}
              cat={cat}
              interval={3800 + (idx % 3) * 500}
            />
          ))}
        </div>
      </section>

      {/* 4. FEATURED & RECOMMENDED STAYS (AUTHENTIC SEEDED DATA) */}
      <section id="stays-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#173D32] block mb-1">
              {t.home.featuredSection.badge}
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[#202722]">
              {t.home.featuredSection.title}
            </h2>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-full border border-[#D8DFD9] shadow-2xs">
            {t.home.featuredSection.tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  activeCategory === tab.id
                    ? "bg-[#173D32] text-white shadow-xs font-bold"
                    : "text-[#596A61] hover:text-[#173D32] hover:bg-[#F8F6F0]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Properties Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-4 border border-[#D8DFD9] animate-pulse space-y-4"
              >
                <div className="aspect-[16/10] bg-[#E8EFEA] rounded-2xl" />
                <div className="h-4 bg-[#E8EFEA] rounded w-3/4" />
                <div className="h-3 bg-[#E8EFEA] rounded w-1/2" />
                <div className="h-6 bg-[#E8EFEA] rounded w-1/3 pt-2" />
              </div>
            ))}
          </div>
        ) : filteredStays.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredStays.slice(0, 8).map((property) => (
              <PropertyCard key={property.id} property={property} />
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

      {/* 5. EXPLORE DESTINATIONS AROUND UTTARA KANNADA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#173D32] block mb-1">
              {t.home.destinationsSection.badge}
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[#202722]">
              {t.home.destinationsSection.title}
            </h2>
          </div>
          
          <p className="text-xs text-[#596A61] max-w-sm">
            {t.home.destinationsSection.subtitle}
          </p>
        </div>

        {/* Destination Grid with Automatic Smooth Sliding */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {destinationsShowcase.map((dest, idx) => (
            <AutoSlideDestinationCard
              key={dest.slug}
              dest={dest}
              interval={4000 + (idx % 4) * 400}
              exploreLabel={t.home.destinationsSection.exploreBtn}
            />
          ))}
        </div>
      </section>

      {/* 6. UNIQUE LOCAL EXPERIENCES (KALI RIVER & RAINFOREST) */}
      <section id="experiences" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full scroll-mt-24">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {travelerReviews.map((rev, idx) => (
            <div
              key={idx}
              className="bg-white p-6 rounded-3xl border border-[#D8DFD9] shadow-sm hover:shadow-md transition-shadow space-y-4 flex flex-col justify-between"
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
