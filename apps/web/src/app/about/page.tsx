"use client";

import Link from "next/link";
import { Trees, Compass, HeartHandshake, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-warm-ivory py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-16">
        {/* Hero Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-800 bg-forest-green/10 px-3 py-1 rounded-full">
            {t.aboutPage.badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-forest-green leading-tight">
            {t.aboutPage.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-slate-muted leading-relaxed font-light">
            {t.aboutPage.heroSubtitle}
          </p>
        </div>

        {/* Feature Image Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 rounded-3xl overflow-hidden shadow-sm">
          <div className="h-72 sm:h-96 w-full">
            <img
              src="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80"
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
              {t.aboutPage.whyJoidaTitle}
            </h2>
            <p className="text-sm text-slate-muted mt-2">
              {t.aboutPage.whyJoidaSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-forest-green/10 text-forest-green flex items-center justify-center">
                <Trees className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-forest-green">{t.aboutPage.pillar1Title}</h3>
              <p className="text-xs text-slate-muted leading-relaxed">
                {t.aboutPage.pillar1Desc}
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-forest-green/10 text-forest-green flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-forest-green">{t.aboutPage.pillar2Title}</h3>
              <p className="text-xs text-slate-muted leading-relaxed">
                {t.aboutPage.pillar2Desc}
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-forest-green/10 text-forest-green flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-forest-green">{t.aboutPage.pillar3Title}</h3>
              <p className="text-xs text-slate-muted leading-relaxed">
                {t.aboutPage.pillar3Desc}
              </p>
            </div>
          </div>
        </div>

        {/* Vision Quote Box */}
        <div className="bg-forest-green text-warm-ivory p-8 sm:p-12 rounded-3xl shadow-md space-y-6 text-center max-w-3xl mx-auto">
          <Sparkles className="w-8 h-8 text-emerald-400 mx-auto" />
          <blockquote className="text-lg sm:text-2xl font-serif font-light italic leading-snug">
            &ldquo;{t.aboutPage.quote}&rdquo;
          </blockquote>
          <div className="pt-2">
            <Link
              href="/explore"
              className="inline-flex items-center px-6 py-3 rounded-full bg-warm-ivory text-forest-green text-xs font-bold hover:bg-white transition shadow-sm"
            >
              {t.aboutPage.exploreButton} <ArrowRight className="w-4 h-4 ml-1.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
