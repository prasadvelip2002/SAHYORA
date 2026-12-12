export interface ExperienceItem {
  id: string;
  title: string;
  titleKn: string;
  destination: "joida" | "dandeli" | "gokarna" | "karwar" | "sirsi";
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

export interface TravelerJournal {
  id: string;
  authorName: string;
  authorNameKn?: string;
  authorCity: string;
  authorCityKn?: string;
  destination: "joida" | "dandeli" | "gokarna" | "karwar" | "sirsi";
  destinationLabel: string;
  destinationLabelKn?: string;
  stayName: string;
  stayNameKn?: string;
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
}

export const EXPERIENCES_DATA: ExperienceItem[] = [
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
    badge: "CLASS 3 RAPIDS",
    badgeKn: "ಕ್ಲಾಸ್ ೩ ರಾಪಿಡ್ಸ್",
    description:
      "Charge through roaring basalt chasms flanked by untouched Western Ghats rainforest. Guided by local river stewards who know every whirlpool.",
    descriptionKn:
      "ದಟ್ಟ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಮಳೆಕಾಡಿನ ನಡುವೆ ಭೋರ್ಗರೆಯುವ ಕಪ್ಪು ಶಿಲೆಯ ಕಣಿವೆಯಲ್ಲಿ ರೋಮಾಂಚಕ ರಾಫ್ಟಿಂಗ್.",
    guideInfo: "Certified river rescue naturalist team",
    guideInfoKn: "ಪ್ರಮಾಣೀಕೃತ ನದಿ ರಕ್ಷಣಾ ತಂಡ",
    image:
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Rapid Drop: 80ft",
    elevationOrDepthKn: "ರಾಪಿಡ್ ಡ್ರಾಪ್: ೮೦ ಅಡಿ",
    bestTime: "9:00 AM (Water Release)",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೦೦",
  },
  {
    id: "exp-dandeli-2",
    title: "Anshi Hornbill & Tiger Belt Dawn Safari",
    titleKn: "ಅಣಶಿ ವನ್ಯಜೀವಿ ಹಾಗೂ ಹಾರ್ನ್‌ಬಿಲ್ ವೀಕ್ಷಣೆ",
    destination: "dandeli",
    destinationName: "Dandeli",
    destinationNameKn: "ದಾಂಡೇಲಿ",
    locationDetail: "Kali Tiger Reserve Outer Belt",
    locationDetailKn: "ಕಾಳಿ ಹುಲಿ ಸಂರಕ್ಷಿತ ಪ್ರದೇಶ",
    duration: "3 Hours",
    durationKn: "೩ ಗಂಟೆಗಳು",
    intensity: "Gentle Trek",
    intensityKn: "ಸೌಮ್ಯ ನಡಿಗೆ",
    mood: "wildlife",
    badge: "RARE BIRDING",
    badgeKn: "ಅಪರೂಪದ ಪಕ್ಷಿವೀಕ್ಷಣೆ",
    description:
      "Hike at first light under towering teak giants to spot the Great Indian Hornbill and endemic Malabar Pied Hornbills returning to nesting hollows.",
    descriptionKn:
      "ಮುಂಜಾನೆಯ ಮೊದಲ ಕಿರಣಗಳಲ್ಲಿ ಎತ್ತರದ ತೇಗದ ಮರಗಳ ನೆರಳಿನಲ್ಲಿ ಮಲಬಾರ್ ಹಾರ್ನ್‌ಬಿಲ್ ಹಕ್ಕಿಗಳ ದರ್ಶನ.",
    guideInfo: "Generational forest tracker",
    guideInfoKn: "ಪಾರಂಪರಿಕ ಅರಣ್ಯ ಪತ್ತೆದಾರ",
    image:
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Altitude: 550m",
    elevationOrDepthKn: "ಎತ್ತರ: ೫೫೦ ಮೀಟರ್",
    bestTime: "6:00 AM Dawn",
    bestTimeKn: "ಮುಂಜಾನೆ ೬:೦೦",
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
    intensityKn: "ಮಧ್ಯಮ ಚಾರಣ",
    mood: "wildlife",
    badge: "GEOLOGICAL MARVEL",
    badgeKn: "ಭೌಗೋಳಿಕ ವಿಸ್ಮಯ",
    description:
      "Descend into a 300-foot volcanic monolithic granite cliff sculpted by the roaring Kaneri stream over millions of years.",
    descriptionKn:
      "ಲಕ್ಷಾಂತರ ವರ್ಷಗಳಿಂದ ಕಾನೇರಿ ನದಿಯ ಹರಿವಿನಿಂದ ರೂಪುಗೊಂಡ ೩೦೦ ಅಡಿ ಎತ್ತರದ ಗ್ರಾನೈಟ್ ಬಂಡೆಗಳ ಕಣಿವೆ.",
    guideInfo: "Eco-tourism certified geologist guide",
    guideInfoKn: "ಪ್ರಮಾಣೀಕೃತ ಭೂವಿಜ್ಞಾನಿ ಮಾರ್ಗದರ್ಶಿ",
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Canyon Depth: 300ft",
    elevationOrDepthKn: "ಕಣಿವೆ ಆಳ: ೩೦೦ ಅಡಿ",
    bestTime: "Early Morning",
    bestTimeKn: "ಮುಂಜಾನೆ ಸಮಯ",
  },
  {
    id: "exp-joida-1",
    title: "Supa Reservoir Island Kayaking",
    titleKn: "ಸೂಪಾ ಅಣೆಕಟ್ಟು ಹಿನ್ನೀರು ಕಯಾಕಿಂಗ್",
    destination: "joida",
    destinationName: "Joida Basin",
    destinationNameKn: "ಜೋಯಿಡಾ ಕಣಿವೆ",
    locationDetail: "Supa Backwater Archipelago",
    locationDetailKn: "ಸೂಪಾ ಹಿನ್ನೀರಿನ ದ್ವೀಪ",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Tranquil & Still",
    intensityKn: "ಶಾಂತ ಮತ್ತು ನಿಶ್ಚಲ",
    mood: "water",
    badge: "MIRROR WATERS",
    badgeKn: "ಸ್ಫಟಿಕ ಜಲರಾಶಿ",
    description:
      "Glide across glass-calm waters to uninhabited forest islets. Zero motorboat wakes, complete silence, and mountain mist wrapping the canopy.",
    descriptionKn:
      "ಕನ್ನಡಿಯಂತೆ ಹೊಳೆಯುವ ಶಾಂತ ಹಿನ್ನೀರಿನಲ್ಲಿ ನಿರ್ಜನ ಅರಣ್ಯ ದ್ವೀಪಗಳತ್ತ ದೋಣಿ ಪಯಣ.",
    guideInfo: "Local water sports steward",
    guideInfoKn: "ಸ್ಥಳೀಯ ಜಲಕ್ರೀಡಾ ಮಾರ್ಗದರ್ಶಿ",
    image:
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Water Depth: 120m",
    elevationOrDepthKn: "ನೀರಿನ ಆಳ: ೧೨೦ ಮೀಟರ್",
    bestTime: "Sunrise 6:30 AM",
    bestTimeKn: "ಸೂರ್ಯೋದಯ ಬೆಳಿಗ್ಗೆ ೬:೩೦",
  },
  {
    id: "exp-joida-2",
    title: "Pepper & Vanilla Generational Trail",
    titleKn: "ಸಾಂಪ್ರದಾಯಿಕ ಸಾಂಬಾರ ತೋಟದ ನಡಿಗೆ",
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
    badge: "FOREST TO TABLE",
    badgeKn: "ತೋಟದಿಂದ ನೇರ ಊಟ",
    description:
      "Harvest fresh green cardamom, wild black pepper vines, and nutmeg alongside family elders who have nurtured the estate for 80+ years.",
    descriptionKn:
      "೮೦ಕ್ಕೂ ಹೆಚ್ಚು ವರ್ಷಗಳಿಂದ ತೋಟವನ್ನು ಪೋಷಿಸಿದ ಕುಟುಂಬದ ಹಿರಿಯರೊಂದಿಗೆ ತಾಜಾ ಏಲಕ್ಕಿ, ಕಾಳುಮೆಣಸು ಕೊಯ್ಲು.",
    guideInfo: "Host family elder",
    guideInfoKn: "ತೋಟದ ಮಾಲೀಕ ಹಿರಿಯರು",
    image:
      "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Woodfire Lunch Included",
    elevationOrDepthKn: "ಕಟ್ಟಿಗೆ ಒಲೆಯ ಊಟ ಸೇರಿದೆ",
    bestTime: "10:30 AM",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೧೦:೩೦",
  },
  {
    id: "exp-gokarna-1",
    title: "Five-Beach Sacred Clifftop Trek",
    titleKn: "ಐದು ಕಡಲತೀರಗಳ ಬಂಡೆಗಳ ಟ್ರೆಕ್",
    destination: "gokarna",
    destinationName: "Gokarna",
    destinationNameKn: "ಗೋಕರ್ಣ",
    locationDetail: "Kudle to Paradise Headlands",
    locationDetailKn: "ಕುಡ್ಲೆಯಿಂದ ಪ್ಯಾರಡೈಸ್ ತೀರ",
    duration: "4 Hours",
    durationKn: "೪ ಗಂಟೆಗಳು",
    intensity: "Scenic Coastal Trail",
    intensityKn: "ಕರಾವಳಿ ನಡಿಗೆ",
    mood: "coastal",
    badge: "OCEAN VISTAS",
    badgeKn: "ಸಾಗರ ದರ್ಶನ",
    description:
      "Hike secret shepherd cliff paths connecting Kudle Beach, Om Beach, Half Moon Cove, and pristine Paradise Beach.",
    descriptionKn:
      "ಕುಡ್ಲೆ, ಓಂ ಬೀಚ್, ಹಾಫ್ ಮೂನ್ ಮತ್ತು ಪ್ಯಾರಡೈಸ್ ಕಡಲತೀರಗಳನ್ನು ಸಂಪರ್ಕಿಸುವ ಬಂಡೆಗಳ ಹಾದಿಯಲ್ಲಿ ಚಾರಣ.",
    guideInfo: "Coastal naturalist & lifeguard",
    guideInfoKn: "ಕರಾವಳಿ ನಿಸರ್ಗ ತಜ್ಞ",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Trail Distance: 7.5 km",
    elevationOrDepthKn: "ದೂರ: ೭.೫ ಕಿ.ಮೀ",
    bestTime: "3:30 PM to Sunset",
    bestTimeKn: "ಮಧ್ಯಾಹ್ನ ೩:೩೦ ರಿಂದ ಸೂರ್ಯಾಸ್ತ",
  },
  {
    id: "exp-gokarna-2",
    title: "Twilight Ocean Kayaking & Dolphin Watch",
    titleKn: "ಸೂರ್ಯಾಸ್ತ ಕಯಾಕಿಂಗ್ & ಡಾಲ್ಫಿನ್ ವೀಕ್ಷಣೆ",
    destination: "gokarna",
    destinationName: "Gokarna",
    destinationNameKn: "ಗೋಕರ್ಣ",
    locationDetail: "Belekan Cove & Om Headland",
    locationDetailKn: "ಬೆಲೆಕನ್ ಕೋವ್ & ಓಂ ಬೀಚ್",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Calm Sea Paddle",
    intensityKn: "ಶಾಂತ ಸಮುದ್ರ ಪಯಣ",
    mood: "coastal",
    badge: "DOLPHIN PODS",
    badgeKn: "ಡಾಲ್ಫಿನ್ ಹಿಂಡು",
    description:
      "Paddle along rugged red laterite sea cliffs at twilight when pods of Indo-Pacific humpback dolphins breach in the warm shallows.",
    descriptionKn:
      "ಸಂಜೆಯ ಹೊಂಬಣ್ಣದ ಬೆಳಕಿನಲ್ಲಿ ಸಮುದ್ರ ಬಂಡೆಗಳ ಪಕ್ಕದಲ್ಲಿ ಕಯಾಕಿಂಗ್ ಮತ್ತು ಡಾಲ್ಫಿನ್ ದರ್ಶನ.",
    guideInfo: "Certified sea kayak guide",
    guideInfoKn: "ಪ್ರಮಾಣೀಕೃತ ಸಮುದ್ರ ಕಯಾಕ್ ಗೈಡ್",
    image:
      "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Sunset Viewing",
    elevationOrDepthKn: "ಸೂರ್ಯಾಸ್ತ ವೀಕ್ಷಣೆ",
    bestTime: "5:00 PM Golden Hour",
    bestTimeKn: "ಸಂಜೆ ೫:೦೦",
  },
  {
    id: "exp-karwar-1",
    title: "Kurumgad Island Tortoise Sanctuary & Reef",
    titleKn: "ಕುರುಮ್‌ಗಡ್ ಆಮೆ ದ್ವೀಪ ಸ್ನಾರ್ಕ್ಲಿಂಗ್",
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
    badge: "PRIVATE ISLAND",
    badgeKn: "ಖಾಸಗಿ ದ್ವೀಪ",
    description:
      "Take a wooden boat to the tortoise-shaped isle of Kurumgad. Snorkel shallow coral gardens with green sea turtles and hike to the hilltop fort.",
    descriptionKn:
      "ಆಮೆಯಾಕಾರದ ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪಕ್ಕೆ ದೋಣಿ ಪಯಣ, ಹವಳ ತೀರದಲ್ಲಿ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮತ್ತು ಕೋಟೆ ಚಾರಣ.",
    guideInfo: "Certified PADI divemaster",
    guideInfoKn: "ಪ್ರಮಾಣೀಕೃತ PADI ಡೈವ್ ಮಾಸ್ಟರ್",
    image:
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Reef Depth: 3m - 7m",
    elevationOrDepthKn: "ಆಳ: ೩ ರಿಂದ ೭ ಮೀಟರ್",
    bestTime: "Morning Low Tide",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ಕಡಿಮೆ ಉಬ್ಬರ",
  },
  {
    id: "exp-karwar-2",
    title: "Kali Estuary Silent Mangrove Boat Safari",
    titleKn: "ಕಾಳಿ ಅಳಿವೆ ಮ್ಯಾಂಗ್ರೋವ್ ದೋಣಿ ವಿಹಾರ",
    destination: "karwar",
    destinationName: "Karwar",
    destinationNameKn: "ಕಾರವಾರ",
    locationDetail: "Kali Meets Arabian Sea",
    locationDetailKn: "ಕಾಳಿ ನದಿ ಮತ್ತು ಸಮುದ್ರ ಸಂಗಮ",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Leisure Cruise",
    intensityKn: "ವಿರಾಮದ ಜಲವಿಹಾರ",
    mood: "island",
    badge: "ECO-ESTUARY",
    badgeKn: "ಪರಿಸರ ಅಳಿವೆ",
    description:
      "Drift through dense mangrove tunnels where river terns, white-bellied sea eagles, and giant kingfishers hunt over tidal sandbars.",
    descriptionKn:
      "ದಟ್ಟ ಮ್ಯಾಂಗ್ರೋವ್ ಸುರಂಗಗಳ ನಡುವೆ ಶಾಂತ ದೋಣಿ ವಿಹಾರ ಮತ್ತು ಸಮುದ್ರ ಗರುಡ ದರ್ಶನ.",
    guideInfo: "Traditional estuary fisherman",
    guideInfoKn: "ಪಾರಂಪರಿಕ ನಾವಿಕರು",
    image:
      "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=1200&q=80",
    elevationOrDepth: "Calm Brackish Waters",
    elevationOrDepthKn: "ಶಾಂತ ನದೀಮುಖ ಜಲರಾಶಿ",
    bestTime: "4:00 PM Sunset",
    bestTimeKn: "ಸಂಜೆ ೪:೦೦",
  },
];

export const INITIAL_JOURNALS: TravelerJournal[] = [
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
    visitDate: "October 2026",
    visitDateKn: "ಅಕ್ಟೋಬರ್ ೨೦೨೬",
    rating: 5,
    headline: "We woke up to three Great Hornbills eating jackfruit 15 feet from our bed.",
    headlineKn: "ನಮ್ಮ ಹಾಸಿಗೆಯಿಂದ ಕೇವಲ ೧೫ ಅಡಿ ದೂರದಲ್ಲಿ ಮೂರು ಹಾರ್ನ್‌ಬಿಲ್ ಹಕ್ಕಿಗಳು ಹಲಸಿನ ಹಣ್ಣು ತಿನ್ನುತ್ತಿದ್ದವು.",
    story:
      "The timber cottage was 20 steps from the Kali river. At 6:15 AM, mist rose like smoke from the river, and three Great Pied Hornbills glided into the tree outside our verandah. Host Mahesh arranged a wooden raft down a secret tributary—zero engine noise.",
    storyKn:
      "ಮರದ ಕಾಟೇಜ್ ಕಾಳಿ ನದಿಯಿಂದ ಕೇವಲ ೨೦ ಹೆಜ್ಜೆ ದೂರದಲ್ಲಿತ್ತು. ಮುಂಜಾನೆ ೬:೧೫ಕ್ಕೆ ಮೋಟಾರ್ ಶಬ್ದವಿಲ್ಲದ ರಹಸ್ಯ ಉಪನದಿಯಲ್ಲಿ ದೋಣಿ ವಿಹಾರ ಮಾಡಿದೆವು.",
    secretTip: "Ask Mahesh for homemade wild jackfruit sukka and wake before 6 AM for the river mist!",
    secretTipKn: "ಮಹೇಶ್ ಅವರ ಕಾಡು ಹಲಸಿನಕಾಯಿ ಸುಕ್ಕಾ ಸವಿಯಿರಿ ಮತ್ತು ೬ ಗಂಟೆಯೊಳಗೆ ನದಿ ಮಂಜು ನೋಡಿ!",
    polaroidImage:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    polaroidCaption: "Kali river mist at 6:15 AM • Joida",
    polaroidCaptionKn: "ಬೆಳಿಗ್ಗೆ ೬:೧೫ರ ನದಿ ಮಂಜು • ಜೋಯಿಡಾ",
    passportStamp: "JOIDA • 2026",
    passportStampKn: "ಜೋಯಿಡಾ • ೨೦೨೬",
    likesCount: 64,
    isVerified: true,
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
    visitDate: "September 2026",
    visitDateKn: "ಸೆಪ್ಟೆಂಬರ್ ೨೦೨೬",
    rating: 5,
    headline: "Our rafting guide was born by the river; he navigated rapids like a poet.",
    headlineKn: "ನಮ್ಮ ರಾಫ್ಟಿಂಗ್ ಗೈಡ್ ನದಿ ತೀರದಲ್ಲೇ ಬೆಳೆದವರು; ಕವಿಯಂತೆ ಅಲೆಗಳನ್ನು ನಡೆಸಿದರು.",
    story:
      "Through KaravaliGo, our guide Ramesh was a 3rd-generation riverman. When we hit the Grade III drop, the adrenaline was unreal. Later we stopped at a calm whirlpool for body-surfing with zero hidden booking surcharges.",
    storyKn:
      "ನಮಗೆ ಸಿಕ್ಕ ರಮೇಶ್ ೩ನೇ ತಲೆಮಾರಿನ ನದಿ ತಜ್ಞರು. ಗ್ರೇಡ್ ೩ ಅಲೆಗಳಲ್ಲಿ ರಾಫ್ಟಿಂಗ್ ಮಾಡಿದ ರೋಮಾಂಚನ ಅದ್ಭುತವಾಗಿತ್ತು.",
    secretTip: "Book the 9:00 AM rafting slot right at dam discharge and secure your sandals!",
    secretTipKn: "ಬೆಳಿಗ್ಗೆ ೯:೦೦ ಗಂಟೆಯ ರಾಫ್ಟಿಂಗ್ ಸ್ಲಾಟ್ ಆಯ್ಕೆಮಾಡಿ.",
    polaroidImage:
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80",
    polaroidCaption: "Grade III rapids drop • Ganeshgudi",
    polaroidCaptionKn: "ಗ್ರೇಡ್ ೩ ರಾಪಿಡ್ಸ್ • ಗಣೇಶಗುಡಿ",
    passportStamp: "KALI RAPIDS • 2026",
    passportStampKn: "ಕಾಳಿ ರಾಪಿಡ್ಸ್ • ೨೦೨೬",
    likesCount: 52,
    isVerified: true,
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
    stayNameKn: "ಗೋಕರ್ಣ ಕ್ಲಿಫ್‌ಸೈಡ್ ಯೋಗ ಧಾಮ",
    visitDate: "October 2026",
    visitDateKn: "ಅಕ್ಟೋಬರ್ ೨೦೨೬",
    rating: 5,
    headline: "Perched high on the laterite cliffs between Kudle and Om Beach.",
    headlineKn: "ಕುಡ್ಲೆ ಮತ್ತು ಓಂ ಬೀಚ್ ನಡುವಿನ ಎತ್ತರದ ಕೆಂಪು ಬಂಡೆಯ ಮೇಲೆ ನಿಂತ ಸ್ವರ್ಗ.",
    story:
      "Our balcony hung over the sea spray. Morning yoga started with the ocean breeze, followed by fresh coconut water and warm neer dosa. The 5-beach cliff trek to Paradise Cove was unforgettable.",
    storyKn:
      "ಬೆಳಗಿನ ಸಮುದ್ರ ತಂಗಾಳಿಯೊಂದಿಗೆ ಯೋಗ, ನಂತರ ಎಳನೀರು ಮತ್ತು ಬಿಸಿ ನೀರ್ ದೋಸೆ ಸವಿದೆವು.",
    secretTip: "Wear proper grip hiking shoes for the cliff trail between Half Moon and Paradise beach!",
    secretTipKn: "ಬಂಡೆಗಳ ನಡಿಗೆಗೆ ಉತ್ತಮ ಗ್ರಿಪ್ ಇರುವ ಶೂ ಧರಿಸಿ!",
    polaroidImage:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    polaroidCaption: "Secret cliff path over Om Beach",
    polaroidCaptionKn: "ಓಂ ಬೀಚ್ ಮೇಲಿನ ಬಂಡೆ ಹಾದಿ",
    passportStamp: "GOKARNA • 2026",
    passportStampKn: "ಗೋಕರ್ಣ • ೨೦೨೬",
    likesCount: 78,
    isVerified: true,
  },
  {
    id: "journal-4",
    authorName: "Deepa & Shreyas Rao",
    authorNameKn: "ದೀಪಾ & ಶ್ರೇಯಸ್ ರಾವ್",
    authorCity: "Hyderabad, Telangana",
    authorCityKn: "ಹೈದರಾಬಾದ್, ತೆಲಂಗಾಣ",
    destination: "karwar",
    destinationLabel: "Karwar Archipelago",
    destinationLabelKn: "ಕಾರವಾರ ದ್ವೀಪ",
    stayName: "Kurumgad Island Ocean Villa",
    stayNameKn: "ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪ ವಿಲ್ಲಾ",
    visitDate: "August 2026",
    visitDateKn: "ಆಗಸ್ಟ್ ೨೦೨೬",
    rating: 5,
    headline: "A car-free island shaped like a tortoise where we swam with sea turtles.",
    headlineKn: "ಆಮೆಯಾಕಾರದ ವಾಹನ ಮುಕ್ತ ದ್ವೀಪ, ಅಲ್ಲಿ ನಾವು ಕಡಲಾಮೆಗಳೊಂದಿಗೆ ಈಜಿದೆವು.",
    story:
      "We took a 20-minute fishing boat out to Kurumgad Island. Zero cars, stone footpaths to a 300-year-old shrine, snorkeling with green sea turtles right off our villa stairs, and fresh Konkan seafood.",
    storyKn:
      "೨೦ ನಿಮಿಷಗಳ ದೋಣಿಯಲ್ಲಿ ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪಕ್ಕೆ ತಲುಪಿದೆವು. ಕಡಲಾಮೆಗಳೊಂದಿಗೆ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮತ್ತು ಕೊಂಕಣ ಊಟ ಅದ್ಭುತವಾಗಿತ್ತು.",
    secretTip: "Bring an underwater camera pouch—sea turtles glide near the rocky ledge around 10 AM!",
    secretTipKn: "ಬೆಳಿಗ್ಗೆ ೧೦:೦೦ಕ್ಕೆ ಕಡಲಾಮೆಗಳು ಬಂಡೆಯ ಬಳಿ ಬರುತ್ತವೆ!",
    polaroidImage:
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
    polaroidCaption: "Snorkeling reef at Kurumgad Island",
    polaroidCaptionKn: "ಕುರುಮ್‌ಗಡ್ ಹವಳ ತೀರ",
    passportStamp: "KURUMGAD • 2026",
    passportStampKn: "ಕುರುಮ್‌ಗಡ್ • ೨೦೨೬",
    likesCount: 47,
    isVerified: true,
  },
  {
    id: "journal-5",
    authorName: "Karthik & Meghana Bhat",
    authorNameKn: "ಕಾರ್ತಿಕ್ & ಮೇಘನಾ ಭಟ್",
    authorCity: "Mysuru, Karnataka",
    authorCityKn: "ಮೈಸೂರು, ಕರ್ನಾಟಕ",
    destination: "sirsi",
    destinationLabel: "Sirsi Waterfalls",
    destinationLabelKn: "ಶಿರಸಿ ಜಲಪಾತಗಳು",
    stayName: "Sahyadri Pepper & Cardamom Estate",
    stayNameKn: "ಸಹ್ಯಾದ್ರಿ ಮೆಣಸು ಮತ್ತು ಏಲಕ್ಕಿ ತೋಟ",
    visitDate: "November 2026",
    visitDateKn: "ನವೆಂಬರ್ ೨೦೨೬",
    rating: 5,
    headline: "116-meter Unchalli Falls thundered through misty cardamom valleys at sunrise.",
    headlineKn: "ಸೂರ್ಯೋದಯದ ವೇಳೆ ಏಲಕ್ಕಿ ಕಣಿವೆಯ ಮಂಜಿನ ನಡುವೆ ೧೧೬ ಮೀಟರ್ ಉಂಚಳ್ಳಿ ಜಲಪಾತ ಘರ್ಜಿಸಿತು.",
    story:
      "We walked through pepper-wrapped areca groves straight to the Unchalli viewpoint before any tour buses arrived. Back at the estate, our host brewed fresh wild honey ginger kahwa on a woodfire hearth.",
    storyKn:
      "ಪ್ರವಾಸಿ ಬಸ್ಸುಗಳು ಬರುವ ಮೊದಲೇ ಅಡಿಕೆ ಮತ್ತು ಮೆಣಸಿನ ತೋಟದ ದಾರಿಯಲ್ಲಿ ಉಂಚಳ್ಳಿ ಜಲಪಾತದ ವೀಕ್ಷಣಾ ಸ್ಥಳವನ್ನು ತಲುಪಿದೆವು.",
    secretTip: "Visit Unchalli Falls at 7:00 AM for rainbows rising straight out of the gorge!",
    secretTipKn: "ಬೆಳಿಗ್ಗೆ ೭:೦೦ ಗಂಟೆಗೆ ಜಲಪಾತದ ಕಣಿವೆಯಲ್ಲಿ ಕಾಮನಬಿಲ್ಲು ಕಾಣುತ್ತದೆ!",
    polaroidImage:
      "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=800&q=80",
    polaroidCaption: "Unchalli Falls mist & spice trail • Sirsi",
    polaroidCaptionKn: "ಉಂಚಳ್ಳಿ ಜಲಪಾತ & ಮಸಾಲೆ ಹಾದಿ • ಶಿರಸಿ",
    passportStamp: "SIRSI FALLS • 2026",
    passportStampKn: "ಶಿರಸಿ • ೨೦೨೬",
    likesCount: 59,
    isVerified: true,
  },
];
