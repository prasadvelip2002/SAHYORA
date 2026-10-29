"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { toKannadaDigits } from "@/lib/translations";
import {
  Compass,
  Users,
  User,
  Heart,
  Sparkles,
  Clock,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Star,
  X,
  Send,
  Calendar,
  Check,
  ChevronRight,
  ChevronLeft,
  Backpack,
  Zap,
  ArrowRight,
  Eye,
  SlidersHorizontal,
  Flame,
  Waves,
  Trees
} from "lucide-react";

export type TravelTribe = "all" | "single" | "couple" | "group" | "family";

export interface Activity {
  id: string;
  title: string;
  titleKn: string;
  destination: "joida" | "dandeli" | "gokarna" | "karwar";
  destinationName: string;
  destinationNameKn: string;
  tribe: "single" | "couple" | "group" | "family";
  tribeLabel: string;
  tribeLabelKn: string;
  rating: number;
  reviewsCount: number;
  ageRecommendation: string;
  ageRecommendationKn: string;
  groupSize: string;
  groupSizeKn: string;
  duration: string;
  durationKn: string;
  intensity: string;
  intensityKn: string;
  pricePerPerson: number;
  priceUnit: string;
  priceUnitKn: string;
  badge: string;
  badgeKn: string;
  description: string;
  descriptionKn: string;
  whatsIncluded: string[];
  whatsIncludedKn: string[];
  whatToBring: string[];
  whatToBringKn: string[];
  images: string[];
  bestTime: string;
  bestTimeKn: string;
}

const ACTIVITIES_DATA: Activity[] = [
  // ==========================================
  // 1. SINGLE / SOLO (3 Activities)
  // ==========================================
  {
    id: "act-solo-1",
    title: "Dawn Forest Bathing & Hornbill Canopy Hideout",
    titleKn: "ಮುಂಜಾನೆಯ ಅರಣ್ಯ ಧ್ಯಾನ & ಹಾರ್ನ್‌ಬಿಲ್ ವೀಕ್ಷಣೆ",
    destination: "dandeli",
    destinationName: "Dandeli & Joida",
    destinationNameKn: "ದಾಂಡೇಲಿ & ಜೋಯಿಡಾ",
    tribe: "single",
    tribeLabel: "Solo Explorer",
    tribeLabelKn: "ಏಕಾಂಗಿ ಪ್ರವಾಸಿ",
    rating: 4.9,
    reviewsCount: 84,
    ageRecommendation: "Ages 16+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೬+",
    groupSize: "1 Person",
    groupSizeKn: "೧ ವ್ಯಕ್ತಿ (ಏಕಾಂಗಿ)",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Calm & Mindful",
    intensityKn: "ಶಾಂತ & ಧ್ಯಾನಸ್ಥ",
    pricePerPerson: 650,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "Solo Retreat",
    badgeKn: "ಏಕಾಂತ ಧ್ಯಾನ",
    description: "Immerse in unbroken rainforest silence. Sit beneath centuries-old teak and fig canopies as mist lifts, tracking Great Hornbills with an elder local naturalist.",
    descriptionKn: "ಸಂಪೂರ್ಣ ಪ್ರಶಾಂತತೆಯಲ್ಲಿ ಮೈಮರೆಯಿರಿ. ಮುಂಜಾನೆಯ ಮಂಜಿನ ನಡುವೆ ಶತಮಾನಗಳ ಹಳೆಯ ಮರಗಳ ನೆರಳಿನಲ್ಲಿ ಕುಳಿತು, ಹಾರ್ನ್‌ಬಿಲ್ ಹಕ್ಕಿಗಳ ಗಾನ ಮತ್ತು ಅರಣ್ಯದ ನಾದವನ್ನು ಆಸ್ವಾದಿಸಿ.",
    whatsIncluded: ["Village elder naturalist guide", "Vortex binocular loan", "Herbal forest decoction tea", "Quiet tree hideout permit"],
    whatsIncludedKn: ["ಸ್ಥಳೀಯ ಹಿರಿಯ ಅರಣ್ಯ ತಜ್ಞರ ಸಾಂಗತ್ಯ", "ಬೈನಾಕ್ಯುಲರ್ ಸೌಲಭ್ಯ", "ಮಲೆನಾಡಿನ ಗಿಡಮೂಲಿಕೆ ಕಷಾಯ", "ವೀಕ್ಷಣಾ ಅಟ್ಟಣಿಗೆ ಪ್ರವೇಶ"],
    whatToBring: ["Earth-tone clothing", "Walking shoes", "Journal / sketchbook"],
    whatToBringKn: ["ಸರಳ ಉಡುಪು", "ನಡಿಗೆ ಬೂಟುಗಳು", "ದಿನಚರಿ ಪುಸ್ತಕ"],
    images: [
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "6:00 AM Dawn",
    bestTimeKn: "ಮುಂಜಾನೆ ೬:೦೦"
  },
  {
    id: "act-solo-2",
    title: "Glass-Water Solo Kayaking on Supa Archipelago",
    titleKn: "ಸೂಪಾ ಹಿನ್ನೀರಿನಲ್ಲಿ ಏಕಾಂಗಿ ಕಯಾಕಿಂಗ್ ಪಯಣ",
    destination: "joida",
    destinationName: "Joida Basin",
    destinationNameKn: "ಜೋಯಿಡಾ ಕಣಿವೆ",
    tribe: "single",
    tribeLabel: "Solo Explorer",
    tribeLabelKn: "ಏಕಾಂಗಿ ಪ್ರವಾಸಿ",
    rating: 5.0,
    reviewsCount: 112,
    ageRecommendation: "Ages 14+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೪+",
    groupSize: "1 Person",
    groupSizeKn: "೧ ವ್ಯಕ್ತಿ (ಕಯಾಕ್)",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Peaceful Glide",
    intensityKn: "ಶಾಂತ ಜಲಪಯಣ",
    pricePerPerson: 750,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "Mirror Waters",
    badgeKn: "ಸ್ಫಟಿಕ ಜಲರಾಶಿ",
    description: "Paddle your own single sit-on-top kayak through mirror-calm inlets surrounded by uninhabited jungle isles. No engines, zero wakes—pure personal rhythm.",
    descriptionKn: "ಕನ್ನಡಿಯಂತೆ ಶಾಂತವಾಗಿರುವ ಸೂಪಾ ಹಿನ್ನೀರಿನಲ್ಲಿ ನಿಮ್ಮದೇ ಕಯಾಕ್‌ನಲ್ಲಿ ಏಕಾಂಗಿ ಪಯಣ. ಮೋಟಾರ್ ಶಬ್ದವಿಲ್ಲದೆ ಬೆಟ್ಟಗಳ ಮಂಜಿನ ನಡುವೆ ನಿಸರ್ಗದೊಂದಿಗೆ ಒಂದಾಗಿ.",
    whatsIncluded: ["Single touring kayak & paddle", "CE-certified life vest", "Waterproof drybag loan", "Safety boat escort on stand-by"],
    whatsIncludedKn: ["ಸುರಕ್ಷಿತ ಸಿಂಗಲ್ ಕಯಾಕ್ & ಹುಟ್ಟು", "ಪ್ರಮಾಣೀಕೃತ ಲೈಫ್ ಜಾಕೆಟ್", "ವಾಟರ್‌ಪ್ರೂಫ್ ಬ್ಯಾಗ್", "ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶಕರ ಸಾಂಗತ್ಯ"],
    whatToBring: ["Quick-dry t-shirt", "Strap sandals", "Sun hat & shades"],
    whatToBringKn: ["ಬೇಗ ಒಣಗುವ ಉಡುಪು", "ಸ್ಟ್ರಾಪ್ ಚಪ್ಪಲಿ", "ಬಿಸಿಲಿನ ಟೋಪಿ"],
    images: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "6:30 AM Sunrise",
    bestTimeKn: "ಸೂರ್ಯೋದಯ ಬೆಳಿಗ್ಗೆ ೬:೩೦"
  },
  {
    id: "act-solo-3",
    title: "Castlerock Heritage Mist & Railway Canopy Trail",
    titleKn: "ಕ್ಯಾಸಲ್‌ರಾಕ್ ಹಳೆಯ ರೈಲ್ವೆ ಮಾರ್ಗದ ಮಂಜಿನ ನಡಿಗೆ",
    destination: "joida",
    destinationName: "Castlerock / Joida",
    destinationNameKn: "ಕ್ಯಾಸಲ್‌ರಾಕ್ / ಜೋಯಿಡಾ",
    tribe: "single",
    tribeLabel: "Solo Explorer",
    tribeLabelKn: "ಏಕಾಂಗಿ ಪ್ರವಾಸಿ",
    rating: 4.8,
    reviewsCount: 67,
    ageRecommendation: "Ages 16+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೬+",
    groupSize: "1 Person",
    groupSizeKn: "೧ ವ್ಯಕ್ತಿ",
    duration: "3.5 Hours",
    durationKn: "೩.೫ ಗಂಟೆಗಳು",
    intensity: "Moderate Hike",
    intensityKn: "ಮಧ್ಯಮ ಚಾರಣ",
    pricePerPerson: 550,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "Heritage Trail",
    badgeKn: "ಪುರಾತನ ಹಾದಿ",
    description: "Trek along moss-covered stone railway culverts and virgin rainforest streams alongside a local elder tracker. Perfect for deep reflection and photography.",
    descriptionKn: "ದಟ್ಟ ಮಳೆಕಾಡಿನ ನಡುವಿನ ಹಳೆಯ ಬ್ರಿಟಿಷ್-ಗೋವಾ ಗಡಿಯ ಪಾರಂಪರಿಕ ಕಲ್ಲಿನ ಸೇತುವೆಗಳ ಮೇಲೆ ಚಾರಣ. ಛಾಯಾಗ್ರಹಣ ಮತ್ತು ಪ್ರಶಾಂತ ನಿಸರ್ಗ ನಡಿಗೆಗೆ ಅದ್ಭುತ ಆಯ್ಕೆ.",
    whatsIncluded: ["Elder village tracker guide", "Walking stick & leech socks", "Wild honey lemon water", "Historical route lore"],
    whatsIncludedKn: ["ಸ್ಥಳೀಯ ಹಿರಿಯ ಅರಣ್ಯ ಮಾರ್ಗದರ್ಶಿ", "ನಡಿಗೆ ಕೋಲು ಮತ್ತು ಕಾಲುಚೀಲ", "ಕಾಡು ಜೇನುತುಪ್ಪ-ನಿಂಬೆ ನೀರು", "ಐತಿಹಾಸಿಕ ಕಥೆಗಳು"],
    whatToBring: ["Sturdy hiking shoes", "Rain poncho", "Camera"],
    whatToBringKn: ["ಚಾರಣ ಬೂಟುಗಳು", "ಮಳೆಕೋಟ್", "ಕ್ಯಾಮೆರಾ"],
    images: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "7:00 AM Morning",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೭:೦೦"
  },

  // ==========================================
  // 2. COUPLES & ROMANCE (3 Activities)
  // ==========================================
  {
    id: "act-couple-1",
    title: "Twilight Ocean Cliffside Walk & Sunset Coves",
    titleKn: "ಗೋಕರ್ಣ ಬಂಡೆಗಳ ಮೇಲಿನ ಸಂಜೆಯ ಸೂರ್ಯಾಸ್ತ ನಡಿಗೆ",
    destination: "gokarna",
    destinationName: "Gokarna Headlands",
    destinationNameKn: "ಗೋಕರ್ಣ ಬಂಡೆಗಳು",
    tribe: "couple",
    tribeLabel: "Couples Romance",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    rating: 4.9,
    reviewsCount: 156,
    ageRecommendation: "Adult Couples",
    ageRecommendationKn: "ವಯಸ್ಕ ಜೋಡಿಗಳು",
    groupSize: "2 Persons",
    groupSizeKn: "೨ ಜನರು (ಜೋಡಿ)",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Scenic & Intimate",
    intensityKn: "ಪ್ರಶಾಂತ & ಸುಂದರ",
    pricePerPerson: 850,
    priceUnit: "couple",
    priceUnitKn: "ಜೋಡಿಗೆ",
    badge: "Golden Hour",
    badgeKn: "ಸೂರ್ಯಾಸ್ತ ಪ್ರೇಮ",
    description: "Private guided stroll across laterite headlands connecting Kudle, Half Moon, and Paradise Beach. Conclude with fresh coconut water watching the sun melt into the Arabian Sea.",
    descriptionKn: "ಕುಡ್ಲೆ ಮತ್ತು ಓಂ ಬೀಚ್ ನಡುವಿನ ಎತ್ತರದ ಕೆಂಪು ಬಂಡೆಗಳ ಮೇಲೆ ಸಂಜೆಯ ನಡಿಗೆ. ಅರಬ್ಬೀ ಸಮುದ್ರದಲ್ಲಿ ಸೂರ್ಯ ಮುಳುಗುವ ಹೊಂಬಣ್ಣದ ನೋಟವನ್ನು ತಾಜಾ ಎಳನೀರಿನೊಂದಿಗೆ ಸವಿಯಿರಿ.",
    whatsIncluded: ["Private romantic trail guide", "Two fresh tender coconuts", "Secret sunset viewing perch", "Handmade seashell keepsake"],
    whatsIncludedKn: ["ಖಾಸಗಿ ಪ್ರೇಕ್ಷಣೀಯ ಮಾರ್ಗದರ್ಶಿ", "ತಾಜಾ ಎಳನೀರು", "ರಹಸ್ಯ ಸೂರ್ಯಾಸ್ತ ವೀಕ್ಷಣಾ ತಾಣ", "ನೆನಪಿನ ಸಮುದ್ರ ಚಿಪ್ಪು ಉಡುಗೊರೆ"],
    whatToBring: ["Grip footwear", "Camera / smartphone", "Light breeze jacket"],
    whatToBringKn: ["ಉತ್ತಮ ಗ್ರಿಪ್ ಚಪ್ಪಲಿ", "ಕ್ಯಾಮೆರಾ", "ತಂಗಾಳಿಗೆ ಹಗುರ ಜಾಕೆಟ್"],
    images: [
      "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "4:30 PM Sunset",
    bestTimeKn: "ಸಂಜೆ ೪:೩೦ ಸೂರ್ಯಾಸ್ತ"
  },
  {
    id: "act-couple-2",
    title: "Starlit Riverside Campfire & Woodfire Barbecue",
    titleKn: "ಕಾಳಿ ನದಿಯ ತೀರದಲ್ಲಿ ನಕ್ಷತ್ರಗಳ ಬೆಳಕಿನಲ್ಲಿ ಖಾಸಗಿ ಕ್ಯಾಂಪ್‌ಫೈರ್",
    destination: "joida",
    destinationName: "Joida Riverbank",
    destinationNameKn: "ಜೋಯಿಡಾ ನದಿತೀರ",
    tribe: "couple",
    tribeLabel: "Couples Romance",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    rating: 5.0,
    reviewsCount: 142,
    ageRecommendation: "Adult Couples",
    ageRecommendationKn: "ವಯಸ್ಕ ಜೋಡಿಗಳು",
    groupSize: "2 Persons",
    groupSizeKn: "೨ ಜನರು (ಜೋಡಿ)",
    duration: "3 Hours",
    durationKn: "೩ ಗಂಟೆಗಳು",
    intensity: "Relaxed Luxury",
    intensityKn: "ಐಷಾರಾಮಿ ವಿಶ್ರಾಂತಿ",
    pricePerPerson: 1400,
    priceUnit: "couple",
    priceUnitKn: "ಜೋಡಿಗೆ",
    badge: "Starlit Night",
    badgeKn: "ತಾರಾಲೋಕದ ಸಂಜೆ",
    description: "Cozy riverside seating with crackling teak wood embers. Enjoy marinated local skewers, acoustic river sounds, and an unpolluted Milky Way stargazing canopy.",
    descriptionKn: "ಕಾಳಿ ನದಿಯ ತೀರದಲ್ಲಿ ತೇಗದ ಮರದ ಸುವಾಸನೆಯ ಕೆಂಡದ ಬೆಂಕಿ. ಸ್ಥಳೀಯ ಮಸಾಲೆ ಭಕ್ಷ್ಯಗಳು, ನದಿಯ ತಂಪು ತಂಗಾಳಿ ಮತ್ತು ನಕ್ಷತ್ರ ತುಂಬಿದ ಮುಕ್ತ ಆಕಾಶದ ಅಡಿಯಲ್ಲಿ ಸುಮಧುರ ಸಂಜೆ.",
    whatsIncluded: ["Private teak woodfire hearth", "Fresh grilled skewers & bread", "Herbal spiced mocktail for two", "Stargazing star map guide"],
    whatsIncludedKn: ["ಖಾಸಗಿ ನದಿತೀರದ ಕ್ಯಾಂಪ್‌ಫೈರ್", "ಕಟ್ಟಿಗೆ ಒಲೆಯ ಊಟ ಮತ್ತು ತಿನಿಸುಗಳು", "ತಾಜಾ ಗಿಡಮೂಲಿಕೆ ಪಾನೀಯ", "ನಕ್ಷತ್ರ ವೀಕ್ಷಣಾ ಗೈಡ್"],
    whatToBring: ["Cozy sweater / cardigan", "Camera with night mode"],
    whatToBringKn: ["ಸ್ವೆಟರ್ / ಶಾಲು", "ನೈಟ್ ಮೋಡ್ ಕ್ಯಾಮೆರಾ"],
    images: [
      "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "7:00 PM Night",
    bestTimeKn: "ರಾತ್ರಿ ೭:೦೦ ತಾರಾ ರಾತ್ರಿ"
  },
  {
    id: "act-couple-3",
    title: "Silent Mangrove Estuary Cruise & Dolphin Watch",
    titleKn: "ಕಾರವಾರದ ಶಾಂತ ಅಳಿವೆ ಜಲವಿಹಾರ & ಡಾಲ್ಫಿನ್ ದರ್ಶನ",
    destination: "karwar",
    destinationName: "Karwar Estuary",
    destinationNameKn: "ಕಾರವಾರ ಕೊಲ್ಲಿ",
    tribe: "couple",
    tribeLabel: "Couples Romance",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    rating: 4.8,
    reviewsCount: 98,
    ageRecommendation: "All Couples",
    ageRecommendationKn: "ಎಲ್ಲಾ ಜೋಡಿಗಳು",
    groupSize: "2 Persons",
    groupSizeKn: "೨ ಜನರು (ದೋಣಿ)",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Gentle Cruise",
    intensityKn: "ಮೃದು ಜಲವಿಹಾರ",
    pricePerPerson: 1600,
    priceUnit: "couple boat",
    priceUnitKn: "ದೋಣಿಗೆ",
    badge: "Secluded Waters",
    badgeKn: "ಶಾಂತ ಪ್ರಣಯ ನೌಕೆ",
    description: "Drift along the emerald waterways where Kali River empties into the Arabian Sea. Watch sea eagles wheel overhead and spot wild humpback dolphins surfacing in golden light.",
    descriptionKn: "ಕಾಳಿ ನದಿಯು ಅರಬ್ಬೀ ಸಮುದ್ರವನ್ನು ಸೇರುವ ಅಳಿವೆಯಲ್ಲಿ ಹಸಿರು ಮ್ಯಾಂಗ್ರೋವ್ ಕಾಡುಗಳ ನಡುವೆ ಖಾಸಗಿ ದೋಣಿ ಪಯಣ. ಸೂರ್ಯಾಸ್ತದ ಬೆಳಕಿನಲ್ಲಿ ಆಟವಾಡುವ ಡಾಲ್ಫಿನ್‌ಗಳ ನಯನ ಮನೋಹರ ನೋಟ.",
    whatsIncluded: ["Private traditional wooden boat", "Expert local boatman", "Fresh seasonal fruit basket", "Lifejackets & sun parasols"],
    whatsIncludedKn: ["ಖಾಸಗಿ ಪಾರಂಪರಿಕ ಮರದ ದೋಣಿ", "ಸ್ಥಳೀಯ ಅನುಭವಿ ನಾವಿಕ", "ತಾಜಾ ಹಣ್ಣುಗಳ ಬುಟ್ಟಿ", "ಲೈಫ್ ಜಾಕೆಟ್ ಮತ್ತು ಛತ್ರಿ"],
    whatToBring: ["Camera with zoom", "Sun hat", "Light cotton outfit"],
    whatToBringKn: ["ಜೂಮ್ ಕ್ಯಾಮೆರಾ", "ಬಿಸಿಲಿನ ಟೋಪಿ", "ಹತ್ತಿ ಉಡುಪು"],
    images: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "4:00 PM Golden Hour",
    bestTimeKn: "ಸಂಜೆ ೪:೦೦ ಸುವರ್ಣ ಸಂಜೆ"
  },

  // ==========================================
  // 3. GROUP OF FRIENDS / SQUADS (3 Activities)
  // ==========================================
  {
    id: "act-group-1",
    title: "White Water Rafting Grade III on the Roaring Kali",
    titleKn: "ಕಾಳಿ ನದಿಯಲ್ಲಿ ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್ ಗ್ರೇಡ್ ೩ ಸಾಹಸ",
    destination: "dandeli",
    destinationName: "Dandeli Rapids",
    destinationNameKn: "ದಾಂಡೇಲಿ",
    tribe: "group",
    tribeLabel: "Friends Squad",
    tribeLabelKn: "ಸ್ನೇಹಿತರ ಗುಂಪು",
    rating: 5.0,
    reviewsCount: 310,
    ageRecommendation: "Ages 14+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೪+",
    groupSize: "4 to 8 Friends",
    groupSizeKn: "೪ ರಿಂದ ೮ ಜನರು",
    duration: "3.5 Hours",
    durationKn: "೩.೫ ಗಂಟೆಗಳು",
    intensity: "High Adrenaline",
    intensityKn: "ಹೆಚ್ಚಿನ ಸಾಹಸ ಶಕ್ತಿ",
    pricePerPerson: 1350,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "Squad Rush",
    badgeKn: "ಸಾಹಸ ಶ್ರೇಷ್ಠ",
    description: "Navigate 9 kilometers of churning Class 3 rapids (Stanley's Eye, Virgin Falls). Stop at a calm natural river pool for cliff jumping and group body-surfing in certified gear.",
    descriptionKn: "೯ ಕಿಲೋಮೀಟರ್ ಉದ್ದದ ಭೋರ್ಗರೆಯುವ ಕಾಳಿ ನದಿಯ ಅಲೆಗಳಲ್ಲಿ ರಾಫ್ಟಿಂಗ್. ನೈಸರ್ಗಿಕ ಸುಳಿಯಲ್ಲಿ ಜಲಕ್ರೀಡೆ ಮತ್ತು ನದಿಯ ಬಂಡೆಯಿಂದ ನೀರಿನೊಳಗೆ ಜಿಗಿಯುವ ರೋಮಾಂಚನ.",
    whatsIncluded: ["Self-bailing expedition raft", "Helmets, paddles & CE lifejackets", "Certified river rescue instructor", "Post-rafting hot ginger tea"],
    whatsIncludedKn: ["ಸುರಕ್ಷಿತ ರಾಫ್ಟ್ ಮತ್ತು ಸಲಕರಣೆಗಳು", "ಹೆಲ್ಮೆಟ್ ಮತ್ತು ಲೈಫ್ ಜಾಕೆಟ್", "ಪ್ರಮಾಣೀಕೃತ ನದಿ ರಕ್ಷಣಾ ನಾಯಕ", "ಸಾಹಸದ ನಂತರ ಬಿಸಿ ಶುಂಠಿ ಚಹಾ"],
    whatToBring: ["T-shirt and shorts (quick dry)", "Strap sandals / water shoes", "Change of dry clothes"],
    whatToBringKn: ["ಬೇಗ ಒಣಗುವ ಶಾರ್ಟ್ಸ್ ಮತ್ತು ಟಿ-ಶರ್ಟ್", "ವಾಟರ್ ಶೂಸ್", "ಬದಲಾಯಿಸಲು ಬಟ್ಟೆ"],
    images: [
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "9:00 AM Water Release",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೦೦ (ನೀರು ಬಿಡುವ ಸಮಯ)"
  },
  {
    id: "act-group-2",
    title: "Deep Jungle 4x4 Off-Road Safari & Night Watch",
    titleKn: "ದಟ್ಟ ಅರಣ್ಯ ೪x೪ ಜೀಪ್ ಸಫಾರಿ & ರಾತ್ರಿ ವನ್ಯಜೀವಿ ವೀಕ್ಷಣೆ",
    destination: "dandeli",
    destinationName: "Anshi Wildlife Corridor",
    destinationNameKn: "ಅಣಶಿ ಸಂರಕ್ಷಿತ ವಲಯ",
    tribe: "group",
    tribeLabel: "Friends Squad",
    tribeLabelKn: "ಸ್ನೇಹಿತರ ಗುಂಪು",
    rating: 4.8,
    reviewsCount: 178,
    ageRecommendation: "Ages 12+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೨+",
    groupSize: "Up to 6 Friends",
    groupSizeKn: "೬ ಜನರವರೆಗೆ",
    duration: "3 Hours",
    durationKn: "೩ ಗಂಟೆಗಳು",
    intensity: "Rugged Off-Road",
    intensityKn: "ಜೀಪ್ ಸಫಾರಿ ಸಾಹಸ",
    pricePerPerson: 2400,
    priceUnit: "vehicle (up to 6)",
    priceUnitKn: "ವಾಹನಕ್ಕೆ (೬ ಜನ)",
    badge: "Night Trail",
    badgeKn: "ರಾತ್ರಿ ಸಫಾರಿ",
    description: "Climb into an open-air 4x4 expedition vehicle with high-power searchlights. Navigate rugged logging tracks tracking Indian gaur, civet cats, and barking deer.",
    descriptionKn: "ತೆರೆದ ೪x೪ ಜೀಪ್‌ನಲ್ಲಿ ಶಕ್ತಿಶಾಲಿ ಸರ್ಚ್‌ಲೈಟ್‌ಗಳೊಂದಿಗೆ ಕಾಡಿನ ಮಣ್ಣಿನ ಹಾದಿಯಲ್ಲಿ ಸವಾರಿ. ಕಾಡುಕೋಣ, ಕತ್ತೆಕಿರುಬ, ಜಿಂಕೆ ಮತ್ತು ಅಪರೂಪದ ರಾತ್ರಿ ಜೀವಿಗಳ ದರ್ಶನ.",
    whatsIncluded: ["Open-top 4x4 expedition vehicle", "Permitted forest department driver", "High-beam wildlife searchlights", "Forest entry toll permits"],
    whatsIncludedKn: ["ತೆರೆದ ೪x೪ ಜೀಪ್ ಸೌಲಭ್ಯ", "ಅರಣ್ಯ ಇಲಾಖೆಯ ಚಾಲಕ ಮಾರ್ಗದರ್ಶಿ", "ಶಕ್ತಿಶಾಲಿ ನೈಟ್ ಸರ್ಚ್‌ಲೈಟ್", "ಅರಣ್ಯ ಪ್ರವೇಶ ಪರವಾನಗಿ"],
    whatToBring: ["Dark warm clothing", "Dust bandana", "Flashlight / headlamp"],
    whatToBringKn: ["ಕಡು ಬಣ್ಣದ ಬಟ್ಟೆಗಳು", "ಧೂಳು ತಡೆಯುವ ಮಾಸ್ಕ್", "ಟಾರ್ಚ್"],
    images: [
      "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "7:30 PM Night Trail",
    bestTimeKn: "ರಾತ್ರಿ ೭:೩೦"
  },
  {
    id: "act-group-3",
    title: "Kurumgad Island Reef Snorkeling & Ancient Fort Hike",
    titleKn: "ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪದಲ್ಲಿ ಗುಂಪು ಸ್ನಾರ್ಕ್ಲಿಂಗ್ & ಕೋಟೆ ಚಾರಣ",
    destination: "karwar",
    destinationName: "Kurumgad Island",
    destinationNameKn: "ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪ",
    tribe: "group",
    tribeLabel: "Friends Squad",
    tribeLabelKn: "ಸ್ನೇಹಿತರ ಗುಂಪು",
    rating: 4.9,
    reviewsCount: 135,
    ageRecommendation: "Ages 12+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೨+",
    groupSize: "4 to 12 Friends",
    groupSizeKn: "೪ ರಿಂದ ೧೨ ಜನರು",
    duration: "4.5 Hours",
    durationKn: "೪.೫ ಗಂಟೆಗಳು",
    intensity: "Active Ocean Exploration",
    intensityKn: "ಸಾಗರ ಸಾಹಸ ಚಟುವಟಿಕೆ",
    pricePerPerson: 1100,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "Island Squad",
    badgeKn: "ದ್ವೀಪ ಸಾಹಸ",
    description: "Charter a wooden boat for your crew to the tortoise-shaped island. Snorkel over shallow coral reefs with green sea turtles, then trek together up to the historic fortress shrine.",
    descriptionKn: "ಸ್ನೇಹಿತರ ಗುಂಪಿಗೆ ಮೀಸಲಾದ ದೋಣಿಯಲ್ಲಿ ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪಕ್ಕೆ ಪಯಣ. ಹವಳದ ತೀರದಲ್ಲಿ ಕಡಲಾಮೆಗಳೊಂದಿಗೆ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮಾಡಿ, ೩೦೦ ವರ್ಷ ಹಳೆಯ ಶಿಖರದ ಕೋಟೆಗೆ ಚಾರಣ ಮಾಡಿ.",
    whatsIncluded: ["Return wooden boat charter", "Snorkel masks, snorkels & fins", "Certified divemaster safety guide", "Island entry fee & tea"],
    whatsIncludedKn: ["ದ್ವೀಪಕ್ಕೆ ದೋಣಿ ಪಯಣ", "ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮಾಸ್ಕ್ ಮತ್ತು ಫಿನ್ಸ್", "ಪ್ರಮಾಣೀಕೃತ ಡೈವ್ ಮಾಸ್ಟರ್", "ದ್ವೀಪ ಪ್ರವೇಶ ಶುಲ್ಕ ಮತ್ತು ಚಹಾ"],
    whatToBring: ["Swimwear", "Dry change of clothes", "Action camera"],
    whatToBringKn: ["ಈಜುಡುಗೆ", "ಬದಲಾಯಿಸಲು ಒಣ ಬಟ್ಟೆ", "ಕ್ಯಾಮೆರಾ"],
    images: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "9:00 AM Low Tide",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೦೦"
  },

  // ==========================================
  // 4. FAMILY WITH KIDS & ELDERS (4 Activities)
  // ==========================================
  {
    id: "act-family-1",
    title: "Bamboo Coracle Boat Safari & River Fish Feeding",
    titleKn: "ಪಾರಂಪರಿಕ ಬಿದಿರಿನ ಹರಿಗೋಲು ಜಲವಿಹಾರ & ಮೀನುಗಳಿಗೆ ಆಹಾರ",
    destination: "joida",
    destinationName: "Kali River • Joida",
    destinationNameKn: "ಕಾಳಿ ನದಿ • ಜೋಯಿಡಾ",
    tribe: "family",
    tribeLabel: "Family with Kids",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ",
    rating: 5.0,
    reviewsCount: 224,
    ageRecommendation: "All Ages (4 to 80)",
    ageRecommendationKn: "ಎಲ್ಲಾ ವಯೋಮಾನದವರು (೪-೮೦)",
    groupSize: "3 to 6 Family",
    groupSizeKn: "೩ ರಿಂದ ೬ ಸದಸ್ಯರು",
    duration: "1.5 Hours",
    durationKn: "೧.೫ ಗಂಟೆಗಳು",
    intensity: "Gentle & Safe",
    intensityKn: "ಸಂಪೂರ್ಣ ಸುರಕ್ಷಿತ & ಶಾಂತ",
    pricePerPerson: 450,
    priceUnit: "person (kids under 5 free)",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ (ಮಕ್ಕಳಿಗೆ ಉಚಿತ)",
    badge: "All Generations",
    badgeKn: "ಮಕ್ಕಳು & ಹಿರಿಯರು",
    description: "Step into round, woven bamboo coracle boats cushioned with river mats. Glide on ultra-calm shallows, spot kingfishers, and let children feed river carp right from their hands.",
    descriptionKn: "ಸಾಂಪ್ರದಾಯಿಕ ಬಿದಿರಿನ ಹರಿಗೋಲಿನಲ್ಲಿ ಶಾಂತ ನದಿ ವಿಹಾರ. ಮಕ್ಕಳು ನದಿಯ ಮೀನುಗಳಿಗೆ ಕೈಯಿಂದ ಆಹಾರ ನೀಡುವ ಮೋಜು, ಮತ್ತು ಹಿರಿಯರಿಗೆ ಆರಾಮದಾಯಕ, ಸುರಕ್ಷಿತ ಜಲ ಪಯಣ.",
    whatsIncluded: ["Comfortable woven coracle boat", "Child & adult size safety lifejackets", "Eco fish feed pellets for kids", "Experienced village boatman"],
    whatsIncludedKn: ["ಆರಾಮದಾಯಕ ಬಿದಿರಿನ ಹರಿಗೋಲು", "ಮಕ್ಕಳು ಮತ್ತು ಹಿರಿಯರ ಲೈಫ್ ಜಾಕೆಟ್", "ಮೀನುಗಳಿಗೆ ನೀಡುವ ಆಹಾರ", "ಅನುಭವಿ ಸ್ಥಳೀಯ ನಾವಿಕ"],
    whatToBring: ["Comfortable casual attire", "Sun caps for kids", "Water bottle"],
    whatToBringKn: ["ಸರಳ ಆರಾಮದಾಯಕ ಉಡುಪು", "ಮಕ್ಕಳಿಗೆ ಬಿಸಿಲಿನ ಟೋಪಿ", "ಕುಡಿಯುವ ನೀರು"],
    images: [
      "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "9:30 AM or 4:00 PM",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೩೦ / ಸಂಜೆ ೪:೦೦"
  },
  {
    id: "act-family-2",
    title: "Generational Spice Harvest & Woodfire Plantain Feast",
    titleKn: "ಪಾರಂಪರಿಕ ಸಾಂಬಾರ ತೋಟದ ಕೊಯ್ಲು & ಬಾಳೆಎಲೆ ಕಟ್ಟಿಗೆ ಒಲೆ ಊಟ",
    destination: "joida",
    destinationName: "Castlerock Foothills",
    destinationNameKn: "ಜೋಯಿಡಾ ತೋಟ",
    tribe: "family",
    tribeLabel: "Family with Kids",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ",
    rating: 4.9,
    reviewsCount: 189,
    ageRecommendation: "All Generations (5 to 85)",
    ageRecommendationKn: "ಎಲ್ಲಾ ವಯೋಮಾನದವರು (೫-೮೫)",
    groupSize: "Families (Any Size)",
    groupSizeKn: "ಎಲ್ಲಾ ಗಾತ್ರದ ಕುಟುಂಬ",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Leisure Garden Walk",
    intensityKn: "ಆಹ್ಲಾದಕರ ತೋಟದ ನಡಿಗೆ",
    pricePerPerson: 650,
    priceUnit: "includes full feast & spices",
    priceUnitKn: "ಊಟ ಮತ್ತು ಸಾಂಬಾರ ಗಿಫ್ಟ್ ಸೇರಿದೆ",
    badge: "Farm to Table",
    badgeKn: "ತೋಟದಿಂದ ನೇರ ಊಟ",
    description: "Walk alongside 3rd-generation estate elders. Children crush fragrant green cardamom pods and peel fresh nutmeg, followed by a warm traditional woodfire meal on plantain leaves.",
    descriptionKn: "ಕುಟುಂಬದ ಹಿರಿಯರೊಂದಿಗೆ ತೋಟದಲ್ಲಿ ನಡಿಗೆ. ಮಕ್ಕಳು ಏಲಕ್ಕಿ, ಕಾಳುಮೆಣಸು ಮತ್ತು ದಾಲ್ಚಿನ್ನಿ ಪರಿಮಳ ಅರಿಯುವ ಸಂಭ್ರಮ. ನಂತರ ನೈಜ ಬಾಳೆಎಲೆಯಲ್ಲಿ ಕಟ್ಟಿಗೆ ಒಲೆಯ ಸಾಂಪ್ರದಾಯಿಕ ಮಲೆನಾಡು ಊಟ.",
    whatsIncluded: ["Guided plantation walk by host family", "Multi-course woodfire vegetarian feast", "Fresh coconut water welcome drink", "Take-home organic spice pouch"],
    whatsIncludedKn: ["ಕುಟುಂಬದ ಹಿರಿಯರಿಂದ ತೋಟದ ನಡಿಗೆ", "ಸಾಂಪ್ರದಾಯಿಕ ಮಲೆನಾಡು ಭೋಜನ", "ತಾಜಾ ಎಳನೀರು ಸ್ವಾಗತ ಪಾನೀಯ", "ಮನೆಗೆ ಕೊಂಡೊಯ್ಯಲು ಸಾವಯವ ಸಾಂಬಾರ ಚೀಲ"],
    whatToBring: ["Flat walking shoes", "Sun hat", "Healthy appetite"],
    whatToBringKn: ["ನಡಿಗೆ ಚಪ್ಪಲಿ", "ಬಿಸಿಲಿನ ಟೋಪಿ", "ಉತ್ತಮ ಹಸಿವು"],
    images: [
      "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "11:00 AM (Leads to lunch)",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೧೧:೦೦ (ಊಟದ ಸಮಯ)"
  },
  {
    id: "act-family-3",
    title: "Village Pottery & Wheel Clay Craft with Rural Artisans",
    titleKn: "ಗ್ರಾಮೀಣ ಕುಂಬಾರರೊಂದಿಗೆ ಮಣ್ಣಿನ ಮಡಕೆ ಕಲೆ & ಕಾರ್ಯಾಗಾರ",
    destination: "dandeli",
    destinationName: "Uttara Kannada Village",
    destinationNameKn: "ಉತ್ತರ ಕನ್ನಡ ಕುಶಲಕರ್ಮಿ ಗ್ರಾಮ",
    tribe: "family",
    tribeLabel: "Family with Kids",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ",
    rating: 4.9,
    reviewsCount: 104,
    ageRecommendation: "Kids & Families (Ages 3+)",
    ageRecommendationKn: "ಮಕ್ಕಳು & ಕುಟುಂಬ (೩+ ವಯಸ್ಸು)",
    groupSize: "Families (up to 8)",
    groupSizeKn: "೮ ಜನರವರೆಗೆ",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Creative & Relaxed",
    intensityKn: "ಸೃಜನಶೀಲ ಆನಂದ",
    pricePerPerson: 400,
    priceUnit: "participant",
    priceUnitKn: "ಭಾಗವಹಿಸುವವರಿಗೆ",
    badge: "Clay Craft",
    badgeKn: "ಮಣ್ಣಿನ ಕಲೆಯ ಸಂಭ್ರಮ",
    description: "Children and parents get their hands into wet river clay. Sit at the manual wooden potter's wheel with master artisans, sculpting small clay pots and oil diyas to take home.",
    descriptionKn: "ಮಕ್ಕಳು ಮತ್ತು ಪೋಷಕರು ಕುಂಬಾರರ ಚಕ್ರದ ಮೇಲೆ ಕೈಯಿಟ್ಟು ಮಣ್ಣಿನ ಮಡಕೆ ಮಾಡುವ ಅಪರೂಪದ ಅನುಭವ. ನಿಮ್ಮದೇ ಆದ ಮಣ್ಣಿನ ಕಲಾಕೃತಿಯನ್ನು ಮನೆಗೆ ಸ್ಮರಣಿಕೆಯಾಗಿ ತೆಗೆದುಕೊಂಡು ಹೋಗಿ.",
    whatsIncluded: ["All clay materials & wheel session", "Master artisan one-on-one guidance", "Clay artifact to take home", "Jaggery ginger chai & local snack"],
    whatsIncludedKn: ["ಎಲ್ಲಾ ಮಣ್ಣಿನ ಸಾಮಗ್ರಿಗಳು ಮತ್ತು ಚಕ್ರದ ಅನುಭವ", "ಕುಂಬಾರರ ನೇರ ಮಾರ್ಗದರ್ಶನ", "ಮನೆಗೆ ಕೊಂಡೊಯ್ಯಲು ಮಣ್ಣಿನ ಕಲಾಕೃತಿ", "ಬೆಲ್ಲದ ಶುಂಠಿ ಚಹಾ & ತಿಂಡಿ"],
    whatToBring: ["Casual clothes that can take clay", "Wet wipes", "Camera"],
    whatToBringKn: ["ಮಣ್ಣಾಗಬಹುದಾದ ಬಟ್ಟೆಗಳು", "ವೈಪ್ಸ್", "ಕ್ಯಾಮೆರಾ"],
    images: [
      "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "3:30 PM Afternoon",
    bestTimeKn: "ಮಧ್ಯಾಹ್ನ ೩:೩೦"
  },
  {
    id: "act-family-4",
    title: "Safe Forest Stream Wading & Pebble Scavenger Trail",
    titleKn: "ಕಾಡಿನ ನಿರ್ಮಲ ಹಳ್ಳದಲ್ಲಿ ಸುರಕ್ಷಿತ ಜಲಕ್ರೀಡೆ & ನಿಸರ್ಗ ಪರಿಚಯ",
    destination: "joida",
    destinationName: "Joida Forest Brook",
    destinationNameKn: "ಜೋಯಿಡಾ ಕಾಡಿನ ತೊರೆ",
    tribe: "family",
    tribeLabel: "Family with Kids",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ",
    rating: 5.0,
    reviewsCount: 162,
    ageRecommendation: "All Generations (3 to 75)",
    ageRecommendationKn: "ಎಲ್ಲಾ ವಯೋಮಾನದವರು (೩-೭೫)",
    groupSize: "Families (up to 10)",
    groupSizeKn: "೧೦ ಜನರವರೆಗೆ",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Super Gentle & Safe",
    intensityKn: "ಸುರಕ್ಷಿತ & ಆಹ್ಲಾದಕರ",
    pricePerPerson: 350,
    priceUnit: "person (kids under 5 free)",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ (ಮಕ್ಕಳಿಗೆ ಉಚಿತ)",
    badge: "Kids Favorite",
    badgeKn: "ಮಕ್ಕಳ ನೆಚ್ಚಿನ ತೊರೆ",
    description: "Ankle-deep, crystal-clear spring water flowing gently over smooth rounded river stones. Zero strong currents. Perfect for toddlers to splash safely and grandparents to soak their feet.",
    descriptionKn: "ಹಿಮ್ಮಡಿಯಷ್ಟೇ ಆಳವಿರುವ ಸ್ಫಟಿಕದಂತಹ ತಿಳಿ ನೀರಿನ ಕಾಡಿನ ತೊರೆಯಲ್ಲಿ ನಡಿಗೆ. ಯಾವುದೇ ರಭಸವಿಲ್ಲದ ಅತ್ಯಂತ ಸುರಕ್ಷಿತ ಹಳ್ಳ. ಮಕ್ಕಳಿಗೆ ಜಲಕ್ರೀಡೆ ಮತ್ತು ಹಿರಿಯರಿಗೆ ಕಾಲೊದ್ದೆಯುವ ಶಾಂತ ಅನುಭವ.",
    whatsIncluded: ["Naturalist guide accompanying the family", "Nature treasure hunt bingo card for kids", "Fresh local snack box", "Towel and clean-up station"],
    whatsIncludedKn: ["ನಿಸರ್ಗ ತಜ್ಞರ ಜೊತೆಗಾರಿಕೆ", "ಮಕ್ಕಳಿಗೆ ನಿಸರ್ಗ ಆಟದ ಕಾರ್ಡ್", "ತಾಜಾ ಸ್ಥಳೀಯ ತಿಂಡಿ ಬಾಕ್ಸ್", "ಟವೆಲ್ ಮತ್ತು ಸ್ವಚ್ಛತಾ ಸೌಲಭ್ಯ"],
    whatToBring: ["Water-friendly sandals", "Small towel", "Dry clothes for kids"],
    whatToBringKn: ["ನೀರಿನ ಚಪ್ಪಲಿ", "ಚಿಕ್ಕ ಟವೆಲ್", "ಮಕ್ಕಳಿಗೆ ಬದಲಾಯಿಸಲು ಬಟ್ಟೆ"],
    images: [
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "10:00 AM Morning",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೧೦:೦೦"
  }
];

// Interactive Compact Sliding Image Component with Automatic Slideshow
function CompactActivitySlider({
  images,
  title,
  isKn,
  autoSlideInterval = 3500,
}: {
  images: string[];
  title: string;
  isKn: boolean;
  autoSlideInterval?: number;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Automatic slide rotation
  useEffect(() => {
    if (!images || images.length <= 1) return;

    const interval = setInterval(() => {
      if (!isHovered) {
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
      }
    }, autoSlideInterval);

    return () => clearInterval(interval);
  }, [images, isHovered, autoSlideInterval]);

  const prevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full aspect-[16/10] overflow-hidden rounded-2xl bg-stone-900 group/slider select-none"
    >
      {/* Cinematic Crossfade Transition Stack (No Sliding) */}
      <div className="relative w-full h-full overflow-hidden">
        {images.map((imgUrl, i) => {
          const isActive = currentIndex === i;
          return (
            <div
              key={i}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-100 z-[1]" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <img
                src={imgUrl}
                alt={`${title} - ${i + 1}`}
                className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
                  isActive ? "scale-105" : "scale-100"
                }`}
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80";
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Cinematic Vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 pointer-events-none" />

      {/* Prev / Next Slide Arrows */}
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous Slide"
            className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/60 hover:bg-[#173D32] text-white flex items-center justify-center backdrop-blur-md transition-all opacity-0 group-hover/slider:opacity-100 shadow-md cursor-pointer z-10"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next Slide"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/60 hover:bg-[#173D32] text-white flex items-center justify-center backdrop-blur-md transition-all opacity-0 group-hover/slider:opacity-100 shadow-md cursor-pointer z-10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Bottom Floating Dots & Counter Badge */}
      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          {images.map((_, dotIdx) => (
            <button
              key={dotIdx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(dotIdx);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                currentIndex === dotIdx ? "w-4 bg-[#65E6B5]" : "w-1.5 bg-white/60 hover:bg-white"
              }`}
              aria-label={`Slide ${dotIdx + 1}`}
            />
          ))}
        </div>

        <span className="text-[9px] font-bold tracking-wider text-white/95 bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/20">
          {isKn ? `${toKannadaDigits(currentIndex + 1)} / ${toKannadaDigits(images.length)}` : `${currentIndex + 1}/${images.length}`}
        </span>
      </div>
    </div>
  );
}

// Hero Automatic Spotlight Carousel
function HeroSpotlightShowcase({ isKn }: { isKn: boolean }) {
  const [heroIndex, setHeroIndex] = useState(0);

  const heroSlides = [
    {
      image: "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80",
      tag: isKn ? "ಹೆಚ್ಚು ಬೇಡಿಕೆಯ ಸಾಹಸ" : "Most Popular This Season",
      tagColor: "text-amber-300",
      rating: "4.9",
      reviews: "210",
      title: isKn ? "ಕಾಳಿ ನದಿ ವೈಟ್-ವಾಟರ್ ರಾಫ್ಟಿಂಗ್ (ಗ್ರೇಡ್ ೩)" : "Kali River White Water Rafting (Grade 3)",
      location: isKn ? "ದಾಂಡೇಲಿ ಬೇಸಿನ್, ಕರ್ನಾಟಕ" : "Dandeli Basin, Karnataka",
      price: isKn ? "₹೧,೪೫೦ ರಿಂದ" : "From ₹1,450",
    },
    {
      image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
      tag: isKn ? "ಶಾಂತ ಜಲಪಯಣ" : "Mirror Water Solitude",
      tagColor: "text-[#65E6B5]",
      rating: "5.0",
      reviews: "112",
      title: isKn ? "ಸೂಪಾ ಹಿನ್ನೀರಿನಲ್ಲಿ ಏಕಾಂಗಿ ಕಯಾಕಿಂಗ್" : "Glass-Water Solo Kayaking",
      location: isKn ? "ಸೂಪಾ ದ್ವೀಪಸಮೂಹ • ಜೋಯಿಡಾ" : "Supa Archipelago • Joida",
      price: isKn ? "₹೭೫೦ ರಿಂದ" : "From ₹750",
    },
    {
      image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
      tag: isKn ? "ಮುಂಜಾನೆಯ ನಿಸರ್ಗ" : "Dawn Canopy Trek",
      tagColor: "text-[#65E6B5]",
      rating: "4.9",
      reviews: "84",
      title: isKn ? "ಹಾರ್ನ್‌ಬಿಲ್ ವೀಕ್ಷಣೆ & ಕಾನನ ಧ್ಯಾನ" : "Dawn Hornbill Canopy Hideout",
      location: isKn ? "ದಾಂಡೇಲಿ & ಜೋಯಿಡಾ ಅರಣ್ಯ" : "Dandeli & Joida Sanctuaries",
      price: isKn ? "₹೬೫೦ ರಿಂದ" : "From ₹650",
    },
  ];

  // Automatic cycling of hero slides every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev === heroSlides.length - 1 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const activeSlide = heroSlides[heroIndex];

  return (
    <div className="relative">
      {/* Primary Featured Auto-Sliding Card */}
      <div className="relative rounded-2xl overflow-hidden border border-white/25 shadow-2xl group">
        <div className="relative w-full h-60 sm:h-72 overflow-hidden bg-stone-900">
          {heroSlides.map((slide, idx) => (
            <div
              key={idx}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                heroIndex === idx ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"
              }`}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover transition-transform duration-1000"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80";
                }}
              />
            </div>
          ))}
        </div>

        {/* Dark Gradient Overlay for Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10 pointer-events-none" />

        {/* Top Tag & Slide Indicators */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[10px] font-bold text-[#65E6B5]">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>{activeSlide.tag}</span>
          </div>

          <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md px-2 py-1 rounded-full border border-white/20">
            {heroSlides.map((_, i) => (
              <button
                key={i}
                onClick={() => setHeroIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  heroIndex === i ? "w-4 bg-[#65E6B5]" : "w-1.5 bg-white/50"
                }`}
                aria-label={`Show featured slide ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Bottom Details Bar */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <div className="space-y-0.5 max-w-[70%]">
            <div className="flex items-center gap-1 text-[11px] text-amber-300 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
              <span>{toKannadaDigits(activeSlide.rating, isKn)}</span>
              <span className="text-stone-300 font-normal">
                ({toKannadaDigits(activeSlide.reviews, isKn)} {isKn ? "ಪ್ರವಾಸಿಗರು" : "reviews"})
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white leading-tight line-clamp-1">
              {activeSlide.title}
            </h3>
            <p className="text-[10px] text-stone-300 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#65E6B5]" />
              <span>{activeSlide.location}</span>
            </p>
          </div>

          <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#65E6B5] text-[#173D32] text-[10px] sm:text-[11px] font-black uppercase tracking-wider shadow-md">
            {activeSlide.price}
          </span>
        </div>
      </div>

      {/* Floating Top Right Certified Badge */}
      <div className="hidden sm:flex absolute -top-3 -right-3 bg-white/95 backdrop-blur-md text-[#173D32] px-3 py-1.5 rounded-xl shadow-lg border border-white/50 items-center gap-1.5 text-[10px] font-black z-20">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        <span>{isKn ? "ನೇರ ಸ್ಥಳೀಯ ದರಗಳು" : "Direct Local Rates"}</span>
      </div>

      {/* Prominent Floating Secondary Card: MIRROR WATER KAYAK (JOIDA) WITH REAL IMAGE */}
      <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-4 sm:-left-4 bg-[#0F2921]/95 backdrop-blur-xl border border-white/20 p-2.5 rounded-2xl shadow-2xl flex items-center gap-3 sm:max-w-[270px] z-20">
        <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/20 bg-stone-800">
          <img
            src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=400&q=80"
            alt="Mirror Water Kayak Supa"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=400&q=80";
            }}
          />
        </div>
        <div className="space-y-0.5 min-w-0">
          <div className="text-[9px] font-black uppercase tracking-wider text-[#65E6B5] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#65E6B5] animate-pulse" />
            <span>{isKn ? "ಸ್ಫಟಿಕ ಜಲರಾಶಿ" : "Mirror Water Kayak"}</span>
          </div>
          <div className="text-[11px] font-bold text-white truncate">
            {isKn ? "ಸೂಪಾ ದ್ವೀಪಸಮೂಹ • ಜೋಯಿಡಾ" : "Supa Archipelago • Joida"}
          </div>
          <div className="text-[10px] text-stone-300 font-semibold">
            {isKn ? "ವ್ಯಕ್ತಿಗೆ ₹೭೫೦" : "₹750 / person"}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ActivitiesPage() {
  const { t, language } = useLanguage();
  const isKn = language === "kn";

  const [selectedTribe, setSelectedTribe] = useState<TravelTribe>("all");
  const [selectedDestination, setSelectedDestination] = useState<string>("all");
  const [detailModalActivity, setDetailModalActivity] = useState<Activity | null>(null);

  // Inquiry Drawer state
  const [isEnquiryDrawerOpen, setIsEnquiryDrawerOpen] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [enquiryName, setEnquiryName] = useState("");
  const [enquiryPhone, setEnquiryPhone] = useState("");
  const [enquiryDate, setEnquiryDate] = useState("");
  const [enquiryParty, setEnquiryParty] = useState("family");
  const [enquiryGuests, setEnquiryGuests] = useState(4);
  const [enquiryNotes, setEnquiryNotes] = useState("");

  const knDigits = (val: number | string | undefined | null) =>
    isKn ? toKannadaDigits(val) : String(val ?? "");

  // Filter activities
  const filteredActivities = ACTIVITIES_DATA.filter((act) => {
    const matchTribe = selectedTribe === "all" || act.tribe === selectedTribe;
    const matchDest = selectedDestination === "all" || act.destination === selectedDestination;
    return matchTribe && matchDest;
  });

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEnquirySuccess(true);
    setTimeout(() => {
      setEnquirySuccess(false);
      setIsEnquiryDrawerOpen(false);
      setDetailModalActivity(null);
      setEnquiryName("");
      setEnquiryPhone("");
      setEnquiryNotes("");
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-[#173D32] pb-28">
      
      {/* Toast Notification */}
      {enquirySuccess && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#173D32] text-white px-5 py-4 rounded-2xl shadow-2xl border border-[#65E6B5]/40 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5">
          <div className="w-8 h-8 rounded-full bg-[#65E6B5]/20 flex items-center justify-center shrink-0">
            <Check className="w-4 h-4 text-[#65E6B5]" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">
              {isKn ? "ಚಟುವಟಿಕೆ ವಿಚಾರಣೆ ಯಶಸ್ವಿಯಾಗಿ ಕಳುಹಿಸಲಾಗಿದೆ!" : "Activity Inquiry Sent Successfully!"}
            </h4>
            <p className="text-[11px] text-[#A3F3D3]">
              {isKn
                ? "ಸ್ಥಳೀಯ ಸಂಯೋಜಕರು ಶೀಘ್ರದಲ್ಲೇ ನಿಮ್ಮ ವಾಟ್ಸಾಪ್/ಫೋನ್ ಮೂಲಕ ಸಂಪರ್ಕಿಸಲಿದ್ದಾರೆ."
                : "Our local sanctuary coordinator will contact you via WhatsApp/Phone shortly."}
            </p>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. LUXURY IMMERSIVE EDITORIAL HERO BANNER (ATMOSPHERIC & VISUAL) */}
      {/* ======================================================== */}
      <section className="pt-6 sm:pt-10 pb-6 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-[28px] sm:rounded-[36px] bg-gradient-to-br from-[#0B231B] via-[#173D32] to-[#0F2D24] text-white p-6 sm:p-10 md:p-12 overflow-hidden shadow-2xl border border-emerald-800/40">
          
          {/* Ambient Radial Lights */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#65E6B5]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Topographic Background Graphic Overlay */}
          <div 
            className="absolute inset-0 opacity-[0.04] pointer-events-none mix-blend-overlay"
            style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
              backgroundSize: "28px 28px",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            
            {/* Left 7 Columns: Editorial Headline, Story, Guarantees & Stats */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-5">
              
              {/* Glowing Pill Tag */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#65E6B5]">
                <span className="w-2 h-2 rounded-full bg-[#65E6B5] animate-pulse" />
                <span>{isKn ? "ಪರಿಶೀಲಿಸಿದ ಸಾಹಸಗಳು & ಕಾನನ ನಡಿಗೆಗಳು" : "Vetted Local Pursuits • Western Ghats & Coast"}</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[46px] font-serif font-black tracking-tight leading-[1.12] text-[#FAF8F5]">
                {isKn ? (
                  <>
                    ನಿಮ್ಮ ಪ್ರವಾಸ ಶೈಲಿಗೆ ತಕ್ಕಂತೆ{" "}
                    <span className="italic font-normal text-[#65E6B5]">ವಿಶಿಷ್ಟ ಸಾಹಸಗಳು.</span>
                  </>
                ) : (
                  <>
                    Pursuits Crafted for How You Explore.{" "}
                    <span className="italic font-normal text-[#65E6B5]">Tailored by Tribe.</span>
                  </>
                )}
              </h1>

              {/* Description */}
              <p className="text-xs sm:text-sm text-stone-200/90 font-light leading-relaxed max-w-xl">
                {isKn
                  ? "ಜೋಯಿಡಾದ ಮಂಜಿನ ಹಕ್ಕಿ ವೀಕ್ಷಣೆ ಮತ್ತು ಸೂಪಾ ಕಯಾಕಿಂಗ್‌ನಿಂದ ಹಿಡಿದು ದಾಂಡೇಲಿಯ ರಭಸದ ವೈಟ್-ವಾಟರ್ ರಾಫ್ಟಿಂಗ್, ಗೋಕರ್ಣದ ಕಡಲತೀರ ಚಾರಣ ಮತ್ತು ಕಾರವಾರದ ಮ್ಯಾಂಗ್ರೋವ್ ಪಯಣ—ಎಲ್ಲವೂ ಪ್ರಮಾಣೀಕೃತ ಸ್ಥಳೀಯರೊಂದಿಗೆ."
                  : "From solitary mist birding hides in Joida to roaring Class-3 Kali river rapids in Dandeli, secluded Gokarna cliff hikes, and Karwar mangrove glides. Zero crowds, authentic local escorts."}
              </p>

              {/* 3 Pillar Guarantees */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1 text-[11px]">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-stone-200 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#65E6B5] shrink-0" />
                  <span>{isKn ? "೧೦೦% ಸ್ಥಳೀಯ ನೈಸರ್ಗಿಕ ತಜ್ಞರು" : "100% Certified Guides"}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-stone-200 font-medium">
                  <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{isKn ? "ತ್ವರಿತ ವಾಟ್ಸಾಪ್ ದೃಢೀಕರಣ" : "Instant WhatsApp Slots"}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-stone-200 font-medium">
                  <Trees className="w-3.5 h-3.5 text-[#65E6B5] shrink-0" />
                  <span>{isKn ? "ನಿಸರ್ಗ ಸ್ನೇಹಿ ಪ್ರವಾಸ (Eco-First)" : "Leave No Trace Certified"}</span>
                </div>
              </div>

              {/* Trust Metric Counters */}
              <div className="pt-2 sm:pt-3 border-t border-white/15 flex items-center gap-6 sm:gap-8">
                <div>
                  <div className="text-lg sm:text-xl font-bold font-serif text-white flex items-center gap-1">
                    <span>{knDigits(ACTIVITIES_DATA.length)}</span>
                    <span className="text-xs text-[#65E6B5] font-sans font-normal">+</span>
                  </div>
                  <div className="text-[10px] text-stone-300 font-medium uppercase tracking-wider">
                    {isKn ? "ಕ್ಯುರೇಟೆಡ್ ಸಾಹಸಗಳು" : "Curated Pursuits"}
                  </div>
                </div>

                <div className="w-[1px] h-8 bg-white/15" />

                <div>
                  <div className="text-lg sm:text-xl font-bold font-serif text-white flex items-center gap-1">
                    <span>{knDigits("4")}</span>
                    <span className="text-xs text-[#65E6B5] font-sans font-normal">Regions</span>
                  </div>
                  <div className="text-[10px] text-stone-300 font-medium uppercase tracking-wider">
                    {isKn ? "ಜೋಯಿಡಾ • ದಾಂಡೇಲಿ • ಗೋಕರ್ಣ • ಕಾರವಾರ" : "Joida • Dandeli • Gokarna • Karwar"}
                  </div>
                </div>

                <div className="w-[1px] h-8 bg-white/15" />

                <div>
                  <div className="text-lg sm:text-xl font-bold font-serif text-[#65E6B5] flex items-center gap-1">
                    <span>★ {knDigits("4.9")}</span>
                  </div>
                  <div className="text-[10px] text-stone-300 font-medium uppercase tracking-wider">
                    {isKn ? "ಅತಿಥಿ ತೃಪ್ತಿ ರೇಟಿಂಗ್" : "Avg Guest Rating"}
                  </div>
                </div>
              </div>

            </div>

            {/* Right 5 Columns: Dynamic Layered Visual Photo Montage */}
            <div className="lg:col-span-5 relative">
              <HeroSpotlightShowcase isKn={isKn} />
            </div>

          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 2. SLEEK TRAVEL TRIBE CAPSULE BAR (COMPACT & MODERN) */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-3 sm:p-4 rounded-2xl border border-[#D8DFD9] shadow-xs">
          
          {/* Main Tribe Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#73847B] hidden lg:inline-flex items-center gap-1 mr-1 shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#173D32]" />
              <span>{isKn ? "ವರ್ಗ:" : "Tribe:"}</span>
            </span>

            {[
              { id: "all", label: isKn ? "ಎಲ್ಲಾ ಚಟುವಟಿಕೆಗಳು" : "All Activities", icon: Sparkles, count: 13 },
              { id: "single", label: isKn ? "ಏಕಾಂಗಿ (Solo)" : "Solo / Single", icon: User, count: 3 },
              { id: "couple", label: isKn ? "ಜೋಡಿಗಳಿಗೆ (Couples)" : "Couples Romance", icon: Heart, count: 3 },
              { id: "group", label: isKn ? "ಸ್ನೇಹಿತರ ಗುಂಪು (Group)" : "Friends Squad", icon: Users, count: 3 },
              { id: "family", label: isKn ? "ಕುಟುಂಬ ಸಮೇತ (Family)" : "Family & Kids", icon: Users, count: 4 },
            ].map((tab) => {
              const active = selectedTribe === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTribe(tab.id as TravelTribe)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "bg-[#173D32] text-white shadow-xs"
                      : "bg-[#F7F5EE] text-[#596A61] hover:text-[#173D32] hover:bg-[#EAE6DD]"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? "text-[#65E6B5]" : "text-[#73847B]"}`} />
                  <span>{tab.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ml-0.5 ${
                    active ? "bg-white/20 text-[#65E6B5]" : "bg-stone-200/80 text-[#596A61]"
                  }`}>
                    {knDigits(tab.count)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Destination Secondary Quick Chips */}
          <div className="flex items-center gap-1 shrink-0 overflow-x-auto pb-1 sm:pb-0 scrollbar-none border-t sm:border-t-0 sm:border-l border-[#EFECE6] pt-2 sm:pt-0 sm:pl-3">
            {[
              { id: "all", label: isKn ? "ಎಲ್ಲಾ" : "All" },
              { id: "joida", label: isKn ? "ಜೋಯಿಡಾ" : "Joida" },
              { id: "dandeli", label: isKn ? "ದಾಂಡೇಲಿ" : "Dandeli" },
              { id: "gokarna", label: isKn ? "ಗೋಕರ್ಣ" : "Gokarna" },
              { id: "karwar", label: isKn ? "ಕಾರವಾರ" : "Karwar" },
            ].map((dest) => {
              const active = selectedDestination === dest.id;
              return (
                <button
                  key={dest.id}
                  onClick={() => setSelectedDestination(dest.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-[#173D32] text-white"
                      : "text-[#596A61] hover:text-[#173D32] hover:bg-[#F2EFE8]"
                  }`}
                >
                  {dest.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. PROFESSIONAL COMPACT ACTIVITY CARDS (3-COLUMN GRID) */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {filteredActivities.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#D8DFD9] space-y-3">
            <Compass className="w-10 h-10 text-stone-300 mx-auto" />
            <h3 className="text-base font-bold text-[#173D32]">
              {isKn ? "ಯಾವುದೇ ಚಟುವಟಿಕೆಗಳು ಲಭ್ಯವಿಲ್ಲ" : "No Activities Match Your Filter"}
            </h3>
            <p className="text-xs text-[#596A61]">
              {isKn ? "ದಯವಿಟ್ಟು ಬೇರೆ ಪ್ರದೇಶ ಅಥವಾ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ." : "Try switching your travel tribe or destination selection above."}
            </p>
            <button
              onClick={() => {
                setSelectedTribe("all");
                setSelectedDestination("all");
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-[#173D32] text-white text-xs font-bold"
            >
              {isKn ? "ಎಲ್ಲಾ ಚಟುವಟಿಕೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ" : "Reset Filters"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredActivities.map((act, idx) => {
              const title = isKn ? act.titleKn : act.title;
              const destName = isKn ? act.destinationNameKn : act.destinationName;
              const tribeLabel = isKn ? act.tribeLabelKn : act.tribeLabel;
              const badge = isKn ? act.badgeKn : act.badge;
              const description = isKn ? act.descriptionKn : act.description;
              const duration = isKn ? act.durationKn : act.duration;
              const intensity = isKn ? act.intensityKn : act.intensity;
              const age = isKn ? act.ageRecommendationKn : act.ageRecommendation;
              const groupSize = isKn ? act.groupSizeKn : act.groupSize;
              const priceUnit = isKn ? act.priceUnitKn : act.priceUnit;

              return (
                <div
                  key={act.id}
                  className="bg-white rounded-[26px] overflow-hidden border border-[#D8DFD9] shadow-xs hover:shadow-[0_24px_50px_-12px_rgba(23,61,50,0.18)] hover:-translate-y-2 transition-all duration-500 ease-out flex flex-col justify-between group hover-lift-luxury"
                >
                  {/* Top Half: Compact Sliding Image Box */}
                  <div className="p-3 pb-0">
                    <div className="relative">
                      <CompactActivitySlider
                        images={act.images}
                        title={title}
                        isKn={isKn}
                        autoSlideInterval={3200 + (idx % 4) * 400}
                      />

                      {/* Floating Category Pill on Image */}
                      <span className="absolute top-2.5 left-2.5 text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/95 text-[#173D32] shadow-xs backdrop-blur-md pointer-events-none">
                        {tribeLabel}
                      </span>

                      {/* Destination Pill on Image */}
                      <span className="absolute bottom-2.5 left-2.5 text-[10px] font-bold text-white bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/20 pointer-events-none flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#65E6B5]" />
                        <span>{destName}</span>
                      </span>

                      {/* Highlight Badge Pill */}
                      <span className="absolute bottom-2.5 right-2.5 text-[9px] font-bold text-[#65E6B5] bg-[#173D32]/85 backdrop-blur-md px-2 py-0.5 rounded-md pointer-events-none">
                        {badge}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 sm:p-5 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      {/* Rating & Specs Row */}
                      <div className="flex items-center justify-between text-[11px] text-[#596A61]">
                        <div className="flex items-center gap-1 text-amber-500 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{knDigits(act.rating.toFixed(1))}</span>
                          <span className="text-[#73847B] font-normal">({knDigits(act.reviewsCount)})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1 text-[#173D32] font-semibold">
                            <Clock className="w-3 h-3 text-[#596A61]" />
                            <span>{duration}</span>
                          </span>
                          <span>•</span>
                          <span>{intensity}</span>
                        </div>
                      </div>

                      {/* Activity Title */}
                      <h3 className="text-base font-bold text-[#173D32] group-hover:text-emerald-800 transition-colors leading-snug line-clamp-1">
                        {title}
                      </h3>

                      {/* Short Description */}
                      <p className="text-xs text-[#52645B] leading-relaxed line-clamp-2">
                        {description}
                      </p>

                      {/* Mini Specs Pill Tray */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
                        <span className="px-2 py-0.5 rounded-md bg-[#F4F1EA] text-[#596A61] font-semibold">
                          👥 {groupSize}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#F4F1EA] text-[#173D32] font-bold">
                          {age}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#E8EFEA] text-emerald-800 font-semibold line-clamp-1">
                          ✓ {isKn ? act.whatsIncludedKn[0] : act.whatsIncluded[0]}
                        </span>
                      </div>
                    </div>

                    {/* Bottom Action & Price Bar */}
                    <div className="pt-3 border-t border-[#EFECE6] flex items-center justify-between mt-3">
                      <div>
                        <span className="text-[10px] text-[#73847B] block leading-none mb-0.5">
                          {isKn ? "ದರ" : "From"}
                        </span>
                        <div className="text-base font-extrabold text-[#173D32]">
                          ₹{knDigits(act.pricePerPerson)}
                          <span className="text-[10px] font-normal text-[#596A61] ml-0.5">
                            /{priceUnit}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailModalActivity(act)}
                          className="p-2 rounded-xl bg-[#F4F1EA] hover:bg-[#EAE5D9] text-[#173D32] transition-all hover:scale-110 active:scale-95 cursor-pointer"
                          title={isKn ? "ವಿವರ ವೀಕ್ಷಿಸಿ" : "View Details"}
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDetailModalActivity(act);
                            setIsEnquiryDrawerOpen(true);
                          }}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#173D32] to-[#244D3E] hover:from-[#244D3E] hover:to-[#2d6655] text-white text-xs font-bold transition-all shadow-xs hover:shadow-md btn-spring shimmer-hover flex items-center gap-1 cursor-pointer"
                        >
                          <span>{isKn ? "ಕಾಯ್ದಿರಿಸಿ" : "Book"}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ======================================================== */}
      {/* 4. ACTIVITY DETAIL MODAL (CLEAN & PROFESSIONAL MODAL) */}
      {/* ======================================================== */}
      {detailModalActivity && !isEnquiryDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in">
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-[#D8DFD9] relative space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setDetailModalActivity(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-stone-100 text-[#596A61] hover:text-[#173D32] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Image Slider */}
            <CompactActivitySlider
              images={detailModalActivity.images}
              title={isKn ? detailModalActivity.titleKn : detailModalActivity.title}
              isKn={isKn}
            />

            {/* Title & Metadata */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#E8EFEA] text-[#173D32]">
                  {isKn ? detailModalActivity.tribeLabelKn : detailModalActivity.tribeLabel}
                </span>
                <span className="text-xs text-[#596A61] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#173D32]" />
                  <span>{isKn ? detailModalActivity.destinationNameKn : detailModalActivity.destinationName}</span>
                </span>
                <span className="text-xs text-[#596A61]">
                  • {isKn ? detailModalActivity.durationKn : detailModalActivity.duration}
                </span>
                <span className="text-xs text-[#596A61]">
                  • {isKn ? detailModalActivity.intensityKn : detailModalActivity.intensity}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-serif font-black text-[#173D32]">
                {isKn ? detailModalActivity.titleKn : detailModalActivity.title}
              </h2>

              <p className="text-xs sm:text-sm text-[#48564F] leading-relaxed">
                {isKn ? detailModalActivity.descriptionKn : detailModalActivity.description}
              </p>
            </div>

            {/* Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EFECE6]">
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#173D32] mb-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isKn ? "ಒಳಗೊಂಡಿರುವ ಸೌಲಭ್ಯಗಳು:" : "What's Included:"}</span>
                </h4>
                <ul className="space-y-1 text-xs text-[#52645B]">
                  {(isKn ? detailModalActivity.whatsIncludedKn : detailModalActivity.whatsIncluded).map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-emerald-700">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#596A61] mb-1.5 flex items-center gap-1">
                  <Backpack className="w-3.5 h-3.5 text-[#596A61]" />
                  <span>{isKn ? "ಜೊತೆಯಲ್ಲಿ ತರಬೇಕಾದದ್ದು:" : "What to Bring:"}</span>
                </h4>
                <ul className="space-y-1 text-xs text-[#596A61]">
                  {(isKn ? detailModalActivity.whatToBringKn : detailModalActivity.whatToBring).map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-stone-400">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-[#EFECE6] flex items-center justify-between">
              <div>
                <span className="text-[10px] text-[#73847B] block">{isKn ? "ಅಂದಾಜು ದರ" : "Estimated Rate"}</span>
                <span className="text-xl font-black text-[#173D32]">
                  ₹{knDigits(detailModalActivity.pricePerPerson)}
                  <span className="text-xs font-normal text-[#596A61] ml-1">
                    /{isKn ? detailModalActivity.priceUnitKn : detailModalActivity.priceUnit}
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/explore?destination=${detailModalActivity.destination}`}
                  className="px-4 py-2.5 rounded-xl bg-[#F4F1EA] hover:bg-[#EAE5D9] text-[#173D32] text-xs font-bold transition-all"
                >
                  {isKn ? "ವಾಸ್ತವ್ಯಗಳು ಹುಡುಕಿ" : "Find Stays"}
                </Link>

                <button
                  type="button"
                  onClick={() => setIsEnquiryDrawerOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#173D32] hover:bg-[#244D3E] text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  {isKn ? "ವಿಚಾರಣೆ ಸಲ್ಲಿಸಿ" : "Enquire & Book"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. INQUIRY / RESERVATION MODAL */}
      {/* ======================================================== */}
      {isEnquiryDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-in fade-in">
          <div
            className="bg-[#FCFAF7] rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-[#D8DFD9] relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => {
                setIsEnquiryDrawerOpen(false);
                setDetailModalActivity(null);
              }}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-stone-200/80 text-[#596A61] hover:text-[#173D32] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="space-y-1 mb-5">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#173D32] bg-[#E8EFEA] px-2.5 py-0.5 rounded-full inline-block">
                {isKn ? "ಚಟುವಟಿಕೆ ಕಾಯ್ದಿರಿಸುವಿಕೆ" : "Activity Booking"}
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-black text-[#173D32]">
                {detailModalActivity
                  ? (isKn ? detailModalActivity.titleKn : detailModalActivity.title)
                  : (isKn ? "ಚಟುವಟಿಕೆ ವಿಚಾರಣೆ" : "Activity Experience Inquiry")}
              </h3>
            </div>

            {/* Form */}
            <form onSubmit={handleEnquirySubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                    {isKn ? "ನಿಮ್ಮ ಹೆಸರು *" : "Your Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={enquiryName}
                    onChange={(e) => setEnquiryName(e.target.value)}
                    placeholder={isKn ? "ಉದಾಹರಣೆಗೆ: ರಮೇಶ್ ಹೆಗಡೆ" : "e.g. Ramesh Hegde"}
                    className="w-full px-3 py-2 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                    {isKn ? "ಮೊಬೈಲ್ / ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆ *" : "Phone / WhatsApp *"}
                  </label>
                  <input
                    type="tel"
                    required
                    value={enquiryPhone}
                    onChange={(e) => setEnquiryPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                    {isKn ? "ಪ್ರವಾಸ ವರ್ಗ *" : "Travel Party *"}
                  </label>
                  <select
                    value={enquiryParty}
                    onChange={(e) => setEnquiryParty(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                  >
                    <option value="single">{isKn ? "ಏಕಾಂಗಿ (Solo)" : "Solo Explorer"}</option>
                    <option value="couple">{isKn ? "ಜೋಡಿಗಳಿಗೆ (Couples)" : "Couples Romance"}</option>
                    <option value="group">{isKn ? "ಸ್ನೇಹಿತರ ಗುಂಪು (Group)" : "Friends Squad"}</option>
                    <option value="family">{isKn ? "ಕುಟುಂಬ ಸಮೇತ (Family)" : "Family & Kids"}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                    {isKn ? "ಪ್ರವಾಸಿಗರ ಸಂಖ್ಯೆ" : "Number of Guests"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={enquiryGuests}
                    onChange={(e) => setEnquiryGuests(parseInt(e.target.value, 10) || 1)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                  {isKn ? "ದಿನಾಂಕ" : "Preferred Date"}
                </label>
                <input
                  type="date"
                  value={enquiryDate}
                  onChange={(e) => setEnquiryDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                  {isKn ? "ವಿಶೇಷ ವಿನಂತಿಗಳು" : "Special Requests"}
                </label>
                <textarea
                  rows={2}
                  value={enquiryNotes}
                  onChange={(e) => setEnquiryNotes(e.target.value)}
                  placeholder={isKn ? "ಮಕ್ಕಳ ವಯಸ್ಸು, ಊಟದ ಆದ್ಯತೆ ಅಥವಾ ಮುಂಜಾನೆಯ ಸಮಯದ ಬಗ್ಗೆ ಬರೆಯಿರಿ..." : "Specific timings, elder/kid needs, dietary preferences..."}
                  className="w-full px-3 py-2 rounded-xl border border-[#D8DFD9] bg-white text-xs font-normal focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#173D32] hover:bg-[#244D3E] text-white text-xs font-extrabold uppercase tracking-widest shadow-lg transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#65E6B5]" />
                  <span>{isKn ? "ವಿಚಾರಣೆ ಸಲ್ಲಿಸಿ" : "Submit Activity Booking"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
