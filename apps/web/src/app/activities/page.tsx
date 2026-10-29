"use client";

import React, { useState } from "react";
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
  Waves,
  Trees,
  Sun,
  Anchor,
  Coffee,
  X,
  Send,
  Calendar,
  Check,
  ChevronRight,
  Info,
  DollarSign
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
  tagColor: string;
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
  image: string;
  bestTime: string;
  bestTimeKn: string;
}

const ACTIVITIES_DATA: Activity[] = [
  // ==========================================
  // 1. SINGLE / SOLO TRAVELERS
  // ==========================================
  {
    id: "act-solo-1",
    title: "Mindful Dawn Forest Bathing & Hornbill Canopy Hideout",
    titleKn: "ಮುಂಜಾನೆಯ ಅರಣ್ಯ ಧ್ಯಾನ ಮತ್ತು ಮಲಬಾರ್ ಹಾರ್ನ್‌ಬಿಲ್ ವೀಕ್ಷಣೆ",
    destination: "dandeli",
    destinationName: "Dandeli & Joida Border",
    destinationNameKn: "ದಾಂಡೇಲಿ ಮತ್ತು ಜೋಯಿಡಾ ಗಡಿ",
    tribe: "single",
    tribeLabel: "Single / Solo Explorer",
    tribeLabelKn: "ಏಕಾಂಗಿ ಪ್ರವಾಸಿಗರಿಗೆ",
    tagColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    ageRecommendation: "Ages 16+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೬+",
    groupSize: "1 traveler (solo-friendly)",
    groupSizeKn: "೧ ಪ್ರವಾಸಿ (ಏಕಾಂಗಿ)",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Calm & Mindful",
    intensityKn: "ಶಾಂತ ಮತ್ತು ಧ್ಯಾನಸ್ಥ",
    pricePerPerson: 650,
    priceUnit: "per solo explorer",
    priceUnitKn: "ಪ್ರತಿ ಪ್ರವಾಸಿಗೆ",
    badge: "Solo Solitude",
    badgeKn: "ಏಕಾಂತ ನಿಸರ್ಗ ಧ್ಯಾನ",
    description: "Immerse yourself in unbroken silence. Sit beneath centuries-old teak and wild fig canopies as morning mist dissipates, tracking Great Hornbills and listening to sensory forest acoustics.",
    descriptionKn: "ಸಂಪೂರ್ಣ ಪ್ರಶಾಂತತೆಯಲ್ಲಿ ಮೈಮರೆಯಿರಿ. ಮುಂಜಾನೆಯ ಮಂಜಿನ ನಡುವೆ ಶತಮಾನಗಳ ಹಳೆಯ ಹೆಮ್ಮರಗಳ ನೆರಳಿನಲ್ಲಿ ಕುಳಿತು, ಹಾರ್ನ್‌ಬಿಲ್ ಹಕ್ಕಿಗಳ ಗಾನ ಮತ್ತು ಅರಣ್ಯದ ನಾದವನ್ನು ಆಸ್ವಾದಿಸಿ.",
    whatsIncluded: ["Local forest naturalist escort", "Binocular loan", "Herbal forest decoction tea", "Quiet hideout access"],
    whatsIncludedKn: ["ಸ್ಥಳೀಯ ಅರಣ್ಯ ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ", "ಬೈನಾಕ್ಯುಲರ್ ಸೌಲಭ್ಯ", "ಮಲೆನಾಡಿನ ಗಿಡಮೂಲಿಕೆ ಕಷಾಯ", "ಏಕಾಂತ ವೀಕ್ಷಣಾ ತಾಣ"],
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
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
    tribeLabel: "Single / Solo Explorer",
    tribeLabelKn: "ಏಕಾಂಗಿ ಪ್ರವಾಸಿಗರಿಗೆ",
    tagColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    ageRecommendation: "Ages 14+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೪+",
    groupSize: "Solo paddler",
    groupSizeKn: "ಏಕಾಂಗಿ ನಾವಿಕ",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Peaceful Glide",
    intensityKn: "ಶಾಂತ ಮತ್ತು ನಿಶ್ಚಲ",
    pricePerPerson: 750,
    priceUnit: "per solo kayak",
    priceUnitKn: "ಪ್ರತಿ ಕಯಾಕ್‌ಗೆ",
    badge: "Mirror Waters",
    badgeKn: "ಸ್ಫಟಿಕ ಜಲರಾಶಿ",
    description: "Paddle your own single sit-on-top kayak through mirror-calm inlets surrounded by uninhabited jungle isles. No engines, zero wakes—pure personal rhythm with nature.",
    descriptionKn: "ಕನ್ನಡಿಯಂತೆ ಶಾಂತವಾಗಿರುವ ಸೂಪಾ ಹಿನ್ನೀರಿನಲ್ಲಿ ನಿಮ್ಮದೇ ಕಯಾಕ್‌ನಲ್ಲಿ ಏಕಾಂಗಿ ಪಯಣ. ಮೋಟಾರ್ ಶಬ್ದವಿಲ್ಲದೆ ಬೆಟ್ಟಗಳ ಮಂಜಿನ ನಡುವೆ ನಿಸರ್ಗದೊಂದಿಗೆ ಒಂದಾಗಿ.",
    whatsIncluded: ["Single touring kayak & paddle", "CE-certified life vest", "Waterproof drybag loan", "Safety boat escort on stand-by"],
    whatsIncludedKn: ["ಸುರಕ್ಷಿತ ಸಿಂಗಲ್ ಕಯಾಕ್ & ಹುಟ್ಟು", "ಪ್ರಮಾಣೀಕೃತ ಲೈಫ್ ಜಾಕೆಟ್", "ವಾಟರ್‌ಪ್ರೂಫ್ ಬ್ಯಾಗ್", "ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶಕರ ಸಾಂಗತ್ಯ"],
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80",
    bestTime: "6:30 AM Sunrise",
    bestTimeKn: "ಸೂರ್ಯೋದಯ ಬೆಳಿಗ್ಗೆ ೬:೩೦"
  },
  {
    id: "act-solo-3",
    title: "Castlerock Heritage Mist & Old Railway Canopy Trail",
    titleKn: "ಕ್ಯಾಸಲ್‌ರಾಕ್ ಹಳೆಯ ರೈಲ್ವೆ ಮಾರ್ಗದ ಮಂಜಿನ ನಡಿಗೆ",
    destination: "joida",
    destinationName: "Castlerock / Joida",
    destinationNameKn: "ಕ್ಯಾಸಲ್‌ರಾಕ್ / ಜೋಯಿಡಾ",
    tribe: "single",
    tribeLabel: "Single / Solo Explorer",
    tribeLabelKn: "ಏಕಾಂಗಿ ಪ್ರವಾಸಿಗರಿಗೆ",
    tagColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    ageRecommendation: "Ages 16+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೬+",
    groupSize: "Solo trekker",
    groupSizeKn: "ಏಕಾಂಗಿ ಚಾರಣಿಗ",
    duration: "3.5 Hours",
    durationKn: "೩.೫ ಗಂಟೆಗಳು",
    intensity: "Moderate Scenic Walk",
    intensityKn: "ಮಧ್ಯಮ ಶ್ರೇಣಿಯ ಚಾರಣ",
    pricePerPerson: 550,
    priceUnit: "per solo trekker",
    priceUnitKn: "ಪ್ರತಿ ಚಾರಣಿಗನಿಗೆ",
    badge: "Hidden Heritage",
    badgeKn: "ಪುರಾತನ ಅರಣ್ಯ ಹಾದಿ",
    description: "Trek along moss-covered historical stone railway culverts and virgin rainforest streams alongside a local elder tracker. Perfect for deep introspection and botanical photography.",
    descriptionKn: "ದಟ್ಟ ಮಳೆಕಾಡಿನ ನಡುವಿನ ಹಳೆಯ ಬ್ರಿಟಿಷ್-ಗೋವಾ ಗಡಿಯ ಪಾರಂಪರಿಕ ಕಲ್ಲಿನ ಸೇತುವೆಗಳ ಮೇಲೆ ಚಾರಣ. ಛಾಯಾಗ್ರಹಣ ಮತ್ತು ಪ್ರಶಾಂತ ನಿಸರ್ಗ ನಡಿಗೆಗೆ ಅದ್ಭುತ ಆಯ್ಕೆ.",
    whatsIncluded: ["Elder village tracker", "Walking stick & leech socks", "Wild honey lemon water", "Historical route stories"],
    whatsIncludedKn: ["ಸ್ಥಳೀಯ ಹಿರಿಯ ಅರಣ್ಯ ಮಾರ್ಗದರ್ಶಿ", "ನಡಿಗೆ ಕೋಲು ಮತ್ತು ಕಾಲುಚೀಲ", "ಕಾಡು ಜೇನುತುಪ್ಪ-ನಿಂಬೆ ನೀರು", "ಐತಿಹಾಸಿಕ ಕಥೆಗಳು"],
    image: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80",
    bestTime: "7:00 AM Morning",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೭:೦೦"
  },

  // ==========================================
  // 2. COUPLES & ROMANCE
  // ==========================================
  {
    id: "act-couple-1",
    title: "Twilight Ocean Cliffside Walk & Golden Hour Coves",
    titleKn: "ಗೋಕರ್ಣ ಬಂಡೆಗಳ ಮೇಲಿನ ಸಂಜೆಯ ಸೂರ್ಯಾಸ್ತ ನಡಿಗೆ",
    destination: "gokarna",
    destinationName: "Gokarna",
    destinationNameKn: "ಗೋಕರ್ಣ",
    tribe: "couple",
    tribeLabel: "Couples & Romantic",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    tagColor: "bg-rose-100 text-rose-800 border-rose-300",
    ageRecommendation: "Adults (Couples)",
    ageRecommendationKn: "ವಯಸ್ಕ ಜೋಡಿಗಳು",
    groupSize: "Private for 2 guests",
    groupSizeKn: "೨ ಅತಿಥಿಗಳಿಗೆ ಖಾಸಗಿ",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Scenic & Intimate",
    intensityKn: "ಪ್ರಶಾಂತ & ಸುಂದರ",
    pricePerPerson: 850,
    priceUnit: "per couple",
    priceUnitKn: "ಪ್ರತಿ ಜೋಡಿಗೆ",
    badge: "Golden Hour Escape",
    badgeKn: "ಸೂರ್ಯಾಸ್ತ ಪ್ರೇಮ ಪಯಣ",
    description: "A private guided stroll across laterite headlands connecting Kudle, Half Moon, and secluded Paradise Beach. Conclude with fresh tender coconut water watching the sun melt into the Arabian Sea.",
    descriptionKn: "ಕುಡ್ಲೆ ಮತ್ತು ಓಂ ಬೀಚ್ ನಡುವಿನ ಎತ್ತರದ ಕೆಂಪು ಬಂಡೆಗಳ ಮೇಲೆ ಸಂಜೆಯ ನಡಿಗೆ. ಅರಬ್ಬೀ ಸಮುದ್ರದಲ್ಲಿ ಸೂರ್ಯ ಮುಳುಗುವ ಹೊಂಬಣ್ಣದ ನೋಟವನ್ನು ತಾಜಾ ಎಳನೀರಿನೊಂದಿಗೆ ಸವಿಯಿರಿ.",
    whatsIncluded: ["Private romantic trail guide", "Two fresh tender coconuts", "Secret sunset viewing perch", "Handmade seashell keepsake"],
    whatsIncludedKn: ["ಖಾಸಗಿ ಪ್ರೇಕ್ಷಣೀಯ ಮಾರ್ಗದರ್ಶಿ", "ತಾಜಾ ಎಳನೀರು", "ರಹಸ್ಯ ಸೂರ್ಯಾಸ್ತ ವೀಕ್ಷಣಾ ತಾಣ", "ನೆನಪಿನ ಸಮುದ್ರ ಚಿಪ್ಪು ಉಡುಗೊರೆ"],
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    bestTime: "4:30 PM Sunset",
    bestTimeKn: "ಸಂಜೆ ೪:೩೦ ಸೂರ್ಯಾಸ್ತ"
  },
  {
    id: "act-couple-2",
    title: "Private Starlit Riverside Campfire & Woodfire Barbecue",
    titleKn: "ಕಾಳಿ ನದಿಯ ತೀರದಲ್ಲಿ ನಕ್ಷತ್ರಗಳ ಬೆಳಕಿನಲ್ಲಿ ಖಾಸಗಿ ಕ್ಯಾಂಪ್‌ಫೈರ್",
    destination: "joida",
    destinationName: "Joida Heartland",
    destinationNameKn: "ಜೋಯಿಡಾ",
    tribe: "couple",
    tribeLabel: "Couples & Romantic",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    tagColor: "bg-rose-100 text-rose-800 border-rose-300",
    ageRecommendation: "Adults (Couples)",
    ageRecommendationKn: "ವಯಸ್ಕ ಜೋಡಿಗಳು",
    groupSize: "Private for 2 guests",
    groupSizeKn: "೨ ಅತಿಥಿಗಳಿಗೆ ಖಾಸಗಿ",
    duration: "3 Hours",
    durationKn: "೩ ಗಂಟೆಗಳು",
    intensity: "Relaxed Luxury",
    intensityKn: "ಐಷಾರಾಮಿ ವಿಶ್ರಾಂತಿ",
    pricePerPerson: 1400,
    priceUnit: "per couple",
    priceUnitKn: "ಪ್ರತಿ ಜೋಡಿಗೆ",
    badge: "Under The Stars",
    badgeKn: "ತಾರಾಲೋಕದ ಸಂಜೆ",
    description: "Cozy riverside seating with crackling fragrant teak wood embers. Enjoy marinated local plantation skewers, acoustic water music, and an unpolluted Milky Way stargazing canopy.",
    descriptionKn: "ಕಾಳಿ ನದಿಯ ತೀರದಲ್ಲಿ ತೇಗದ ಮರದ ಸುವಾಸನೆಯ ಕೆಂಡದ ಬೆಂಕಿ. ಸ್ಥಳೀಯ ಮಸಾಲೆ ಭಕ್ಷ್ಯಗಳು, ನದಿಯ ತಂಪು ತಂಗಾಳಿ ಮತ್ತು ನಕ್ಷತ್ರ ತುಂಬಿದ ಮುಕ್ತ ಆಕಾಶದ ಅಡಿಯಲ್ಲಿ ಸುಮಧುರ ಸಂಜೆ.",
    whatsIncluded: ["Private teak woodfire hearth", "Fresh grilled local skewers & bread", "Herbal spiced mocktail for two", "Stargazing star map guide"],
    whatsIncludedKn: ["ಖಾಸಗಿ ನದಿತೀರದ ಕ್ಯಾಂಪ್‌ಫೈರ್", "ಕಟ್ಟಿಗೆ ಒಲೆಯ ಊಟ ಮತ್ತು ತಿನಿಸುಗಳು", "ತಾಜಾ ಗಿಡಮೂಲಿಕೆ ಪಾನೀಯ", "ನಕ್ಷತ್ರ ವೀಕ್ಷಣಾ ಗೈಡ್"],
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    bestTime: "7:00 PM Starlight",
    bestTimeKn: "ರಾತ್ರಿ ೭:೦೦ ತಾರಾ ರಾತ್ರಿ"
  },
  {
    id: "act-couple-3",
    title: "Silent Mangrove Estuary Cruise & Dolphin Watch",
    titleKn: "ಕಾರವಾರದ ಶಾಂತ ಅಳಿವೆ ಜಲವಿಹಾರ & ಡಾಲ್ಫಿನ್ ದರ್ಶನ",
    destination: "karwar",
    destinationName: "Karwar Bay",
    destinationNameKn: "ಕಾರವಾರ ಕೊಲ್ಲಿ",
    tribe: "couple",
    tribeLabel: "Couples & Romantic",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    tagColor: "bg-rose-100 text-rose-800 border-rose-300",
    ageRecommendation: "All Couples",
    ageRecommendationKn: "ಎಲ್ಲಾ ಜೋಡಿಗಳು",
    groupSize: "Private wooden boat for 2",
    groupSizeKn: "೨ ಜನರಿಗೆ ಖಾಸಗಿ ದೋಣಿ",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Gentle Cruise",
    intensityKn: "ಮೃದು ಜಲವಿಹಾರ",
    pricePerPerson: 1600,
    priceUnit: "per couple boat",
    priceUnitKn: "ಪ್ರತಿ ಜೋಡಿಯ ದೋಣಿಗೆ",
    badge: "Quiet Romance",
    badgeKn: "ಶಾಂತ ಪ್ರಣಯ ನೌಕೆ",
    description: "Drift along the emerald waterways where Kali River empties into the Arabian Sea. Watch sea eagles wheel overhead and spot wild humpback dolphins surfacing in golden evening light.",
    descriptionKn: "ಕಾಳಿ ನದಿಯು ಅರಬ್ಬೀ ಸಮುದ್ರವನ್ನು ಸೇರುವ ಅಳಿವೆಯಲ್ಲಿ ಹಸಿರು ಮ್ಯಾಂಗ್ರೋವ್ ಕಾಡುಗಳ ನಡುವೆ ಖಾಸಗಿ ದೋಣಿ ಪಯಣ. ಸೂರ್ಯಾಸ್ತದ ಬೆಳಕಿನಲ್ಲಿ ಆಟವಾಡುವ ಡಾಲ್ಫಿನ್‌ಗಳ ನಯನ ಮನೋಹರ ನೋಟ.",
    whatsIncluded: ["Private traditional wooden boat", "Expert local boatman", "Fresh seasonal fruit basket", "Lifejackets & sun parasols"],
    whatsIncludedKn: ["ಖಾಸಗಿ ಪಾರಂಪರಿಕ ಮರದ ದೋಣಿ", "ಸ್ಥಳೀಯ ಅನುಭವಿ ನಾವಿಕ", "ತಾಜಾ ಹಣ್ಣುಗಳ ಬುಟ್ಟಿ", "ಲೈಫ್ ಜಾಕೆಟ್ ಮತ್ತು ಛತ್ರಿ"],
    image: "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=1200&q=80",
    bestTime: "4:00 PM Golden Light",
    bestTimeKn: "ಸಂಜೆ ೪:೦೦ ಸುವರ್ಣ ಸಂಜೆ"
  },

  // ==========================================
  // 3. GROUP OF FRIENDS / SQUADS
  // ==========================================
  {
    id: "act-group-1",
    title: "White Water Rafting Grade III on the Roaring Kali",
    titleKn: "ಕಾಳಿ ನದಿಯಲ್ಲಿ ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್ ಗ್ರೇಡ್ ೩ ಸಾಹಸ",
    destination: "dandeli",
    destinationName: "Dandeli Rapids",
    destinationNameKn: "ದಾಂಡೇಲಿ",
    tribe: "group",
    tribeLabel: "Group / Friends Squad",
    tribeLabelKn: "ಸ್ನೇಹಿತರ ಗುಂಪಿಗೆ",
    tagColor: "bg-amber-100 text-amber-900 border-amber-300",
    ageRecommendation: "Ages 14+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೪+",
    groupSize: "4 to 8 adventurers per raft",
    groupSizeKn: "೪ ರಿಂದ ೮ ಜನರ ಗುಂಪು",
    duration: "3.5 Hours",
    durationKn: "೩.೫ ಗಂಟೆಗಳು",
    intensity: "High Energy & Adrenaline",
    intensityKn: "ಹೆಚ್ಚಿನ ಸಾಹಸ ಶಕ್ತಿ",
    pricePerPerson: 1350,
    priceUnit: "per person",
    priceUnitKn: "ಪ್ರತಿ ವ್ಯಕ್ತಿಗೆ",
    badge: "Ultimate Squad Rush",
    badgeKn: "ಸ್ನೇಹಿತರ ಸಾಹಸ ಶ್ರೇಷ್ಠ",
    description: "Navigate 9 kilometers of churning Class 3 rapids (Stanley's Eye, Virgin Falls). Stop at a calm natural river pool for cliff jumping and group body-surfing in certified gear.",
    descriptionKn: "೯ ಕಿಲೋಮೀಟರ್ ಉದ್ದದ ಭೋರ್ಗರೆಯುವ ಕಾಳಿ ನದಿಯ ಅಲೆಗಳಲ್ಲಿ ರಾಫ್ಟಿಂಗ್. ನೈಸರ್ಗಿಕ ಸುಳಿಯಲ್ಲಿ ಜಲಕ್ರೀಡೆ ಮತ್ತು ನದಿಯ ಬಂಡೆಯಿಂದ ನೀರಿನೊಳಗೆ ಜಿಗಿಯುವ ರೋಮಾಂಚನ.",
    whatsIncluded: ["High-spec self-bailing raft", "Helmets, paddles & CE lifejackets", "Certified river rescue instructor", "Post-rafting hot ginger tea"],
    whatsIncludedKn: ["ಸುರಕ್ಷಿತ ರಾಫ್ಟ್ ಮತ್ತು ಸಲಕರಣೆಗಳು", "ಹೆಲ್ಮೆಟ್ ಮತ್ತು ಲೈಫ್ ಜಾಕೆಟ್", "ಪ್ರಮಾಣೀಕೃತ ನದಿ ರಕ್ಷಣಾ ನಾಯಕ", "ಸಾಹಸದ ನಂತರ ಬಿಸಿ ಶುಂಠಿ ಚಹಾ"],
    image: "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80",
    bestTime: "9:00 AM Dam Discharge",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೦೦ (ನೀರು ಬಿಡುವ ಸಮಯ)"
  },
  {
    id: "act-group-2",
    title: "Deep Jungle 4x4 Off-Road Safari & Night Watch",
    titleKn: "ದಟ್ಟ ಅರಣ್ಯ ೪x೪ ಜೀಪ್ ಸಫಾರಿ ಮತ್ತು ರಾತ್ರಿ ವನ್ಯಜೀವಿ ವೀಕ್ಷಣೆ",
    destination: "dandeli",
    destinationName: "Anshi Tiger Reserve Outer Belt",
    destinationNameKn: "ಅಣಶಿ ಸಂರಕ್ಷಿತ ವಲಯ",
    tribe: "group",
    tribeLabel: "Group / Friends Squad",
    tribeLabelKn: "ಸ್ನೇಹಿತರ ಗುಂಪಿಗೆ",
    tagColor: "bg-amber-100 text-amber-900 border-amber-300",
    ageRecommendation: "Ages 12+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೨+",
    groupSize: "Up to 6 friends per 4x4",
    groupSizeKn: "೬ ಜನರ ಗುಂಪು",
    duration: "3 Hours",
    durationKn: "೩ ಗಂಟೆಗಳು",
    intensity: "Rugged Adventure",
    intensityKn: "ರೋಮಾಂಚಕ ಜೀಪ್ ಪಯಣ",
    pricePerPerson: 2400,
    priceUnit: "per vehicle (up to 6)",
    priceUnitKn: "ಪ್ರತಿ ವಾಹನಕ್ಕೆ (೬ ಜನ)",
    badge: "Night Trail",
    badgeKn: "ರಾತ್ರಿ ಸಫಾರಿ ಸಾಹಸ",
    description: "Climb into an open-air 4x4 expedition vehicle with high-power searchlights. Navigate rugged logging tracks tracking Indian gaur, civet cats, barking deer, and nightjars.",
    descriptionKn: "ತೆರೆದ ೪x೪ ಜೀಪ್‌ನಲ್ಲಿ ಶಕ್ತಿಶಾಲಿ ಸರ್ಚ್‌ಲೈಟ್‌ಗಳೊಂದಿಗೆ ಕಾಡಿನ ಮಣ್ಣಿನ ಹಾದಿಯಲ್ಲಿ ಸವಾರಿ. ಕಾಡುಕೋಣ, ಕತ್ತೆಕಿರುಬ, ಜಿಂಕೆ ಮತ್ತು ಅಪರೂಪದ ರಾತ್ರಿ ಜೀವಿಗಳ ದರ್ಶನ.",
    whatsIncluded: ["Open-top 4x4 expedition vehicle", "Permitted forest department driver", "High-beam wildlife searchlights", "Forest entry toll permits"],
    whatsIncludedKn: ["ತೆರೆದ ೪x೪ ಜೀಪ್ ಸೌಲಭ್ಯ", "ಅರಣ್ಯ ಇಲಾಖೆಯ ಚಾಲಕ ಮಾರ್ಗದರ್ಶಿ", "ಶಕ್ತಿಶಾಲಿ ನೈಟ್ ಸರ್ಚ್‌ಲೈಟ್", "ಅರಣ್ಯ ಪ್ರವೇಶ ಪರವಾನಗಿ"],
    image: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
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
    tribeLabel: "Group / Friends Squad",
    tribeLabelKn: "ಸ್ನೇಹಿತರ ಗುಂಪಿಗೆ",
    tagColor: "bg-amber-100 text-amber-900 border-amber-300",
    ageRecommendation: "Ages 12+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೨+",
    groupSize: "Groups of 4 to 12",
    groupSizeKn: "೪ ರಿಂದ ೧೨ ಜನರ ಗುಂಪು",
    duration: "4.5 Hours",
    durationKn: "೪.೫ ಗಂಟೆಗಳು",
    intensity: "Active Ocean Expedition",
    intensityKn: "ಸಾಗರ ಸಾಹಸ ಚಟುವಟಿಕೆ",
    pricePerPerson: 1100,
    priceUnit: "per person in squad",
    priceUnitKn: "ಪ್ರತಿ ವ್ಯಕ್ತಿಗೆ",
    badge: "Private Island Squad",
    badgeKn: "ಖಾಸಗಿ ದ್ವೀಪ ಸಾಹಸ",
    description: "Charter a wooden boat for your crew to the tortoise-shaped island. Snorkel over coral reefs with green sea turtles, then trek together up to the historic hilltop fortress shrine.",
    descriptionKn: "ಸ್ನೇಹಿತರ ಗುಂಪಿಗೆ ಮೀಸಲಾದ ದೋಣಿಯಲ್ಲಿ ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪಕ್ಕೆ ಪಯಣ. ಹವಳದ ತೀರದಲ್ಲಿ ಕಡಲಾಮೆಗಳೊಂದಿಗೆ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮಾಡಿ, ೩೦೦ ವರ್ಷ ಹಳೆಯ ಶಿಖರದ ಕೋಟೆಗೆ ಚಾರಣ ಮಾಡಿ.",
    whatsIncluded: ["Return wooden boat charter", "Snorkel masks, snorkels & fins", "Certified divemaster safety guide", "Island entry fee & tea"],
    whatsIncludedKn: ["ದ್ವೀಪಕ್ಕೆ ದೋಣಿ ಪಯಣ", "ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮಾಸ್ಕ್ ಮತ್ತು ಫಿನ್ಸ್", "ಪ್ರಮಾಣೀಕೃತ ಡೈವ್ ಮಾಸ್ಟರ್", "ದ್ವೀಪ ಪ್ರವೇಶ ಶುಲ್ಕ ಮತ್ತು ಚಹಾ"],
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
    bestTime: "9:00 AM Morning",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೦೦"
  },

  // ==========================================
  // 4. FAMILY WITH KIDS & ELDERS
  // ==========================================
  {
    id: "act-family-1",
    title: "Traditional Bamboo Coracle Boat Safari & River Fish Feeding",
    titleKn: "ಪಾರಂಪರಿಕ ಬಿದಿರಿನ ಹರಿಗೋಲು (ಕೋರಕಲ್) ಜಲವಿಹಾರ & ಮೀನುಗಳಿಗೆ ಆಹಾರ",
    destination: "joida",
    destinationName: "Kali Riverbank • Joida",
    destinationNameKn: "ಕಾಳಿ ನದಿತೀರ • ಜೋಯಿಡಾ",
    tribe: "family",
    tribeLabel: "Family with Kids & Elders",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ (ಮಕ್ಕಳು & ಹಿರಿಯರು)",
    tagColor: "bg-blue-100 text-blue-900 border-blue-300",
    ageRecommendation: "All Ages (4 to 80)",
    ageRecommendationKn: "ಎಲ್ಲಾ ವಯೋಮಾನದವರು (೪-೮೦)",
    groupSize: "Ideal for 3 to 6 family members",
    groupSizeKn: "೩ ರಿಂದ ೬ ಸದಸ್ಯರ ಕುಟುಂಬ",
    duration: "1.5 Hours",
    durationKn: "೧.೫ ಗಂಟೆಗಳು",
    intensity: "Gentle & Safe",
    intensityKn: "ಸಂಪೂರ್ಣ ಸುರಕ್ಷಿತ & ಶಾಂತ",
    pricePerPerson: 450,
    priceUnit: "per person (kids under 5 free)",
    priceUnitKn: "ಪ್ರತಿ ವ್ಯಕ್ತಿಗೆ (೫ ವರ್ಷದೊಳಗಿನ ಮಕ್ಕಳಿಗೆ ಉಚಿತ)",
    badge: "All Generations",
    badgeKn: "ಮಕ್ಕಳು & ಹಿರಿಯರ ಮೆಚ್ಚಿನ",
    description: "Step into round, woven bamboo coracle boats cushioned with river mats. Glide on ultra-calm shallows, spot kingfishers, and let children feed hundreds of river carp right from their palms.",
    descriptionKn: "ಸಾಂಪ್ರದಾಯಿಕ ಬಿದಿರಿನ ಹರಿಗೋಲಿನಲ್ಲಿ ಶಾಂತ ನದಿ ವಿಹಾರ. ಮಕ್ಕಳು ನದಿಯ ಮೀನುಗಳಿಗೆ ಕೈಯಿಂದ ಆಹಾರ ನೀಡುವ ಮೋಜು, ಮತ್ತು ಹಿರಿಯರಿಗೆ ಆರಾಮದಾಯಕ, ಸುರಕ್ಷಿತ ಜಲ ಪಯಣ.",
    whatsIncluded: ["Comfortable woven coracle boat", "Child & adult size safety lifejackets", "Eco fish feed pellets for kids", "Experienced village boatman"],
    whatsIncludedKn: ["ಆರಾಮದಾಯಕ ಬಿದಿರಿನ ಹರಿಗೋಲು", "ಮಕ್ಕಳು ಮತ್ತು ಹಿರಿಯರ ಲೈಫ್ ಜಾಕೆಟ್", "ಮೀನುಗಳಿಗೆ ನೀಡುವ ಆಹಾರ", "ಅನುಭವಿ ಸ್ಥಳೀಯ ನಾವಿಕ"],
    image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1200&q=80",
    bestTime: "9:30 AM or 4:00 PM",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೩೦ ಅಥವಾ ಸಂಜೆ ೪:೦೦"
  },
  {
    id: "act-family-2",
    title: "Generational Spice Harvest & Plantain Leaf Woodfire Feast",
    titleKn: "ಪಾರಂಪರಿಕ ಸಾಂಬಾರ ತೋಟದ ಕೊಯ್ಲು & ಬಾಳೆಎಲೆ ಕಟ್ಟಿಗೆ ಒಲೆ ಊಟ",
    destination: "joida",
    destinationName: "Castlerock Foothills",
    destinationNameKn: "ಜೋಯಿಡಾ ತೋಟ",
    tribe: "family",
    tribeLabel: "Family with Kids & Elders",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ (ಮಕ್ಕಳು & ಹಿರಿಯರು)",
    tagColor: "bg-blue-100 text-blue-900 border-blue-300",
    ageRecommendation: "All Generations (5 to 85)",
    ageRecommendationKn: "ಎಲ್ಲಾ ವಯೋಮಾನದವರು (೫-೮೫)",
    groupSize: "Family groups of all sizes",
    groupSizeKn: "ಎಲ್ಲಾ ಗಾತ್ರದ ಕುಟುಂಬಗಳು",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Leisure Garden Stroll",
    intensityKn: "ಆಹ್ಲಾದಕರ ತೋಟದ ನಡಿಗೆ",
    pricePerPerson: 650,
    priceUnit: "includes full lunch & sampler",
    priceUnitKn: "ಸಂಪೂರ್ಣ ಊಟ ಮತ್ತು ಸಾಂಬಾರ ಗಿಫ್ಟ್ ಸೇರಿದೆ",
    badge: "Farm To Fork",
    badgeKn: "ತೋಟದಿಂದ ನೇರ ಊಟ",
    description: "Walk alongside 3rd-generation estate elders. Children crush fragrant green cardamom pods and peel fresh nutmeg, followed by a warm traditional woodfire meal served on fresh plantain leaves.",
    descriptionKn: "ಕುಟುಂಬದ ಹಿರಿಯರೊಂದಿಗೆ ತೋಟದಲ್ಲಿ ನಡಿಗೆ. ಮಕ್ಕಳು ಏಲಕ್ಕಿ, ಕಾಳುಮೆಣಸು ಮತ್ತು ದಾಲ್ಚಿನ್ನಿ ಪರಿಮಳ ಅರಿಯುವ ಸಂಭ್ರಮ. ನಂತರ ನೈಜ ಬಾಳೆಎಲೆಯಲ್ಲಿ ಕಟ್ಟಿಗೆ ಒಲೆಯ ಸಾಂಪ್ರದಾಯಿಕ ಮಲೆನಾಡು ಊಟ.",
    whatsIncluded: ["Guided plantation walk by host family", "Multi-course woodfire vegetarian/local feast", "Fresh coconut water welcome drink", "Take-home organic spice pouch"],
    whatsIncludedKn: ["ಕುಟುಂಬದ ಹಿರಿಯರಿಂದ ತೋಟದ ನಡಿಗೆ", "ಸಾಂಪ್ರದಾಯಿಕ ಮಲೆನಾಡು ಭೋಜನ", "ತಾಜಾ ಎಳನೀರು ಸ್ವಾಗತ ಪಾನೀಯ", "ಮನೆಗೆ ಕೊಂಡೊಯ್ಯಲು ಸಾವಯವ ಸಾಂಬಾರ ಚೀಲ"],
    image: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
    bestTime: "11:00 AM (Leads into lunch)",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೧೧:೦೦ (ಊಟದ ಸಮಯ)"
  },
  {
    id: "act-family-3",
    title: "Village Pottery & Wheel Clay Craft with Rural Artisans",
    titleKn: "ಗ್ರಾಮೀಣ ಕುಂಬಾರರೊಂದಿಗೆ ಮಣ್ಣಿನ ಮಡಕೆ ಕಲೆ & ಕಾರ್ಯಾಗಾರ",
    destination: "dandeli",
    destinationName: "Uttara Kannada Artisan Village",
    destinationNameKn: "ಉತ್ತರ ಕನ್ನಡ ಕುಶಲಕರ್ಮಿ ಗ್ರಾಮ",
    tribe: "family",
    tribeLabel: "Family with Kids & Elders",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ (ಮಕ್ಕಳು & ಹಿರಿಯರು)",
    tagColor: "bg-blue-100 text-blue-900 border-blue-300",
    ageRecommendation: "Kids & Families (Ages 3+)",
    ageRecommendationKn: "ಮಕ್ಕಳು & ಕುಟುಂಬ (೩+ ವಯಸ್ಸು)",
    groupSize: "Families (up to 8)",
    groupSizeKn: "ಕುಟುಂಬ (೮ ಜನರವರೆಗೆ)",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Creative & Relaxed",
    intensityKn: "ಸೃಜನಶೀಲ ಮತ್ತು ಆನಂದದಾಯಕ",
    pricePerPerson: 400,
    priceUnit: "per participant",
    priceUnitKn: "ಪ್ರತಿ ಭಾಗವಹಿಸುವವರಿಗೆ",
    badge: "Heritage Craft",
    badgeKn: "ಮಣ್ಣಿನ ಕಲೆಯ ಸಂಭ್ರಮ",
    description: "Children and parents get their hands into wet river clay. Sit at the manual wooden potter's wheel with master artisans, sculpting small clay pots and oil diyas to take home.",
    descriptionKn: "ಮಕ್ಕಳು ಮತ್ತು ಪೋಷಕರು ಕುಂಬಾರರ ಚಕ್ರದ ಮೇಲೆ ಕೈಯಿಟ್ಟು ಮಣ್ಣಿನ ಮಡಕೆ ಮಾಡುವ ಅಪರೂಪದ ಅನುಭವ. ನಿಮ್ಮದೇ ಆದ ಮಣ್ಣಿನ ಕಲಾಕೃತಿಯನ್ನು ಮನೆಗೆ ಸ್ಮರಣಿಕೆಯಾಗಿ ತೆಗೆದುಕೊಂಡು ಹೋಗಿ.",
    whatsIncluded: ["All clay materials & wheel session", "Master artisan one-on-one guidance", "Clay artifact to take home", "Jaggery ginger chai & local snack"],
    whatsIncludedKn: ["ಎಲ್ಲಾ ಮಣ್ಣಿನ ಸಾಮಗ್ರಿಗಳು ಮತ್ತು ಚಕ್ರದ ಅನುಭವ", "ಕುಂಬಾರರ ನೇರ ಮಾರ್ಗದರ್ಶನ", "ಮನೆಗೆ ಕೊಂಡೊಯ್ಯಲು ಮಣ್ಣಿನ ಕಲಾಕೃತಿ", "ಬೆಲ್ಲದ ಶುಂಠಿ ಚಹಾ & ತಿಂಡಿ"],
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80",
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
    tribeLabel: "Family with Kids & Elders",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ (ಮಕ್ಕಳು & ಹಿರಿಯರು)",
    tagColor: "bg-blue-100 text-blue-900 border-blue-300",
    ageRecommendation: "All Generations (3 to 75)",
    ageRecommendationKn: "ಎಲ್ಲಾ ವಯೋಮಾನದವರು (೩-೭೫)",
    groupSize: "Families (up to 10)",
    groupSizeKn: "ಕುಟುಂಬಗಳು (೧೦ ಜನರವರೆಗೆ)",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Super Gentle Nature Fun",
    intensityKn: "ಸುರಕ್ಷಿತ & ಆಹ್ಲಾದಕರ",
    pricePerPerson: 350,
    priceUnit: "per person (kids under 5 free)",
    priceUnitKn: "ಪ್ರತಿ ವ್ಯಕ್ತಿಗೆ (ಚಿಕ್ಕ ಮಕ್ಕಳಿಗೆ ಉಚಿತ)",
    badge: "Kid-Safe Brook",
    badgeKn: "ಮಕ್ಕಳ ನೆಚ್ಚಿನ ನೈಸರ್ಗಿಕ ತೊರೆ",
    description: "Ankle-deep, crystal-clear spring water flowing gently over smooth rounded river stones. Zero strong currents. Perfect for toddlers to splash safely and grandparents to soak their feet.",
    descriptionKn: "ಹಿಮ್ಮಡಿಯಷ್ಟೇ ಆಳವಿರುವ ಸ್ಫಟಿಕದಂತಹ ತಿಳಿ ನೀರಿನ ಕಾಡಿನ ತೊರೆಯಲ್ಲಿ ನಡಿಗೆ. ಯಾವುದೇ ರಭಸವಿಲ್ಲದ ಅತ್ಯಂತ ಸುರಕ್ಷಿತ ಹಳ್ಳ. ಮಕ್ಕಳಿಗೆ ಜಲಕ್ರೀಡೆ ಮತ್ತು ಹಿರಿಯರಿಗೆ ಕಾಲೊದ್ದೆಯುವ ಶಾಂತ ಅನುಭವ.",
    whatsIncluded: ["Naturalist guide accompanying the family", "Nature treasure hunt bingo card for kids", "Fresh local snack box", "Towel and clean-up station"],
    whatsIncludedKn: ["ನಿಸರ್ಗ ತಜ್ಞರ ಜೊತೆಗಾರಿಕೆ", "ಮಕ್ಕಳಿಗೆ ನಿಸರ್ಗ ಆಟದ ಕಾರ್ಡ್", "ತಾಜಾ ಸ್ಥಳೀಯ ತಿಂಡಿ ಬಾಕ್ಸ್", "ಟವೆಲ್ ಮತ್ತು ಸ್ವಚ್ಛತಾ ಸೌಲಭ್ಯ"],
    image: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80",
    bestTime: "10:00 AM Sunny Morning",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೧೦:೦೦"
  }
];

export default function ActivitiesPage() {
  const { t, language } = useLanguage();
  const isKn = language === "kn";

  const [selectedTribe, setSelectedTribe] = useState<TravelTribe>("all");
  const [selectedDestination, setSelectedDestination] = useState<string>("all");
  const [activeModalActivity, setActiveModalActivity] = useState<Activity | null>(null);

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
      setActiveModalActivity(null);
      setEnquiryName("");
      setEnquiryPhone("");
      setEnquiryNotes("");
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-[#173D32] pb-32">
      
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
      {/* 1. EDITORIAL HERO: ADVENTURES BY TRAVEL TRIBE */}
      {/* ======================================================== */}
      <section className="relative pt-12 sm:pt-20 pb-12 sm:pb-16 px-4 sm:px-8 max-w-7xl mx-auto overflow-hidden">
        {/* Ambient atmospheric backlight */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[720px] h-[340px] bg-gradient-to-r from-emerald-200/40 via-[#65E6B5]/20 to-amber-100/40 blur-3xl pointer-events-none rounded-full" />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-5">
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E8EFEA] border border-[#173D32]/15 text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-[#173D32] shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700 animate-pulse" />
            <span>
              {isKn
                ? "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ವಿಶಿಷ್ಟ ಚಟುವಟಿಕೆಗಳು • ಜೋಯಿಡಾ ಮತ್ತು ಉತ್ತರ ಕನ್ನಡ"
                : "CURATED WESTERN GHATS ACTIVITIES • JOIDA & BEYOND"}
            </span>
          </div>

          {/* Grand Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-black tracking-tight text-[#173D32] leading-[1.08]">
            {isKn ? (
              <>
                ನಿಮ್ಮ ಪ್ರವಾಸದ ಶೈಲಿಗೆ ತಕ್ಕಂತೆ. <br />
                <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#173D32] via-[#2F6B58] to-[#173D32]">
                  ಏಕಾಂಗಿ, ಜೋಡಿ, ಗುಂಪು ಅಥವಾ ಕುಟುಂಬದ ಸಾಹಸಗಳು.
                </span>
              </>
            ) : (
              <>
                Adventures Tailored to Your Tribe. <br />
                <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#173D32] via-[#2F6B58] to-[#173D32]">
                  Solo, Couples, Squads & Family Fun.
                </span>
              </>
            )}
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base lg:text-lg text-[#52645B] max-w-2xl mx-auto font-sans leading-relaxed">
            {isKn
              ? "ಪ್ರತಿಯೊಬ್ಬರ ಪ್ರವಾಸದ ಆಸೆ ವಿಭಿನ್ನ. ನೀವು ಏಕಾಂಗಿಯಾಗಿ ಶಾಂತಿ ಹುಡುಕುತ್ತಿದ್ದೀರಾ, ಜೋಡಿಯಾಗಿ ಪ್ರಣಯ ಸಂಜೆ ಕಳೆಯುತ್ತಿದ್ದೀರಾ, ಸ್ನೇಹಿತರೊಂದಿಗೆ ರಾಫ್ಟಿಂಗ್ ಬಯಸುತ್ತಿದ್ದೀರಾ ಅಥವಾ ಮಕ್ಕಳೊಂದಿಗೆ ತೋಟದಲ್ಲಿ ಸಂಭ್ರಮಿಸುತ್ತಿದ್ದೀರಾ—ಪ್ರತಿಯೊಂದಕ್ಕೂ ಸೂಕ್ತವಾದ ಚಟುವಟಿಕೆಗಳು ಇಲ್ಲಿವೆ."
              : "Every journey calls for a distinct tempo. Whether you crave solo forest contemplation, romantic twilight waterways, high-adrenaline squad rapids, or gentle multi-generational family streams."}
          </p>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 2. THE CORE TRAVEL TRIBE SELECTOR (HERO FILTER PILLS) */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-8">
        <div className="bg-white/90 backdrop-blur-md p-4 sm:p-6 rounded-[32px] border border-[#D8DFD9] shadow-xs space-y-5">
          
          {/* Header Label */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFECE6] pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#173D32]" />
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#173D32]">
                {isKn ? "೧. ಯಾರೊಂದಿಗೆ ಪ್ರಯಾಣಿಸುತ್ತಿದ್ದೀರಿ? (ಆಯ್ಕೆಮಾಡಿ)" : "1. Who Are You Traveling With? (Select Tribe)"}
              </span>
            </div>
            <span className="text-xs text-[#596A61]">
              {isKn
                ? `${knDigits(filteredActivities.length)} ಚಟುವಟಿಕೆಗಳು ಲಭ್ಯ`
                : `Showing ${filteredActivities.length} handcrafted pursuits`}
            </span>
          </div>

          {/* Row 1: The Tribe Buttons (Single / Couple / Group / Family) */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3">
            {[
              {
                id: "all",
                label: isKn ? "ಎಲ್ಲಾ ಚಟುವಟಿಕೆಗಳು" : "All Activities",
                icon: Sparkles,
                sub: isKn ? "ಸಂಪೂರ್ಣ ಪಟ್ಟಿ" : "Complete Roster"
              },
              {
                id: "single",
                label: isKn ? "ಏಕಾಂಗಿ ಪ್ರವಾಸಿ" : "Solo / Single",
                icon: User,
                sub: isKn ? "ಶಾಂತಿ & ಧ್ಯಾನ" : "Peace & Solitude"
              },
              {
                id: "couple",
                label: isKn ? "ಜೋಡಿಗಳಿಗೆ" : "Couples",
                icon: Heart,
                sub: isKn ? "ಪ್ರಣಯ & ಸೂರ್ಯಾಸ್ತ" : "Romance & Starlight"
              },
              {
                id: "group",
                label: isKn ? "ಸ್ನೇಹಿತರ ಗುಂಪು" : "Group / Squad",
                icon: Users,
                sub: isKn ? "ತೀವ್ರ ಸಾಹಸ" : "High Energy & Rapids"
              },
              {
                id: "family",
                label: isKn ? "ಕುಟುಂಬ ಸಮೇತ" : "Family & Kids",
                icon: Compass,
                sub: isKn ? "ಮಕ್ಕಳು & ಹಿರಿಯರು" : "All Ages (4–80)"
              },
            ].map((tribeOption) => {
              const active = selectedTribe === tribeOption.id;
              const Icon = tribeOption.icon;
              return (
                <button
                  key={tribeOption.id}
                  onClick={() => setSelectedTribe(tribeOption.id as TravelTribe)}
                  className={`p-3.5 sm:p-4 rounded-2xl text-left border transition-all flex flex-col justify-between group ${
                    active
                      ? "bg-[#173D32] border-[#173D32] text-white shadow-md scale-102"
                      : "bg-[#F7F5EE] border-[#E8E4DA] text-[#173D32] hover:bg-[#EEEAE0]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Icon className={`w-4 h-4 ${active ? "text-[#65E6B5]" : "text-[#596A61] group-hover:text-[#173D32]"}`} />
                    {active && <span className="w-2 h-2 rounded-full bg-[#65E6B5] animate-pulse" />}
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold leading-tight">
                      {tribeOption.label}
                    </div>
                    <div className={`text-[10px] mt-0.5 line-clamp-1 ${active ? "text-emerald-200" : "text-[#73847B]"}`}>
                      {tribeOption.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Row 2: Destination Secondary Filter */}
          <div className="pt-2 border-t border-[#EFECE6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-[11px] font-bold text-[#596A61]">
              {isKn ? "ಪ್ರದೇಶದ ಮೂಲಕ ಫಿಲ್ಟರ್ ಮಾಡಿ:" : "Filter by Destination Region:"}
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {[
                { id: "all", label: isKn ? "ಎಲ್ಲಾ ಪ್ರದೇಶಗಳು" : "All Regions" },
                { id: "joida", label: isKn ? "ಜೋಯಿಡಾ (ದಟ್ಟ ಮಳೆಕಾಡು & ಸೂಪಾ)" : "Joida" },
                { id: "dandeli", label: isKn ? "ದಾಂಡೇಲಿ (ರಾಫ್ಟಿಂಗ್ & ಸಫಾರಿ)" : "Dandeli" },
                { id: "gokarna", label: isKn ? "ಗೋಕರ್ಣ (ಬಂಡೆ & ಕಡಲತೀರ)" : "Gokarna" },
                { id: "karwar", label: isKn ? "ಕಾರವಾರ (ದ್ವೀಪ & ಅಳಿವೆ)" : "Karwar" },
              ].map((d) => {
                const active = selectedDestination === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDestination(d.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-[#173D32] text-white shadow-2xs"
                        : "bg-[#F2EFE8] text-[#596A61] hover:text-[#173D32] hover:bg-[#E8E4DA]"
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. CURATED ACTIVITY BENTO GRID */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-6">
        
        {filteredActivities.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#D8DFD9] space-y-3">
            <Compass className="w-10 h-10 text-stone-300 mx-auto" />
            <h3 className="text-lg font-bold text-[#173D32]">
              {isKn ? "ಯಾವುದೇ ಚಟುವಟಿಕೆಗಳು ಲಭ್ಯವಿಲ್ಲ" : "No Activities Found for this Filter"}
            </h3>
            <p className="text-xs text-[#596A61]">
              {isKn ? "ದಯವಿಟ್ಟು ಬೇರೆ ಪ್ರದೇಶ ಅಥವಾ ಪ್ರವಾಸ ಗುಂಪನ್ನು ಆಯ್ಕೆಮಾಡಿ." : "Try resetting your tribe or destination filters above."}
            </p>
            <button
              onClick={() => {
                setSelectedTribe("all");
                setSelectedDestination("all");
              }}
              className="mt-2 px-5 py-2 rounded-full bg-[#173D32] text-white text-xs font-bold"
            >
              {isKn ? "ಎಲ್ಲಾ ಚಟುವಟಿಕೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ" : "Reset All Filters"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredActivities.map((act) => {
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
              const bestTime = isKn ? act.bestTimeKn : act.bestTime;
              const whatsIncluded = isKn ? act.whatsIncludedKn : act.whatsIncluded;

              return (
                <div
                  key={act.id}
                  className="bg-white rounded-[28px] overflow-hidden border border-[#D8DFD9] shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    {/* Photo with Overlay Badges */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                      <img
                        src={act.image}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />

                      {/* Travel Tribe Badge */}
                      <span className={`absolute top-3.5 left-3.5 text-[10px] font-extrabold uppercase px-3 py-1 rounded-full backdrop-blur-md border shadow-xs ${act.tagColor}`}>
                        {tribeLabel}
                      </span>

                      {/* Best Timing Pill */}
                      <span className="absolute top-3.5 right-3.5 text-[9px] font-bold text-white bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/20">
                        {bestTime}
                      </span>

                      {/* Destination & Badge */}
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-xs font-bold drop-shadow-md">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#65E6B5]" />
                          <span>{destName}</span>
                        </span>
                        <span className="text-[10px] bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/25">
                          {badge}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 sm:p-6 space-y-3.5">
                      {/* Meta Tags Pill Row */}
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#596A61]">
                        <span className="flex items-center gap-1 bg-[#F5F3EC] px-2.5 py-1 rounded-md text-[#173D32]">
                          <Clock className="w-3 h-3 text-[#173D32]" />
                          <span>{duration}</span>
                        </span>
                        <span className="bg-[#F5F3EC] px-2.5 py-1 rounded-md text-[#596A61]">
                          {intensity}
                        </span>
                        <span className="bg-[#F5F3EC] px-2.5 py-1 rounded-md text-[#173D32] font-bold">
                          {age}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-lg font-serif font-black text-[#173D32] group-hover:text-emerald-800 transition-colors leading-snug">
                        {title}
                      </h3>

                      {/* Description */}
                      <p className="text-xs text-[#52645B] leading-relaxed line-clamp-3">
                        {description}
                      </p>

                      {/* What's Included Preview */}
                      <div className="pt-2 border-t border-[#EFECE6] space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#73847B] block">
                          {isKn ? "ಚಟುವಟಿಕೆಯಲ್ಲಿ ಒಳಗೊಂಡಿದೆ:" : "What's Included:"}
                        </span>
                        <div className="grid grid-cols-1 gap-1">
                          {whatsIncluded.slice(0, 2).map((inc, i) => (
                            <div key={i} className="flex items-center gap-1.5 text-[11px] text-[#47574E]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="line-clamp-1">{inc}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Price & Direct Actions */}
                  <div className="p-5 sm:p-6 pt-0 space-y-3">
                    <div className="pt-3 border-t border-[#EFECE6] flex items-baseline justify-between">
                      <div>
                        <span className="text-[10px] text-[#73847B] block">
                          {isKn ? "ಅಂದಾಜು ದರ" : "Estimated Guide Rate"}
                        </span>
                        <div className="text-lg font-extrabold text-[#173D32]">
                          ₹{knDigits(act.pricePerPerson)}
                          <span className="text-[10px] font-normal text-[#596A61] ml-1">
                            / {priceUnit}
                          </span>
                        </div>
                      </div>

                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {groupSize}
                      </span>
                    </div>

                    {/* Dual Action Buttons */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModalActivity(act);
                          setIsEnquiryDrawerOpen(true);
                        }}
                        className="w-full py-2.5 px-3 rounded-xl bg-[#173D32] hover:bg-[#244D3E] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1"
                      >
                        <span>{isKn ? "ವಿಚಾರಿಸಿ" : "Enquire"}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>

                      <Link
                        href={`/explore?destination=${act.destination}`}
                        className="w-full py-2.5 px-3 rounded-xl bg-[#F6F4ED] hover:bg-[#EAE6DD] text-[#173D32] text-xs font-bold transition-all text-center flex items-center justify-center"
                      >
                        <span>{isKn ? "ವಾಸ್ತವ್ಯಗಳು" : "Find Stays"}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ======================================================== */}
      {/* 4. ACTIVITY INQUIRY DRAWER / MODAL */}
      {/* ======================================================== */}
      {isEnquiryDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div
            className="bg-[#FCFAF7] rounded-[32px] max-w-xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-9 shadow-2xl border border-[#D8DFD9] relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => {
                setIsEnquiryDrawerOpen(false);
                setActiveModalActivity(null);
              }}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-stone-200/80 text-[#596A61] hover:text-[#173D32] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="space-y-1 mb-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#173D32] bg-[#E8EFEA] px-3 py-1 rounded-full inline-block">
                {isKn ? "ಚಟುವಟಿಕೆ ಸಮನ್ವಯ" : "Direct Sanctuary Coordination"}
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif font-black text-[#173D32]">
                {activeModalActivity
                  ? (isKn ? activeModalActivity.titleKn : activeModalActivity.title)
                  : (isKn ? "ಚಟುವಟಿಕೆ ವಿಚಾರಣೆ" : "Activity Experience Inquiry")}
              </h3>
              <p className="text-xs text-[#596A61]">
                {isKn
                  ? "ನಮ್ಮ ಪರಿಶೀಲಿಸಿದ ಸ್ಥಳೀಯ ನೈಸರ್ಗಿಕ ಮಾರ್ಗದರ್ಶಕರು ನಿಮ್ಮ ಪ್ರವಾಸ ತಂಡಕ್ಕೆ ಸೂಕ್ತವಾದ ವ್ಯವಸ್ಥೆ ಮಾಡಲಿದ್ದಾರೆ."
                  : "Coordinated directly through vetted local hosts and river stewards in Uttara Kannada."}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleEnquirySubmit} className="space-y-4">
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                    {isKn ? "ಯಾರೊಂದಿಗೆ ಪ್ರಯಾಣಿಸುತ್ತಿದ್ದೀರಿ? *" : "Your Travel Tribe *"}
                  </label>
                  <select
                    value={enquiryParty}
                    onChange={(e) => setEnquiryParty(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                  >
                    <option value="single">{isKn ? "ಏಕಾಂಗಿ ಪ್ರವಾಸಿ (Solo Explorer)" : "Solo Explorer (Single)"}</option>
                    <option value="couple">{isKn ? "ಜೋಡಿಗಳಿಗೆ (Couple / Romantic)" : "Couples & Romance"}</option>
                    <option value="group">{isKn ? "ಸ್ನೇಹಿತರ ಗುಂಪು (Group of Friends)" : "Group / Squad of Friends"}</option>
                    <option value="family">{isKn ? "ಕುಟುಂಬ ಸಮೇತ (Family with Kids & Elders)" : "Family with Kids & Elders"}</option>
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                  {isKn ? "ಯಾವ ದಿನಾಂಕದಂದು ಬಯಸುತ್ತೀರಿ?" : "Preferred Date"}
                </label>
                <input
                  type="date"
                  value={enquiryDate}
                  onChange={(e) => setEnquiryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                  {isKn ? "ವಿಶೇಷ ವಿನಂತಿ ಅಥವಾ ಪ್ರಶ್ನೆಗಳು" : "Special Requests or Questions"}
                </label>
                <textarea
                  rows={3}
                  value={enquiryNotes}
                  onChange={(e) => setEnquiryNotes(e.target.value)}
                  placeholder={isKn ? "ಮಕ್ಕಳ ವಯಸ್ಸು, ಊಟದ ಆದ್ಯತೆ ಅಥವಾ ಮುಂಜಾನೆಯ ಸಮಯದ ಬಗ್ಗೆ ಬರೆಯಿರಿ..." : "Tell us about specific timing, dietary preferences, or children/elder needs..."}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-normal focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#173D32] hover:bg-[#244D3E] text-white text-xs font-extrabold uppercase tracking-widest shadow-xl transition-all active:scale-98 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4 text-[#65E6B5]" />
                  <span>{isKn ? "ವಿಚಾರಣೆ ಸಲ್ಲಿಸಿ" : "Submit Activity Inquiry"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
