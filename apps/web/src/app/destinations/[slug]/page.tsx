"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getDestinations, searchProperties } from "@/lib/api";
import { Destination, PropertySummary } from "@/types";
import PropertyCard from "@/components/PropertyCard";
import { useLanguage } from "@/context/LanguageContext";
import { translateDestination } from "@/lib/translations";
import {
  MapPin,
  Calendar,
  Compass,
  ArrowLeft,
  Sun,
  Camera,
  Trees,
  ShieldCheck,
  ChevronRight,
  Sparkles
} from "lucide-react";

export const dynamic = "force-dynamic";

// Rich local knowledge database for initial Karnataka destinations
interface DestinationHighlight {
  title: string;
  titleKn: string;
  desc: string;
  descKn: string;
  icon: string;
}

interface DestinationData {
  tagline: string;
  taglineKn: string;
  bestSeason: string;
  bestSeasonKn: string;
  altitude: string;
  altitudeKn: string;
  highlights: DestinationHighlight[];
  editorialNote: string;
  editorialNoteKn: string;
}

const DESTINATION_DETAILS: Record<string, DestinationData> = {
  joida: {
    tagline: "The Unspoiled Wilderness of Uttara Kannada",
    taglineKn: "ಉತ್ತರ ಕನ್ನಡದ ಅಸ್ಪೃಶ್ಯ ವನ್ಯಧಾಮ",
    bestSeason: "October to May (Lush green monsoon in July-Sept)",
    bestSeasonKn: "ಅಕ್ಟೋಬರ್‌ನಿಂದ ಮೇ (ಜುಲೈ-ಸೆಪ್ಟೆಂಬರ್‌ನಲ್ಲಿ ಹಸಿರು ಮಳೆಗಾಲ)",
    altitude: "530 m above sea level",
    altitudeKn: "ಸಮುದ್ರ ಮಟ್ಟದಿಂದ ೫೩೦ ಮೀ ಎತ್ತರ",
    editorialNote:
      "Nestled deeply within the Western Ghats mountain range, Joida is blessed with dense evergreen rainforests, crystal-clear river streams, and ancient tribal heritage. Ideal for slow travel, homestay experiences, and immersive forest trails.",
    editorialNoteKn:
      "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಪರ್ವತ ಶ್ರೇಣಿಯಲ್ಲಿ ನೆಲೆಸಿರುವ ಜೋಯಿಡಾವು ನಿತ್ಯಹರಿದ್ವರ್ಣ ಮಳೆಕಾಡುಗಳು, ಸ್ಪಟಿಕ ಸ್ಪಷ್ಟ ನದಿ ತೊರೆಗಳು ಮತ್ತು ಪ್ರಾಚೀನ ಸಂಸ್ಕೃತಿಯನ್ನು ಹೊಂದಿದೆ. ನಿಧಾನಗತಿಯ ಪ್ರವಾಸ ಮತ್ತು ನಿಸರ್ಗ ವಾಸ್ತವ್ಯಗಳಿಗೆ ಅತ್ಯುತ್ತಮ ತಾಣ.",
    highlights: [
      {
        title: "Syntheri Rocks",
        titleKn: "ಸಿಂಥೇರಿ ಬಂಡೆಗಳು",
        desc: "Magnificent 300-foot monolithic granite ravine carved by the Kaneri River with naturally hollowed honeycombs.",
        descKn: "ಕಾಣೇರಿ ನದಿಯಿಂದ ಕೊರೆಯಲ್ಪಟ್ಟ ೩೦೦ ಅಡಿಗಳ ಬೃಹತ್ ಗ್ರಾನೈಟ್ ಬಂಡೆಯ ಕಣಿವೆ.",
        icon: "mountain",
      },
      {
        title: "Kali River & Canopy",
        titleKn: "ಕಾಳಿ ನದಿ ಮತ್ತು ಅರಣ್ಯ",
        desc: "The pristine lifeline of the district offering bamboo rafting, natural jacuzzis, and dense riverine tree canopies.",
        descKn: "ಬಿದಿರಿನ ತೆಪ್ಪ ಸವಾರಿ, ನೈಸರ್ಗಿಕ ಜಕುಝಿ ಮತ್ತು ದಟ್ಟ ಅರಣ್ಯದೊಂದಿಗೆ ಜಿಲ್ಲೆಯ ಜೀವನದಿ.",
        icon: "waves",
      },
      {
        title: "Supa Dam Backwaters",
        titleKn: "ಸೂಪಾ ಜಲಾಶಯದ ಹಿನ್ನೀರು",
        desc: "Vast serene lake expanse bordered by mist-covered hills, perfect for birdwatching and peaceful sunsets.",
        descKn: "ಮಂಜು ಮುಸುಕಿದ ಬೆಟ್ಟಗಳಿಂದ ಸುತ್ತುವರೆದ ಪ್ರಶಾಂತವಾದ ಸರೋವರ, ಪಕ್ಷಿವೀಕ್ಷಣೆ ಮತ್ತು ಸೂರ್ಯಾಸ್ತಕ್ಕೆ ಸೂಕ್ತ.",
        icon: "water",
      },
      {
        title: "Castle Rock & Dudhsagar Trail",
        titleKn: "ಕ್ಯಾಸಲ್‌ರಾಕ್ & ದೂದ್‌ಸಾಗರ್ ಹಾದಿ",
        desc: "Scenic Western Ghats railway track trek through mist, tunnels, and dramatic cascading waterfalls.",
        descKn: "ಮಂಜು, ಸುರಂಗಗಳು ಮತ್ತು ಅದ್ಭುತ ಜಲಪಾತಗಳ ಮೂಲಕ ಹಾದುಹೋಗುವ ರಮಣೀಯ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ರೈಲ್ವೆ ಮಾರ್ಗ.",
        icon: "train",
      },
    ],
  },
  dandeli: {
    tagline: "White Water Adventure & Wildlife Sanctuary",
    taglineKn: "ಸಾಹಸ ಕ್ರೀಡೆಗಳು ಮತ್ತು ವನ್ಯಜೀವಿ ಅಭಯಾರಣ್ಯ",
    bestSeason: "November to June",
    bestSeasonKn: "ನವೆಂಬರ್‌ನಿಂದ ಜೂನ್",
    altitude: "472 m above sea level",
    altitudeKn: "ಸಮುದ್ರ ಮಟ್ಟದಿಂದ ೪೭೨ ಮೀ ಎತ್ತರ",
    editorialNote:
      "Famous for thrilling Class 3 white-water rafting on the Kali River, Dandeli is also home to the Hornbill nature reserve, black panthers, and lush jungle camps.",
    editorialNoteKn:
      "ಕಾಳಿ ನದಿಯಲ್ಲಿ ರೋಮಾಂಚಕ ವೈಟ್-ವಾಟರ್ ರಾಫ್ಟಿಂಗ್‌ಗೆ ಪ್ರಸಿದ್ಧವಾದ ದಾಂಡೇಲಿ, ಹಾರ್ನ್‌ಬಿಲ್ ನಿಸರ್ಗ ಮೀಸಲು ಪ್ರದೇಶ, ಕಪ್ಪು ಚಿರತೆಗಳು ಮತ್ತು ದಟ್ಟ ಕಾಡಿನ ಶಿಬಿರಗಳಿಗೆ ಹೆಸರುವಾಸಿಯಾಗಿದೆ.",
    highlights: [
      {
        title: "White Water Rafting",
        titleKn: "ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್",
        desc: "Grade 2 and 3 rapids through virgin jungle stretches along the Kali River.",
        descKn: "ಕಾಳಿ ನದಿಯ ನೈಸರ್ಗಿಕ ಅರಣ್ಯದ ನಡುವೆ ಗ್ರೇಡ್ ೨ ಮತ್ತು ೩ ರ‍್ಯಾಪಿಡ್‌ಗಳು.",
        icon: "waves",
      },
      {
        title: "Dandeli Wildlife Sanctuary",
        titleKn: "ದಾಂಡೇಲಿ ವನ್ಯಜೀವಿ ಅಭಯಾರಣ್ಯ",
        desc: "Home to the rare Great Hornbill, flying squirrels, and tiger corridor habitats.",
        descKn: "ಗ್ರೇಟ್ ಹಾರ್ನ್‌ಬಿಲ್, ಹಾರುವ ಅಳಿಲುಗಳು ಮತ್ತು ಹುಲಿ ಕಾರಿಡಾರ್ ಆವಾಸಸ್ಥಾನಗಳ ನೆಲೆ.",
        icon: "paw",
      },
      {
        title: "Shiroli Peak",
        titleKn: "ಶಿರೋಲಿ ಶಿಖರ",
        desc: "The highest vantage point in Dandeli offering panoramic sunset views across the Sahyadri mountains.",
        descKn: "ಸಹ್ಯಾದ್ರಿ ಪರ್ವತ ಶ್ರೇಣಿಯಾದ್ಯಂತ ಸೂರ್ಯಾಸ್ತದ ವಿಹಂಗಮ ನೋಟವನ್ನು ನೀಡುವ ದಾಂಡೇಲಿಯ ಅತ್ಯುನ್ನತ ತಾಣ.",
        icon: "sun",
      },
    ],
  },
  gokarna: {
    tagline: "Sacred Shores & Tranquil Coastal Cliffs",
    taglineKn: "ಪವಿತ್ರ ತೀರಗಳು ಮತ್ತು ಪ್ರಶಾಂತ ಕರಾವಳಿ ಬೆಟ್ಟಗಳು",
    bestSeason: "October to March",
    bestSeasonKn: "ಅಕ್ಟೋಬರ್‌ನಿಂದ ಮಾರ್ಚ್",
    altitude: "Sea level",
    altitudeKn: "ಸಮುದ್ರ ಮಟ್ಟ",
    editorialNote:
      "Where the Western Ghats meet the Arabian Sea. Renowned for Om Beach, Kudle Beach, and cliffside ocean-view cottages away from commercial crowds.",
    editorialNoteKn:
      "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳು ಅರಬ್ಬಿ ಸಮುದ್ರವನ್ನು ಸಂಧಿಸುವ ಪವಿತ್ರ ತಾಣ. ಓಂ ಬೀಚ್, ಕುಡ್ಲೆ ಬೀಚ್ ಮತ್ತು ಪ್ರಶಾಂತ ಕಡಲತೀರದ ಕಾಟೇಜ್‌ಗಳಿಗೆ ಹೆಸರುವಾಸಿ.",
    highlights: [
      {
        title: "Om Beach Cliff Trek",
        titleKn: "ಓಂ ಬೀಚ್ ಕ್ಲಿಫ್ ಟ್ರೆಕ್",
        desc: "Traverse from Kudle to Half Moon and Paradise Beach along picturesque headlands.",
        descKn: "ಕುಡ್ಲೆಯಿಂದ ಹಾಫ್ ಮೂನ್ ಮತ್ತು ಪ್ಯಾರಡೈಸ್ ಬೀಚ್‌ವರೆಗೆ ರಮಣೀಯ ಬೆಟ್ಟದ ಹಾದಿಯ ಪಯಣ.",
        icon: "sun",
      },
      {
        title: "Mahabaleshwar Temple",
        titleKn: "ಮಹಾಬಲೇಶ್ವರ ದೇವಸ್ಥಾನ",
        desc: "Ancient 4th-century Dravidian shrine steeped in deep spiritual heritage.",
        descKn: "ಗಹನವಾದ ಆಧ್ಯಾತ್ಮಿಕ ಪರಂಪರೆಯನ್ನು ಹೊಂದಿರುವ ೪ನೇ ಶತಮಾನದ ಪ್ರಾಚೀನ ದ್ರಾವಿಡ ದೇವಾಲಯ.",
        icon: "shield",
      },
    ],
  },
  karwar: {
    tagline: "Pristine Islands & Rabindranath Tagore's Muse",
    taglineKn: "ರವೀಂದ್ರನಾಥ ಟ್ಯಾಗೋರ್‌ರನ್ನು ಪ್ರೇರೇಪಿಸಿದ ಪ್ರಶಾಂತ ಕಡಲತೀರಗಳು",
    bestSeason: "October to April",
    bestSeasonKn: "ಅಕ್ಟೋಬರ್‌ನಿಂದ ಏಪ್ರಿಲ್",
    altitude: "Sea level",
    altitudeKn: "ಸಮುದ್ರ ಮಟ್ಟ",
    editorialNote:
      "A peaceful coastal haven on the Karnataka-Goa border, famed for Devbagh island, seafood heritage, and tranquil backwater estuaries.",
    editorialNoteKn:
      "ದೇವ್‌ಬಾಗ್ ದ್ವೀಪ, ಕರಾವಳಿ ತಿನಿಸುಗಳು ಮತ್ತು ಪ್ರಶಾಂತ ಹಿನ್ನೀರಿಗೆ ಹೆಸರುವಾಸಿಯಾದ ಕರ್ನಾಟಕ-ಗೋವಾ ಗಡಿಯ ಕರಾವಳಿ ತಾಣ.",
    highlights: [
      {
        title: "Devbagh Beach & Island",
        titleKn: "ದೇವ್‌ಬಾಗ್ ಬೀಚ್ & ದ್ವೀಪ",
        desc: "Secluded casuarina groves and dolphin watching in calm blue waters.",
        descKn: "ಪ್ರಶಾಂತ ನೀಲಿ ನೀರಿನಲ್ಲಿ ಡಾಲ್ಫಿನ್ ವೀಕ್ಷಣೆ ಮತ್ತು ಸುಂದರ ದ್ವೀಪ ತಾಣ.",
        icon: "waves",
      },
      {
        title: "Sadashivgad Fort",
        titleKn: "ಸದಾಶಿವಗಡ ಕೋಟೆ",
        desc: "Historic hilltop rampart guarding the Kali River estuary meeting the sea.",
        descKn: "ಕಾಳಿ ನದಿಯು ಸಮುದ್ರವನ್ನು ಸೇರುವ ಐತಿಹಾಸಿಕ ಬೆಟ್ಟದ ಕೋಟೆ.",
        icon: "shield",
      },
    ],
  },
};

export default function DestinationDetailPage() {
  const params = useParams();
  const slug = (params.slug as string)?.toLowerCase();
  const router = useRouter();
  const { t, language } = useLanguage();

  const [destination, setDestination] = useState<Destination | null>(null);
  const [stays, setStays] = useState<PropertySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const allDestinations = await getDestinations();
        const found = allDestinations.find((d) => d.slug.toLowerCase() === slug);
        setDestination(found || null);

        // Fetch properties for this destination from database
        const searchRes = await searchProperties({
          destination: slug,
          pageSize: 12,
        });
        setStays(searchRes.items);
      } catch (err) {
        console.error("Failed to load destination details", err);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      loadData();
    }
  }, [slug]);

  const defaultDetails: DestinationData = {
    tagline: "Picturesque Destination in Karnataka",
    taglineKn: "ಕರ್ನಾಟಕದ ರಮಣೀಯ ಪ್ರವಾಸಿ ತಾಣ",
    bestSeason: "October to May",
    bestSeasonKn: "ಅಕ್ಟೋಬರ್‌ನಿಂದ ಮೇ",
    altitude: "Western Ghats Region",
    altitudeKn: "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ವಲಯ",
    editorialNote:
      destination?.description ||
      "A serene travel destination offering authentic local stays, natural landscapes, and welcoming hospitality.",
    editorialNoteKn:
      "ನೈಸರ್ಗಿಕ ಸೌಂದರ್ಯ, ಸಾಂಪ್ರದಾಯಿಕ ವಾಸ್ತವ್ಯಗಳು ಮತ್ತು ಆತ್ಮೀಯ ಆತಿಥ್ಯವನ್ನು ನೀಡುವ ಪ್ರಶಾಂತ ಪ್ರವಾಸಿ ತಾಣ.",
    highlights: [
      {
        title: "Local Nature & Scenery",
        titleKn: "ಸ್ಥಳೀಯ ನಿಸರ್ಗ ಮತ್ತು ದೃಶ್ಯಗಳು",
        desc: "Explore untouched forest reserves, water bodies, and authentic countryside villages.",
        descKn: "ಅಸ್ಪೃಶ್ಯ ಅರಣ್ಯ ಮೀಸಲುಗಳು, ಜಲಮೂಲಗಳು ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ಹಳ್ಳಿಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.",
        icon: "mountain",
      },
    ],
  };

  const details = DESTINATION_DETAILS[slug] || defaultDetails;
  const currentTagline = language === "kn" ? details.taglineKn : details.tagline;
  const currentBestSeason = language === "kn" ? details.bestSeasonKn : details.bestSeason;
  const currentAltitude = language === "kn" ? details.altitudeKn : details.altitude;
  const currentEditorialNote = language === "kn" ? details.editorialNoteKn : details.editorialNote;
  const displayName = translateDestination(destination?.name || slug, language);

  return (
    <div className="min-h-screen bg-warm-ivory">
      {/* Hero Header */}
      <div className="relative h-[420px] sm:h-[480px] w-full overflow-hidden bg-charcoal">
        <img
          src={
            (destination?.imageUrl && !destination.imageUrl.includes("photo-1511497584788-87676104235f"))
              ? destination.imageUrl
              : "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1800&q=80"
          }
          onError={(e) => {
            e.currentTarget.src = "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1800&q=80";
          }}
          alt={displayName}
          className="w-full h-full object-cover opacity-60 scale-105 animate-in fade-in duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent"></div>

        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-12">
          <Link
            href="/explore"
            className="inline-flex items-center text-xs font-bold text-white/80 hover:text-white mb-4 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full w-fit transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> {t.destinationDetail.exploreAllDestinations}
          </Link>

          <span className="text-xs font-bold uppercase tracking-widest text-[#65E6B5]">
            {translateDestination(destination?.district || "Uttara Kannada", language)}, {translateDestination(destination?.state || "Karnataka", language)}
          </span>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-black text-white mt-1 drop-shadow-lg">
            {displayName}
          </h1>
          <p className="text-base sm:text-xl text-white/95 max-w-2xl mt-2 font-light drop-shadow">
            {currentTagline}
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Quick Facts & Overview Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#D8DFD9] flex items-start space-x-4 transition-all">
            <div className="p-3.5 rounded-2xl bg-[#E8EFEA] text-[#173D32] shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#596A61]">{t.destinationDetail.bestTimeToVisit}</h3>
              <p className="text-sm font-bold text-[#202722] mt-1">{currentBestSeason}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#D8DFD9] flex items-start space-x-4 transition-all">
            <div className="p-3.5 rounded-2xl bg-[#E8EFEA] text-[#173D32] shrink-0">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#596A61]">{t.destinationDetail.geographyAltitude}</h3>
              <p className="text-sm font-bold text-[#202722] mt-1">{currentAltitude}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#D8DFD9] flex items-start space-x-4 transition-all">
            <div className="p-3.5 rounded-2xl bg-[#E8EFEA] text-[#173D32] shrink-0">
              <Trees className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#596A61]">{t.destinationDetail.ecoTourismStatus}</h3>
              <p className="text-sm font-bold text-[#202722] mt-1">{t.destinationDetail.protectedBelt}</p>
            </div>
          </div>
        </div>

        {/* Editorial Guide */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-black/5 space-y-6">
          <div className="max-w-3xl space-y-3">
            <h2 className="text-2xl font-serif font-bold text-forest-green">
              {t.destinationDetail.aboutPrefix} {displayName}
            </h2>
            <p className="text-sm text-slate-muted leading-relaxed">
              {currentEditorialNote}
            </p>
          </div>

          <div className="pt-4 border-t border-black/5">
            <h3 className="text-base font-serif font-bold text-forest-green mb-4 flex items-center">
              <Camera className="w-5 h-5 mr-2" /> {t.destinationDetail.topAttractions}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {details.highlights.map((h, i) => (
                <div key={i} className="p-4 rounded-2xl bg-warm-ivory border border-black/5 space-y-2">
                  <h4 className="text-sm font-bold text-forest-green">
                    {language === "kn" ? h.titleKn : h.title}
                  </h4>
                  <p className="text-xs text-slate-muted leading-normal">
                    {language === "kn" ? h.descKn : h.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        
        {/* Destination Photo Gallery (Displays all uploaded & scenic photos for this hub) */}
        {((destination?.images && destination.images.length > 0) || destination?.imageUrl) && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-black/5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  VISUAL ARCHIVE
                </span>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-forest-green mt-1">
                  Photos of {displayName}
                </h3>
              </div>
              <span className="text-xs text-slate-muted font-medium">
                {(destination?.images && destination.images.length > 0) ? destination.images.length : 1} Captured Perspectives
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {((destination?.images && destination.images.length > 0) ? destination.images : [destination?.imageUrl || '']).map((imgUrl, idx) => (
                <div
                  key={idx}
                  className="relative aspect-[16/10] rounded-2xl overflow-hidden group shadow-xs hover:shadow-md transition-all duration-300 bg-black/5 border border-black/5"
                >
                  <img
                    src={imgUrl}
                    alt={`${displayName} scenery ${idx + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="absolute bottom-2.5 left-3 text-white text-[11px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity drop-shadow">
                    {idx === 0 ? "Cover Panorama" : `Scenic View #${idx + 1}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Verified Stays Section */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest-green">
                {t.destinationDetail.placesToStayIn(displayName)}
              </h2>
              <p className="text-xs text-slate-muted">
                {t.destinationDetail.placesSubtitle}
              </p>
            </div>

            <Link
              href={`/explore?destination=${slug}`}
              className="inline-flex items-center text-xs font-bold text-forest-green hover:underline"
            >
              {t.destinationDetail.filterCheckDates(displayName)} <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 rounded-3xl bg-black/5 animate-pulse" />
              ))}
            </div>
          ) : stays.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-black/5">
              <Trees className="w-12 h-12 text-slate-muted mx-auto mb-3 opacity-40" />
              <h3 className="text-base font-bold text-charcoal">{t.destinationDetail.noStaysTitle}</h3>
              <p className="text-xs text-slate-muted mt-1 max-w-sm mx-auto">
                {t.destinationDetail.noStaysDesc(displayName)}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {stays.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
