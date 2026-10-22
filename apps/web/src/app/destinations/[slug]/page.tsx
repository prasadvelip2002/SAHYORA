"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getDestinations, searchProperties } from "@/lib/api";
import { Destination, PropertySummary } from "@/types";
import PropertyCard from "@/components/PropertyCard";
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
const DESTINATION_DETAILS: Record<
  string,
  {
    tagline: string;
    bestSeason: string;
    altitude: string;
    highlights: { title: string; desc: string; icon: string }[];
    editorialNote: string;
  }
> = {
  joida: {
    tagline: "The Unspoiled Wilderness of Uttara Kannada",
    bestSeason: "October to May (Lush green monsoon in July-Sept)",
    altitude: "530 m above sea level",
    editorialNote:
      "Nestled deeply within the Western Ghats mountain range, Joida is blessed with dense evergreen rainforests, crystal-clear river streams, and ancient tribal heritage. Ideal for slow travel, homestay experiences, and immersive forest trails.",
    highlights: [
      {
        title: "Syntheri Rocks",
        desc: "Magnificent 300-foot monolithic granite ravine carved by the Kaneri River with naturally hollowed honeycombs.",
        icon: "mountain",
      },
      {
        title: "Kali River & Canopy",
        desc: "The pristine lifeline of the district offering bamboo rafting, natural jacuzzis, and dense riverine tree canopies.",
        icon: "waves",
      },
      {
        title: "Supa Dam Backwaters",
        desc: "Vast serene lake expanse bordered by mist-covered hills, perfect for birdwatching and peaceful sunsets.",
        icon: "water",
      },
      {
        title: "Castle Rock & Dudhsagar Trail",
        desc: "Scenic Western Ghats railway track trek through mist, tunnels, and dramatic cascading waterfalls.",
        icon: "train",
      },
    ],
  },
  dandeli: {
    tagline: "White Water Adventure & Wildlife Sanctuary",
    bestSeason: "November to June",
    altitude: "472 m above sea level",
    editorialNote:
      "Famous for thrilling Class 3 white-water rafting on the Kali River, Dandeli is also home to the Hornbill nature reserve, black panthers, and lush jungle camps.",
    highlights: [
      {
        title: "White Water Rafting",
        desc: "Grade 2 and 3 rapids through virgin jungle stretches along the Kali River.",
        icon: "waves",
      },
      {
        title: "Dandeli Wildlife Sanctuary",
        desc: "Home to the rare Great Hornbill, flying squirrels, and tiger corridor habitats.",
        icon: "paw",
      },
      {
        title: "Shiroli Peak",
        desc: "The highest vantage point in Dandeli offering panoramic sunset views across the Sahyadri mountains.",
        icon: "sun",
      },
    ],
  },
  gokarna: {
    tagline: "Sacred Shores & Tranquil Coastal Cliffs",
    bestSeason: "October to March",
    altitude: "Sea level",
    editorialNote:
      "Where the Western Ghats meet the Arabian Sea. Renowned for Om Beach, Kudle Beach, and cliffside ocean-view cottages away from commercial crowds.",
    highlights: [
      {
        title: "Om Beach Cliff Trek",
        desc: "Traverse from Kudle to Half Moon and Paradise Beach along picturesque headlands.",
        icon: "sun",
      },
      {
        title: "Mahabaleshwar Temple",
        desc: "Ancient 4th-century Dravidian shrine steeped in deep spiritual heritage.",
        icon: "shield",
      },
    ],
  },
  karwar: {
    tagline: "Pristine Islands & Rabindranath Tagore's Muse",
    bestSeason: "October to April",
    altitude: "Sea level",
    editorialNote:
      "A peaceful coastal haven on the Karnataka-Goa border, famed for Devbagh island, seafood heritage, and tranquil backwater estuaries.",
    highlights: [
      {
        title: "Devbagh Beach & Island",
        desc: "Secluded casuarina groves and dolphin watching in calm blue waters.",
        icon: "waves",
      },
      {
        title: "Sadashivgad Fort",
        desc: "Historic hilltop rampart guarding the Kali River estuary meeting the sea.",
        icon: "shield",
      },
    ],
  },
};

export default function DestinationDetailPage() {
  const params = useParams();
  const slug = (params.slug as string)?.toLowerCase();
  const router = useRouter();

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
        const searchRes = await searchProperties({ destination: slug, pageSize: 12 });
        setStays(searchRes.items);
      } catch (err) {
        console.error("Failed to load destination data", err);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      loadData();
    }
  }, [slug]);

  const details = DESTINATION_DETAILS[slug] || {
    tagline: "Picturesque Destination in Karnataka",
    bestSeason: "October to May",
    altitude: "Western Ghats Region",
    editorialNote:
      destination?.description ||
      "A serene travel destination offering authentic local stays, natural landscapes, and welcoming hospitality.",
    highlights: [
      {
        title: "Local Nature & Scenery",
        desc: "Explore untouched forest reserves, water bodies, and authentic countryside villages.",
        icon: "mountain",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-warm-ivory">
      {/* Hero Header */}
      <div className="relative h-[420px] sm:h-[480px] w-full overflow-hidden bg-charcoal">
        <img
          src={
            destination?.imageUrl ||
            "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=1800&q=80"
          }
          alt={destination?.name || slug}
          className="w-full h-full object-cover opacity-60 scale-105 animate-in fade-in duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent"></div>

        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-12">
          <Link
            href="/explore"
            className="inline-flex items-center text-xs font-bold text-white/80 hover:text-white mb-4 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full w-fit transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Explore All Destinations
          </Link>

          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            {destination?.district || "Uttara Kannada"}, {destination?.state || "Karnataka"}
          </span>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-black text-white mt-1">
            {destination?.name || slug.toUpperCase()}
          </h1>
          <p className="text-base sm:text-lg text-white/90 max-w-2xl mt-2 font-light">
            {details.tagline}
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Quick Facts & Overview Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 flex items-start space-x-4">
            <div className="p-3 rounded-xl bg-forest-green/10 text-forest-green shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-muted">Best Time to Visit</h3>
              <p className="text-sm font-bold text-charcoal mt-1">{details.bestSeason}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 flex items-start space-x-4">
            <div className="p-3 rounded-xl bg-forest-green/10 text-forest-green shrink-0">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-muted">Geography & Altitude</h3>
              <p className="text-sm font-bold text-charcoal mt-1">{details.altitude}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 flex items-start space-x-4">
            <div className="p-3 rounded-xl bg-forest-green/10 text-forest-green shrink-0">
              <Trees className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-muted">Eco-Tourism Status</h3>
              <p className="text-sm font-bold text-charcoal mt-1">Protected Western Ghats Belt</p>
            </div>
          </div>
        </div>

        {/* Editorial Guide */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-black/5 space-y-6">
          <div className="max-w-3xl space-y-3">
            <h2 className="text-2xl font-serif font-bold text-forest-green">
              About {destination?.name || slug}
            </h2>
            <p className="text-sm text-slate-muted leading-relaxed">
              {details.editorialNote}
            </p>
          </div>

          <div className="pt-4 border-t border-black/5">
            <h3 className="text-base font-serif font-bold text-forest-green mb-4 flex items-center">
              <Camera className="w-5 h-5 mr-2" /> Top Attractions & Natural Highlights
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {details.highlights.map((h, i) => (
                <div key={i} className="p-4 rounded-2xl bg-warm-ivory border border-black/5 space-y-2">
                  <h4 className="text-sm font-bold text-forest-green">{h.title}</h4>
                  <p className="text-xs text-slate-muted leading-normal">{h.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Verified Stays Section */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest-green">
                Places to Stay in {destination?.name || slug}
              </h2>
              <p className="text-xs text-slate-muted">
                Handpicked, verified homestays, nature retreats, and riverside cottages.
              </p>
            </div>

            <Link
              href={`/explore?destination=${slug}`}
              className="inline-flex items-center text-xs font-bold text-forest-green hover:underline"
            >
              Filter & Check Dates in {destination?.name || slug} <ChevronRight className="w-4 h-4 ml-1" />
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
              <h3 className="text-base font-bold text-charcoal">No listings published yet</h3>
              <p className="text-xs text-slate-muted mt-1 max-w-sm mx-auto">
                We are actively verifying new stays in {destination?.name || slug}. Check back soon or list your property.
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
