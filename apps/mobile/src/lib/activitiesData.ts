export type TravelTribe = "all" | "single" | "couple" | "group" | "family";

export interface ActivityItem {
  id: string;
  title: string;
  titleKn: string;
  destination: "joida" | "dandeli" | "gokarna" | "karwar";
  destinationName: string;
  destinationNameKn: string;
  provider?: string;
  providerKn?: string;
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
  images: string[];
  bestTime: string;
  bestTimeKn: string;
}

export const ACTIVITIES_DATA: ActivityItem[] = [
  {
    id: "act-water-zorbing",
    title: "Water Zorbing on Kali River",
    titleKn: "ಕಾಳಿ ನದಿಯಲ್ಲಿ ವಾಟರ್ ಜೋರ್ಬಿಂಗ್ ಜಲಕ್ರೀಡೆ",
    destination: "dandeli",
    destinationName: "Kali river dandeli",
    destinationNameKn: "ಕಾಳಿ ನದಿ ದಾಂಡೇಲಿ",
    provider: "Kambrekar Activity Providers · Kali River",
    providerKn: "ಕಾಂಬ್ರೇಕರ್ ಆಕ್ಟಿವಿಟಿ ಪ್ರೊವೈಡರ್ಸ್ · ಕಾಳಿ ನದಿ",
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
    description:
      "Roll, tumble and float on the crystal surface of Kali river inside an inflatable transparent giant zorbing orb. 100% safe with certified life jackets.",
    descriptionKn:
      "ಕಾಳಿ ನದಿಯ ತಿಳಿ ನೀರಿನ ಮೇಲೆ ಪಾರದರ್ಶಕ ದೈತ್ಯ ಜೋರ್ಬಿಂಗ್ ಚೆಂಡಿನೊಳಗೆ ತೇಲುವ ರೋಮಾಂಚಕ ಜಲಕ್ರೀಡೆ.",
    whatsIncluded: [
      "Inflatable giant water zorbing ball",
      "Certified buoyancy vest",
      "Instructor guidance",
    ],
    whatsIncludedKn: ["ವಾಟರ್ ಜೋರ್ಬಿಂಗ್ ಬಲೂನ್", "ಲೈಫ್ ಜಾಕೆಟ್", "ತರಬೇತುದಾರರ ಮಾರ್ಗದರ್ಶನ"],
    images: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "10:00 AM - 5:00 PM",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೧೦:೦೦ - ಸಂಜೆ ೫:೦೦",
  },
  {
    id: "act-kali-rafting-sprint",
    title: "White Water Rafting (Mid Run)",
    titleKn: "ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್ (ಮಿಡ್ ರನ್)",
    destination: "dandeli",
    destinationName: "Kali river dandeli",
    destinationNameKn: "ಕಾಳಿ ನದಿ ದಾಂಡೇಲಿ",
    provider: "Kambrekar Activity Providers · Kali River",
    providerKn: "ಕಾಂಬ್ರೇಕರ್ ಆಕ್ಟಿವಿಟಿ ಪ್ರೊವೈಡರ್ಸ್ · ಕಾಳಿ ನದಿ",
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
    description:
      "Conquer the famous Class 3 foaming white rapids of Kali river in Dandeli with national-certified rescue instructors.",
    descriptionKn:
      "ದಾಂಡೇಲಿಯ ಕಾಳಿ ನದಿಯ ರಭಸದ ಬಿಳಿ ಅಲೆಗಳಲ್ಲಿ ರಾಫ್ಟಿಂಗ್ ಸಾಹಸ. ರಾಷ್ಟ್ರೀಯ ಪ್ರಮಾಣೀಕೃತ ಮಾರ್ಗದರ್ಶಕರ ಸಾಂಗತ್ಯ.",
    whatsIncluded: [
      "Heavy-duty self-bailing raft",
      "CE certified helmets and life vests",
      "River safety rescuer escort",
    ],
    whatsIncludedKn: ["ರಾಫ್ಟ್ ಮತ್ತು ಸಲಕರಣೆಗಳು", "ಹೆಲ್ಮೆಟ್ ಮತ್ತು ಲೈಫ್ ಜಾಕೆಟ್", "ನದಿ ರಕ್ಷಣಾ ನಾಯಕ"],
    images: [
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "9:00 AM - 4:00 PM",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೦೦ - ಸಂಜೆ ೪:೦೦",
  },
  {
    id: "act-hornbill-kayak-run",
    title: "Kali River Kayaking & Glide",
    titleKn: "ಕಯಾಕಿಂಗ್ & ನದಿ ಪಯಣ",
    destination: "dandeli",
    destinationName: "Hornbill adventure · Kali river",
    destinationNameKn: "ಹಾರ್ನ್‌ಬಿಲ್ ಅಡ್ವೆಂಚರ್ · ಕಾಳಿ ನದಿ",
    provider: "Hornbill Adventure Guides",
    providerKn: "ಹಾರ್ನ್‌ಬಿಲ್ ಅಡ್ವೆಂಚರ್",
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
    description:
      "Glide gently over emerald waters surrounded by dense teak canopy and tropical birds. Single and tandem kayaks available.",
    descriptionKn:
      "ದಟ್ಟ ಅರಣ್ಯದ ನೆರಳಿನಲ್ಲಿ ಕಾಳಿ ನದಿಯ ಹಸಿರು ನೀರಿನ ಮೇಲೆ ಕಯಾಕ್ ಚಲಾಯಿಸುವ ಆನಂದ.",
    whatsIncluded: [
      "Single or tandem kayak with paddles",
      "Buoyancy aid jacket",
      "Waterproof camera pouch loan",
    ],
    whatsIncludedKn: ["ಕಯಾಕ್ ಮತ್ತು ಹುಟ್ಟುಗಳು", "ಲೈಫ್ ಜಾಕೆಟ್", "ಮಾರ್ಗದರ್ಶನ"],
    images: [
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "7:00 AM & 4:30 PM Sunset",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೭:೦೦ & ಸಂಜೆ ೪:೩೦",
  },
  {
    id: "act-solo-1",
    title: "Dawn Forest Bathing & Hornbill Canopy Hideout",
    titleKn: "ಮುಂಜಾನೆಯ ಅರಣ್ಯ ಧ್ಯಾನ & ಹಾರ್ನ್‌ಬಿಲ್ ವೀಕ್ಷಣೆ",
    destination: "dandeli",
    destinationName: "Dandeli & Joida",
    destinationNameKn: "ದಾಂಡೇಲಿ & ಜೋಯಿಡಾ",
    provider: "Dandeli & Joida Certified Guides",
    providerKn: "ದಾಂಡೇಲಿ & ಜೋಯಿಡಾ ಪ್ರಮಾಣೀಕೃತ ಗೈಡ್ಸ್",
    tribe: "single",
    tribeLabel: "Solo Explorer",
    tribeLabelKn: "ಏಕಾಂಗಿ ಪ್ರವಾಸಿ",
    rating: 4.9,
    reviewsCount: 84,
    ageRecommendation: "Ages 16+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೬+",
    groupSize: "1 Person",
    groupSizeKn: "೧ ವ್ಯಕ್ತಿ",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Calm & Mindful",
    intensityKn: "ಶಾಂತ & ಧ್ಯಾನಸ್ಥ",
    pricePerPerson: 650,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "Solo Retreat",
    badgeKn: "ಏಕಾಂತ ಧ್ಯಾನ",
    description:
      "Immerse in unbroken rainforest silence. Sit beneath centuries-old teak and fig canopies as mist lifts, tracking Great Hornbills.",
    descriptionKn:
      "ಸಂಪೂರ್ಣ ಪ್ರಶಾಂತತೆಯಲ್ಲಿ ಮುಂಜಾನೆಯ ಮಂಜಿನ ನಡುವೆ ಹಾರ್ನ್‌ಬಿಲ್ ಹಕ್ಕಿಗಳ ಗಾನ ಮತ್ತು ಅರಣ್ಯದ ನಾದವನ್ನು ಆಸ್ವಾದಿಸಿ.",
    whatsIncluded: [
      "Village elder naturalist guide",
      "Vortex binocular loan",
      "Herbal forest decoction tea",
    ],
    whatsIncludedKn: ["ಹಿರಿಯ ಅರಣ್ಯ ತಜ್ಞರ ಸಾಂಗತ್ಯ", "ಬೈನಾಕ್ಯುಲರ್", "ಗಿಡಮೂಲಿಕೆ ಕಷಾಯ"],
    images: [
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "6:00 AM Dawn",
    bestTimeKn: "ಮುಂಜಾನೆ ೬:೦೦",
  },
  {
    id: "act-solo-2",
    title: "Glass-Water Solo Kayaking on Supa Archipelago",
    titleKn: "ಸೂಪಾ ಹಿನ್ನೀರಿನಲ್ಲಿ ಏಕಾಂಗಿ ಕಯಾಕಿಂಗ್ ಪಯಣ",
    destination: "joida",
    destinationName: "Joida Basin",
    destinationNameKn: "ಜೋಯಿಡಾ ಕಣಿವೆ",
    provider: "Joida Basin Certified Guides",
    providerKn: "ಜೋಯಿಡಾ ಪ್ರಮಾಣೀಕೃತ ಗೈಡ್ಸ್",
    tribe: "single",
    tribeLabel: "Solo Explorer",
    tribeLabelKn: "ಏಕಾಂಗಿ ಪ್ರವಾಸಿ",
    rating: 5.0,
    reviewsCount: 112,
    ageRecommendation: "Ages 14+",
    ageRecommendationKn: "ವಯಸ್ಸು ೧೪+",
    groupSize: "1 Person",
    groupSizeKn: "೧ ವ್ಯಕ್ತಿ",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Peaceful Glide",
    intensityKn: "ಶಾಂತ ಜಲಪಯಣ",
    pricePerPerson: 750,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "Mirror Waters",
    badgeKn: "ಸ್ಫಟಿಕ ಜಲರಾಶಿ",
    description:
      "Paddle your own single sit-on-top kayak through mirror-calm inlets surrounded by uninhabited jungle isles. No engines, zero wakes.",
    descriptionKn:
      "ಕನ್ನಡಿಯಂತೆ ಶಾಂತವಾಗಿರುವ ಸೂಪಾ ಹಿನ್ನೀರಿನಲ್ಲಿ ನಿಮ್ಮದೇ ಕಯಾಕ್‌ನಲ್ಲಿ ಏಕಾಂಗಿ ಪಯಣ.",
    whatsIncluded: [
      "Single touring kayak & paddle",
      "CE-certified life vest",
      "Waterproof drybag loan",
    ],
    whatsIncludedKn: ["ಸಿಂಗಲ್ ಕಯಾಕ್ & ಹುಟ್ಟು", "ಲೈಫ್ ಜಾಕೆಟ್", "ವಾಟರ್‌ಪ್ರೂಫ್ ಬ್ಯಾಗ್"],
    images: [
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "6:30 AM Sunrise",
    bestTimeKn: "ಸೂರ್ಯೋದಯ ಬೆಳಿಗ್ಗೆ ೬:೩೦",
  },
  {
    id: "act-solo-3",
    title: "Castlerock Heritage Mist & Railway Canopy Trail",
    titleKn: "ಕ್ಯಾಸಲ್‌ರಾಕ್ ಹಳೆಯ ರೈಲ್ವೆ ಮಾರ್ಗದ ಮಂಜಿನ ನಡಿಗೆ",
    destination: "joida",
    destinationName: "Castlerock / Joida",
    destinationNameKn: "ಕ್ಯಾಸಲ್‌ರಾಕ್ / ಜೋಯಿಡಾ",
    provider: "Castlerock / Joida Certified Guides",
    providerKn: "ಕ್ಯಾಸಲ್‌ರಾಕ್ ಪ್ರಮಾಣೀಕೃತ ಗೈಡ್ಸ್",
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
    description:
      "Trek along moss-covered stone railway culverts and virgin rainforest streams alongside a local elder tracker.",
    descriptionKn:
      "ದಟ್ಟ ಮಳೆಕಾಡಿನ ನಡುವಿನ ಪುರಾತನ ಕಲ್ಲಿನ ಸೇತುವೆಗಳ ಮೇಲೆ ಚಾರಣ ಮತ್ತು ನಿಸರ್ಗ ಛಾಯಾಗ್ರಹಣ.",
    whatsIncluded: [
      "Elder village tracker guide",
      "Walking stick & leech socks",
      "Wild honey lemon water",
    ],
    whatsIncludedKn: ["ಹಿರಿಯ ಅರಣ್ಯ ಮಾರ್ಗದರ್ಶಿ", "ನಡಿಗೆ ಕೋಲು", "ಕಾಡು ಜೇನುತುಪ್ಪ ಪಾನೀಯ"],
    images: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "7:00 AM Morning",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೭:೦೦",
  },
  {
    id: "act-couple-1",
    title: "Twilight Ocean Cliffside Walk & Sunset Coves",
    titleKn: "ಗೋಕರ್ಣ ಬಂಡೆಗಳ ಮೇಲಿನ ಸಂಜೆಯ ಸೂರ್ಯಾಸ್ತ ನಡಿಗೆ",
    destination: "gokarna",
    destinationName: "Gokarna Headlands",
    destinationNameKn: "ಗೋಕರ್ಣ ಬಂಡೆಗಳು",
    provider: "Gokarna Coastal Stewards",
    providerKn: "ಗೋಕರ್ಣ ಕರಾವಳಿ ಮಾರ್ಗದರ್ಶಕರು",
    tribe: "couple",
    tribeLabel: "Couples Romance",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    rating: 4.9,
    reviewsCount: 156,
    ageRecommendation: "Adult Couples",
    ageRecommendationKn: "ವಯಸ್ಕ ಜೋಡಿಗಳು",
    groupSize: "2 Persons",
    groupSizeKn: "೨ ಜನರು",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Scenic & Intimate",
    intensityKn: "ಪ್ರಶಾಂತ & ಸುಂದರ",
    pricePerPerson: 850,
    priceUnit: "couple",
    priceUnitKn: "ಜೋಡಿಗೆ",
    badge: "Golden Hour",
    badgeKn: "ಸೂರ್ಯಾಸ್ತ ಪ್ರೇಮ",
    description:
      "Private guided stroll across laterite headlands connecting Kudle, Half Moon, and Paradise Beach with fresh tender coconuts at sunset.",
    descriptionKn:
      "ಕುಡ್ಲೆ ಮತ್ತು ಓಂ ಬೀಚ್ ನಡುವಿನ ಬಂಡೆಗಳ ಮೇಲೆ ಸಂಜೆಯ ನಡಿಗೆ ಮತ್ತು ಅರಬ್ಬೀ ಸಮುದ್ರದ ಸೂರ್ಯಾಸ್ತ ವೀಕ್ಷಣೆ.",
    whatsIncluded: [
      "Private romantic trail guide",
      "Two fresh tender coconuts",
      "Secret sunset viewing perch",
    ],
    whatsIncludedKn: ["ಖಾಸಗಿ ಮಾರ್ಗದರ್ಶಿ", "ತಾಜಾ ಎಳನೀರು", "ರಹಸ್ಯ ಸೂರ್ಯಾಸ್ತ ತಾಣ"],
    images: [
      "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "4:30 PM Sunset",
    bestTimeKn: "ಸಂಜೆ ೪:೩೦ ಸೂರ್ಯಾಸ್ತ",
  },
  {
    id: "act-couple-2",
    title: "Starlit Riverside Campfire & Woodfire Barbecue",
    titleKn: "ಕಾಳಿ ನದಿಯ ತೀರದಲ್ಲಿ ನಕ್ಷತ್ರಗಳ ಬೆಳಕಿನಲ್ಲಿ ಕ್ಯಾಂಪ್‌ಫೈರ್",
    destination: "joida",
    destinationName: "Joida Riverbank",
    destinationNameKn: "ಜೋಯಿಡಾ ನದಿತೀರ",
    provider: "Kali Riverside Stewards",
    providerKn: "ಕಾಳಿ ನದಿತೀರ ಆತಿಥೇಯರು",
    tribe: "couple",
    tribeLabel: "Couples Romance",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    rating: 5.0,
    reviewsCount: 142,
    ageRecommendation: "Adult Couples",
    ageRecommendationKn: "ವಯಸ್ಕ ಜೋಡಿಗಳು",
    groupSize: "2 Persons",
    groupSizeKn: "೨ ಜನರು",
    duration: "3 Hours",
    durationKn: "೩ ಗಂಟೆಗಳು",
    intensity: "Relaxed Luxury",
    intensityKn: "ಐಷಾರಾಮಿ ವಿಶ್ರಾಂತಿ",
    pricePerPerson: 1400,
    priceUnit: "couple",
    priceUnitKn: "ಜೋಡಿಗೆ",
    badge: "Starlit Night",
    badgeKn: "ತಾರಾಲೋಕದ ಸಂಜೆ",
    description:
      "Cozy riverside seating with crackling teak wood embers, marinated local skewers, and an unpolluted Milky Way stargazing canopy.",
    descriptionKn:
      "ಕಾಳಿ ನದಿಯ ತೀರದಲ್ಲಿ ಕ್ಯಾಂಪ್‌ಫೈರ್, ಸ್ಥಳೀಯ ಭಕ್ಷ್ಯಗಳು ಮತ್ತು ನಕ್ಷತ್ರ ವೀಕ್ಷಣೆಯ ಸುಮಧುರ ಸಂಜೆ.",
    whatsIncluded: [
      "Private teak woodfire hearth",
      "Fresh grilled skewers & bread",
      "Stargazing star map guide",
    ],
    whatsIncludedKn: ["ಖಾಸಗಿ ಕ್ಯಾಂಪ್‌ಫೈರ್", "ಕಟ್ಟಿಗೆ ಒಲೆಯ ತಿನಿಸುಗಳು", "ನಕ್ಷತ್ರ ವೀಕ್ಷಣಾ ಗೈಡ್"],
    images: [
      "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "7:00 PM Night",
    bestTimeKn: "ರಾತ್ರಿ ೭:೦೦",
  },
  {
    id: "act-couple-3",
    title: "Silent Mangrove Estuary Cruise & Dolphin Watch",
    titleKn: "ಕಾರವಾರದ ಶಾಂತ ಅಳಿವೆ ಜಲವಿಹಾರ & ಡಾಲ್ಫಿನ್ ದರ್ಶನ",
    destination: "karwar",
    destinationName: "Karwar Estuary",
    destinationNameKn: "ಕಾರವಾರ ಕೊಲ್ಲಿ",
    provider: "Karwar Estuary Boatmen",
    providerKn: "ಕಾರವಾರ ದೋಣಿ ಮಾರ್ಗದರ್ಶಕರು",
    tribe: "couple",
    tribeLabel: "Couples Romance",
    tribeLabelKn: "ಜೋಡಿಗಳಿಗೆ ವಿಶೇಷ",
    rating: 4.8,
    reviewsCount: 98,
    ageRecommendation: "All Couples",
    ageRecommendationKn: "ಎಲ್ಲಾ ಜೋಡಿಗಳು",
    groupSize: "2 Persons",
    groupSizeKn: "೨ ಜನರು",
    duration: "2 Hours",
    durationKn: "೨ ಗಂಟೆಗಳು",
    intensity: "Gentle Cruise",
    intensityKn: "ಮೃದು ಜಲವಿಹಾರ",
    pricePerPerson: 1600,
    priceUnit: "couple boat",
    priceUnitKn: "ದೋಣಿಗೆ",
    badge: "Secluded Waters",
    badgeKn: "ಶಾಂತ ನೌಕೆ",
    description:
      "Drift along emerald waterways where Kali River meets the Arabian Sea. Spot sea eagles and wild humpback dolphins at sunset.",
    descriptionKn:
      "ಕಾಳಿ ನದಿಯು ಅರಬ್ಬೀ ಸಮುದ್ರವನ್ನು ಸೇರುವ ಅಳಿವೆಯಲ್ಲಿ ಖಾಸಗಿ ದೋಣಿ ಪಯಣ ಮತ್ತು ಡಾಲ್ಫಿನ್ ದರ್ಶನ.",
    whatsIncluded: [
      "Private traditional wooden boat",
      "Expert local boatman",
      "Fresh seasonal fruit basket",
    ],
    whatsIncludedKn: ["ಖಾಸಗಿ ಮರದ ದೋಣಿ", "ಅನುಭವಿ ನಾವಿಕ", "ತಾಜಾ ಹಣ್ಣುಗಳ ಬುಟ್ಟಿ"],
    images: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "4:00 PM Golden Hour",
    bestTimeKn: "ಸಂಜೆ ೪:೦೦",
  },
  {
    id: "act-group-1",
    title: "White Water Rafting Grade III on Roaring Kali",
    titleKn: "ಕಾಳಿ ನದಿಯಲ್ಲಿ ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್ ಗ್ರೇಡ್ ೩",
    destination: "dandeli",
    destinationName: "Dandeli Rapids",
    destinationNameKn: "ದಾಂಡೇಲಿ",
    provider: "Kali River Rescue Stewards",
    providerKn: "ಕಾಳಿ ನದಿ ರಕ್ಷಣಾ ತಂಡ",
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
    intensityKn: "ಹೆಚ್ಚಿನ ಸಾಹಸ",
    pricePerPerson: 1350,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "Squad Rush",
    badgeKn: "ಸಾಹಸ ಶ್ರೇಷ್ಠ",
    description:
      "Navigate 9 km of churning Class 3 rapids with natural river-pool cliff jumping and group body-surfing in certified gear.",
    descriptionKn:
      "೯ ಕಿ.ಮೀ ಉದ್ದದ ಭೋರ್ಗರೆಯುವ ಕಾಳಿ ನದಿಯ ಅಲೆಗಳಲ್ಲಿ ರಾಫ್ಟಿಂಗ್ ಮತ್ತು ನದಿಯಲ್ಲಿ ಜಿಗಿಯುವ ರೋಮಾಂಚನ.",
    whatsIncluded: [
      "Self-bailing expedition raft",
      "Helmets, paddles & CE vests",
      "Post-rafting hot ginger tea",
    ],
    whatsIncludedKn: ["ಸುರಕ್ಷಿತ ರಾಫ್ಟ್", "ಹೆಲ್ಮೆಟ್ & ಲೈಫ್ ಜಾಕೆಟ್", "ಬಿಸಿ ಶುಂಠಿ ಚಹಾ"],
    images: [
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "9:00 AM Water Release",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೦೦",
  },
  {
    id: "act-group-2",
    title: "Deep Jungle 4x4 Off-Road Safari & Night Watch",
    titleKn: "ದಟ್ಟ ಅರಣ್ಯ ೪x೪ ಜೀಪ್ ಸಫಾರಿ & ರಾತ್ರಿ ವೀಕ್ಷಣೆ",
    destination: "dandeli",
    destinationName: "Anshi Wildlife Corridor",
    destinationNameKn: "ಅಣಶಿ ಸಂರಕ್ಷಿತ ವಲಯ",
    provider: "Anshi Forest Trackers",
    providerKn: "ಅಣಶಿ ಅರಣ್ಯ ಮಾರ್ಗದರ್ಶಕರು",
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
    intensityKn: "ಜೀಪ್ ಸಫಾರಿ",
    pricePerPerson: 2400,
    priceUnit: "vehicle (up to 6)",
    priceUnitKn: "ವಾಹನಕ್ಕೆ",
    badge: "Night Trail",
    badgeKn: "ರಾತ್ರಿ ಸಫಾರಿ",
    description:
      "Climb into an open-air 4x4 expedition vehicle with searchlights tracking Indian gaur, civet cats, and barking deer.",
    descriptionKn:
      "ತೆರೆದ ೪x೪ ಜೀಪ್‌ನಲ್ಲಿ ಕಾಡಿನ ಹಾದಿಯಲ್ಲಿ ಸವಾರಿ ಮತ್ತು ವನ್ಯಜೀವಿಗಳ ದರ್ಶನ.",
    whatsIncluded: [
      "Open-top 4x4 expedition vehicle",
      "Permitted forest department driver",
      "Forest entry toll permits",
    ],
    whatsIncludedKn: ["೪x೪ ಜೀಪ್", "ಅರಣ್ಯ ಇಲಾಖೆ ಚಾಲಕ", "ಅರಣ್ಯ ಪ್ರವೇಶ ಪರವಾನಗಿ"],
    images: [
      "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "7:30 PM Night Trail",
    bestTimeKn: "ರಾತ್ರಿ ೭:೩೦",
  },
  {
    id: "act-group-3",
    title: "Kurumgad Island Reef Snorkeling & Fort Hike",
    titleKn: "ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪದಲ್ಲಿ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ & ಕೋಟೆ ಚಾರಣ",
    destination: "karwar",
    destinationName: "Kurumgad Island",
    destinationNameKn: "ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪ",
    provider: "Karwar Island Crew",
    providerKn: "ಕಾರವಾರ ದ್ವೀಪ ತಂಡ",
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
    intensity: "Ocean Exploration",
    intensityKn: "ಸಾಗರ ಸಾಹಸ",
    pricePerPerson: 1100,
    priceUnit: "person",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ",
    badge: "Island Squad",
    badgeKn: "ದ್ವೀಪ ಸಾಹಸ",
    description:
      "Charter a wooden boat to the tortoise-shaped isle. Snorkel coral reefs with green sea turtles, then hike up to the historic fort shrine.",
    descriptionKn:
      "ಕುರುಮ್‌ಗಡ್ ದ್ವೀಪಕ್ಕೆ ದೋಣಿ ಪಯಣ, ಕಡಲಾಮೆಗಳೊಂದಿಗೆ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮತ್ತು ಕೋಟೆ ಚಾರಣ.",
    whatsIncluded: [
      "Return wooden boat charter",
      "Snorkel masks & fins",
      "Certified divemaster safety guide",
    ],
    whatsIncludedKn: ["ದೋಣಿ ಪಯಣ", "ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಕಿಟ್", "ಪ್ರಮಾಣೀಕೃತ ಡೈವ್ ಮಾಸ್ಟರ್"],
    images: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "9:00 AM Low Tide",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೦೦",
  },
  {
    id: "act-family-1",
    title: "Bamboo Coracle Boat Safari & Fish Feeding",
    titleKn: "ಪಾರಂಪರಿಕ ಬಿದಿರಿನ ಹರಿಗೋಲು ಜಲವಿಹಾರ",
    destination: "joida",
    destinationName: "Kali River • Joida",
    destinationNameKn: "ಕಾಳಿ ನದಿ • ಜೋಯಿಡಾ",
    provider: "Joida River Elders",
    providerKn: "ಜೋಯಿಡಾ ನದಿ ಮಾರ್ಗದರ್ಶಕರು",
    tribe: "family",
    tribeLabel: "Family with Kids",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ",
    rating: 5.0,
    reviewsCount: 224,
    ageRecommendation: "All Ages (4 to 80)",
    ageRecommendationKn: "ಎಲ್ಲಾ ವಯೋಮಾನ (೪-೮೦)",
    groupSize: "3 to 6 Family",
    groupSizeKn: "೩ ರಿಂದ ೬ ಸದಸ್ಯರು",
    duration: "1.5 Hours",
    durationKn: "೧.೫ ಗಂಟೆಗಳು",
    intensity: "Gentle & Safe",
    intensityKn: "ಸಂಪೂರ್ಣ ಸುರಕ್ಷಿತ",
    pricePerPerson: 450,
    priceUnit: "person (kids under 5 free)",
    priceUnitKn: "ವ್ಯಕ್ತಿಗೆ (೫ ವಯಸ್ಸಿನೊಳಗೆ ಉಚಿತ)",
    badge: "All Generations",
    badgeKn: "ಮಕ್ಕಳು & ಹಿರಿಯರು",
    description:
      "Step into woven bamboo coracles cushioned with river mats. Glide on ultra-calm shallows and let children feed river carp.",
    descriptionKn:
      "ಸಾಂಪ್ರದಾಯಿಕ ಬಿದಿರಿನ ಹರಿಗೋಲಿನಲ್ಲಿ ಶಾಂತ ನದಿ ವಿಹಾರ ಮತ್ತು ಮೀನುಗಳಿಗೆ ಆಹಾರ ನೀಡುವ ಮೋಜು.",
    whatsIncluded: [
      "Comfortable woven coracle boat",
      "Child & adult safety vests",
      "Eco fish feed pellets",
    ],
    whatsIncludedKn: ["ಬಿದಿರಿನ ಹರಿಗೋಲು", "ಮಕ್ಕಳ & ಹಿರಿಯರ ಲೈಫ್ ಜಾಕೆಟ್", "ಮೀನುಗಳಿಗೆ ಆಹಾರ"],
    images: [
      "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "9:30 AM or 4:00 PM",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೯:೩೦ / ಸಂಜೆ ೪:೦೦",
  },
  {
    id: "act-family-2",
    title: "Generational Spice Harvest & Plantain Feast",
    titleKn: "ಸಾಂಬಾರ ತೋಟದ ಕೊಯ್ಲು & ಬಾಳೆಎಲೆ ಭೋಜನ",
    destination: "joida",
    destinationName: "Castlerock Foothills",
    destinationNameKn: "ಜೋಯಿಡಾ ತೋಟ",
    provider: "Havyaka Estate Host Family",
    providerKn: "ಹವ್ಯಕ ತೋಟದ ಕುಟುಂಬ",
    tribe: "family",
    tribeLabel: "Family with Kids",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ",
    rating: 4.9,
    reviewsCount: 189,
    ageRecommendation: "All Generations",
    ageRecommendationKn: "ಎಲ್ಲಾ ವಯೋಮಾನ",
    groupSize: "Families (Any Size)",
    groupSizeKn: "ಎಲ್ಲಾ ಕುಟುಂಬಗಳು",
    duration: "2.5 Hours",
    durationKn: "೨.೫ ಗಂಟೆಗಳು",
    intensity: "Leisure Garden Walk",
    intensityKn: "ತೋಟದ ನಡಿಗೆ",
    pricePerPerson: 650,
    priceUnit: "includes feast & spices",
    priceUnitKn: "ಊಟ ಮತ್ತು ಸಾಂಬಾರ ಸೇರಿದೆ",
    badge: "Farm to Table",
    badgeKn: "ತೋಟದಿಂದ ನೇರ ಊಟ",
    description:
      "Walk with 3rd-generation estate elders harvesting fresh green cardamom and nutmeg, followed by a warm woodfire meal on plantain leaves.",
    descriptionKn:
      "ಕುಟುಂಬದ ಹಿರಿಯರೊಂದಿಗೆ ತೋಟದಲ್ಲಿ ಏಲಕ್ಕಿ ಕೊಯ್ಲು ಮತ್ತು ಬಾಳೆಎಲೆಯಲ್ಲಿ ಕಟ್ಟಿಗೆ ಒಲೆಯ ಮಲೆನಾಡು ಭೋಜನ.",
    whatsIncluded: [
      "Guided plantation walk",
      "Woodfire vegetarian feast",
      "Take-home organic spice pouch",
    ],
    whatsIncludedKn: ["ತೋಟದ ನಡಿಗೆ", "ಮಲೆನಾಡು ಭೋಜನ", "ಸಾವಯವ ಸಾಂಬಾರ ಚೀಲ"],
    images: [
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "11:00 AM",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೧೧:೦೦",
  },
  {
    id: "act-family-3",
    title: "Village Pottery & Wheel Clay Craft",
    titleKn: "ಗ್ರಾಮೀಣ ಕುಂಬಾರರೊಂದಿಗೆ ಮಣ್ಣಿನ ಮಡಕೆ ಕಲೆ",
    destination: "dandeli",
    destinationName: "Uttara Kannada Village",
    destinationNameKn: "ಉತ್ತರ ಕನ್ನಡ ಕುಶಲಕರ್ಮಿ ಗ್ರಾಮ",
    provider: "Local Artisan Guild",
    providerKn: "ಗ್ರಾಮೀಣ ಕುಂಬಾರರ ಸಂಘ",
    tribe: "family",
    tribeLabel: "Family with Kids",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ",
    rating: 4.9,
    reviewsCount: 104,
    ageRecommendation: "Kids & Families (3+)",
    ageRecommendationKn: "ಮಕ್ಕಳು & ಕುಟುಂಬ (೩+)",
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
    badgeKn: "ಮಣ್ಣಿನ ಕಲೆ",
    description:
      "Sit at the manual wooden potter's wheel with master artisans, sculpting small clay pots and oil diyas to take home.",
    descriptionKn:
      "ಕುಂಬಾರರ ಚಕ್ರದ ಮೇಲೆ ಮಣ್ಣಿನ ಮಡಕೆ ಮತ್ತು ದೀಪಗಳನ್ನು ತಯಾರಿಸಿ ಮನೆಗೆ ತೆಗೆದುಕೊಂಡು ಹೋಗಿ.",
    whatsIncluded: [
      "All clay materials & wheel session",
      "Master artisan guidance",
      "Clay artifact to take home",
    ],
    whatsIncludedKn: ["ಮಣ್ಣಿನ ಸಾಮಗ್ರಿಗಳು", "ಕುಂಬಾರರ ಮಾರ್ಗದರ್ಶನ", "ಮಣ್ಣಿನ ಕಲಾಕೃತಿ"],
    images: [
      "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "3:30 PM Afternoon",
    bestTimeKn: "ಮಧ್ಯಾಹ್ನ ೩:೩೦",
  },
  {
    id: "act-family-4",
    title: "Safe Forest Stream Wading & Pebble Trail",
    titleKn: "ಕಾಡಿನ ನಿರ್ಮಲ ಹಳ್ಳದಲ್ಲಿ ಸುರಕ್ಷಿತ ಜಲಕ್ರೀಡೆ",
    destination: "joida",
    destinationName: "Joida Forest Brook",
    destinationNameKn: "ಜೋಯಿಡಾ ಕಾಡಿನ ತೊರೆ",
    provider: "Joida Nature Stewards",
    providerKn: "ಜೋಯಿಡಾ ನಿಸರ್ಗ ತಂಡ",
    tribe: "family",
    tribeLabel: "Family with Kids",
    tribeLabelKn: "ಕುಟುಂಬ ಸಮೇತ",
    rating: 5.0,
    reviewsCount: 162,
    ageRecommendation: "All Generations (3 to 75)",
    ageRecommendationKn: "ಎಲ್ಲಾ ವಯೋಮಾನ (೩-೭೫)",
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
    description:
      "Ankle-deep, crystal-clear spring water flowing gently over smooth rounded river stones. Safe for toddlers and elders alike.",
    descriptionKn:
      "ಹಿಮ್ಮಡಿಯಷ್ಟೇ ಆಳವಿರುವ ಸ್ಫಟಿಕದಂತಹ ತಿಳಿ ನೀರಿನ ಕಾಡಿನ ತೊರೆಯಲ್ಲಿ ಸುರಕ್ಷಿತ ಜಲಕ್ರೀಡೆ.",
    whatsIncluded: [
      "Naturalist guide for the family",
      "Nature treasure hunt bingo card",
      "Fresh local snack box",
    ],
    whatsIncludedKn: ["ನಿಸರ್ಗ ತಜ್ಞರ ಸಾಂಗತ್ಯ", "ಮಕ್ಕಳ ಆಟದ ಕಾರ್ಡ್", "ಸ್ಥಳೀಯ ತಿಂಡಿ ಬಾಕ್ಸ್"],
    images: [
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
    ],
    bestTime: "10:00 AM Morning",
    bestTimeKn: "ಬೆಳಿಗ್ಗೆ ೧೦:೦೦",
  },
];

/**
 * Matches a resort-hosted or standalone activity title to curated gallery images, preferring owner-uploaded images when present.
 */
export function getActivityImagesForTitle(
  title: string,
  explicitUrls?: string | string[] | null
): string[] {
  const provided = Array.isArray(explicitUrls)
    ? explicitUrls.filter((u) => typeof u === "string" && u.trim().length > 0)
    : typeof explicitUrls === "string" && explicitUrls.trim().length > 0
      ? [explicitUrls.trim()]
      : [];
  if (provided.length > 0) {
    return Array.from(new Set(provided));
  }

  const lower = (title || "").toLowerCase();
  const exact = ACTIVITIES_DATA.find((a) => a.title.toLowerCase() === lower);
  const keywordMatch =
    exact ||
    ACTIVITIES_DATA.find((a) => {
      if (lower.includes("zorb") && a.id === "act-water-zorbing") return true;
      if (lower.includes("raft") && a.id.includes("rafting")) return true;
      if (lower.includes("kayak") && a.title.toLowerCase().includes("kayak")) return true;
      if ((lower.includes("safari") || lower.includes("jeep") || lower.includes("4x4")) && a.id === "act-group-2") return true;
      if (lower.includes("coracle") && a.id === "act-family-1") return true;
      if ((lower.includes("fire") || lower.includes("bbq") || lower.includes("camp")) && a.id === "act-couple-2") return true;
      if ((lower.includes("pottery") || lower.includes("clay")) && a.id === "act-family-3") return true;
      if ((lower.includes("spice") || lower.includes("feast")) && a.id === "act-family-2") return true;
      if ((lower.includes("snorkel") || lower.includes("island") || lower.includes("reef")) && a.id === "act-group-3") return true;
      if ((lower.includes("mangrove") || lower.includes("dolphin") || lower.includes("cruise")) && a.id === "act-couple-3") return true;
      if ((lower.includes("forest") || lower.includes("bird") || lower.includes("hornbill") || lower.includes("trek")) && a.id === "act-solo-1") return true;
      if ((lower.includes("stream") || lower.includes("wading")) && a.id === "act-family-4") return true;
      if ((lower.includes("cliff") || lower.includes("sunset") || lower.includes("beach")) && a.id === "act-couple-1") return true;
      return false;
    });

  return (
    keywordMatch?.images || [
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
    ]
  );
}
