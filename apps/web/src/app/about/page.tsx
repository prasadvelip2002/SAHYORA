import Link from "next/link";
import { Trees, Compass, HeartHandshake, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";

export const metadata = {
  title: "About AAVORA — Nature Escapes & Authentic Hospitality",
  description:
    "Learn about AAVORA's roots in Joida, Karnataka, our commitment to Western Ghats conservation, and our mission to unite travelers with authentic homestays and nature retreats.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-warm-ivory py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-16">
        {/* Hero Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-800 bg-forest-green/10 px-3 py-1 rounded-full">
            Our Story & Heritage
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-forest-green leading-tight">
            Rooted in the Rainforests of Joida. Built for Conscious Explorers.
          </h1>
          <p className="text-base sm:text-lg text-slate-muted leading-relaxed font-light">
            AAVORA was born from a simple belief: that travel should restore your spirit, honor local communities, and feel like coming home.
          </p>
        </div>

        {/* Feature Image Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 rounded-3xl overflow-hidden shadow-sm">
          <div className="h-72 sm:h-96 w-full">
            <img
              src="https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=1200&q=80"
              alt="Joida Western Ghats Canopy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="h-72 sm:h-96 w-full">
            <img
              src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
              alt="Authentic Wooden Homestay"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Core Pillars */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest-green">
              Why We Started in Joida, Uttara Kannada
            </h2>
            <p className="text-sm text-slate-muted mt-2">
              Before expanding across Karnataka, we chose Joida—one of the greenest, most biodiverse taluks in the Western Ghats—as our foundational home.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-forest-green/10 text-forest-green flex items-center justify-center">
                <Trees className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-forest-green">Eco-Preservation First</h3>
              <p className="text-xs text-slate-muted leading-relaxed">
                We partner with stays that prioritize eco-sensitivity, rainwater harvesting, solar power, and organic home-cooked meals from backyard gardens.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-forest-green/10 text-forest-green flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-forest-green">Empowering Local Hosts</h3>
              <p className="text-xs text-slate-muted leading-relaxed">
                By providing modern booking technology directly to family-run homestays and cottage owners, 100% of the room tariff stays in the local economy.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-forest-green/10 text-forest-green flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-forest-green">Zero Fake Stays</h3>
              <p className="text-xs text-slate-muted leading-relaxed">
                Every listing is physically verified. We do not support inflated third-party markups, fake reviews, or ghost inventory.
              </p>
            </div>
          </div>
        </div>

        {/* Vision Quote Box */}
        <div className="bg-forest-green text-warm-ivory p-8 sm:p-12 rounded-3xl shadow-md space-y-6 text-center max-w-3xl mx-auto">
          <Sparkles className="w-8 h-8 text-emerald-400 mx-auto" />
          <blockquote className="text-lg sm:text-2xl font-serif font-light italic leading-snug">
            &ldquo;We don&apos;t just book rooms. We connect you with misty mornings, mountain streams, and the warmth of a home cooked meal beneath the betel nut palms.&rdquo;
          </blockquote>
          <div className="pt-2">
            <Link
              href="/explore"
              className="inline-flex items-center px-6 py-3 rounded-full bg-warm-ivory text-forest-green text-xs font-bold hover:bg-white transition shadow-sm"
            >
              Explore Our Stays <ArrowRight className="w-4 h-4 ml-1.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
