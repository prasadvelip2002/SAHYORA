"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { toKannadaDigits } from "@/lib/translations";
import {
  Search,
  Plus,
  ShoppingCart,
  ArrowUpDown,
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
  ChevronDown,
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
  provider?: string;
  providerKn?: string;
  category?: "adventure" | "water" | "nature" | "culture";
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
  // ZUVANA-STYLE ATMOSPHERIC DANDELI ACTIVITIES
  // ==========================================
  {
    id: "act-water-zorbing",
    title: "Water zorbing",
    titleKn: "ಕಾಳಿ ನದಿಯಲ್ಲಿ ವಾಟರ್ ಜೋರ್ಬಿಂಗ್ ಜಲಕ್ರೀಡೆ",
    destination: "dandeli",
    destinationName: "Kali river dandeli",
    destinationNameKn: "ಕಾಳಿ ನದಿ ದಾಂಡೇಲಿ",
    provider: "kambrekar activity providers · Kali river dandeli",
    providerKn: "ಕಾಂಬ್ರೇಕರ್ ಆಕ್ಟಿವಿಟಿ ಪ್ರೊವೈಡರ್ಸ್ · ಕಾಳಿ ನದಿ ದಾಂಡೇಲಿ",
    category: "water",
    tribe: "group",
    tribeLabel: "Squad Splash",
    tribeLabelKn: "ಸ್ನೇಹಿತರ ಜಲಕ್ರೀಡೆ",
    rating: 4.9,
    reviewsCount: 142,
    ageRecommendation: "Age 8+",
    ageRecommendationKn: "ವಯಸ್ಸು ೮+",
    groupSize: "1 Person",
    groupSizeKn: "೧ ವ್ಯಕ್ತಿ",
    duration: "30 Minutes",
    durationKn: "೩೦ ನಿಮಿಷಗಳು",
    intensity: "Fun & Splash",
    intensityKn: "ಆಹ್ಲಾದಕರ ಜಲಕ್ರೀಡೆ",
    pricePerPerson: 100,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "Water Zorbing",
    badgeKn: "ವಾಟರ್ ಜೋರ್ಬಿಂಗ್",
    description: "Roll, tumble and float on the crystal surface of Kali river inside an inflatable transparent giant zorbing orb. 100% safe with certified life jackets.",
    descriptionKn: "ಕಾಳಿ ನದಿಯ ತಿಳಿ ನೀರಿನ ಮೇಲೆ ಪಾರದರ್ಶಕ ದೈತ್ಯ ಜೋರ್ಬಿಂಗ್ ಚೆಂಡಿನೊಳಗೆ ತೇಲುವ ರೋಮಾಂಚಕ ಜಲಕ್ರೀಡೆ. ಪ್ರಮಾಣೀಕೃತ ಲೈಫ್ ಜಾಕೆಟ್ ಮತ್ತು ನುರಿತ ಮಾರ್ಗದರ್ಶಕರ ಸಾಂಗತ್ಯ.",
    whatsIncluded: ["Inflatable giant water zorbing ball", "Certified buoyancy vest", "Instructor guidance", "Water safety marshal"],
    whatsIncludedKn: ["ವಾಟರ್ ಜೋರ್ಬಿಂಗ್ ಬಲೂನ್", "ಲೈಫ್ ಜಾಕೆಟ್", "ತರಬೇತುದಾರರ ಮಾರ್ಗದರ್ಶನ", "ಸುರಕ್ಷತಾ ಮೇಲ್ವಿಚಾರಣೆ"],
    whatToBring: ["Swimwear / nylon shorts", "Towel", "Waterproof pouch"],
    whatToBringKn: ["ಈಜುಡುಗೆ / ನೈಲಾನ್ ಬಟ್ಟೆ", "ಟವೆಲ್"],
    images: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "10:00 AM - 5:00 PM",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೧೦:೦೦ - ಸಂಜೆ ೫:೦೦"
  },
  {
    id: "act-kali-rafting-sprint",
    title: "Rafting",
    titleKn: "ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್ (ಮಿಡ್ ರನ್)",
    destination: "dandeli",
    destinationName: "Kali river dandeli",
    destinationNameKn: "ಕಾಳಿ ನದಿ ದಾಂಡೇಲಿ",
    provider: "kambrekar activity providers · Kali river dandeli",
    providerKn: "ಕಾಂಬ್ರೇಕರ್ ಆಕ್ಟಿವಿಟಿ ಪ್ರೊವೈಡರ್ಸ್ · ಕಾಳಿ ನದಿ ದಾಂಡೇಲಿ",
    category: "adventure",
    tribe: "group",
    tribeLabel: "Squad Thrill",
    tribeLabelKn: "ಸಾಹಸಿ ಗುಂಪು",
    rating: 5.0,
    reviewsCount: 280,
    ageRecommendation: "Age 12+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೨+",
    groupSize: "Up to 8 Persons",
    groupSizeKn: "೮ ಜನರವರೆಗೆ",
    duration: "1 Hour",
    durationKn: "೧ ಗಂಟೆ",
    intensity: "Class III Rapids",
    intensityKn: "ಗ್ರೇಡ್ ೩ ಅಲೆಗಳು",
    pricePerPerson: 200,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "River Rapids",
    badgeKn: "ಕಾಳಿ ಅಲೆಗಳು",
    description: "Conquer the famous Class 3 foaming white rapids of Kali river in Dandeli with national-certified rescue instructors. Includes natural whirlpool dip and rapid jumping.",
    descriptionKn: "ದಾಂಡೇಲಿಯ ಕಾಳಿ ನದಿಯ ರಭಸದ ಬಿಳಿ ಅಲೆಗಳಲ್ಲಿ ರಾಫ್ಟಿಂಗ್ ಸಾಹಸ. ರಾಷ್ಟ್ರೀಯ ಪ್ರಮಾಣೀಕೃತ ಮಾರ್ಗದರ್ಶಕರ ಸಾಂಗತ್ಯ, ಸುಳಿ ಜಲಕ್ರೀಡೆ ಮತ್ತು ಸುರಕ್ಷಿತ ಅನುಭವ.",
    whatsIncluded: ["Heavy-duty self-bailing raft", "CE certified helmets and life vests", "River safety rescuer escort", "Warm herbal tea after ride"],
    whatsIncludedKn: ["ರಾಫ್ಟ್ ಮತ್ತು ಸಲಕರಣೆಗಳು", "ಹೆಲ್ಮೆಟ್ ಮತ್ತು ಲೈಫ್ ಜಾಕೆಟ್", "ನದಿ ರಕ್ಷಣಾ ನಾಯಕ", "ಸಾಹಸದ ನಂತರ ಬಿಸಿ ಕಷಾಯ"],
    whatToBring: ["T-shirt and shorts", "Strap sandals", "Dry change of clothes"],
    whatToBringKn: ["ಉಡುಪು", "ಸ್ಟ್ರಾಪ್ ಚಪ್ಪಲಿ", "ಬದಲಾಯಿಸಲು ಬಟ್ಟೆ"],
    images: [
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "9:00 AM - 4:00 PM",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೦೦ - ಸಂಜೆ ೪:೦೦"
  },
  {
    id: "act-hornbill-kayak-run",
    title: "Kayaking",
    titleKn: "ಕಯಾಕಿಂಗ್ & ನದಿ ಪಯಣ",
    destination: "dandeli",
    destinationName: "Hornbill adventure · Kali river",
    destinationNameKn: "ಹಾರ್ನ್‌ಬಿಲ್ ಅಡ್ವೆಂಚರ್ · ಕಾಳಿ ನದಿ",
    provider: "Hornbill adventure",
    providerKn: "ಹಾರ್ನ್‌ಬಿಲ್ ಅಡ್ವೆಂಚರ್",
    category: "water",
    tribe: "single",
    tribeLabel: "Water Explorer",
    tribeLabelKn: "ಜಲಪಯಣ",
    rating: 4.9,
    reviewsCount: 168,
    ageRecommendation: "Age 10+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೦+",
    groupSize: "1-2 Persons",
    groupSizeKn: "೧-೨ ವ್ಯಕ್ತಿ",
    duration: "1 Hour",
    durationKn: "೧ ಗಂಟೆ",
    intensity: "Scenic & Calm",
    intensityKn: "ಶಾಂತ ಜಲಪಯಣ",
    pricePerPerson: 299,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "Kali Kayak",
    badgeKn: "ಕಾಳಿ ಕಯಾಕ್",
    description: "Glide gently over emerald waters surrounded by dense teak canopy and tropical birds. Single and tandem kayaks available with full safety gear.",
    descriptionKn: "ದಟ್ಟ ಅರಣ್ಯದ ನೆರಳಿನಲ್ಲಿ ಕಾಳಿ ನದಿಯ ಹಸಿರು ನೀರಿನ ಮೇಲೆ ಕಯಾಕ್ ಚಲಾಯಿಸುವ ಆನಂದ. ಸಿಂಗಲ್ ಮತ್ತು ಡಬಲ್ ಕಯಾಕ್ ಸೌಲಭ್ಯ.",
    whatsIncluded: ["Single or tandem kayak with paddles", "Buoyancy aid jacket", "Briefing by river guide", "Waterproof camera pouch loan"],
    whatsIncludedKn: ["ಕಯಾಕ್ ಮತ್ತು ಹುಟ್ಟುಗಳು", "ಲೈಫ್ ಜಾಕೆಟ್", "ಮಾರ್ಗದರ್ಶನ"],
    whatToBring: ["Comfortable quick-dry clothes", "Sun hat", "Waterproof pouch"],
    whatToBringKn: ["ಉಡುಪು", "ಟೋಪಿ"],
    images: [
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80"
    ],
    bestTime: "7:00 AM & 4:30 PM Sunset",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೭:೦೦ & ಸಂಜೆ ೪:೩೦"
  },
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
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"atmospheric" | "editorial">("atmospheric");
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");

  // Cart / Selected Activities for Quick Booking
  const [selectedCart, setSelectedCart] = useState<Activity[]>([]);

  // Detail Modal & Inquiry Drawer state
  const [detailModalActivity, setDetailModalActivity] = useState<Activity | null>(null);
  const [isEnquiryDrawerOpen, setIsEnquiryDrawerOpen] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [enquiryName, setEnquiryName] = useState("");
  const [enquiryPhone, setEnquiryPhone] = useState("");
  const [enquiryDate, setEnquiryDate] = useState("");
  const [enquiryParty, setEnquiryParty] = useState("group");
  const [enquiryGuests, setEnquiryGuests] = useState(2);
  const [enquiryNotes, setEnquiryNotes] = useState("");

  const knDigits = (val: number | string | undefined | null) =>
    isKn ? toKannadaDigits(val) : String(val ?? "");

  // Toggle activity into cart
  const toggleCartActivity = (act: Activity, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedCart((prev) => {
      const exists = prev.some((x) => x.id === act.id);
      if (exists) {
        return prev.filter((x) => x.id !== act.id);
      } else {
        return [...prev, act];
      }
    });
  };

  const isActivitySelected = (id: string) => selectedCart.some((x) => x.id === id);

  const cartTotalPrice = selectedCart.reduce((sum, item) => sum + item.pricePerPerson, 0);

  // Filter & Search activities
  const filteredActivities = ACTIVITIES_DATA.filter((act) => {
    const matchTribe = selectedTribe === "all" || act.tribe === selectedTribe;
    const matchDest = selectedDestination === "all" || act.destination === selectedDestination;
    const matchCat = selectedCategory === "all" || act.category === selectedCategory;

    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      act.title.toLowerCase().includes(q) ||
      act.titleKn.includes(q) ||
      (act.provider && act.provider.toLowerCase().includes(q)) ||
      act.destinationName.toLowerCase().includes(q) ||
      act.description.toLowerCase().includes(q);

    return matchTribe && matchDest && matchCat && matchQuery;
  }).sort((a, b) => {
    if (sortBy === "price-asc") return a.pricePerPerson - b.pricePerPerson;
    if (sortBy === "price-desc") return b.pricePerPerson - a.pricePerPerson;
    if (sortBy === "rating") return b.rating - a.rating;
    return 0;
  });

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEnquirySuccess(true);
    setTimeout(() => {
      setEnquirySuccess(false);
      setIsEnquiryDrawerOpen(false);
      setDetailModalActivity(null);
      setSelectedCart([]);
      setEnquiryName("");
      setEnquiryPhone("");
      setEnquiryNotes("");
    }, 4000);
  };

  const destinationLabels: Record<string, { en: string; kn: string }> = {
    all: { en: "All Western Ghats", kn: "ಎಲ್ಲಾ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳು" },
    dandeli: { en: "Dandeli", kn: "ದಾಂಡೇಲಿ" },
    joida: { en: "Joida", kn: "ಜೋಯಿಡಾ" },
    gokarna: { en: "Gokarna", kn: "ಗೋಕರ್ಣ" },
    karwar: { en: "Karwar", kn: "ಕಾರವಾರ" },
  };

  return (
    <div className="relative min-h-screen text-white pb-32">
      {/* ======================================================== */}
      {/* 1. CINEMATIC FULL-BLEED NATURE GATHERING BACKGROUND */}
      {/* ======================================================== */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=2400&q=85')",
          backgroundAttachment: "fixed",
        }}
      >
        {/* Dark Moody Twilight Overlay with Vignette Effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/75 to-black/92 backdrop-blur-[1.5px]" />
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 max-w-4xl mx-auto px-3.5 sm:px-6 pt-4 sm:pt-8 space-y-5 sm:space-y-6">
        
        {/* ======================================================== */}
        {/* 2. ATMOSPHERIC HEADER (ZUVANA INSPIRED) */}
        {/* ======================================================== */}
        <header className="flex flex-col items-center text-center space-y-2 pt-2">
          {/* Logo Mark & Location Indicator */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2">
              <span className="font-serif font-black tracking-[0.2em] text-xl sm:text-2xl uppercase text-white">
                AAVORA
              </span>
            </div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-emerald-400 font-semibold">
              {isKn ? "ದಾಂಡೇಲಿ & ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಅನ್ವೇಷಣೆ" : "Explore Dandeli & Western Ghats"}
            </p>
          </div>

          {/* Region Selector with Dropdown */}
          <div className="relative pt-0.5">
            <button
              type="button"
              onClick={() => setShowLocationMenu(!showLocationMenu)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-all shadow-xs cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isKn ? destinationLabels[selectedDestination]?.kn : destinationLabels[selectedDestination]?.en}</span>
              <ChevronDown className="w-3 h-3 text-stone-300" />
            </button>

            {/* Destination Dropdown */}
            {showLocationMenu && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-48 bg-stone-900/95 backdrop-blur-xl rounded-2xl p-1.5 border border-white/20 shadow-2xl z-50 animate-in fade-in zoom-in-95">
                {Object.entries(destinationLabels).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSelectedDestination(key);
                      setShowLocationMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-between ${
                      selectedDestination === key
                        ? "bg-emerald-500 text-[#0E241A]"
                        : "text-stone-200 hover:bg-white/10"
                    }`}
                  >
                    <span>{isKn ? label.kn : label.en}</span>
                    {selectedDestination === key && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Sub-navigation Bar */}
          <div className="flex items-center gap-4 text-xs pt-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-4 cursor-pointer"
            >
              {isKn ? "ಪೂರೈಕೆದಾರರಿಂದ ನೋಡಿ" : "Browse by provider"}
            </button>

            <span className="text-white/30">•</span>

            <button
              type="button"
              onClick={() => setViewMode(viewMode === "atmospheric" ? "editorial" : "atmospheric")}
              className="text-stone-300 hover:text-white font-medium flex items-center gap-1 cursor-pointer"
            >
              <SlidersHorizontal className="w-3 h-3 text-emerald-400" />
              <span>{viewMode === "atmospheric" ? (isKn ? "ಗ್ರಿಡ್ ನೋಟ" : "Switch to Grid") : (isKn ? "ಕಾರ್ಡ್ ನೋಟ" : "Switch to List")}</span>
            </button>
          </div>
        </header>

        {/* ======================================================== */}
        {/* 3. CENTERED FROSTED SEARCH PILL */}
        {/* ======================================================== */}
        <div className="relative max-w-xl mx-auto w-full">
          <div className="relative flex items-center">
            <Search className="absolute left-4 w-4 h-4 text-stone-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isKn ? "ಚಟುವಟಿಕೆಗಳನ್ನು ಹುಡುಕಿ... (ರಾಫ್ಟಿಂಗ್, ಕಯಾಕಿಂಗ್, ಜೋರ್ಬಿಂಗ್)" : "Search activities... (rafting, zorbing, kayaking)"}
              className="w-full bg-black/40 hover:bg-black/50 focus:bg-black/60 backdrop-blur-xl border border-white/20 focus:border-emerald-400 text-white placeholder-stone-400 rounded-full pl-11 pr-10 py-3 text-xs sm:text-sm font-medium focus:outline-none transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 p-1 text-stone-400 hover:text-white rounded-full transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* 4. HORIZONTAL FILTER PILLS */}
        {/* ======================================================== */}
        <div className="flex items-center justify-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none max-w-2xl mx-auto">
          {[
            { id: "all", label: isKn ? "ಎಲ್ಲಾ" : "All" },
            { id: "adventure", label: isKn ? "ಸಾಹಸ (Adventure)" : "Adventure" },
            { id: "water", label: isKn ? "ಜಲಕ್ರೀಡೆ (Water)" : "Water" },
            { id: "nature", label: isKn ? "ನಿಸರ್ಗ (Nature)" : "Nature" },
            { id: "culture", label: isKn ? "ಸಂಸ್ಕೃತಿ (Cultural)" : "Culture" },
          ].map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer ${
                  active
                    ? "bg-emerald-500 text-[#0E241A] shadow-md shadow-emerald-500/30 scale-105"
                    : "bg-white/10 hover:bg-white/20 text-stone-200 border border-white/10 backdrop-blur-md"
                }`}
              >
                {cat.label}
              </button>
            );
          })}

          {/* Quick Sort Dropdown Button */}
          <button
            type="button"
            onClick={() => {
              const modes: ("featured" | "price-asc" | "price-desc" | "rating")[] = ["featured", "price-asc", "price-desc", "rating"];
              const next = modes[(modes.indexOf(sortBy) + 1) % modes.length];
              setSortBy(next);
            }}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-stone-200 text-xs font-bold flex items-center gap-1 shrink-0 backdrop-blur-md cursor-pointer"
            title="Toggle sort order"
          >
            <ArrowUpDown className="w-3 h-3 text-emerald-400" />
            <span className="hidden sm:inline">
              {sortBy === "featured" ? (isKn ? "ಜನಪ್ರಿಯ" : "Sort") : sortBy === "price-asc" ? "₹ Low" : sortBy === "price-desc" ? "₹ High" : "★ Rating"}
            </span>
          </button>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs text-stone-300 max-w-2xl mx-auto px-1">
          <span>
            {filteredActivities.length} {isKn ? "ಲಭ್ಯವಿರುವ ಚಟುವಟಿಕೆಗಳು" : "activities found"}
          </span>
          {selectedCart.length > 0 && (
            <span className="text-emerald-400 font-bold">
              ✓ {selectedCart.length} {isKn ? "ಆಯ್ಕೆಮಾಡಲಾಗಿದೆ" : "in reservation bag"}
            </span>
          )}
        </div>

        {/* ======================================================== */}
        {/* 5. ATMOSPHERIC GLASSMORPHISM ACTIVITY CARDS LIST */}
        {/* ======================================================== */}
        {viewMode === "atmospheric" ? (
          <div className="space-y-3 sm:space-y-4 max-w-2xl mx-auto">
            {filteredActivities.length === 0 ? (
              <div className="bg-black/50 backdrop-blur-xl rounded-2xl p-8 text-center border border-white/10 text-stone-300 space-y-2">
                <Compass className="w-8 h-8 text-stone-400 mx-auto" />
                <p className="text-sm font-bold text-white">
                  {isKn ? "ಯಾವುದೇ ಚಟುವಟಿಕೆಗಳು ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತಿಲ್ಲ" : "No activities match your search"}
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                    setSelectedDestination("all");
                  }}
                  className="px-4 py-1.5 rounded-full bg-emerald-500 text-[#0E241A] text-xs font-bold"
                >
                  {isKn ? "ಫಿಲ್ಟರ್ ರದ್ದುಮಾಡಿ" : "Clear Filters"}
                </button>
              </div>
            ) : (
              filteredActivities.map((act) => {
                const title = isKn ? act.titleKn : act.title;
                const destName = isKn ? act.destinationNameKn : act.destinationName;
                const duration = isKn ? act.durationKn : act.duration;
                const age = isKn ? act.ageRecommendationKn : act.ageRecommendation;
                const providerText = isKn ? (act.providerKn || act.provider || `${destName} ಚಟುವಟಿಕೆ ಪೂರೈಕೆದಾರರು`) : (act.provider || `${destName} activity providers`);
                const isSelected = isActivitySelected(act.id);

                return (
                  <div
                    key={act.id}
                    onClick={() => setDetailModalActivity(act)}
                    className="bg-black/55 hover:bg-black/75 backdrop-blur-xl border border-white/10 hover:border-emerald-500/40 rounded-2xl p-3 sm:p-4 transition-all duration-300 shadow-xl flex items-center justify-between gap-3 sm:gap-4 group cursor-pointer"
                  >
                    {/* Left: Thumbnail Image */}
                    <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 border border-white/10 shadow-md bg-stone-900">
                      <img
                        src={act.images[0]}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80";
                        }}
                      />
                      {act.badge && (
                        <span className="absolute bottom-1.5 left-1.5 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-xs text-emerald-400 border border-white/10">
                          {isKn ? act.badgeKn : act.badge}
                        </span>
                      )}
                    </div>

                    {/* Middle: Details */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-white leading-snug line-clamp-1 group-hover:text-emerald-300 transition-colors">
                        {title}
                      </h3>

                      <div className="text-[11px] sm:text-xs text-stone-300 flex items-center gap-1 truncate font-medium">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{providerText}</span>
                      </div>

                      <div className="flex items-center gap-2 text-[10px] sm:text-[11px] text-stone-400 pt-0.5">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-stone-400" />
                          <span>{duration}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3 text-stone-400" />
                          <span>{age}</span>
                        </span>
                        {act.rating && (
                          <>
                            <span>•</span>
                            <span className="text-amber-400 font-bold flex items-center gap-0.5">
                              ★ {knDigits(act.rating.toFixed(1))}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Right: Price & Signature Green Plus Button */}
                    <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                      <div className="text-right">
                        <span className="text-base sm:text-lg font-black text-white block leading-none">
                          ₹{knDigits(act.pricePerPerson)}
                        </span>
                        <span className="text-[10px] text-stone-400 font-medium block pt-0.5">
                          {isKn ? "ವ್ಯಕ್ತಿಗೆ" : "per person"}
                        </span>
                      </div>

                      {/* Vibrant Green Circular Add Button (Exact Zuvana Match) */}
                      <button
                        type="button"
                        onClick={(e) => toggleCartActivity(act, e)}
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xl shadow-lg transition-transform active:scale-95 cursor-pointer ${
                          isSelected
                            ? "bg-emerald-600 text-white shadow-emerald-500/40 ring-2 ring-emerald-300"
                            : "bg-emerald-500 hover:bg-emerald-400 text-white shadow-emerald-500/30 hover:scale-105"
                        }`}
                        title={isSelected ? "Selected" : "Add to quick booking"}
                      >
                        {isSelected ? <Check className="w-5 h-5 text-white stroke-[3]" /> : <Plus className="w-5 h-5 text-white stroke-[3]" />}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          /* ======================================================== */
          /* 6. EDITORIAL MULTI-COLUMN GRID (FOR RICH PHOTO EXPANSION) */
          /* ======================================================== */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">
            {filteredActivities.map((act) => {
              const title = isKn ? act.titleKn : act.title;
              const destName = isKn ? act.destinationNameKn : act.destinationName;
              const duration = isKn ? act.durationKn : act.duration;
              const age = isKn ? act.ageRecommendationKn : act.ageRecommendation;
              const isSelected = isActivitySelected(act.id);

              return (
                <div
                  key={act.id}
                  onClick={() => setDetailModalActivity(act)}
                  className="bg-black/60 hover:bg-black/75 backdrop-blur-xl border border-white/10 hover:border-emerald-500/40 rounded-2xl p-4 transition-all duration-300 shadow-xl space-y-3 cursor-pointer group"
                >
                  <div className="relative h-44 rounded-xl overflow-hidden border border-white/10 bg-stone-900">
                    <img
                      src={act.images[0]}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-2.5 left-2.5 text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-emerald-400 border border-white/10">
                      {act.destinationName}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-amber-400 font-bold">★ {knDigits(act.rating.toFixed(1))}</span>
                      <span className="text-stone-400 text-[11px]">{duration} • {age}</span>
                    </div>
                    <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                      {title}
                    </h3>
                    <p className="text-xs text-stone-300 line-clamp-2">{isKn ? act.descriptionKn : act.description}</p>
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-base font-black text-white">₹{knDigits(act.pricePerPerson)}</span>
                      <span className="text-[10px] text-stone-400 ml-1">{isKn ? "ವ್ಯಕ್ತಿಗೆ" : "per person"}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => toggleCartActivity(act, e)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 ${
                        isSelected ? "bg-emerald-600 text-white" : "bg-emerald-500 text-[#0E241A]"
                      }`}
                    >
                      {isSelected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>{isSelected ? (isKn ? "ಆಯ್ಕೆಯಾಗಿದೆ" : "Selected") : (isKn ? "ಆಯ್ಕೆ ಮಾಡಿ" : "Add")}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* ======================================================== */}
      {/* 7. FLOATING RESERVATION BAG / CART BAR */}
      {/* ======================================================== */}
      {selectedCart.length > 0 && (
        <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#0F2921]/95 backdrop-blur-2xl border border-emerald-500/40 text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-4 sm:gap-6 animate-in fade-in slide-in-from-bottom-5 max-w-[94vw] w-fit">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-emerald-500 text-[#0E241A] flex items-center justify-center text-xs font-black">
              {selectedCart.length}
            </div>
            <div className="leading-tight">
              <span className="text-xs sm:text-sm font-bold block">
                {selectedCart.length} {selectedCart.length === 1 ? (isKn ? "ಚಟುವಟಿಕೆ" : "Activity") : (isKn ? "ಚಟುವಟಿಕೆಗಳು" : "Activities")}
              </span>
              <span className="text-[11px] text-emerald-400 font-extrabold">
                ₹{knDigits(cartTotalPrice)}
              </span>
            </div>
          </div>

          <div className="h-5 w-px bg-white/20" />

          <button
            type="button"
            onClick={() => {
              if (selectedCart.length > 0) {
                setDetailModalActivity(selectedCart[0]);
              }
              setIsEnquiryDrawerOpen(true);
            }}
            className="px-4.5 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#0E241A] text-xs font-black uppercase tracking-wider transition-all shadow-md hover:shadow-emerald-500/30 cursor-pointer flex items-center gap-1.5"
          >
            <span>{isKn ? "ತಕ್ಷಣ ಬುಕ್ ಮಾಡಿ" : "Book Instantly"}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ======================================================== */}
      {/* 8. DETAIL MODAL (WHEN ACTIVITY CLICKED) */}
      {/* ======================================================== */}
      {detailModalActivity && !isEnquiryDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in">
          <div
            className="bg-[#121E19] text-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-white/15 relative space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setDetailModalActivity(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Image Header */}
            <div className="relative h-60 sm:h-72 rounded-2xl overflow-hidden border border-white/10">
              <img
                src={detailModalActivity.images[0]}
                alt={detailModalActivity.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500 text-[#0E241A] inline-block mb-1">
                    {detailModalActivity.destinationName}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-serif font-black text-white">
                    {isKn ? detailModalActivity.titleKn : detailModalActivity.title}
                  </h2>
                </div>
                <div className="text-right">
                  <span className="text-xl font-serif font-black text-emerald-400 block">
                    ₹{knDigits(detailModalActivity.pricePerPerson)}
                  </span>
                  <span className="text-[10px] text-stone-300">/{isKn ? detailModalActivity.priceUnitKn : detailModalActivity.priceUnit}</span>
                </div>
              </div>
            </div>

            {/* Provider and Location */}
            <div className="flex items-center gap-2 text-xs text-stone-300 bg-white/5 p-3 rounded-xl border border-white/10">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{detailModalActivity.provider || detailModalActivity.destinationName}</span>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400">
                {isKn ? "ಸಾಹಸದ ವಿವರಣೆ" : "Experience Overview"}
              </h4>
              <p className="text-xs sm:text-sm text-stone-200 leading-relaxed font-light">
                {isKn ? detailModalActivity.descriptionKn : detailModalActivity.description}
              </p>
            </div>

            {/* What's Included */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400">
                {isKn ? "ಏನೆಲ್ಲಾ ಒಳಗೊಂಡಿದೆ" : "What is Included"}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {(isKn ? detailModalActivity.whatsIncludedKn : detailModalActivity.whatsIncluded).map((inc, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{inc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Bottom Action Button */}
            <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  toggleCartActivity(detailModalActivity);
                }}
                className={`px-4 py-2.5 rounded-full text-xs font-bold transition-all ${
                  isActivitySelected(detailModalActivity.id)
                    ? "bg-stone-800 text-stone-300 border border-white/20"
                    : "bg-white/10 hover:bg-white/20 text-white"
                }`}
              >
                {isActivitySelected(detailModalActivity.id) ? (isKn ? "ತೆಗೆದುಹಾಕಿ" : "Remove from Bag") : (isKn ? "+ ಬ್ಯಾಗ್‌ಗೆ ಸೇರಿಸಿ" : "+ Add to Bag")}
              </button>

              <button
                type="button"
                onClick={() => setIsEnquiryDrawerOpen(true)}
                className="px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#0E241A] text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/30"
              >
                {isKn ? "ಈಗಲೇ ಬುಕ್ ಮಾಡಿ" : "Book This Activity"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 9. FAST BOOKING & ENQUIRY DRAWER */}
      {/* ======================================================== */}
      {isEnquiryDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div
            className="bg-[#121E19] text-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-white/15 relative space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="text-base font-bold text-white">
                  {isKn ? "ತಕ್ಷಣದ ಚಟುವಟಿಕೆ ಬುಕಿಂಗ್" : "Instant Activity Reservation"}
                </h3>
                <p className="text-[11px] text-emerald-400">
                  {detailModalActivity?.title || "Dandeli & Western Ghats Pursuits"}
                </p>
              </div>
              <button
                onClick={() => setIsEnquiryDrawerOpen(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-stone-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {enquirySuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-white">
                  {isKn ? "ಧನ್ಯವಾದಗಳು! ಬುಕಿಂಗ್ ವಿನಂತಿ ಕಳುಹಿಸಲಾಗಿದೆ." : "Booking Request Received!"}
                </h4>
                <p className="text-xs text-stone-300">
                  {isKn ? "ನಮ್ಮ ಸ್ಥಳೀಯ ಮಾರ್ಗದರ್ಶಕರು WhatsApp ಮೂಲಕ ಸ್ಲಾಟ್ ದೃಢೀಕರಿಸಲಿದ್ದಾರೆ." : "Our certified local coordinator will confirm your time slot on WhatsApp."}
                </p>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    {isKn ? "ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು" : "Your Full Name"}
                  </label>
                  <input
                    type="text"
                    required
                    value={enquiryName}
                    onChange={(e) => setEnquiryName(e.target.value)}
                    placeholder="e.g. Ramesh Hegde"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    {isKn ? "ಮೊಬೈಲ್ / ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆ" : "Mobile / WhatsApp Number"}
                  </label>
                  <input
                    type="tel"
                    required
                    value={enquiryPhone}
                    onChange={(e) => setEnquiryPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                      {isKn ? "ದಿನಾಂಕ" : "Preferred Date"}
                    </label>
                    <input
                      type="date"
                      required
                      value={enquiryDate}
                      onChange={(e) => setEnquiryDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                      {isKn ? "ವ್ಯಕ್ತಿಗಳ ಸಂಖ್ಯೆ" : "No. of Guests"}
                    </label>
                    <select
                      value={enquiryGuests}
                      onChange={(e) => setEnquiryGuests(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-stone-900 border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? (isKn ? "ವ್ಯಕ್ತಿ" : "Guest") : (isKn ? "ಅತಿಥಿಗಳು" : "Guests")}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    {isKn ? "ವಿಶೇಷ ಕೋರಿಕೆಗಳು (ಐಚ್ಛಿಕ)" : "Special Requests (Optional)"}
                  </label>
                  <textarea
                    rows={2}
                    value={enquiryNotes}
                    onChange={(e) => setEnquiryNotes(e.target.value)}
                    placeholder={isKn ? "ಬೆಳಗಿನ ಸ್ಲಾಟ್, ಪಿಕ್-ಅಪ್ ಬೇಕೇ..." : "e.g. morning slot, need boat pick-up..."}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#0E241A] font-black uppercase tracking-wider text-xs shadow-lg shadow-emerald-500/30 transition-all cursor-pointer mt-2"
                >
                  {isKn ? "ಸ್ಲಾಟ್ ಕಾಯ್ದಿರಿಸಿ (ದೃಢೀಕರಣ ಪಡೆಯಿರಿ)" : "Confirm Activity Hold"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}