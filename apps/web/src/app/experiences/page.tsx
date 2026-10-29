"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { toKannadaDigits } from "@/lib/translations";
import {
  Compass,
  Star,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Users,
  Heart,
  PlusCircle,
  X,
  Camera,
  Lightbulb,
  ChevronRight,
  Filter,
  Check,
  Calendar,
  Waves,
  Trees,
  Sun,
  Anchor,
  Coffee,
  Volume2,
  VolumeX,
  Quote,
  Send,
  Navigation
} from "lucide-react";

interface ExperienceItem {
  id: string;
  title: string;
  titleKn: string;
  destination: "joida" | "dandeli" | "gokarna" | "karwar";
  destinationName: string;
  destinationNameKn: string;
  locationDetail: string;
  locationDetailKn: string;
  duration: string;
  durationKn: string;
  intensity: string;
  intensityKn: string;
  mood: "water" | "wildlife" | "coastal" | "island" | "plantation";
  badge: string;
  badgeKn: string;
  description: string;
  descriptionKn: string;
  guideInfo: string;
  guideInfoKn: string;
  image: string;
  elevationOrDepth?: string;
  elevationOrDepthKn?: string;
  bestTime: string;
  bestTimeKn: string;
}

interface TravelerJournal {
  id: string;
  authorName: string;
  authorNameKn?: string;
  authorCity: string;
  authorCityKn?: string;
  destination: "joida" | "dandeli" | "gokarna" | "karwar";
  destinationLabel: string;
  destinationLabelKn?: string;
  stayName: string;
  stayNameKn?: string;
  stayLink: string;
  visitDate: string;
  visitDateKn?: string;
  rating: number;
  headline: string;
  headlineKn?: string;
  story: string;
  storyKn?: string;
  secretTip: string;
  secretTipKn?: string;
  polaroidImage: string;
  polaroidCaption: string;
  polaroidCaptionKn?: string;
  passportStamp: string;
  passportStampKn?: string;
  likesCount: number;
  isVerified: boolean;
  avatarColor: string;
  rotationClass: string;
}

const EXPERIENCES_DATA: ExperienceItem[] = [
  // Dandeli
  {
    id: "exp-dandeli-1",
    title: "Kali River White Water Rafting",
    titleKn: "ಕಾಳಿ ನದಿ ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್",
    destination: "dandeli",
    destinationName: "Dandeli & Joida Border",
    destinationNameKn: "ದಾಂಡೇಲಿ ಮತ್ತು ಜೋಯಿಡಾ ಗಡಿ",
    locationDetail: "Ganeshgudi Ravine • Grade III",
    locationDetailKn: "ಗಣೇಶಗುಡಿ ಕಣಿವೆ • ಗ್ರೇಡ್ ೩",
    duration: "3.5 Hours",
    durationKn: "೩.೫ ಗಂಟೆಗಳು",
    intensity: "High Energy",
    intensityKn: "ಹೆಚ್ಚಿನ ಸಾಹಸ ಶಕ್ತಿ",
    mood: "water",
    badge: "Class 3 Rapids",
    badgeKn: "ಕ್ಲಾಸ್ ೩ ರಾಪಿಡ್ಸ್",
    description: "Charge through roaring basalt chasms flanked by untouched Western Ghats rainforest. Guided by local river stewards who know every whirlpool and hidden gravel eddy.",
    descriptionKn: "ದಟ್ಟ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಮಳೆಕಾಡಿನ ನಡುವೆ ಭೋರ್ಗರೆಯುವ ಕಪ್ಪು ಶಿಲೆಯ ಕಣಿವೆಯಲ್ಲಿ ರೋಮಾಂಚಕ ರಾಫ್ಟಿಂಗ್. ನದಿಯ ಪ್ರತಿಯೊಂದು ಸುಳಿ ಮತ್ತು ಗುಪ್ತ ಪ್ರವಾಹಗಳನ್ನು ಬಲ್ಲ ಸ್ಥಳೀಯ ಜಲ ರಕ್ಷಕರ ನೇರ ಮಾರ್ಗದರ್ಶನ.",
    guideInfo: "Certified river rescue naturalist team",
    guideInfoKn: "ಪ್ರಮಾಣೀಕೃತ ನದಿ ರಕ್ಷಣಾ ನಿಸರ್ಗ ತಜ್ಞ ತಂಡ",
    image: "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Rapid Drop: 80ft",
    elevationOrDepthKn: "ರಾಪಿಡ್ ಡ್ರಾಪ್: ೮೦ ಅಡಿ",
    bestTime: "9:00 AM (Water Release)",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೦೦ (ನೀರು ಬಿಡುವ ಸಮಯ)"
  },
  {
    id: "exp-dandeli-2",
    title: "Anshi Hornbill & Tiger Belt Dawn Safari",
    titleKn: "ಅಣಶಿ ವನ್ಯಜೀವಿ ಹಾಗೂ ಮಲಬಾರ್ ಹಾರ್ನ್‌ಬಿಲ್ ವೀಕ್ಷಣೆ",
    destination: "dandeli",
    destinationName: "Dandeli",
    destinationNameKn: "ದಾಂಡೇಲಿ",
    locationDetail: "Kali Tiger Reserve Outer Belt",
    locationDetailKn: "ಕಾಳಿ ಹುಲಿ ಸಂರಕ್ಷಿತ ಪ್ರದೇಶದ ಹೊರವಲಯ",
    duration: "3 Hours",
    durationKn: "೩ ಗಂಟೆಗಳು",
    intensity: "Gentle Trek",
    intensityKn: "ಸೌಮ್ಯ ನಡಿಗೆ",
    mood: "wildlife",
    badge: "Rare Birding",
    badgeKn: "ಅಪರೂಪದ ಪಕ್ಷಿವೀಕ್ಷಣೆ",
    description: "Hike at first light under towering teak giants to spot the Great Indian Hornbill and endemic Malabar Pied Hornbills returning to ancient nesting hollows.",
    descriptionKn: "ಮುಂಜಾನೆಯ ಮೊದಲ ಕಿರಣಗಳಲ್ಲಿ ಎತ್ತರದ ತೇಗದ ಮರಗಳ ನೆರಳಿನಲ್ಲಿ ನಡಿಗೆ. ಪುರಾತನ ಮರದ ಪೊಟರೆಗಳಿಗೆ ಮರಳುವ ಭವ್ಯ ಮಲಬಾರ್ ಪೈಡ್ ಹಾರ್ನ್‌ಬಿಲ್ ಹಕ್ಕಿಗಳ ಅದ್ಭುತ ದರ್ಶನ.",
    guideInfo: "Generational forest tracker",
    guideInfoKn: "ಪಾರಂಪರಿಕ ಅರಣ್ಯ ಪತ್ತೆದಾರ",
    image: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Altitude: 550m",
    elevationOrDepthKn: "ಎತ್ತರ: ೫೫೦ ಮೀಟರ್",
    bestTime: "6:00 AM Dawn",
    bestTimeKn: "ಮುಂಜಾನೆ ೬:೦೦"
  },
  {
    id: "exp-dandeli-3",
    title: "Syntheri Monolithic Granite Ravine",
    titleKn: "ಸಿಂಥೆರಿ ರಾಕ್ಸ್ ಗ್ರಾನೈಟ್ ಕಣಿವೆ ಅನ್ವೇಷಣೆ",
    destination: "dandeli",
    destinationName: "Dandeli & Joida",
    destinationNameKn: "ದಾಂಡೇಲಿ & ಜೋಯಿಡಾ",
    locationDetail: "Kaneri River Canyon",
    locationDetailKn: "ಕಾನೇರಿ ನದಿ ಕಣಿವೆ",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Moderate Hike",
    intensityKn: "ಮಧ್ಯಮ ಶ್ರೇಣಿಯ ಚಾರಣ",
    mood: "wildlife",
    badge: "Geological Marvel",
    badgeKn: "ಭೌಗೋಳಿಕ ವಿಸ್ಮಯ",
    description: "Descend into a 300-foot volcanic monolithic granite cliff sculpted by the roaring Kaneri stream over millions of years, populated by thousands of wild rock pigeons.",
    descriptionKn: "ಲಕ್ಷಾಂತರ ವರ್ಷಗಳಿಂದ ಕಾನೇರಿ ನದಿಯ ರಭಸದ ಹರಿವಿನಿಂದ ರೂಪುಗೊಂಡ ೩೦೦ ಅಡಿ ಎತ್ತರದ ಏಕಶಿಲಾ ಜ್ವಾಲಾಮುಖಿ ಗ್ರಾನೈಟ್ ಬಂಡೆಗಳ ಕಣಿವೆ. ಸಾವಿರಾರು ಕಾಡು ಪಾರಿವಾಳಗಳ ವಾಸಸ್ಥಾನ.",
    guideInfo: "Eco-tourism certified geologist guide",
    guideInfoKn: "ಪರಿಸರ-ಪ್ರವಾಸೋದ್ಯಮ ಪ್ರಮಾಣೀಕೃತ ಭೂವಿಜ್ಞಾನಿ ಮಾರ್ಗದರ್ಶಿ",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Canyon Depth: 300ft",
    elevationOrDepthKn: "ಕಣಿವೆ ಆಳ: ೩೦೦ ಅಡಿ",
    bestTime: "Early Morning",
    bestTimeKn: "ಮುಂಜಾನೆ ಸಮಯ"
  },

  // Joida
  {
    id: "exp-joida-1",
    title: "Supa Reservoir Island Kayaking",
    titleKn: "ಸೂಪಾ ಅಣೆಕಟ್ಟು ಹಿನ್ನೀರು ಕಯಾಕಿಂಗ್",
    destination: "joida",
    destinationName: "Joida Basin",
    destinationNameKn: "ಜೋಯಿಡಾ ಕಣಿವೆ",
    locationDetail: "Supa Backwater Archipelago",
    locationDetailKn: "ಸೂಪಾ ಹಿನ್ನೀರಿನ ದ್ವೀಪ ಸಮೂಹ",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Tranquil & Still",
    intensityKn: "ಶಾಂತ ಮತ್ತು ನಿಶ್ಚಲ",
    mood: "water",
    badge: "Mirror Waters",
    badgeKn: "ಸ್ಫಟಿಕ ಜಲರಾಶಿ",
    description: "Glide across glass-calm waters to uninhabited forest islets. Zero motorboat wakes, complete silence, and mountain mist wrapping the canopy.",
    descriptionKn: "ಕನ್ನಡಿಯಂತೆ ಹೊಳೆಯುವ ಶಾಂತ ಹಿನ್ನೀರಿನಲ್ಲಿ ನಿರ್ಜನ ಅರಣ್ಯ ದ್ವೀಪಗಳತ್ತ ದೋಣಿ ಪಯಣ. ಯಾವುದೇ ಮೋಟಾರ್ ಶಬ್ದವಿಲ್ಲ, ಸಂಪೂರ್ಣ ಪ್ರಶಾಂತತೆ ಮತ್ತು ಬೆಟ್ಟಗಳನ್ನು ಆವರಿಸಿದ ಮಂಜು.",
    guideInfo: "Local water sports steward",
    guideInfoKn: "ಸ್ಥಳೀಯ ಜಲಕ್ರೀಡಾ ಮಾರ್ಗದರ್ಶಿ",
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Water Depth: 120m",
    elevationOrDepthKn: "ನೀರಿನ ಆಳ: ೧೨೦ ಮೀಟರ್",
    bestTime: "Sunrise 6:30 AM",
    bestTimeKn: "ಸೂರ್ಯೋದಯ ಬೆಳಿಗ್ಗೆ ೬:೩೦"
  },
  {
    id: "exp-joida-2",
    title: "Pepper & Vanilla Generational Trail",
    titleKn: "ಸಾಂಪ್ರದಾಯಿಕ ಸಾಂಬಾರ ಪದಾರ್ಥಗಳ ತೋಟದ ನಡಿಗೆ",
    destination: "joida",
    destinationName: "Joida",
    destinationNameKn: "ಜೋಯಿಡಾ",
    locationDetail: "Castlerock Foothills Homestay",
    locationDetailKn: "ಕ್ಯಾಸಲ್‌ರಾಕ್ ತಪ್ಪಲಿನ ಹೋಮ್‌ಸ್ಟೇ",
    duration: "1.5 Hours",
    durationKn: "೧.೫ ಗಂಟೆಗಳು",
    intensity: "Leisure Walk",
    intensityKn: "ವಿರಾಮದ ನಡಿಗೆ",
    mood: "plantation",
    badge: "Forest to Table",
    badgeKn: "ತೋಟದಿಂದ ನೇರ ಊಟ",
    description: "Touch, smell, and harvest fresh green cardamom, wild black pepper vines, and nutmeg alongside family elders who have nurtured the estate for 80+ years.",
    descriptionKn: "೮೦ಕ್ಕೂ ಹೆಚ್ಚು ವರ್ಷಗಳಿಂದ ತೋಟವನ್ನು ಪೋಷಿಸಿದ ಕುಟುಂಬದ ಹಿರಿಯರೊಂದಿಗೆ ತಾಜಾ ಹಸಿರು ಏಲಕ್ಕಿ, ಕಾಳುಮೆಣಸು ಮತ್ತು ಜಾಕಾಯಿ ಕೊಯ್ಲು ಮಾಡಿ ಸಾಂಬಾರ ಪರಿಮಳ ಆಸ್ವಾದಿಸಿ.",
    guideInfo: "Host family elder",
    guideInfoKn: "ತೋಟದ ಮಾಲೀಕ ಹಿರಿಯರು",
    image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Woodfire Lunch Included",
    elevationOrDepthKn: "ಕಟ್ಟಿಗೆ ಒಲೆಯ ಊಟ ಸೇರಿದೆ",
    bestTime: "10:30 AM",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೧೦:೩೦"
  },

  // Gokarna
  {
    id: "exp-gokarna-1",
    title: "Five-Beach Sacred Clifftop Trek",
    titleKn: "ಐದು ಕಡಲತೀರಗಳ ಕಡಿದಾದ ಬಂಡೆಗಳ ಟ್ರೆಕ್",
    destination: "gokarna",
    destinationName: "Gokarna",
    destinationNameKn: "ಗೋಕರ್ಣ",
    locationDetail: "Kudle to Paradise Headlands",
    locationDetailKn: "ಕುಡ್ಲೆ ಯಿಂದ ಪ್ಯಾರಡೈಸ್ ತೀರದವರೆಗೆ",
    duration: "4 Hours",
    durationKn: "೪ ಗಂಟೆಗಳು",
    intensity: "Scenic Coastal Trail",
    intensityKn: "ಕರಾವಳಿ ದೃಶ್ಯಾವಳಿ ನಡಿಗೆ",
    mood: "coastal",
    badge: "Ocean Vistas",
    badgeKn: "ಸಾಗರ ದರ್ಶನ",
    description: "Hike secret shepherd cliff paths connecting Kudle Beach, Om Beach, Half Moon Cove, and pristine Paradise Beach away from commercial roads.",
    descriptionKn: "ಕುಡ್ಲೆ, ಓಂ ಬೀಚ್, ಹಾಫ್ ಮೂನ್ ಮತ್ತು ನಿರ್ಮಲ ಪ್ಯಾರಡೈಸ್ ಕಡಲತೀರಗಳನ್ನು ಸಂಪರ್ಕಿಸುವ ಪುರಾತನ ಕಡಿದಾದ ಬಂಡೆಗಳ ಹಾದಿಯಲ್ಲಿ ರೋಮಾಂಚಕ ಚಾರಣ.",
    guideInfo: "Coastal naturalist & lifeguard",
    guideInfoKn: "ಕರಾವಳಿ ನಿಸರ್ಗ ತಜ್ಞ ಮತ್ತು ಜೀವರಕ್ಷಕ",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Trail Distance: 7.5 km",
    elevationOrDepthKn: "ಚಾರಣ ದೂರ: ೭.೫ ಕಿ.ಮೀ",
    bestTime: "3:30 PM to Sunset",
    bestTimeKn: "ಮಧ್ಯಾಹ್ನ ೩:೩೦ ರಿಂದ ಸೂರ್ಯಾಸ್ತ"
  },
  {
    id: "exp-gokarna-2",
    title: "Twilight Ocean Kayaking & Dolphin Watch",
    titleKn: "ಸೂರ್ಯಾಸ್ತ ಕಯಾಕಿಂಗ್ ಮತ್ತು ಡಾಲ್ಫಿನ್ ವೀಕ್ಷಣೆ",
    destination: "gokarna",
    destinationName: "Gokarna",
    destinationNameKn: "ಗೋಕರ್ಣ",
    locationDetail: "Belekan Cove & Om Headland",
    locationDetailKn: "ಬೆಲೆಕನ್ ಕೋವ್ ಮತ್ತು ಓಂ ಬೀಚ್",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Calm Sea Paddle",
    intensityKn: "ಶಾಂತ ಸಮುದ್ರ ಪಯಣ",
    mood: "coastal",
    badge: "Dolphin Pods",
    badgeKn: "ಡಾಲ್ಫಿನ್ ಹಿಂಡು",
    description: "Paddle along rugged red laterite sea cliffs at twilight when pods of Indo-Pacific humpback dolphins breach in the warm coastal shallows.",
    descriptionKn: "ಸಂಜೆಯ ಹೊಂಬಣ್ಣದ ಬೆಳಕಿನಲ್ಲಿ ಕೆಂಪು ಲ್ಯಾಟರೈಟ್ ಸಮುದ್ರ ಬಂಡೆಗಳ ಪಕ್ಕದಲ್ಲಿ ಕಯಾಕಿಂಗ್. ಕರಾವಳಿ ತೀರದ ಬಳಿ ಹಂಪ್‌ಬ್ಯಾಕ್ ಡಾಲ್ಫಿನ್‌ಗಳ ನೆಗೆತವನ್ನು ಕಣ್ತುಂಬಿಕೊಳ್ಳಿ.",
    guideInfo: "Certified sea kayak guide",
    guideInfoKn: "ಪ್ರಮಾಣೀಕೃತ ಸಮುದ್ರ ಕಯಾಕ್ ಗೈಡ್",
    image: "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Sunset Viewing",
    elevationOrDepthKn: "ಸೂರ್ಯಾಸ್ತ ವೀಕ್ಷಣೆ",
    bestTime: "5:00 PM Golden Hour",
    bestTimeKn: "ಸಂಜೆ ೫:೦೦ ಸುವರ್ಣ ಕಾಲ"
  },

  // Karwar
  {
    id: "exp-karwar-1",
    title: "Kurumgad Island Tortoise Sanctuary & Reef",
    titleKn: "ಕುರುಮ್‌ಗಡ್ ಆಮೆ ದ್ವೀಪ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮತ್ತು ಹವಳ ತೀರ",
    destination: "karwar",
    destinationName: "Karwar",
    destinationNameKn: "ಕಾರವಾರ",
    locationDetail: "Kurumgad Island Outpost",
    locationDetailKn: "ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪ",
    duration: "4 Hours",
    durationKn: "೪ ಗಂಟೆಗಳು",
    intensity: "Boat & Snorkel",
    intensityKn: "ದೋಣಿ & ಸ್ನಾರ್ಕ್ಲಿಂಗ್",
    mood: "island",
    badge: "Private Island",
    badgeKn: "ಖಾಸಗಿ ದ್ವೀಪ",
    description: "Take a wooden boat to the tortoise-shaped isle of Kurumgad. Snorkel shallow coral gardens inhabited by green sea turtles, then hike to the ancient hilltop fortress shrine.",
    descriptionKn: "ಮರದ ದೋಣಿಯಲ್ಲಿ ಆಮೆಯಾಕಾರದ ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪಕ್ಕೆ ಪಯಣ. ಹಸಿರು ಕಡಲಾಮೆಗಳಿರುವ ಹವಳದ ತೋಟಗಳಲ್ಲಿ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮಾಡಿ, ಬೆಟ್ಟದ ಮೇಲಿನ ೩೦೦ ವರ್ಷ ಹಳೆಯ ಕೋಟೆ ದೇಗುಲಕ್ಕೆ ಚಾರಣ ಮಾಡಿ.",
    guideInfo: "Certified PADI divemaster",
    guideInfoKn: "ಪ್ರಮಾಣೀಕೃತ PADI ಡೈವ್ ಮಾಸ್ಟರ್",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Reef Depth: 3m - 7m",
    elevationOrDepthKn: "ಹವಳದ ಆಳ: ೩ ರಿಂದ ೭ ಮೀಟರ್",
    bestTime: "Morning Low Tide",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ಕಡಿಮೆ ಉಬ್ಬರದ ಸಮಯ"
  },
  {
    id: "exp-karwar-2",
    title: "Kali Estuary Silent Mangrove Boat Safari",
    titleKn: "ಕಾಳಿ ನದಿಯ ಅಳಿವೆ ಮ್ಯಾಂಗ್ರೋವ್ ದೋಣಿ ವಿಹಾರ",
    destination: "karwar",
    destinationName: "Karwar",
    destinationNameKn: "ಕಾರವಾರ",
    locationDetail: "Kali Meets Arabian Sea",
    locationDetailKn: "ಕಾಳಿ ನದಿ ಮತ್ತು ಅರಬ್ಬೀ ಸಮುದ್ರ ಸಂಗಮ",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Leisure Cruise",
    intensityKn: "ವಿರಾಮದ ಜಲವಿಹಾರ",
    mood: "island",
    badge: "Eco-Estuary",
    badgeKn: "ಪರಿಸರ-ಸ್ನೇಹಿ ಅಳಿವೆ",
    description: "Drift through dense mangrove tunnels where river terns, white-bellied sea eagles, and giant kingfishers hunt over tidal sandbars.",
    descriptionKn: "ದಟ್ಟ ಮ್ಯಾಂಗ್ರೋವ್ ಸುರಂಗಗಳ ನಡುವೆ ಶಾಂತ ದೋಣಿ ವಿಹಾರ. ನದಿಯ ಮರಳುಗುಡ್ಡೆಗಳ ಮೇಲೆ ಬಿಳಿ ಹೊಟ್ಟೆಯ ಸಮುದ್ರ ಗರುಡ ಮತ್ತು ಮಿಂಚುಳ್ಳಿಗಳ ಬೇಟೆಯ ಅದ್ಭುತ ನೋಟ.",
    guideInfo: "Traditional estuary fisherman",
    guideInfoKn: "ಪಾರಂಪರಿಕ ಅಳಿವೆ ಮೀನುಗಾರರು",
    image: "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Calm Brackish Waters",
    elevationOrDepthKn: "ಶಾಂತ ನದೀಮುಖ ಜಲರಾಶಿ",
    bestTime: "4:00 PM Sunset",
    bestTimeKn: "ಸಂಜೆ ೪:೦೦ ಸೂರ್ಯಾಸ್ತ"
  }
];

const INITIAL_JOURNALS: TravelerJournal[] = [
  {
    id: "journal-1",
    authorName: "Ananya & Rohan Kulkarni",
    authorNameKn: "ಅನನ್ಯಾ & ರೋಹನ್ ಕುಲಕರ್ಣಿ",
    authorCity: "Bengaluru, Karnataka",
    authorCityKn: "ಬೆಂಗಳೂರು, ಕರ್ನಾಟಕ",
    destination: "joida",
    destinationLabel: "Joida Heartland",
    destinationLabelKn: "ಜೋಯಿಡಾ ಹೃದಯಭಾಗ",
    stayName: "River Mist Homestay, Joida",
    stayNameKn: "ರಿವರ್ ಮಿಸ್ಟ್ ಹೋಮ್‌ಸ್ಟೇ, ಜೋಯಿಡಾ",
    stayLink: "/explore?destination=joida",
    visitDate: "October 2026",
    visitDateKn: "ಅಕ್ಟೋಬರ್ ೨೦೨೬",
    rating: 5,
    headline: "We woke up to three Great Hornbills eating jackfruit 15 feet from our bed.",
    headlineKn: "ನಮ್ಮ ಹಾಸಿಗೆಯಿಂದ ಕೇವಲ ೧೫ ಅಡಿ ದೂರದಲ್ಲಿ ಮೂರು ದೊಡ್ಡ ಹಾರ್ನ್‌ಬಿಲ್ ಹಕ್ಕಿಗಳು ಹಲಸಿನ ಹಣ್ಣು ತಿನ್ನುತ್ತಿದ್ದವು.",
    story:
      "We almost booked a generic resort in Dandeli, but Aavora guided us deeper into Joida. The timber cottage was 20 steps from the Kali river. At 6:15 AM, mist rose like smoke from the river, and three Great Pied Hornbills glided into the tree right outside our verandah. Host Mahesh arranged a wooden raft down a secret tributary—no tourists, zero motor engine noise. Just unadulterated nature.",
    storyKn:
      "ನಾವು ದಾಂಡೇಲಿಯಲ್ಲಿ ಸಾಮಾನ್ಯ ರೆಸಾರ್ಟ್ ಬುಕ್ ಮಾಡಲು ಹೊರಟಿದ್ದೆವು, ಆದರೆ ಆವೋರಾ ನಮ್ಮನ್ನು ಜೋಯಿಡಾದ ಆಳಕ್ಕೆ ಕರೆದೊಯ್ದಿತು. ಮರದ ಸುಂದರ ಕಾಟೇಜ್ ಕಾಳಿ ನದಿಯಿಂದ ಕೇವಲ ೨೦ ಹೆಜ್ಜೆ ದೂರದಲ್ಲಿತ್ತು. ಮುಂಜಾನೆ ೬:೧೫ಕ್ಕೆ ನದಿಯಿಂದ ಮಂಜು ಹೊಗೆಯಂತೆ ಏಳುತ್ತಿತ್ತು, ಮತ್ತು ಮೂರು ಭವ್ಯ ಹಾರ್ನ್‌ಬಿಲ್ ಹಕ್ಕಿಗಳು ನಮ್ಮ ವರಾಂಡಾದ ಮರಕ್ಕೆ ಬಂದಿಳಿದವು. ಅತಿಥೇಯ ಮಹೇಶ್ ಅವರು ಮೋಟಾರ್ ಶಬ್ದವಿಲ್ಲದ ರಹಸ್ಯ ನದಿಯ ಉಪನದಿ ಕಡೆ ಮರದ ರಾಫ್ಟ್ ವ್ಯವಸ್ಥೆ ಮಾಡಿದ್ದರು. ಪರಿಶುದ್ಧ ಪ್ರಕೃತಿ!",
    secretTip: "Ask Mahesh for his homemade wild raw jackfruit sukka. And wake up before 6:00 AM for the river mist!",
    secretTipKn: "ಮಹೇಶ್ ಅವರ ಮನೆಯಲ್ಲಿ ತಯಾರಿಸಿದ ಕಾಡು ಹಲಸಿನಕಾಯಿ ಸುಕ್ಕಾ ರುಚಿ ನೋಡಲು ಮರೆಯಬೇಡಿ. ಮತ್ತು ನದಿಯ ಮಂಜು ಸವಿಯಲು ಬೆಳಿಗ್ಗೆ ೬:೦೦ ಗಂಟೆಯ ಮೊದಲು ಎದ್ದೇಳಿ!",
    polaroidImage: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80",
    polaroidCaption: "Kali river mist at 6:15 AM • Joida",
    polaroidCaptionKn: "ಬೆಳಿಗ್ಗೆ ೬:೧೫ರ ನದಿ ಮಂಜು • ಜೋಯಿಡಾ",
    passportStamp: "JOIDA • 2026",
    passportStampKn: "ಜೋಯಿಡಾ • ೨೦೨೬",
    likesCount: 64,
    isVerified: true,
    avatarColor: "bg-[#173D32]",
    rotationClass: "rotate-[-1deg]"
  },
  {
    id: "journal-2",
    authorName: "Vikramaditya Hegde",
    authorNameKn: "ವಿಕ್ರಮಾದಿತ್ಯ ಹೆಗಡೆ",
    authorCity: "Hubballi, Karnataka",
    authorCityKn: "ಹುಬ್ಬಳ್ಳಿ, ಕರ್ನಾಟಕ",
    destination: "dandeli",
    destinationLabel: "Dandeli Corridors",
    destinationLabelKn: "ದಾಂಡೇಲಿ ಕಾರಿಡಾರ್",
    stayName: "Wild Rapids & Teak Corridors",
    stayNameKn: "ವೈಲ್ಡ್ ರಾಪಿಡ್ಸ್ & ತೇಗದ ವನ",
    stayLink: "/explore?destination=dandeli",
    visitDate: "September 2026",
    visitDateKn: "ಸೆಪ್ಟೆಂಬರ್ ೨೦೨೬",
    rating: 5,
    headline: "Our rafting guide was born by the river; he navigated rapids like a poet.",
    headlineKn: "ನಮ್ಮ ರಾಫ್ಟಿಂಗ್ ಗೈಡ್ ನದಿ ತೀರದಲ್ಲೇ ಬೆಳೆದವರು; ಕವಿಯಂತೆ ನದಿಯ ಅಲೆಗಳನ್ನು ನಡೆಸಿದರು.",
    story:
      "Commercial agencies cram 10 strangers into leaky boats. Through Aavora, our guide Ramesh was a 3rd-generation riverman. He read every current and whirlpool like the back of his hand. When we hit the Grade III drop, the adrenaline was unreal. Later, we stopped at an ancient natural whirlpool for body-surfing in our life jackets. The price included all statutory taxes, zero surprise booking surcharges.",
    storyKn:
      "ಸಾಮಾನ್ಯ ಏಜೆನ್ಸಿಗಳು ಹಳೆಯ ದೋಣಿಗಳಲ್ಲಿ ೧೦ ಅಪರಿಚಿತರನ್ನು ತುಂಬುತ್ತವೆ. ಆದರೆ ಆವೋರಾ ಮೂಲಕ ನಮಗೆ ಸಿಕ್ಕ ರಮೇಶ್ ೩ನೇ ತಲೆಮಾರಿನ ನದಿ ತಜ್ಞರು. ಪ್ರತಿಯೊಂದು ಸುಳಿ ಮತ್ತು ಅಲೆಗಳನ್ನು ಅಂಗೈಯಂತೆ ಅರಿತಿದ್ದರು. ಗ್ರೇಡ್ ೩ ಅಲೆಗಳಿಗೆ ಅಪ್ಪಳಿಸಿದಾಗ ಬಂದ ರೋಮಾಂಚನ ಅದ್ಭುತವಾಗಿತ್ತು. ನಂತರ ನೈಸರ್ಗಿಕ ಜಲಸುಳಿಯಲ್ಲಿ ಬಾಡಿ ಸರ್ಫಿಂಗ್ ಮಾಡಿದೆವು. ಬುಕಿಂಗ್ ಸಮಯದಲ್ಲಿ ಯಾವುದೇ ರಹಸ್ಯ ಹೆಚ್ಚುವರಿ ಶುಲ್ಕಗಳಿರಲಿಲ್ಲ.",
    secretTip: "Book the 9:00 AM rafting slot before the dam discharge creates heavy turbulence. Secure your sandals!",
    secretTipKn: "ಅಣೆಕಟ್ಟಿನ ನೀರು ಬಿಡುವ ಮುನ್ನ ಬೆಳಿಗ್ಗೆ ೯:೦೦ ಗಂಟೆಯ ರಾಫ್ಟಿಂಗ್ ಸ್ಲಾಟ್ ಆಯ್ಕೆಮಾಡಿ. ಚಪ್ಪಲಿಗಳನ್ನು ಭದ್ರವಾಗಿ ಕಟ್ಟಿಕೊಳ್ಳಿ!",
    polaroidImage: "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80",
    polaroidCaption: "Grade III rapids drop • Ganeshgudi",
    polaroidCaptionKn: "ಗ್ರೇಡ್ ೩ ರಾಪಿಡ್ಸ್ ಡ್ರಾಪ್ • ಗಣೇಶಗುಡಿ",
    passportStamp: "KALI RAPIDS • 2026",
    passportStampKn: "ಕಾಳಿ ರಾಪಿಡ್ಸ್ • ೨೦೨೬",
    likesCount: 52,
    isVerified: true,
    avatarColor: "bg-teal-900",
    rotationClass: "rotate-[1.5deg]"
  },
  {
    id: "journal-3",
    authorName: "Elena & Dr. Marcus Weber",
    authorNameKn: "ಎಲೆನಾ & ಡಾ. ಮಾರ್ಕಸ್ ವೆಬರ್",
    authorCity: "Munich & Goa",
    authorCityKn: "ಮ್ಯೂನಿಚ್ & ಗೋವಾ",
    destination: "gokarna",
    destinationLabel: "Gokarna Cliffs",
    destinationLabelKn: "ಗೋಕರ್ಣ ಬಂಡೆಗಳು",
    stayName: "Gokarna Cliffside Yoga Sanctuary",
    stayNameKn: "ಗೋಕರ್ಣ ಕ್ಲಿಫ್‌ಸೈಡ್ ಯೋಗ ಸ್ಯಾಂಕ್ಚುರಿ",
    stayLink: "/explore?destination=gokarna",
    visitDate: "October 2026",
    visitDateKn: "ಅಕ್ಟೋಬರ್ ೨೦೨೬",
    rating: 5,
    headline: "Perched high on the laterite cliffs between Kudle and Om Beach.",
    headlineKn: "ಕುಡ್ಲೆ ಮತ್ತು ಓಂ ಬೀಚ್ ನಡುವಿನ ಎತ್ತರದ ಕೆಂಪು ಬಂಡೆಯ ಮೇಲೆ ನಿಂತ ಸ್ವರ್ಗ.",
    story:
      "We wanted genuine tranquility away from temple bazaar noise. This clifftop sanctuary was sublime. Our balcony hung directly over the sea spray. Morning yoga started with the ocean breeze, followed by fresh coconut water and warm neer dosa. The 5-beach cliff trek to Paradise Cove felt like discovering the Amalfi Coast thirty years ago.",
    storyKn:
      "ದೇವಸ್ಥಾನದ ಗದ್ದಲದಿಂದ ದೂರವಾದ ನಿಜವಾದ ಶಾಂತಿಯನ್ನು ನಾವು ಬಯಸಿದ್ದೆವು. ಈ ಬಂಡೆಯ ಮೇಲಿನ ಧಾಮ ಅದ್ಭುತವಾಗಿತ್ತು. ನಮ್ಮ ಬಾಲ್ಕನಿ ಸಮುದ್ರದ ಅಲೆಗಳ ಮೇಲೆಯೇ ನೇತಾಡುತ್ತಿತ್ತು. ಬೆಳಗಿನ ಸಮುದ್ರ ತಂಗಾಳಿಯೊಂದಿಗೆ ಯೋಗ, ನಂತರ ಎಳನೀರು ಮತ್ತು ಬಿಸಿ ನೀರ್ ದೋಸೆ. ಪ್ಯಾರಡೈಸ್ ಬೀಚ್‌ಗೆ ೫ ಕಡಲತೀರಗಳ ಕ್ಲಿಫ್ ಟ್ರೆಕ್ ಮೂವತ್ತು ವರ್ಷಗಳ ಹಿಂದಿನ ಇಟಲಿಯ ಅಮಾಲ್ಫಿ ತೀರವನ್ನು ನೆನಪಿಸಿತು.",
    secretTip: "Wear proper grip hiking shoes for the cliff trail between Half Moon and Paradise beach—the rocks are slick!",
    secretTipKn: "ಹಾಫ್ ಮೂನ್ ಮತ್ತು ಪ್ಯಾರಡೈಸ್ ಬೀಚ್ ನಡುವಿನ ಬಂಡೆಗಳ ನಡಿಗೆಗೆ ಉತ್ತಮ ಗ್ರಿಪ್ ಇರುವ ಶೂ ಧರಿಸಿ—ಬಂಡೆಗಳು ಜಾರುತ್ತವೆ!",
    polaroidImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    polaroidCaption: "Secret cliff path over Om Beach",
    polaroidCaptionKn: "ಓಂ ಬೀಚ್ ಮೇಲಿನ ರಹಸ್ಯ ಬಂಡೆ ಹಾದಿ",
    passportStamp: "GOKARNA CLIFFS • 2026",
    passportStampKn: "ಗೋಕರ್ಣ ಬಂಡೆ • ೨೦೨೬",
    likesCount: 78,
    isVerified: true,
    avatarColor: "bg-amber-800",
    rotationClass: "rotate-[-1.5deg]"
  },
  {
    id: "journal-4",
    authorName: "Deepa & Shreyas Rao",
    authorNameKn: "ದೀಪಾ & ಶ್ರೇಯಸ್ ರಾವ್",
    authorCity: "Hyderabad, Telangana",
    authorCityKn: "ಹೈದರಾಬಾದ್, ತೆಲಂಗಾಣ",
    destination: "karwar",
    destinationLabel: "Karwar Archipelago",
    destinationLabelKn: "ಕಾರವಾರ ದ್ವೀಪ ಸಮೂಹ",
    stayName: "Kurumgad Island Ocean Villa",
    stayNameKn: "ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪ ಓಷನ್ ವಿಲ್ಲಾ",
    stayLink: "/explore?destination=karwar",
    visitDate: "August 2026",
    visitDateKn: "ಆಗಸ್ಟ್ ೨೦೨೬",
    rating: 5,
    headline: "A car-free island shaped like a tortoise where we swam with sea turtles.",
    headlineKn: "ಆಮೆಯಾಕಾರದ ವಾಹನ ಮುಕ್ತ ದ್ವೀಪ, ಅಲ್ಲಿ ನಾವು ಕಡಲಾಮೆಗಳೊಂದಿಗೆ ಈಜಿದೆವು.",
    story:
      "Most travelers just drive right past Karwar heading for south Goa. What a loss for them! We took a 20-minute fishing boat out to Kurumgad Island. There are zero cars or motorcycles. Stone footpaths lead to a 300-year-old hilltop shrine. We went snorkeling right off our villa stairs and saw two green sea turtles gliding through the coral reef. Fresh Konkan seafood made by the resident chef was out of this world.",
    storyKn:
      "ಹೆಚ್ಚಿನ ಪ್ರವಾಸಿಗರು ದಕ್ಷಿಣ ಗೋವಾ ಕಡೆ ಧಾವಿಸುತ್ತಾ ಕಾರವಾರವನ್ನು ದಾಟಿ ಹೋಗುತ್ತಾರೆ. ಅವರ ದುರದೃಷ್ಟ! ನಾವು ೨೦ ನಿಮಿಷಗಳ ಮೀನುಗಾರರ ದೋಣಿಯಲ್ಲಿ ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪಕ್ಕೆ ತಲುಪಿದೆವು. ಇಲ್ಲಿ ಯಾವುದೇ ಕಾರು ಅಥವಾ ಬೈಕುಗಳಿಲ್ಲ. ಕಲ್ಲಿನ ಹಾದಿಗಳು ೩೦೦ ವರ್ಷ ಹಳೆಯ ಬೆಟ್ಟದ ಕೋಟೆಗೆ ಕರೆದೊಯ್ಯುತ್ತವೆ. ನಮ್ಮ ವಿಲ್ಲಾದ ಮೆಟ್ಟಿಲುಗಳಿಂದಲೇ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮಾಡಿ ಎರಡು ಹಸಿರು ಕಡಲಾಮೆಗಳನ್ನು ನೋಡಿದೆವು. ಸ್ಥಳೀಯ ಬಾಣಸಿಗರು ಮಾಡಿದ ತಾಜಾ ಕೊಂಕಣ ಸಮುದ್ರಾಹಾರ ಅದ್ಭುತವಾಗಿತ್ತು.",
    secretTip: "Bring an underwater camera pouch. The sea turtles come close to the rocky ledge around 10:00 AM!",
    secretTipKn: "ನೀರಿನೊಳಗಿನ ಕ್ಯಾಮೆರಾ ಪೌಚ್ ತನ್ನಿ. ಬೆಳಿಗ್ಗೆ ೧೦:೦೦ ಗಂಟೆಯ ಸುಮಾರಿಗೆ ಕಡಲಾಮೆಗಳು ಬಂಡೆಯ ಅಂಚಿಗೆ ಬರುತ್ತವೆ!",
    polaroidImage: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
    polaroidCaption: "Snorkeling reef at Kurumgad Island",
    polaroidCaptionKn: "ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪದ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಹವಳ ತೀರ",
    passportStamp: "KURUMGAD • 2026",
    passportStampKn: "ಕುರುಮ್‌ಗಡ್ • ೨೦೨೬",
    likesCount: 47,
    isVerified: true,
    avatarColor: "bg-blue-900",
    rotationClass: "rotate-[1deg]"
  }
];

export default function ExperiencesPage() {
  const { t, language } = useLanguage();
  const isKn = language === "kn";

  const [selectedDestination, setSelectedDestination] = useState<string>("all");
  const [selectedMood, setSelectedMood] = useState<string>("all");
  const [journals, setJournals] = useState<TravelerJournal[]>(INITIAL_JOURNALS);
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});

  // Slide-over "Wanderer's Desk" state
  const [isJournalDrawerOpen, setIsJournalDrawerOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // New story form fields
  const [nameInput, setNameInput] = useState("");
  const [cityInput, setCityInput] = useState("");
  const [destInput, setDestInput] = useState<"joida" | "dandeli" | "gokarna" | "karwar">("joida");
  const [stayInput, setStayInput] = useState("");
  const [ratingInput, setRatingInput] = useState(5);
  const [headlineInput, setHeadlineInput] = useState("");
  const [storyInput, setStoryInput] = useState("");
  const [tipInput, setTipInput] = useState("");

  // Helper for numbers
  const knDigits = (val: number | string | undefined | null) => (isKn ? toKannadaDigits(val) : String(val ?? ""));

  // Load custom journals from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("aavora_custom_journals");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setJournals([...parsed, ...INITIAL_JOURNALS]);
        }
      }
    } catch {}
  }, []);

  const handleLike = (id: string) => {
    setLikedMap((prev) => {
      const isLiked = !prev[id];
      setJournals((curr) =>
        curr.map((j) => (j.id === id ? { ...j, likesCount: j.likesCount + (isLiked ? 1 : -1) } : j))
      );
      return { ...prev, [id]: isLiked };
    });
  };

  const handlePublishStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim() || !storyInput.trim() || !headlineInput.trim()) return;

    const destLabels = {
      joida: "Joida Heartland",
      dandeli: "Dandeli Corridors",
      gokarna: "Gokarna Cliffs",
      karwar: "Karwar Archipelago"
    };

    const destLabelsKn = {
      joida: "ಜೋಯಿಡಾ ಹೃದಯಭಾಗ",
      dandeli: "ದಾಂಡೇಲಿ ಕಾರಿಡಾರ್",
      gokarna: "ಗೋಕರ್ಣ ಬಂಡೆಗಳು",
      karwar: "ಕಾರವಾರ ದ್ವೀಪ ಸಮೂಹ"
    };

    const newJournal: TravelerJournal = {
      id: `custom-journal-${Date.now()}`,
      authorName: nameInput.trim(),
      authorNameKn: nameInput.trim(),
      authorCity: cityInput.trim() || (isKn ? "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಪ್ರವಾಸಿ" : "Western Ghats Traveler"),
      authorCityKn: cityInput.trim() || "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಪ್ರವಾಸಿ",
      destination: destInput,
      destinationLabel: destLabels[destInput],
      destinationLabelKn: destLabelsKn[destInput],
      stayName: stayInput.trim() || (isKn ? `${destLabelsKn[destInput]} ವಾಸ್ತವ್ಯ` : `${destInput.toUpperCase()} Sanctuary`),
      stayNameKn: stayInput.trim() || `${destLabelsKn[destInput]} ವಾಸ್ತವ್ಯ`,
      stayLink: `/explore?destination=${destInput}`,
      visitDate: isKn ? "ಇತ್ತೀಚೆಗೆ • ಖಚಿತ ಅತಿಥಿ" : "Just Now • Verified Guest",
      visitDateKn: "ಇತ್ತೀಚೆಗೆ • ಖಚಿತ ಅತಿಥಿ",
      rating: ratingInput,
      headline: headlineInput.trim(),
      headlineKn: headlineInput.trim(),
      story: storyInput.trim(),
      storyKn: storyInput.trim(),
      secretTip: tipInput.trim() || (isKn ? "ಸ್ಥಳೀಯ ಆತಿಥೇಯರೊಂದಿಗೆ ಮಾತುಕತೆ ನಡೆಸಿ; ಅವರ ಗುಪ್ತ ಹಾದಿಗಳ ಮಾಹಿತಿ ಅಪೂರ್ವ." : "Spend quiet time talking to your local host; their hidden trail recommendations are gold."),
      secretTipKn: tipInput.trim() || "ಸ್ಥಳೀಯ ಆತಿಥೇಯರೊಂದಿಗೆ ಮಾತುಕತೆ ನಡೆಸಿ; ಅವರ ಗುಪ್ತ ಹಾದಿಗಳ ಮಾಹಿತಿ ಅಪೂರ್ವ.",
      polaroidImage:
        destInput === "joida"
          ? "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80"
          : destInput === "dandeli"
          ? "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80"
          : destInput === "gokarna"
          ? "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"
          : "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
      polaroidCaption: isKn ? `${destLabelsKn[destInput]} • ಖಚಿತ ದಾಖಲೆ` : `${destLabels[destInput]} • Verified Field Entry`,
      polaroidCaptionKn: `${destLabelsKn[destInput]} • ಖಚಿತ ದಾಖಲೆ`,
      passportStamp: isKn ? `${destInput.toUpperCase()} • ${toKannadaDigits(2026)}` : `${destInput.toUpperCase()} • 2026`,
      passportStampKn: `${destInput.toUpperCase()} • ${toKannadaDigits(2026)}`,
      likesCount: 1,
      isVerified: true,
      avatarColor: "bg-[#173D32]",
      rotationClass: "rotate-[0.5deg]"
    };

    const updated = [newJournal, ...journals];
    setJournals(updated);

    try {
      const customOnly = updated.filter((j) => j.id.startsWith("custom-journal-"));
      localStorage.setItem("aavora_custom_journals", JSON.stringify(customOnly));
    } catch {}

    // Reset & Close
    setNameInput("");
    setCityInput("");
    setStayInput("");
    setHeadlineInput("");
    setStoryInput("");
    setTipInput("");
    setIsJournalDrawerOpen(false);

    setShowToast(true);
    setTimeout(() => setShowToast(false), 5000);
  };

  // Filter adventures
  const filteredAdventures = EXPERIENCES_DATA.filter((exp) => {
    const matchDest = selectedDestination === "all" || exp.destination === selectedDestination;
    const matchMood = selectedMood === "all" || exp.mood === selectedMood;
    return matchDest && matchMood;
  });

  // Filter journals
  const filteredJournals = journals.filter((j) => {
    if (selectedDestination === "all") return true;
    return j.destination === selectedDestination;
  });

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-[#173D32] pb-32">
      
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#173D32] text-white px-5 py-4 rounded-2xl shadow-2xl border border-[#65E6B5]/40 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5">
          <div className="w-8 h-8 rounded-full bg-[#65E6B5]/20 flex items-center justify-center shrink-0">
            <Check className="w-4 h-4 text-[#65E6B5]" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">
              {isKn ? "ಪ್ರವಾಸಿ ದಿನಚರಿ ಯಶಸ್ವಿಯಾಗಿ ಪ್ರಕಟವಾಗಿದೆ!" : "Field Journal Entry Sealed & Published!"}
            </h4>
            <p className="text-[11px] text-[#A3F3D3]">
              {isKn ? "ನಿಮ್ಮ ಕಥೆ ಈಗ ಆವೋರಾ ಪ್ರವಾಸಿ ಕುಟುಂಬದ ಭಾಗವಾಗಿದೆ." : "Your story is now part of the Aavora traveler tapestry."}
            </p>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. FRESH EDITORIAL HERO: NO BIG BOX! OPEN MAGAZINE AESTHETIC */}
      {/* ======================================================== */}
      <section className="relative pt-12 sm:pt-20 pb-12 sm:pb-16 px-4 sm:px-8 max-w-7xl mx-auto overflow-hidden">
        {/* Soft atmospheric ambient glow without heavy borders */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-r from-emerald-200/40 via-[#65E6B5]/20 to-amber-100/40 blur-3xl pointer-events-none rounded-full" />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-5">
          {/* Passport / Expedition Seal Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E8EFEA] border border-[#173D32]/15 text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-[#173D32] shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            <span>{isKn ? "ಆವೋರಾ ಸಾಹಸಗಳು ಮತ್ತು ಪ್ರವಾಸಿ ದಿನಚರಿ" : "AAVORA EXPEDITIONS & FIELD JOURNALS"}</span>
          </div>

          {/* Grand Editorial Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-black tracking-tight text-[#173D32] leading-[1.08]">
            {isKn ? (
              <>
                ನೆನಪುಗಳು ಶಾಶ್ವತವಾಗುವ ತಾಣ. <br />
                <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#173D32] via-[#2F6B58] to-[#173D32]">
                  ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಅಪೂರ್ವ ಅನುಭವಗಳು.
                </span>
              </>
            ) : (
              <>
                Where Memory Echoes. <br />
                <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#173D32] via-[#2F6B58] to-[#173D32]">
                  The Unwritten Western Ghats.
                </span>
              </>
            )}
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base lg:text-lg text-[#52645B] max-w-2xl mx-auto font-sans leading-relaxed">
            {isKn
              ? "ನದಿಯ ರಭಸದ ಅಲೆಗಳು, ಗುಪ್ತ ದ್ವೀಪಗಳ ಜಾಡು ಮತ್ತು ಪ್ರವಾಸಿಗರ ನೈಜ ಅನುಭವ ಬರಹಗಳು."
              : "Raw river rapids, silent island trails, and unvarnished field notes from travelers who stepped off the commercial road."}
          </p>

          {/* Action CTA Pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => setIsJournalDrawerOpen(true)}
              className="px-6 py-3.5 rounded-full bg-[#173D32] hover:bg-[#244D3E] text-white text-xs sm:text-sm font-extrabold tracking-wider uppercase flex items-center gap-2 shadow-[0_10px_25px_-5px_rgba(23,61,50,0.3)] hover:scale-102 active:scale-98 transition-all"
            >
              <PlusCircle className="w-4 h-4 text-[#65E6B5]" />
              <span>{isKn ? "ನಿಮ್ಮ ಅನುಭವ ಹಂಚಿಕೊಳ್ಳಿ" : "Record Your Field Journal"}</span>
            </button>

            <Link
              href="/activities"
              className="px-6 py-3.5 rounded-full bg-[#E8EFEA] hover:bg-[#D8DFD9] text-[#173D32] border border-[#173D32]/20 text-xs sm:text-sm font-extrabold tracking-wide transition-all shadow-xs flex items-center gap-2"
            >
              <Compass className="w-4 h-4 text-[#173D32]" />
              <span>{isKn ? "ಚಟುವಟಿಕೆಗಳು (ಏಕಾಂಗಿ, ಜೋಡಿ, ಗುಂಪು, ಕುಟುಂಬ)" : "Browse Activities (Solo, Group & Family)"}</span>
            </Link>
            
            <a
              href="#scrapbook-section"
              className="px-6 py-3.5 rounded-full bg-white hover:bg-[#F2EFE8] text-[#173D32] border border-[#D8DFD9] text-xs sm:text-sm font-bold tracking-wide transition-all shadow-xs"
            >
              <span>{isKn ? "ಪ್ರವಾಸಿಗರ ದಿನಚರಿ ವೀಕ್ಷಿಸಿ ↓" : "Explore Traveler Journals ↓"}</span>
            </a>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 2. ORGANIC FLOATING POLAROID SCRAPBOOK STRIP */}
        {/* ======================================================== */}
        <div className="mt-14 sm:mt-16 relative">
          <div className="flex items-center justify-between mb-3 px-2">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#596A61] flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-[#173D32]" />
              <span>{isKn ? "ಪ್ರವಾಸಿಗರ ನೈಜ ಛಾಯಾಚಿತ್ರಗಳು • ಉತ್ತರ ಕನ್ನಡ" : "Candid Traveler Snapshots • Uttara Kannada"}</span>
            </span>
            <span className="text-[10px] text-[#596A61] italic font-serif">
              {isKn ? "ಖಚಿತ ಅತಿಥಿಗಳಿಂದ ಪಿನ್ ಮಾಡಲಾದ ನೆನಪುಗಳು" : "Hand-pinned by verified guests"}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {/* Polaroid 1 */}
            <div className="bg-white p-2.5 sm:p-3 pb-4 sm:pb-5 rounded-2xl shadow-md border border-[#E2DED5] rotate-[-2deg] hover:rotate-0 hover:scale-105 transition-all duration-300 group cursor-pointer">
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-stone-100">
                <img
                  src="https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=600&q=80"
                  alt="Kali River Mist"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 text-[8px] font-extrabold tracking-widest px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[#65E6B5]">
                  {isKn ? "ಜೋಯಿಡಾ" : "JOIDA"}
                </span>
              </div>
              <p className="mt-2 text-[11px] font-serif italic text-[#173D32] text-center line-clamp-1">
                {isKn ? "“ಬೆಳಿಗ್ಗೆ ೬:೧೫ರ ನದಿ ಮಂಜು • ಮಹೇಶ್ ಅವರ ಹೋಮ್‌ಸ್ಟೇ”" : "“6:15 AM river mist • Mahesh’s homestay”"}
              </p>
            </div>

            {/* Polaroid 2 */}
            <div className="bg-white p-2.5 sm:p-3 pb-4 sm:pb-5 rounded-2xl shadow-md border border-[#E2DED5] rotate-[2deg] hover:rotate-0 hover:scale-105 transition-all duration-300 group cursor-pointer">
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-stone-100">
                <img
                  src="https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=600&q=80"
                  alt="Kali White Water Rafting"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 text-[8px] font-extrabold tracking-widest px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[#65E6B5]">
                  {isKn ? "ದಾಂಡೇಲಿ" : "DANDELI"}
                </span>
              </div>
              <p className="mt-2 text-[11px] font-serif italic text-[#173D32] text-center line-clamp-1">
                {isKn ? "“ರಮೇಶ್ ಅವರೊಂದಿಗೆ ಗ್ರೇಡ್ ೩ ರಾಫ್ಟಿಂಗ್ • ರೋಮಾಂಚಕ ಕ್ಷಣ”" : "“Grade III drop with Ramesh • pure rush”"}
              </p>
            </div>

            {/* Polaroid 3 */}
            <div className="bg-white p-2.5 sm:p-3 pb-4 sm:pb-5 rounded-2xl shadow-md border border-[#E2DED5] rotate-[-1.5deg] hover:rotate-0 hover:scale-105 transition-all duration-300 group cursor-pointer">
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-stone-100">
                <img
                  src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80"
                  alt="Om Beach Cliff Trail"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 text-[8px] font-extrabold tracking-widest px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[#65E6B5]">
                  {isKn ? "ಗೋಕರ್ಣ" : "GOKARNA"}
                </span>
              </div>
              <p className="mt-2 text-[11px] font-serif italic text-[#173D32] text-center line-clamp-1">
                {isKn ? "“ಸಂಜೆಯ ವೇಳೆ ಓಂ ಬೀಚ್ ಮೇಲಿನ ರಹಸ್ಯ ಬಂಡೆ ಹಾದಿ”" : "“Secret cliff trail above Om Beach at dusk”"}
              </p>
            </div>

            {/* Polaroid 4 */}
            <div className="bg-white p-2.5 sm:p-3 pb-4 sm:pb-5 rounded-2xl shadow-md border border-[#E2DED5] rotate-[1.5deg] hover:rotate-0 hover:scale-105 transition-all duration-300 group cursor-pointer">
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-stone-100">
                <img
                  src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80"
                  alt="Kurumgad Tortoise Island"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 text-[8px] font-extrabold tracking-widest px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[#65E6B5]">
                  {isKn ? "ಕಾರವಾರ" : "KARWAR"}
                </span>
              </div>
              <p className="mt-2 text-[11px] font-serif italic text-[#173D32] text-center line-clamp-1">
                {isKn ? "“ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪದ ಕಡಲಾಮೆಗಳ ದರ್ಶನ”" : "“Wild green sea turtles off Kurumgad isle”"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. TACTILE EXPEDITION MOOD COMPASS (UNIQUE UI/UX FILTER) */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-4">
        <div className="bg-white/80 backdrop-blur-md p-4 sm:p-6 rounded-3xl border border-[#D8DFD9] shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFECE6] pb-3">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-[#173D32]" />
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#173D32]">
                {isKn ? "ಸ್ಥಳ ಅಥವಾ ಅನುಭವದ ಮೂಲಕ ಆಯ್ಕೆಮಾಡಿ" : "Choose By Destination Or Vibe"}
              </span>
            </div>
            <span className="text-xs text-[#596A61]">
              {isKn
                ? `${knDigits(filteredAdventures.length)} ಸಾಹಸಗಳು ಮತ್ತು ${knDigits(filteredJournals.length)} ಪ್ರವಾಸಿ ದಿನಚರಿಗಳು ಲಭ್ಯವಿದೆ`
                : `Showing ${filteredAdventures.length} adventures & ${filteredJournals.length} journals`}
            </span>
          </div>

          {/* Row 1: Destination Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: "all", label: isKn ? "ಎಲ್ಲಾ ಪ್ರದೇಶಗಳು" : "All Regions" },
              { id: "joida", label: isKn ? "ಜೋಯಿಡಾ (ದಟ್ಟ ಮಳೆಕಾಡು & ಸೂಪಾ)" : "Joida (Rainforest & Supa Basin)" },
              { id: "dandeli", label: isKn ? "ದಾಂಡೇಲಿ (ನದಿ ರಾಫ್ಟಿಂಗ್ & ತೇಗದ ವನ)" : "Dandeli (River Rapids & Teak)" },
              { id: "gokarna", label: isKn ? "ಗೋಕರ್ಣ (ಕಡಲತೀರ & ಪವಿತ್ರ ಬಂಡೆಗಳು)" : "Gokarna (Sea Cliffs & Sacred Coves)" },
              { id: "karwar", label: isKn ? "ಕಾರವಾರ (ದ್ವೀಪ ಸಮೂಹ & ಅಳಿವೆ)" : "Karwar (Archipelago & Estuary)" },
            ].map((d) => {
              const active = selectedDestination === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => setSelectedDestination(d.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-[#173D32] text-white shadow-sm"
                      : "bg-[#F4F1EA] text-[#596A61] hover:text-[#173D32] hover:bg-[#EAE6DD]"
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>

          {/* Row 2: Tactile Mood Compass Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pt-1 scrollbar-none">
            {[
              { id: "all", label: isKn ? "ಎಲ್ಲಾ ಅನುಭವಗಳು" : "All Vibes", icon: Sparkles },
              { id: "water", label: isKn ? "ನದಿ ರಾಫ್ಟಿಂಗ್ & ಕಯಾಕ್" : "River Rapids & Kayaks", icon: Waves },
              { id: "wildlife", label: isKn ? "ವನ್ಯಜೀವಿ & ಹಾರ್ನ್‌ಬಿಲ್ ವೀಕ್ಷಣೆ" : "Canopy & Hornbill Trails", icon: Trees },
              { id: "coastal", label: isKn ? "ಕಡಲತೀರ & ಸೂರ್ಯಾಸ್ತ" : "Clifftops & Sunset Shores", icon: Sun },
              { id: "island", label: isKn ? "ಏಕಾಂತ ದ್ವೀಪ & ಹವಳ ತೀರ" : "Secluded Islands & Corals", icon: Anchor },
              { id: "plantation", label: isKn ? "ತೋಟದ ನಡಿಗೆ & ಮನೆಯೂಟ" : "Spice Groves & Woodfire Meals", icon: Coffee },
            ].map((m) => {
              const active = selectedMood === m.id;
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedMood(m.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all shrink-0 border ${
                    active
                      ? "border-[#173D32] bg-[#E8EFEA] text-[#173D32]"
                      : "border-transparent bg-stone-100 text-[#596A61] hover:bg-stone-200/80"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 4. CURATED ADVENTURES (EDITORIAL EXPEDITIONS) */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 sm:pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#596A61] block mb-1">
              {isKn ? "ವಿಶೇಷ ಸ್ಥಳೀಯ ಸಾಹಸಗಳು" : "Field Expeditions"}
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[#173D32]">
              {isKn ? "ಸ್ಥಳೀಯ ನಿಸರ್ಗ ಪ್ರೇಮಿಗಳು & ನದಿ ಮಾರ್ಗದರ್ಶಕರ ನೇತೃತ್ವ" : "Guided by Local Naturalists & Rivermen"}
            </h2>
          </div>
          <p className="text-xs text-[#596A61] max-w-sm font-light">
            {isKn
              ? "ಯಾವುದೇ ವಾಣಿಜ್ಯ ಪ್ರವಾಸೋದ್ಯಮದ ಜನಸಂದಣಿಯಿಲ್ಲ. ಪ್ರತಿಯೊಂದು ಅನುಭವವೂ ಪರಿಶೀಲಿಸಿದ ಸ್ಥಳೀಯ ಕುಟುಂಬಗಳು ಮತ್ತು ನದಿ ರಕ್ಷಕರ ನೇರ ಆತಿಥ್ಯದಲ್ಲಿ ನಡೆಯುತ್ತದೆ."
              : "No mass commercial tourism. Every experience is arranged through verified local homestays and river guardians."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredAdventures.map((exp) => (
            <div
              key={exp.id}
              className="bg-white rounded-[28px] overflow-hidden border border-[#D8DFD9] shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Photo & Badges */}
                <div className="relative aspect-[16/11] overflow-hidden bg-stone-100">
                  <img
                    src={exp.image}
                    alt={isKn ? exp.titleKn : exp.title}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80";
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                  
                  {/* Badge */}
                  <span className="absolute top-3.5 left-3.5 text-[9px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#173D32] shadow-sm">
                    {isKn ? exp.badgeKn : exp.badge}
                  </span>

                  {/* Destination */}
                  <span className="absolute bottom-3 left-3.5 text-xs font-bold text-white flex items-center gap-1 drop-shadow-md">
                    <MapPin className="w-3.5 h-3.5 text-[#65E6B5]" />
                    <span>{isKn ? exp.destinationNameKn : exp.destinationName}</span>
                  </span>

                  {/* Best Time Pill */}
                  <span className="absolute bottom-3 right-3.5 text-[10px] font-bold text-white/90 bg-black/40 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/20">
                    {isKn ? exp.bestTimeKn : exp.bestTime}
                  </span>
                </div>

                {/* Body Content */}
                <div className="p-5 sm:p-6 space-y-3">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-[#173D32]">
                    <Clock className="w-3.5 h-3.5 text-[#596A61]" />
                    <span>{isKn ? exp.durationKn : exp.duration}</span>
                    <span>•</span>
                    <span className="text-[#596A61]">{isKn ? exp.intensityKn : exp.intensity}</span>
                  </div>

                  <h3 className="text-lg font-serif font-black text-[#173D32] group-hover:text-emerald-800 transition-colors leading-snug">
                    {isKn ? exp.titleKn : exp.title}
                  </h3>

                  <p className="text-xs text-[#52645B] leading-relaxed line-clamp-3">
                    {isKn ? exp.descriptionKn : exp.description}
                  </p>
                </div>
              </div>

              {/* Guide Info & Action */}
              <div className="p-5 sm:p-6 pt-0 space-y-3">
                <div className="pt-3 border-t border-[#EFECE6] flex items-center gap-2 text-[11px] text-[#596A61]">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="line-clamp-1">{isKn ? exp.guideInfoKn : exp.guideInfo}</span>
                </div>

                <Link
                  href={`/explore?destination=${exp.destination}`}
                  className="w-full py-3 px-4 rounded-2xl bg-[#F6F4ED] hover:bg-[#173D32] text-[#173D32] hover:text-white text-xs font-extrabold uppercase tracking-wider transition-all flex items-center justify-between group/link"
                >
                  <span>{isKn ? "ಈ ಅನುಭವವಿರುವ ವಾಸ್ತವ್ಯಗಳು" : "Sanctuaries with this Experience"}</span>
                  <ChevronRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ======================================================== */}
      {/* 5. THE TRAVELER SCRAPBOOK (REAL GUEST FIELD NOTES) */}
      {/* ======================================================== */}
      <section id="scrapbook-section" className="max-w-7xl mx-auto px-4 sm:px-8 pt-20 sm:pt-24">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-4 border-b border-[#D8DFD9]">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#596A61] flex items-center gap-1.5">
              <Quote className="w-3.5 h-3.5 text-[#173D32]" />
              <span>{isKn ? "ಪ್ರವಾಸಿಗರ ಮುಕ್ತ ದಿನಚರಿಗಳು" : "Unfiltered Traveler Journals"}</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[#173D32]">
              {isKn ? "ಇಲ್ಲಿಗೆ ಭೇಟಿ ನೀಡಿದ ಪ್ರವಾಸಿಗರ ನೈಜ ಅನುಭವಗಳು" : "Field Notes from Those Who Visited"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setIsJournalDrawerOpen(true)}
            className="px-5 py-2.5 rounded-full bg-[#173D32] hover:bg-[#244D3E] text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 self-start sm:self-auto shrink-0"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[#65E6B5]" />
            <span>{isKn ? "ನಿಮ್ಮ ಕಥೆ ಬರೆಯಿರಿ" : "Write Your Story"}</span>
          </button>
        </div>

        {/* Masonry-Style Scrapbook Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {filteredJournals.map((journal) => {
            const isLiked = !!likedMap[journal.id];
            const authorName = isKn ? (journal.authorNameKn || journal.authorName) : journal.authorName;
            const authorCity = isKn ? (journal.authorCityKn || journal.authorCity) : journal.authorCity;
            const visitDate = isKn ? knDigits(journal.visitDateKn || journal.visitDate) : journal.visitDate;
            const stayName = isKn ? (journal.stayNameKn || journal.stayName) : journal.stayName;
            const headline = isKn ? (journal.headlineKn || journal.headline) : journal.headline;
            const story = isKn ? (journal.storyKn || journal.story) : journal.story;
            const secretTip = isKn ? (journal.secretTipKn || journal.secretTip) : journal.secretTip;
            const polaroidCaption = isKn ? (journal.polaroidCaptionKn || journal.polaroidCaption) : journal.polaroidCaption;
            const passportStamp = isKn ? (journal.passportStampKn || journal.passportStamp) : journal.passportStamp;

            return (
              <div
                key={journal.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D8DFD9] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-5 relative overflow-hidden"
              >
                {/* Decorative Expedition Passport Stamp */}
                <div className="absolute top-5 right-5 pointer-events-none select-none opacity-20 rotate-12 border-2 border-dashed border-[#173D32] rounded-full w-20 h-20 flex flex-col items-center justify-center text-center p-1">
                  <span className="text-[7px] font-black uppercase tracking-wider text-[#173D32]">
                    {isKn ? "ಖಚಿತ ಅತಿಥಿ" : "VERIFIED"}
                  </span>
                  <span className="text-[9px] font-serif font-bold text-[#173D32]">{passportStamp}</span>
                  <span className="text-[6px] tracking-widest text-[#173D32]">{isKn ? "ಆವೋರಾ" : "AAVORA"}</span>
                </div>

                <div className="space-y-4">
                  {/* Author Header */}
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full ${journal.avatarColor} text-white flex items-center justify-center text-sm font-black shadow-xs`}>
                      {authorName.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#173D32] flex items-center gap-1.5">
                        <span>{authorName}</span>
                        {journal.isVerified && (
                          <span title={isKn ? "ಖಚಿತ ಅತಿಥಿ" : "Verified Guest"} className="inline-flex">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#596A61]">
                        {authorCity} • {visitDate}
                      </div>
                    </div>
                  </div>

                  {/* Rating & Sanctuary Pill */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: journal.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-stone-300">•</span>
                    <Link
                      href={journal.stayLink}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#173D32] bg-[#F2EFE8] px-3 py-0.5 rounded-full hover:bg-[#E8EFEA] transition-colors"
                    >
                      <MapPin className="w-3 h-3 text-[#173D32]" />
                      <span>{stayName}</span>
                      <ChevronRight className="w-3 h-3 text-[#596A61]" />
                    </Link>
                  </div>

                  {/* Headline Quote */}
                  <h3 className="text-lg sm:text-xl font-serif font-black text-[#173D32] leading-snug">
                    "{headline}"
                  </h3>

                  {/* Body Paragraph */}
                  <p className="text-xs sm:text-sm text-[#48564F] leading-relaxed font-light">
                    {story}
                  </p>

                  {/* Guest Polaroid Pinned Snapshot */}
                  {journal.polaroidImage && (
                    <div className="pt-2">
                      <div className={`bg-[#FDFCF9] p-2.5 pb-4 rounded-2xl border border-[#E2DED5] shadow-xs max-w-sm ${journal.rotationClass} transition-transform hover:rotate-0`}>
                        <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-stone-100">
                          <img
                            src={journal.polaroidImage}
                            alt={polaroidCaption}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="mt-2 text-[10px] font-serif italic text-[#173D32] text-center">
                          📌 {polaroidCaption}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Pinned Secret Field Tip */}
                  {secretTip && (
                    <div className="bg-[#FAF7EE] border-l-3 border-[#173D32] p-3.5 rounded-r-2xl space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#173D32]">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                        <span>{isKn ? "ಪ್ರವಾಸಿಯ ರಹಸ್ಯ ಸಲಹೆ" : "Traveler’s Secret Field Tip"}</span>
                      </div>
                      <p className="text-xs text-[#52645B] italic font-serif leading-relaxed">
                        "{secretTip}"
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer Likes & Direct Stay Link */}
                <div className="pt-4 border-t border-[#EFECE6] flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => handleLike(journal.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${
                      isLiked
                        ? "bg-rose-50 border-rose-200 text-rose-600 font-bold"
                        : "border-[#D8DFD9] hover:bg-[#F8F6F0] text-[#596A61]"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? "fill-rose-500 text-rose-500" : ""}`} />
                    <span>{knDigits(journal.likesCount)} {isKn ? "ಉಪಯುಕ್ತ" : "Helpful"}</span>
                  </button>

                  <Link
                    href={journal.stayLink}
                    className="font-bold text-[#173D32] hover:text-emerald-700 inline-flex items-center gap-1"
                  >
                    <span>{isKn ? "ವಾಸ್ತವ್ಯ ವೀಕ್ಷಿಸಿ" : "View Sanctuary"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ======================================================== */}
      {/* 6. SLIDE-OVER "WANDERER'S DESK" (RECORD YOUR STORY) */}
      {/* ======================================================== */}
      {isJournalDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div
            className="bg-[#FCFAF7] rounded-[32px] max-w-xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-9 shadow-2xl border border-[#D8DFD9] relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setIsJournalDrawerOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-stone-200/80 text-[#596A61] hover:text-[#173D32] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="space-y-1 mb-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#173D32] bg-[#E8EFEA] px-3 py-1 rounded-full inline-block">
                {isKn ? "ಪ್ರವಾಸಿ ದಿನಚರಿ ಪುಸ್ತಕ" : "The Field Logbook"}
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif font-black text-[#173D32]">
                {isKn ? "ನಿಮ್ಮ ಪ್ರವಾಸದ ಅನುಭವ ದಾಖಲಿಸಿ" : "Record Your Field Journal"}
              </h3>
              <p className="text-xs text-[#596A61]">
                {isKn
                  ? "ನಿಮ್ಮ ನೈಜ ಅನಿಸಿಕೆಗಳು ಪರಿಸರ ಪ್ರೇಮಿ ಪ್ರವಾಸಿಗರಿಗೆ ಕರ್ನಾಟಕದ ಶಾಂತ ಮೂಲೆಗಳನ್ನು ಅನ್ವೇಷಿಸಲು ನೆರವಾಗುತ್ತವೆ."
                  : "Your candid impressions help respectful travelers discover Karnataka’s quietest corners."}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handlePublishStory} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                    {isKn ? "ನಿಮ್ಮ ಹೆಸರು *" : "Your Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder={isKn ? "ಉದಾಹರಣೆಗೆ: ಶ್ರುತಿ ಕುಲಕರ್ಣಿ" : "e.g. Shruti Kulkarni"}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                    {isKn ? "ನಿಮ್ಮ ಊರು / ನಗರ" : "Hometown / City"}
                  </label>
                  <input
                    type="text"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder={isKn ? "ಉದಾಹರಣೆಗೆ: ಬೆಂಗಳೂರು, ಮೈಸೂರು" : "e.g. Bengaluru, Pune"}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                    {isKn ? "ಭೇಟಿ ನೀಡಿದ ಪ್ರದೇಶ *" : "Region Visited *"}
                  </label>
                  <select
                    value={destInput}
                    onChange={(e) => setDestInput(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                  >
                    <option value="joida">{isKn ? "ಜೋಯಿಡಾ (ದಟ್ಟ ಮಳೆಕಾಡು & ಸೂಪಾ)" : "Joida (Rainforest & Supa Basin)"}</option>
                    <option value="dandeli">{isKn ? "ದಾಂಡೇಲಿ (ನದಿ ರಾಫ್ಟಿಂಗ್ & ತೇಗದ ವನ)" : "Dandeli (River Rapids & Teak)"}</option>
                    <option value="gokarna">{isKn ? "ಗೋಕರ್ಣ (ಕಡಲತೀರ & ಪವಿತ್ರ ಬಂಡೆಗಳು)" : "Gokarna (Sea Cliffs & Sacred Coves)"}</option>
                    <option value="karwar">{isKn ? "ಕಾರವಾರ (ದ್ವೀಪ ಸಮೂಹ & ಅಳಿವೆ)" : "Karwar (Archipelago & Estuary)"}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                    {isKn ? "ಹೋಮ್‌ಸ್ಟೇ ಅಥವಾ ವಾಸ್ತವ್ಯದ ಹೆಸರು" : "Homestay or Sanctuary Name"}
                  </label>
                  <input
                    type="text"
                    value={stayInput}
                    onChange={(e) => setStayInput(e.target.value)}
                    placeholder={isKn ? "ಉದಾಹರಣೆಗೆ: ರಿವರ್ ಮಿಸ್ಟ್ ಹೋಮ್‌ಸ್ಟೇ" : "e.g. River Mist Homestay"}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                  />
                </div>
              </div>

              {/* Star Rating Picker */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                  {isKn ? "ಒಟ್ಟಾರೆ ಅನುಭವದ ರೇಟಿಂಗ್" : "Overall Experience Rating"}
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRatingInput(s)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          s <= ratingInput
                            ? "fill-amber-400 text-amber-400"
                            : "text-stone-300 fill-stone-100"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#173D32] ml-2">
                    {isKn
                      ? ratingInput === 5
                        ? `${knDigits(5)}.೦ ಅದ್ಭುತ ಅನುಭವ`
                        : `${knDigits(ratingInput)}.೦`
                      : ratingInput === 5
                      ? "5.0 Unforgettable"
                      : `${ratingInput}.0`}
                  </span>
                </div>
              </div>

              {/* Headline */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                  {isKn ? "ಒಂದು ವಾಕ್ಯದಲ್ಲಿ ನಿಮ್ಮ ಅತ್ಯುತ್ತಮ ನೆನಪು *" : "Headline / Memory In One Sentence *"}
                </label>
                <input
                  type="text"
                  required
                  value={headlineInput}
                  onChange={(e) => setHeadlineInput(e.target.value)}
                  placeholder={isKn ? "ಉದಾಹರಣೆಗೆ: ಮುಂಜಾನೆಯ ಮಂಜಿನಲ್ಲಿ ಹಾರ್ನ್‌ಬಿಲ್ ಹಕ್ಕಿಗಳ ಗಾನ ಮತ್ತು ಬಿಸಿ ಕಷಾಯ" : "e.g. Waking up to hornbills and fresh woodfire pepper chai"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                />
              </div>

              {/* Story */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                  {isKn ? "ನಿಮ್ಮ ಸಂಪೂರ್ಣ ಪ್ರವಾಸ ಕಥೆ *" : "Your Full Field Story *"}
                </label>
                <textarea
                  rows={4}
                  required
                  value={storyInput}
                  onChange={(e) => setStoryInput(e.target.value)}
                  placeholder={isKn ? "ನಡೆದ ಹಾದಿ, ಆತಿಥೇಯರ ಪ್ರೀತಿ, ಊಟ ಅಥವಾ ನದಿಯ ಬಳಿಯ ಶಾಂತ ಕ್ಷಣಗಳ ಬಗ್ಗೆ ಬರೆಯಿರಿ..." : "Tell future travelers about the trails, the hosts, the food, or quiet moments by the river..."}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-normal focus:outline-none focus:border-[#173D32]"
                />
              </div>

              {/* Secret Tip */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-[#596A61] mb-1">
                  {isKn ? "💡 ಮುಂದಿನ ಅತಿಥಿಗಳಿಗೆ ನಿಮ್ಮ ಒಂದು ರಹಸ್ಯ ಸಲಹೆ" : "💡 One Secret Insider Tip for Future Guests"}
                </label>
                <input
                  type="text"
                  value={tipInput}
                  onChange={(e) => setTipInput(e.target.value)}
                  placeholder={isKn ? "ಉದಾಹರಣೆಗೆ: ನದಿಯ ಮಂಜು ನೋಡಲು ಬೆಳಿಗ್ಗೆ ೬ ಗಂಟೆಗೆ ಎದ್ದೇಳಿ; ಅರಣ್ಯ ನಡಿಗೆಗೆ ಉಪ್ಪು ಜೊತೆಗಿಟ್ಟುಕೊಳ್ಳಿ" : "e.g. Wake up at 6 AM for the river mist; carry salt or leech socks for forest treks"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] bg-white text-xs font-semibold focus:outline-none focus:border-[#173D32]"
                />
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#173D32] hover:bg-[#244D3E] text-white text-xs font-extrabold uppercase tracking-widest shadow-xl transition-all active:scale-98 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4 text-[#65E6B5]" />
                  <span>{isKn ? "ದಿನಚರಿ ಪ್ರಕಟಿಸಿ" : "Seal & Publish Field Journal"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
