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
  ChevronLeft,
  Info,
  Maximize2,
  Backpack,
  Smile,
  Zap,
  Flame,
  ArrowRight,
  Tag
} from "lucide-react";

export type TravelTribe = "all" | "single" | "couple" | "group" | "family";
export type TimeOfDay = "all" | "dawn" | "morning" | "afternoon" | "sunset" | "night";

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
  tribeIcon: any;
  tribeAccent: string;
  timeOfDay: TimeOfDay;
  timeOfDayLabel: string;
  timeOfDayLabelKn: string;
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
  storySnippet: string;
  storySnippetKn: string;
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
    tribeIcon: User,
    tribeAccent: "emerald",
    timeOfDay: "dawn",
    timeOfDayLabel: "Dawn (6:00 AM)",
    timeOfDayLabelKn: "ಮುಂಜಾನೆ (೬:೦೦)",
    ageRecommendation: "Ages 16+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೬+",
    groupSize: "1 traveler (solo sanctuary)",
    groupSizeKn: "೧ ಪ್ರವಾಸಿ (ಏಕಾಂಗಿ ನಿಸರ್ಗ ತಾಣ)",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Calm & Mindful",
    intensityKn: "ಶಾಂತ ಮತ್ತು ಧ್ಯಾನಸ್ಥ",
    pricePerPerson: 650,
    priceUnit: "per solo explorer",
    priceUnitKn: "ಪ್ರತಿ ಪ್ರವಾಸಿಗೆ",
    badge: "Solo Solitude",
    badgeKn: "ಏಕಾಂತ ನಿಸರ್ಗ ಧ್ಯಾನ",
    description: "Immerse yourself in unbroken forest silence. Sit beneath centuries-old teak and wild fig canopies as morning mist dissipates, tracking Great Hornbills with our silent generational tracker.",
    descriptionKn: "ಸಂಪೂರ್ಣ ಪ್ರಶಾಂತತೆಯಲ್ಲಿ ಮೈಮರೆಯಿರಿ. ಮುಂಜಾನೆಯ ಮಂಜಿನ ನಡುವೆ ಶತಮಾನಗಳ ಹಳೆಯ ಹೆಮ್ಮರಗಳ ನೆರಳಿನಲ್ಲಿ ಕುಳಿತು, ಹಾರ್ನ್‌ಬಿಲ್ ಹಕ್ಕಿಗಳ ಗಾನ ಮತ್ತು ಅರಣ್ಯದ ನಾದವನ್ನು ಆಸ್ವಾದಿಸಿ.",
    storySnippet: "A sensory reboot away from digital chaos. No rush, no chatter—just the wind through teak leaves.",
    storySnippetKn: "ಡಿಜಿಟಲ್ ಜಗತ್ತಿನ ಗದ್ದಲದಿಂದ ದೂರವಾದ ಮನಃಶಾಂತಿ. ಯಾವುದೇ ಅವಸರವಿಲ್ಲ, ಕೇವಲ ನಿಸರ್ಗದ ಮೌನ ಮತ್ತು ತಂಗಾಳಿ.",
    whatsIncluded: ["Private village elder tracker", "Vortex binocular loan", "Fresh forest herbal decoction tea", "Silent hideout tree deck access"],
    whatsIncludedKn: ["ಸ್ಥಳೀಯ ಅರಣ್ಯ ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ", "ಬೈನಾಕ್ಯುಲರ್ ಸೌಲಭ್ಯ", "ಮಲೆನಾಡಿನ ಗಿಡಮೂಲಿಕೆ ಕಷಾಯ", "ಮರದ ಮೇಲಿನ ವೀಕ್ಷಣಾ ಅಟ್ಟಣಿಗೆ"],
    whatToBring: ["Earth-tone clothing", "Comfortable walking shoes", "Journal / sketchbook", "Camera"],
    whatToBringKn: ["ಮಣ್ಣಿನ ಬಣ್ಣದ ಸರಳ ಉಡುಪು", "ನಡಿಗೆ ಬೂಟುಗಳು", "ದಿನಚರಿ ಪುಸ್ತಕ", "ಕ್ಯಾಮೆರಾ"],
    images: [
      "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80"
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
    tribeLabel: "Single / Solo Explorer",
    tribeLabelKn: "ಏಕಾಂಗಿ ಪ್ರವಾಸಿಗರಿಗೆ",
    tribeIcon: User,
    tribeAccent: "emerald",
    timeOfDay: "dawn",
    timeOfDayLabel: "Sunrise (6:30 AM)",
    timeOfDayLabelKn: "ಸೂರ್ಯೋದಯ (೬:೩೦)",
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
    description: "Paddle your own single sit-on-top kayak through mirror-calm inlets surrounded by uninhabited jungle isles. No engines, zero boat wakes—pure personal rhythm with nature.",
    descriptionKn: "ಕನ್ನಡಿಯಂತೆ ಶಾಂತವಾಗಿರುವ ಸೂಪಾ ಹಿನ್ನೀರಿನಲ್ಲಿ ನಿಮ್ಮದೇ ಕಯಾಕ್‌ನಲ್ಲಿ ಏಕಾಂಗಿ ಪಯಣ. ಮೋಟಾರ್ ಶಬ್ದವಿಲ್ಲದೆ ಬೆಟ್ಟಗಳ ಮಂಜಿನ ನಡುವೆ ನಿಸರ್ಗದೊಂದಿಗೆ ಒಂದಾಗಿ.",
    storySnippet: "Glide between submerged trees and solitary islets with mountain peaks veiled in mist.",
    storySnippetKn: "ಮಂಜು ಮುಸುಕಿದ ಬೆಟ್ಟಗಳ ನಡುವೆ ಮುಳುಗಿದ ಮರಗಳು ಮತ್ತು ಏಕಾಂತ ದ್ವೀಪಗಳತ್ತ ಪ್ರಶಾಂತ ಪಯಣ.",
    whatsIncluded: ["Single touring kayak & paddle", "CE-certified life vest", "Waterproof drybag loan", "Safety boat escort on stand-by"],
    whatsIncludedKn: ["ಸುರಕ್ಷಿತ ಸಿಂಗಲ್ ಕಯಾಕ್ & ಹುಟ್ಟು", "ಪ್ರಮಾಣೀಕೃತ ಲೈಫ್ ಜಾಕೆಟ್", "ವಾಟರ್‌ಪ್ರೂಫ್ ಬ್ಯಾಗ್", "ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶಕರ ಸಾಂಗತ್ಯ"],
    whatToBring: ["Quick-dry swimwear/t-shirt", "Waterproof strap sandals", "Sun hat & shades", "Water bottle"],
    whatToBringKn: ["ಬೇಗ ಒಣಗುವ ಉಡುಪು", "ಸ್ಟ್ರಾಪ್ ಚಪ್ಪಲಿ", "ಬಿಸಿಲಿನ ಟೋಪಿ", "ಕುಡಿಯುವ ನೀರು"],
    images: [
      "https://images.unsplash.com/photo-1508873696983-2df5293cb395?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80"
    ],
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
    tribeIcon: User,
    tribeAccent: "emerald",
    timeOfDay: "morning",
    timeOfDayLabel: "Morning (7:00 AM)",
    timeOfDayLabelKn: "ಬೆಳಿಗ್ಗೆ (೭:೦೦)",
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
    storySnippet: "Feel the damp scent of wild lichens and history along the mystical Portuguese-British frontier.",
    storySnippetKn: "ಐತಿಹಾಸಿಕ ಪೋರ್ಚುಗೀಸ್-ಬ್ರಿಟಿಷ್ ಗಡಿಯ ಹಳೆಯ ಕಲ್ಲಿನ ಸೇತುವೆಗಳು ಮತ್ತು ಮಳೆಕಾಡಿನ ಪರಿಮಳ.",
    whatsIncluded: ["Elder village tracker guide", "Walking stick & leech socks", "Wild honey lemon water", "Historical route stories"],
    whatsIncludedKn: ["ಸ್ಥಳೀಯ ಹಿರಿಯ ಅರಣ್ಯ ಮಾರ್ಗದರ್ಶಿ", "ನಡಿಗೆ ಕೋಲು ಮತ್ತು ಕಾಲುಚೀಲ", "ಕಾಡು ಜೇನುತುಪ್ಪ-ನಿಂಬೆ ನೀರು", "ಐತಿಹಾಸಿಕ ಕಥೆಗಳು"],
    whatToBring: ["Sturdy hiking shoes", "Rain jacket / poncho", "Small backpack", "Camera"],
    whatToBringKn: ["ಚಾರಣ ಬೂಟುಗಳು", "ಮಳೆಕೋಟ್", "ಚಿಕ್ಕ ಬ್ಯಾಗ್", "ಕ್ಯಾಮೆರಾ"],
    images: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80"
    ],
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
    destinationName: "Gokarna Cliffs",
    destinationNameKn: "ಗೋಕರ್ಣ ಬಂಡೆಗಳು",
    tribe: "couple",
    tribeLabel: "Couples & Romance",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    tribeIcon: Heart,
    tribeAccent: "rose",
    timeOfDay: "sunset",
    timeOfDayLabel: "Sunset (4:30 PM)",
    timeOfDayLabelKn: "ಸೂರ್ಯಾಸ್ತ (೪:೩೦)",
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
    storySnippet: "Golden light casting long shadows over red sea cliffs, with only the rhythm of the waves beneath your feet.",
    storySnippetKn: "ಕೆಂಪು ಬಂಡೆಗಳ ಮೇಲೆ ಸಂಜೆಯ ಹೊಂಬಣ್ಣದ ಬೆಳಕು ಮತ್ತು ಕೆಳಗೆ ನಿನಾದಿಸುವ ಸಮುದ್ರದ ಅಲೆಗಳು.",
    whatsIncluded: ["Private romantic trail guide", "Two fresh tender coconuts", "Secret sunset viewing perch", "Handmade seashell keepsake"],
    whatsIncludedKn: ["ಖಾಸಗಿ ಪ್ರೇಕ್ಷಣೀಯ ಮಾರ್ಗದರ್ಶಿ", "ತಾಜಾ ಎಳನೀರು", "ರಹಸ್ಯ ಸೂರ್ಯಾಸ್ತ ವೀಕ್ಷಣಾ ತಾಣ", "ನೆನಪಿನ ಸಮುದ್ರ ಚಿಪ್ಪು ಉಡುಗೊರೆ"],
    whatToBring: ["Comfortable grip footwear", "Camera / smartphone", "Light jacket for sea breeze", "Sunglasses"],
    whatToBringKn: ["ಉತ್ತಮ ಗ್ರಿಪ್ ಚಪ್ಪಲಿ", "ಕ್ಯಾಮೆರಾ", "ತಂಗಾಳಿಗೆ ಹಗುರ ಜಾಕೆಟ್", "ಸನ್ ಗ್ಲಾಸ್"],
    images: [
      "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
    ],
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
    tribeLabel: "Couples & Romance",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    tribeIcon: Heart,
    tribeAccent: "rose",
    timeOfDay: "night",
    timeOfDayLabel: "Night (7:00 PM)",
    timeOfDayLabelKn: "ರಾತ್ರಿ (೭:೦೦)",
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
    storySnippet: "Pure twilight poetry by the river. Soft acoustic embers and zero light pollution.",
    storySnippetKn: "ನದಿಯ ತೀರದ ಮಧುರ ಕಾವ್ಯ. ಕೆಂಡದ ಬೆಳಕು ಮತ್ತು ನಕ್ಷತ್ರಗಳ ಕೌತುಕ.",
    whatsIncluded: ["Private teak woodfire hearth", "Fresh grilled local skewers & bread", "Herbal spiced mocktail for two", "Stargazing star map guide"],
    whatsIncludedKn: ["ಖಾಸಗಿ ನದಿತೀರದ ಕ್ಯಾಂಪ್‌ಫೈರ್", "ಕಟ್ಟಿಗೆ ಒಲೆಯ ಊಟ ಮತ್ತು ತಿನಿಸುಗಳು", "ತಾಜಾ ಗಿಡಮೂಲಿಕೆ ಪಾನೀಯ", "ನಕ್ಷತ್ರ ವೀಕ್ಷಣಾ ಗೈಡ್"],
    whatToBring: ["Cozy sweater / cardigan", "Camera with night mode", "Mosquito repellent balm"],
    whatToBringKn: ["ಸ್ವೆಟರ್ / ಶಾಲು", "ನೈಟ್ ಮೋಡ್ ಕ್ಯಾಮೆರಾ", "ಸೊಳ್ಳೆ ನಿವಾರಕ ಕ್ರೀಮ್"],
    images: [
      "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80"
    ],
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
    tribeLabel: "Couples & Romance",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    tribeIcon: Heart,
    tribeAccent: "rose",
    timeOfDay: "sunset",
    timeOfDayLabel: "Dusk (4:00 PM)",
    timeOfDayLabelKn: "ಸಂಜೆ (೪:೦೦)",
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
    storySnippet: "Gentle ripples on brackish waters as dolphins break the surface right in front of your wooden bow.",
    storySnippetKn: "ಮ್ಯಾಂಗ್ರೋವ್ ಕಾಡಿನ ತಂಪು ತಂಗಾಳಿಯಲ್ಲಿ ದೋಣಿಯ ಮುಂದೆ ನೆಗೆಯುವ ಡಾಲ್ಫಿನ್ ಜೋಡಿಗಳು.",
    whatsIncluded: ["Private traditional wooden boat", "Expert local boatman", "Fresh seasonal fruit basket", "Lifejackets & sun parasols"],
    whatsIncludedKn: ["ಖಾಸಗಿ ಪಾರಂಪರಿಕ ಮರದ ದೋಣಿ", "ಸ್ಥಳೀಯ ಅನುಭವಿ ನಾವಿಕ", "ತಾಜಾ ಹಣ್ಣುಗಳ ಬುಟ್ಟಿ", "ಲೈಫ್ ಜಾಕೆಟ್ ಮತ್ತು ಛತ್ರಿ"],
    whatToBring: ["Camera with zoom", "Sun hat", "Light cotton outfit"],
    whatToBringKn: ["ಜೂಮ್ ಕ್ಯಾಮೆರಾ", "ಬಿಸಿಲಿನ ಟೋಪಿ", "ಹತ್ತಿ ಉಡುಪು"],
    images: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80"
    ],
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
    tribeLabel: "Group / Squad of Friends",
    tribeLabelKn: "ಸ್ನೇಹಿತರ ಗುಂಪಿಗೆ",
    tribeIcon: Zap,
    tribeAccent: "amber",
    timeOfDay: "morning",
    timeOfDayLabel: "Morning (9:00 AM)",
    timeOfDayLabelKn: "ಬೆಳಿಗ್ಗೆ (೯:೦೦)",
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
    storySnippet: "Pounding river spray, collective paddle cries, and the rush of clearing the hardest drop together.",
    storySnippetKn: "ನೊರೆ ನೊರೆಯಾಗಿ ಚಿಮ್ಮುವ ನದಿಯ ಅಲೆಗಳು, ಒಗ್ಗಟ್ಟಿನ ಹುಟ್ಟು ಹಾಕುವಿಕೆ ಮತ್ತು ಸಾಹಸದ ರೋಮಾಂಚನ.",
    whatsIncluded: ["High-spec self-bailing raft", "Helmets, paddles & CE lifejackets", "Certified river rescue instructor", "Post-rafting hot ginger tea"],
    whatsIncludedKn: ["ಸುರಕ್ಷಿತ ರಾಫ್ಟ್ ಮತ್ತು ಸಲಕರಣೆಗಳು", "ಹೆಲ್ಮೆಟ್ ಮತ್ತು ಲೈಫ್ ಜಾಕೆಟ್", "ಪ್ರಮಾಣೀಕೃತ ನದಿ ರಕ್ಷಣಾ ನಾಯಕ", "ಸಾಹಸದ ನಂತರ ಬಿಸಿ ಶುಂಠಿ ಚಹಾ"],
    whatToBring: ["T-shirt and shorts (quick dry)", "Strap sandals / water shoes", "Change of dry clothes", "Towel"],
    whatToBringKn: ["ಬೇಗ ಒಣಗುವ ಶಾರ್ಟ್ಸ್ ಮತ್ತು ಟಿ-ಶರ್ಟ್", "ವಾಟರ್ ಶೂಸ್", "ಬದಲಾಯಿಸಲು ಬಟ್ಟೆ", "ಟವೆಲ್"],
    images: [
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80"
    ],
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
    tribeLabel: "Group / Squad of Friends",
    tribeLabelKn: "ಸ್ನೇಹಿತರ ಗುಂಪಿಗೆ",
    tribeIcon: Zap,
    tribeAccent: "amber",
    timeOfDay: "night",
    timeOfDayLabel: "Night (7:30 PM)",
    timeOfDayLabelKn: "ರಾತ್ರಿ (೭:೩೦)",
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
    storySnippet: "Bumping through pitch-dark forest paths with glowing animal eyes reflecting in the canopy trees.",
    storySnippetKn: "ಕತ್ತಲೆಯ ಕಾಡಿನಲ್ಲಿ ಮಿಂಚುವ ವನ್ಯಜೀವಿಗಳ ಕಣ್ಣುಗಳು ಮತ್ತು ರಾತ್ರಿ ಅರಣ್ಯದ ನಿಗೂಢ ಸದ್ದುಗಳು.",
    whatsIncluded: ["Open-top 4x4 expedition vehicle", "Permitted forest department driver", "High-beam wildlife searchlights", "Forest entry toll permits"],
    whatsIncludedKn: ["ತೆರೆದ ೪x೪ ಜೀಪ್ ಸೌಲಭ್ಯ", "ಅರಣ್ಯ ಇಲಾಖೆಯ ಚಾಲಕ ಮಾರ್ಗದರ್ಶಿ", "ಶಕ್ತಿಶಾಲಿ ನೈಟ್ ಸರ್ಚ್‌ಲೈಟ್", "ಅರಣ್ಯ ಪ್ರವೇಶ ಪರವಾನಗಿ"],
    whatToBring: ["Dark warm clothing", "Dust mask or bandana", "Flashlight / headlamp"],
    whatToBringKn: ["ಕಡು ಬಣ್ಣದ ಬಟ್ಟೆಗಳು", "ಧೂಳು ತಡೆಯುವ ಮಾಸ್ಕ್", "ಟಾರ್ಚ್"],
    images: [
      "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80"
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
    tribeLabel: "Group / Squad of Friends",
    tribeLabelKn: "ಸ್ನೇಹಿತರ ಗುಂಪಿಗೆ",
    tribeIcon: Zap,
    tribeAccent: "amber",
    timeOfDay: "morning",
    timeOfDayLabel: "Morning (9:00 AM)",
    timeOfDayLabelKn: "ಬೆಳಿಗ್ಗೆ (೯:೦೦)",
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
    storySnippet: "Your group's own private sea crossing. Diving into clear shallow reefs and climbing sea-facing ramparts.",
    storySnippetKn: "ದ್ವೀಪದ ಕಡಲತೀರದಲ್ಲಿ ಸ್ನೇಹಿತರೊಂದಿಗೆ ಈಜಾಟ ಮತ್ತು ಐತಿಹಾಸಿಕ ಕೋಟೆಯ ತುದಿಯಿಂದ ಸಾಗರ ದರ್ಶನ.",
    whatsIncluded: ["Return wooden boat charter", "Snorkel masks, snorkels & fins", "Certified divemaster safety guide", "Island entry fee & tea"],
    whatsIncludedKn: ["ದ್ವೀಪಕ್ಕೆ ದೋಣಿ ಪಯಣ", "ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮಾಸ್ಕ್ ಮತ್ತು ಫಿನ್ಸ್", "ಪ್ರಮಾಣೀಕೃತ ಡೈವ್ ಮಾಸ್ಟರ್", "ದ್ವೀಪ ಪ್ರವೇಶ ಶುಲ್ಕ ಮತ್ತು ಚಹಾ"],
    whatToBring: ["Swimwear", "Dry change of clothes", "Underwater action camera", "Towel"],
    whatToBringKn: ["ಈಜುಡುಗೆ", "ಬದಲಾಯಿಸಲು ಒಣ ಬಟ್ಟೆ", "ಕ್ಯಾಮೆರಾ", "ಟವೆಲ್"],
    images: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80"
    ],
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
    tribeIcon: Users,
    tribeAccent: "blue",
    timeOfDay: "morning",
    timeOfDayLabel: "Morning / Afternoon",
    timeOfDayLabelKn: "ಬೆಳಿಗ್ಗೆ / ಮಧ್ಯಾಹ್ನ",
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
    storySnippet: "Gentle spins across glass-smooth water. Kids laughing as river carp gather around their fingers.",
    storySnippetKn: "ಮಕ್ಕಳ ಸಂಭ್ರಮ, ಹಿರಿಯರ ಮುಖದಲ್ಲಿ ನೆಮ್ಮದಿಯ ನಗು ಮತ್ತು ಕಾಳಿ ನದಿಯ ತಂಪು ತಂಗಾಳಿ.",
    whatsIncluded: ["Comfortable woven coracle boat", "Child & adult size safety lifejackets", "Eco fish feed pellets for kids", "Experienced village boatman"],
    whatsIncludedKn: ["ಆರಾಮದಾಯಕ ಬಿದಿರಿನ ಹರಿಗೋಲು", "ಮಕ್ಕಳು ಮತ್ತು ಹಿರಿಯರ ಲೈಫ್ ಜಾಕೆಟ್", "ಮೀನುಗಳಿಗೆ ನೀಡುವ ಆಹಾರ", "ಅನುಭವಿ ಸ್ಥಳೀಯ ನಾವಿಕ"],
    whatToBring: ["Comfortable casual attire", "Sun caps for kids", "Water bottle", "Camera"],
    whatToBringKn: ["ಸರಳ ಆರಾಮದಾಯಕ ಉಡುಪು", "ಮಕ್ಕಳಿಗೆ ಬಿಸಿಲಿನ ಟೋಪಿ", "ಕುಡಿಯುವ ನೀರು", "ಕ್ಯಾಮೆರಾ"],
    images: [
      "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80"
    ],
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
    tribeIcon: Users,
    tribeAccent: "blue",
    timeOfDay: "morning",
    timeOfDayLabel: "Late Morning (11:00 AM)",
    timeOfDayLabelKn: "ಬೆಳಿಗ್ಗೆ (೧೧:೦೦)",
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
    storySnippet: "Smelling fresh vanilla beans and sitting down together for a piping-hot Malnad woodfire feast.",
    storySnippetKn: "ಘಮಘಮಿಸುವ ಸಾಂಬಾರ ತೋಟದ ನಡಿಗೆ ಮತ್ತು ಮಲೆನಾಡಿನ ಮನೆಯೂಟದ ಆತ್ಮೀಯ ಆತಿಥ್ಯ.",
    whatsIncluded: ["Guided plantation walk by host family", "Multi-course woodfire vegetarian/local feast", "Fresh coconut water welcome drink", "Take-home organic spice pouch"],
    whatsIncludedKn: ["ಕುಟುಂಬದ ಹಿರಿಯರಿಂದ ತೋಟದ ನಡಿಗೆ", "ಸಾಂಪ್ರದಾಯಿಕ ಮಲೆನಾಡು ಭೋಜನ", "ತಾಜಾ ಎಳನೀರು ಸ್ವಾಗತ ಪಾನೀಯ", "ಮನೆಗೆ ಕೊಂಡೊಯ್ಯಲು ಸಾವಯವ ಸಾಂಬಾರ ಚೀಲ"],
    whatToBring: ["Flat walking shoes", "Sun hat", "Healthy appetite!"],
    whatToBringKn: ["ನಡಿಗೆ ಚಪ್ಪಲಿ", "ಬಿಸಿಲಿನ ಟೋಪಿ", "ಉತ್ತಮ ಹಸಿವು!"],
    images: [
      "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1200&q=80"
    ],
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
    tribeIcon: Users,
    tribeAccent: "blue",
    timeOfDay: "afternoon",
    timeOfDayLabel: "Afternoon (3:30 PM)",
    timeOfDayLabelKn: "ಮಧ್ಯಾಹ್ನ (೩:೩೦)",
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
    storySnippet: "Tactile joy for little hands and grandfather memories of ancient village traditions.",
    storySnippetKn: "ಮಕ್ಕಳಿಗೆ ಮಣ್ಣಿನಲ್ಲಿ ಆಡುವ ಸಂಭ್ರಮ ಮತ್ತು ಹಿರಿಯರಿಗೆ ಹಳೆಯ ನೆನಪುಗಳ ಮೆಲುಕು.",
    whatsIncluded: ["All clay materials & wheel session", "Master artisan one-on-one guidance", "Clay artifact to take home", "Jaggery ginger chai & local snack"],
    whatsIncludedKn: ["ಎಲ್ಲಾ ಮಣ್ಣಿನ ಸಾಮಗ್ರಿಗಳು ಮತ್ತು ಚಕ್ರದ ಅನುಭವ", "ಕುಂಬಾರರ ನೇರ ಮಾರ್ಗದರ್ಶನ", "ಮನೆಗೆ ಕೊಂಡೊಯ್ಯಲು ಮಣ್ಣಿನ ಕಲಾಕೃತಿ", "ಬೆಲ್ಲದ ಶುಂಠಿ ಚಹಾ & ತಿಂಡಿ"],
    whatToBring: ["Clothes that can get clay on them", "Wet wipes", "Camera for cute moments"],
    whatToBringKn: ["ಮಣ್ಣಾಗಬಹುದಾದ ಬಟ್ಟೆಗಳು", "ವೈಪ್ಸ್", "ಕ್ಯಾಮೆರಾ"],
    images: [
      "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80"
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
    tribeLabel: "Family with Kids & Elders",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ (ಮಕ್ಕಳು & ಹಿರಿಯರು)",
    tribeIcon: Users,
    tribeAccent: "blue",
    timeOfDay: "morning",
    timeOfDayLabel: "Morning (10:00 AM)",
    timeOfDayLabelKn: "ಬೆಳಿಗ್ಗೆ (೧೦:೦೦)",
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
    storySnippet: "Cool mountain spring water running between your toes under canopy shade.",
    storySnippetKn: "ಮರಗಳ ತಂಪು ನೆರಳಿನಲ್ಲಿ ತಿಳಿ ಹಳ್ಳದ ನೀರಿನಲ್ಲಿ ಕಾಲೊದ್ದೆಯುವ ಸುಖ.",
    whatsIncluded: ["Naturalist guide accompanying the family", "Nature treasure hunt bingo card for kids", "Fresh local snack box", "Towel and clean-up station"],
    whatsIncludedKn: ["ನಿಸರ್ಗ ತಜ್ಞರ ಜೊತೆಗಾರಿಕೆ", "ಮಕ್ಕಳಿಗೆ ನಿಸರ್ಗ ಆಟದ ಕಾರ್ಡ್", "ತಾಜಾ ಸ್ಥಳೀಯ ತಿಂಡಿ ಬಾಕ್ಸ್", "ಟವೆಲ್ ಮತ್ತು ಸ್ವಚ್ಛತಾ ಸೌಲಭ್ಯ"],
    whatToBring: ["Water-friendly sandals", "Small hand towel", "Dry change of clothes for kids"],
    whatToBringKn: ["ನೀರಿನ ಚಪ್ಪಲಿ", "ಚಿಕ್ಕ ಟವೆಲ್", "ಮಕ್ಕಳಿಗೆ ಬದಲಾಯಿಸಲು ಬಟ್ಟೆ"],
    images: [
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
    ],
    bestTime: "10:00 AM Sunny Morning",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೧೦:೦೦"
  }
];

// Interactive Sliding Image Carousel Component
function ActivityImageSlider({ images, title, isKn }: { images: string[]; title: string; isKn: boolean }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="relative w-full h-full min-h-[260px] sm:min-h-[320px] lg:min-h-[380px] overflow-hidden rounded-3xl bg-stone-900 group/slider select-none">
      {/* Sliding Image Track */}
      <div
        className="flex w-full h-full transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {images.map((imgUrl, i) => (
          <div key={i} className="min-w-full h-full relative shrink-0">
            <img
              src={imgUrl}
              alt={`${title} - ${i + 1}`}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80";
              }}
            />
          </div>
        ))}
      </div>

      {/* Cinematic Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25 pointer-events-none" />

      {/* Prev / Next Slide Arrows */}
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous Slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/50 hover:bg-[#173D32] text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all opacity-0 group-hover/slider:opacity-100 shadow-lg cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next Slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/50 hover:bg-[#173D32] text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all opacity-0 group-hover/slider:opacity-100 shadow-lg cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Bottom Floating Dots & Counter */}
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between pointer-events-none z-10">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          {images.map((_, dotIdx) => (
            <button
              key={dotIdx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(dotIdx);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentIndex === dotIdx ? "w-6 bg-[#65E6B5]" : "w-1.5 bg-white/60 hover:bg-white"
              }`}
              aria-label={`Go to slide ${dotIdx + 1}`}
            />
          ))}
        </div>

        <span className="text-[10px] font-black tracking-widest text-white/90 bg-black/60 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-white/20">
          {isKn ? `${toKannadaDigits(currentIndex + 1)} / ${toKannadaDigits(images.length)}` : `${currentIndex + 1} / ${images.length}`}
        </span>
      </div>
    </div>
  );
}

export default function ActivitiesPage() {
  const { t, language } = useLanguage();
  const isKn = language === "kn";

  const [selectedTribe, setSelectedTribe] = useState<TravelTribe>("all");
  const [selectedDestination, setSelectedDestination] = useState<string>("all");
  const [selectedTimeOfDay, setSelectedTimeOfDay] = useState<TimeOfDay>("all");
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
    const matchTime = selectedTimeOfDay === "all" || act.timeOfDay === selectedTimeOfDay;
    return matchTribe && matchDest && matchTime;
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

  // Dynamic Tribe Hero Highlights
  const tribeThemes = {
    all: {
      headline: isKn ? "ಎಲ್ಲಾ ಪ್ರವಾಸ ಶೈಲಿಗಳ ಚಟುವಟಿಕೆಗಳು" : "Complete Activities Lookbook",
      summary: isKn ? "ಏಕಾಂಗಿ ಶಾಂತಿ, ಜೋಡಿಗಳ ಪ್ರಣಯ, ಸ್ನೇಹಿತರ ಸಾಹಸ ಅಥವಾ ಮಕ್ಕಳೊಂದಿಗಿನ ಸಂಭ್ರಮ—ಎಲ್ಲವೂ ಒಂದೇ ಕಡೆ." : "From dawn birding hides to Class 3 rapids and family pottery wheels."
    },
    single: {
      headline: isKn ? "ಏಕಾಂಗಿ ಪ್ರವಾಸಿಗರ ಅನ್ವೇಷಣೆ (Solo Retreat)" : "The Solo Explorer's Sanctuary",
      summary: isKn ? "ಮೌನ ಅರಣ್ಯ ಧ್ಯಾನ, ಏಕಾಂಗಿ ಕಯಾಕಿಂಗ್ ಮತ್ತು ಪಾರಂಪರಿಕ ಹಾದಿಗಳು. ಯಾವುದೇ ಗದ್ದಲವಿಲ್ಲದ ಸ್ವಂತಿಕೆಯ ಪಯಣ." : "Mindful solitude, zero motor wake waters, and restorative nature trails."
    },
    couple: {
      headline: isKn ? "ಜೋಡಿಗಳ ಪ್ರಣಯ ಪಯಣ (Couples & Romance)" : "Romantic Hideouts for Two",
      summary: isKn ? "ನಕ್ಷತ್ರಗಳ ಬೆಳಕಿನಲ್ಲಿ ನದಿಯ ಕ್ಯಾಂಪ್‌ಫೈರ್, ಸೂರ್ಯಾಸ್ತದ ಸಮುದ್ರ ಬಂಡೆಗಳ ನಡಿಗೆ ಮತ್ತು ಶಾಂತ ಅಳಿವೆ ಜಲವಿಹಾರ." : "Candlelit river embers, secret sunset headlands, and private wooden boats."
    },
    group: {
      headline: isKn ? "ಸ್ನೇಹಿತರ ಸಾಹಸ ಕೂಟ (Squads & Adventure)" : "High-Energy Squad Adventures",
      summary: isKn ? "ಕಾಳಿ ನದಿಯ ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್, ೪x೪ ರಾತ್ರಿ ಜೀಪ್ ಸಫಾರಿ ಮತ್ತು ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪ ಸ್ನಾರ್ಕ್ಲಿಂಗ್." : "Grade III roaring rapids, midnight 4x4 trails, and private island charters."
    },
    family: {
      headline: isKn ? "ಕುಟುಂಬ ಸಮೇತ ನಿಸರ್ಗ ಸಂಭ್ರಮ (Ages 4 to 80)" : "Multi-Generational Family Wonder",
      summary: isKn ? "ಶಾಂತ ಹರಿಗೋಲು ಜಲವಿಹಾರ, ತೋಟದ ಬಾಳೆಎಲೆ ಕಟ್ಟಿಗೆ ಒಲೆ ಊಟ, ಕುಂಬಾರರ ಮಣ್ಣಿನ ಕಲೆ ಮತ್ತು ಸುರಕ್ಷಿತ ಕಾಡಿನ ತೊರೆ." : "Ankle-deep crystal creeks, coracle fish feeding, pottery wheels, and feast on plantain leaves."
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F4ED] text-[#173D32] pb-32">
      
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
      {/* 1. FRESH EDITORIAL HERO: LOOKBOOK INTRO */}
      {/* ======================================================== */}
      <section className="relative pt-12 sm:pt-20 pb-8 sm:pb-12 px-4 sm:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-4">
          
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E8EFEA] border border-[#173D32]/15 text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-[#173D32] shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700 animate-pulse" />
            <span>
              {isKn
                ? "ಆವೋರಾ ವಿಶಿಷ್ಟ ಚಟುವಟಿಕೆಗಳು • ಸ್ಲೈಡಿಂಗ್ ಇಮೇಜ್ ಲುಕ್‌ಬುಕ್"
                : "AAVORA ACTIVITIES • INTERACTIVE SLIDING LOOKBOOK"}
            </span>
          </div>

          {/* Grand Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-black tracking-tight text-[#173D32] leading-[1.08]">
            {isKn ? (
              <>
                ಪ್ರತಿಯೊಬ್ಬರ ಪ್ರವಾಸ ಶೈಲಿಗೆ. <br />
                <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#173D32] via-[#2F6B58] to-[#173D32]">
                  ಏಕಾಂಗಿ, ಜೋಡಿ, ಸ್ನೇಹಿತರು ಮತ್ತು ಕುಟುಂಬದ ಸಾಹಸಗಳು.
                </span>
              </>
            ) : (
              <>
                Pursuits Tailored To Your Tribe. <br />
                <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#173D32] via-[#2F6B58] to-[#173D32]">
                  Solo, Couples, Squads & Family Wonder.
                </span>
              </>
            )}
          </h1>

          <p className="text-xs sm:text-sm lg:text-base text-[#52645B] max-w-2xl mx-auto font-sans leading-relaxed">
            {tribeThemes[selectedTribe].summary}
          </p>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 2. UNIQUE UI: THE TACTILE TRAVEL TRIBE DECK (HERO TABS) */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-6">
        <div className="bg-white rounded-[32px] p-4 sm:p-6 border border-[#D8DFD9] shadow-sm space-y-5">
          
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFECE6] pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#173D32]" />
              <span className="text-xs font-black uppercase tracking-widest text-[#173D32]">
                {isKn ? "ಯಾರೊಂದಿಗೆ ಪ್ರಯಾಣಿಸುತ್ತಿದ್ದೀರಿ? ಆಯ್ಕೆಮಾಡಿ:" : "Select Your Travel Tribe:"}
              </span>
            </div>
            <span className="text-xs text-[#596A61] font-medium">
              {isKn
                ? `${knDigits(filteredActivities.length)} ಚಟುವಟಿಕೆಗಳು ಲಭ್ಯವಿದೆ`
                : `${filteredActivities.length} Handcrafted Pursuits Available`}
            </span>
          </div>

          {/* Tribe Buttons Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
            {[
              {
                id: "all",
                label: isKn ? "ಎಲ್ಲಾ ಚಟುವಟಿಕೆಗಳು" : "All Activities",
                icon: Sparkles,
                badge: isKn ? "ಸಂಪೂರ್ಣ ಪಟ್ಟಿ" : "All Tribes",
                accent: "from-stone-800 to-stone-900"
              },
              {
                id: "single",
                label: isKn ? "ಏಕಾಂಗಿ ಪ್ರವಾಸಿ" : "Solo / Single",
                icon: User,
                badge: isKn ? "ಧ್ಯಾನ & ಶಾಂತಿ" : "Quiet Retreat",
                accent: "from-emerald-800 to-emerald-950"
              },
              {
                id: "couple",
                label: isKn ? "ಜೋಡಿಗಳಿಗೆ" : "Couples",
                icon: Heart,
                badge: isKn ? "ಪ್ರಣಯ & ನಕ್ಷತ್ರ" : "Romantic Sunset",
                accent: "from-rose-800 to-rose-950"
              },
              {
                id: "group",
                label: isKn ? "ಸ್ನೇಹಿತರ ಗುಂಪು" : "Group Squad",
                icon: Zap,
                badge: isKn ? "ತೀವ್ರ ಸಾಹಸ" : "High Energy",
                accent: "from-amber-800 to-amber-950"
              },
              {
                id: "family",
                label: isKn ? "ಕುಟುಂಬ ಸಮೇತ" : "Family with Kids",
                icon: Users,
                badge: isKn ? "ವಯಸ್ಸು ೪ ರಿಂದ ೮೦" : "Ages 4 to 80",
                accent: "from-blue-800 to-blue-950"
              },
            ].map((tribeOption) => {
              const active = selectedTribe === tribeOption.id;
              const Icon = tribeOption.icon;
              return (
                <button
                  key={tribeOption.id}
                  onClick={() => setSelectedTribe(tribeOption.id as TravelTribe)}
                  className={`p-4 rounded-2xl text-left border transition-all flex flex-col justify-between group relative overflow-hidden ${
                    active
                      ? "bg-[#173D32] text-white border-[#173D32] shadow-md scale-102"
                      : "bg-[#FBF9F4] text-[#173D32] border-[#E5E0D5] hover:bg-[#F2EFE8]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                      active ? "bg-white/20 text-[#65E6B5]" : "bg-[#E8EFEA] text-[#173D32]"
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    {active && <span className="w-2 h-2 rounded-full bg-[#65E6B5] animate-pulse" />}
                  </div>

                  <div>
                    <span className={`text-[9px] font-black uppercase tracking-wider block ${
                      active ? "text-[#65E6B5]" : "text-[#73847B]"
                    }`}>
                      {tribeOption.badge}
                    </span>
                    <span className="text-xs sm:text-sm font-bold block mt-0.5 leading-tight">
                      {tribeOption.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Secondary Sub-Bar: Regions & Time of Day */}
          <div className="pt-3 border-t border-[#EFECE6] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Destination Region */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-[11px] font-bold text-[#596A61] shrink-0 mr-1">
                {isKn ? "ಪ್ರದೇಶ:" : "Region:"}
              </span>
              {[
                { id: "all", label: isKn ? "ಎಲ್ಲಾ ಪ್ರದೇಶಗಳು" : "All Regions" },
                { id: "joida", label: isKn ? "ಜೋಯಿಡಾ" : "Joida" },
                { id: "dandeli", label: isKn ? "ದಾಂಡೇಲಿ" : "Dandeli" },
                { id: "gokarna", label: isKn ? "ಗೋಕರ್ಣ" : "Gokarna" },
                { id: "karwar", label: isKn ? "ಕಾರವಾರ" : "Karwar" },
              ].map((d) => {
                const active = selectedDestination === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDestination(d.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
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

            {/* Time of Day */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-[11px] font-bold text-[#596A61] shrink-0 mr-1">
                {isKn ? "ಸಮಯ:" : "Time:"}
              </span>
              {[
                { id: "all", label: isKn ? "ಎಲ್ಲಾ ಸಮಯ" : "All Day" },
                { id: "dawn", label: isKn ? "ಮುಂಜಾನೆ (೬-೮)" : "Dawn" },
                { id: "morning", label: isKn ? "ಬೆಳಿಗ್ಗೆ (೯-೧೨)" : "Morning" },
                { id: "afternoon", label: isKn ? "ಮಧ್ಯಾಹ್ನ (೧-೪)" : "Afternoon" },
                { id: "sunset", label: isKn ? "ಸೂರ್ಯಾಸ್ತ (೫-೬:೩೦)" : "Sunset" },
                { id: "night", label: isKn ? "ರಾತ್ರಿ (೭-೧೦)" : "Night" },
              ].map((tod) => {
                const active = selectedTimeOfDay === tod.id;
                return (
                  <button
                    key={tod.id}
                    onClick={() => setSelectedTimeOfDay(tod.id as TimeOfDay)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-stone-800 text-white shadow-2xs"
                        : "bg-[#F2EFE8] text-[#596A61] hover:text-[#173D32]"
                    }`}
                  >
                    {tod.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. UNIQUE MAGAZINE SLIDER CARDS (HORIZONTAL SPLIT LOOK) */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-4 space-y-8 sm:space-y-10">
        
        {filteredActivities.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#D8DFD9] space-y-3">
            <Compass className="w-10 h-10 text-stone-300 mx-auto" />
            <h3 className="text-lg font-bold text-[#173D32]">
              {isKn ? "ಯಾವುದೇ ಚಟುವಟಿಕೆಗಳು ಲಭ್ಯವಿಲ್ಲ" : "No Activities Found for this Filter"}
            </h3>
            <p className="text-xs text-[#596A61]">
              {isKn ? "ದಯವಿಟ್ಟು ಬೇರೆ ಪ್ರದೇಶ ಅಥವಾ ಪ್ರವಾಸ ಗುಂಪನ್ನು ಆಯ್ಕೆಮಾಡಿ." : "Try resetting your tribe, region, or time-of-day filters above."}
            </p>
            <button
              onClick={() => {
                setSelectedTribe("all");
                setSelectedDestination("all");
                setSelectedTimeOfDay("all");
              }}
              className="mt-2 px-5 py-2 rounded-full bg-[#173D32] text-white text-xs font-bold"
            >
              {isKn ? "ಎಲ್ಲಾ ಚಟುವಟಿಕೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ" : "Reset All Filters"}
            </button>
          </div>
        ) : (
          filteredActivities.map((act) => {
            const title = isKn ? act.titleKn : act.title;
            const destName = isKn ? act.destinationNameKn : act.destinationName;
            const tribeLabel = isKn ? act.tribeLabelKn : act.tribeLabel;
            const badge = isKn ? act.badgeKn : act.badge;
            const description = isKn ? act.descriptionKn : act.description;
            const storySnippet = isKn ? act.storySnippetKn : act.storySnippet;
            const duration = isKn ? act.durationKn : act.duration;
            const intensity = isKn ? act.intensityKn : act.intensity;
            const age = isKn ? act.ageRecommendationKn : act.ageRecommendation;
            const groupSize = isKn ? act.groupSizeKn : act.groupSize;
            const priceUnit = isKn ? act.priceUnitKn : act.priceUnit;
            const bestTime = isKn ? act.bestTimeKn : act.bestTime;
            const whatsIncluded = isKn ? act.whatsIncludedKn : act.whatsIncluded;
            const whatToBring = isKn ? act.whatToBringKn : act.whatToBring;
            const TribeIcon = act.tribeIcon;

            return (
              <div
                key={act.id}
                className="bg-white rounded-[36px] overflow-hidden border border-[#D8DFD9] shadow-md hover:shadow-2xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-0 group"
              >
                {/* Left 6 Columns: Interactive Sliding Image Showcase */}
                <div className="lg:col-span-6 relative p-3 sm:p-4 bg-stone-50">
                  <ActivityImageSlider images={act.images} title={title} isKn={isKn} />
                  
                  {/* Floating Tags On Top Left of the Slider Container */}
                  <div className="absolute top-6 left-6 z-20 flex flex-wrap items-center gap-1.5 pointer-events-none">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/95 text-[#173D32] shadow-sm backdrop-blur-md flex items-center gap-1.5">
                      <TribeIcon className="w-3.5 h-3.5 text-[#173D32]" />
                      <span>{tribeLabel}</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#173D32]/90 text-[#65E6B5] backdrop-blur-md">
                      {badge}
                    </span>
                  </div>

                  {/* Destination Pill Bottom-Left */}
                  <div className="absolute bottom-6 left-6 z-20 pointer-events-none flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-white text-[11px] font-bold border border-white/20">
                    <MapPin className="w-3.5 h-3.5 text-[#65E6B5]" />
                    <span>{destName}</span>
                  </div>
                </div>

                {/* Right 6 Columns: Comprehensive Narrative & Action Studio */}
                <div className="lg:col-span-6 p-6 sm:p-8 lg:p-9 flex flex-col justify-between space-y-6">
                  
                  {/* Top Block: Title & Narrative */}
                  <div className="space-y-4">
                    {/* Time & Difficulty Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 bg-[#E8EFEA] px-3 py-1 rounded-full text-xs font-bold text-[#173D32]">
                        <Clock className="w-3.5 h-3.5 text-[#173D32]" />
                        <span>{duration}</span>
                      </span>

                      <span className="bg-[#FAF7EE] border border-[#E8E4D5] px-3 py-1 rounded-full text-xs font-semibold text-[#596A61]">
                        {intensity}
                      </span>

                      <span className="bg-[#FAF7EE] border border-[#E8E4D5] px-3 py-1 rounded-full text-xs font-bold text-[#173D32]">
                        {age}
                      </span>
                    </div>

                    {/* Headline */}
                    <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#173D32] leading-tight group-hover:text-emerald-800 transition-colors">
                      {title}
                    </h2>

                    {/* Itinerary Story Snippet Callout */}
                    <p className="text-xs text-[#173D32] bg-[#F7F5EE] border-l-3 border-[#173D32] p-3 rounded-r-xl font-medium leading-relaxed italic">
                      "{storySnippet}"
                    </p>

                    {/* Full Description */}
                    <p className="text-xs sm:text-sm text-[#4A5951] leading-relaxed font-light">
                      {description}
                    </p>

                    {/* Specs Matrix: What's Included & What to Bring */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#EFECE6]">
                      {/* What's Included */}
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#173D32] block mb-2 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{isKn ? "ಸೌಲಭ್ಯಗಳು (ಒಳಗೊಂಡಿದೆ):" : "What is Included:"}</span>
                        </span>
                        <ul className="space-y-1.5 text-[11px] text-[#47574E]">
                          {whatsIncluded.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-emerald-700 font-bold">•</span>
                              <span className="line-clamp-1">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* What to Bring */}
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#596A61] block mb-2 flex items-center gap-1">
                          <Backpack className="w-3.5 h-3.5 text-[#596A61]" />
                          <span>{isKn ? "ಜೊತೆಯಲ್ಲಿ ತರಬೇಕಾದದ್ದು:" : "What to Bring:"}</span>
                        </span>
                        <ul className="space-y-1.5 text-[11px] text-[#596A61]">
                          {whatToBring.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-stone-400 font-bold">•</span>
                              <span className="line-clamp-1">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Block: Price & Dual Action Bar */}
                  <div className="pt-4 border-t border-[#EFECE6] space-y-4">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-[#73847B] block">
                          {isKn ? "ಸ್ಥಳೀಯ ಅಂದಾಜು ದರ" : "Transparent Rate"}
                        </span>
                        <div className="text-2xl font-black text-[#173D32]">
                          ₹{knDigits(act.pricePerPerson)}
                          <span className="text-xs font-normal text-[#596A61] ml-1">
                            / {priceUnit}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-[#73847B] block">
                          {isKn ? "ತಂಡದ ಗಾತ್ರ" : "Capacity"}
                        </span>
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 inline-block mt-0.5">
                          {groupSize}
                        </span>
                      </div>
                    </div>

                    {/* Dual Action Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModalActivity(act);
                          setIsEnquiryDrawerOpen(true);
                        }}
                        className="w-full py-3.5 px-4 rounded-2xl bg-[#173D32] hover:bg-[#244D3E] text-white text-xs font-black uppercase tracking-wider transition-all shadow-md hover:scale-101 active:scale-99 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Calendar className="w-4 h-4 text-[#65E6B5]" />
                        <span>{isKn ? "ಈ ಚಟುವಟಿಕೆ ಕಾಯ್ದಿರಿಸಿ" : "Book This Pursuit"}</span>
                      </button>

                      <Link
                        href={`/explore?destination=${act.destination}`}
                        className="w-full py-3.5 px-4 rounded-2xl bg-[#F4F1EA] hover:bg-[#EAE5D9] text-[#173D32] text-xs font-bold transition-all border border-[#D8DFD9] flex items-center justify-center gap-1.5"
                      >
                        <span>{isKn ? "ಈ ಸ್ಥಳದ ವಾಸ್ತವ್ಯಗಳು ವೀಕ್ಷಿಸಿ" : "View Stays Nearby"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* ======================================================== */}
      {/* 4. ACTIVITY INQUIRY MODAL / RESERVATION DESK */}
      {/* ======================================================== */}
      {isEnquiryDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-in fade-in">
          <div
            className="bg-[#FCFAF7] rounded-[36px] max-w-xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-9 shadow-2xl border border-[#D8DFD9] relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => {
                setIsEnquiryDrawerOpen(false);
                setActiveModalActivity(null);
              }}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-stone-200/80 text-[#596A61] hover:text-[#173D32] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="space-y-1 mb-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#173D32] bg-[#E8EFEA] px-3 py-1 rounded-full inline-block">
                {isKn ? "ಸ್ಥಳೀಯ ಚಟುವಟಿಕೆ ಸಮನ್ವಯ" : "Direct Pursuit Coordination"}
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
                  className="w-full py-3.5 rounded-full bg-[#173D32] hover:bg-[#244D3E] text-white text-xs font-extrabold uppercase tracking-widest shadow-xl transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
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
