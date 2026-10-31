"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export interface AavoraLogoProps {
  variant?: "full" | "compact" | "mark-only" | "stacked";
  theme?: "dark" | "light" | "auto";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  showTagline?: boolean;
  href?: string;
}

export function AavoraMark({
  size = 36,
  className = "",
  theme = "dark",
}: {
  size?: number;
  className?: string;
  theme?: "dark" | "light" | "auto";
}) {
  const isLight = theme === "light";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-300 group-hover:scale-105 ${className}`}
      aria-label="AAVORA Nature Emblem"
    >
      <defs>
        {/* Gradients tailored to boutique nature identity */}
        <linearGradient id="aavora-emerald-grad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#173D32" />
          <stop offset="50%" stopColor="#244D3E" />
          <stop offset="100%" stopColor="#0D261F" />
        </linearGradient>

        <linearGradient id="aavora-light-grad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FAF8F5" />
          <stop offset="100%" stopColor="#E8E1D5" />
        </linearGradient>

        <linearGradient id="aavora-river-mint" x1="12" y1="18" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#65E6B5" />
          <stop offset="100%" stopColor="#38C693" />
        </linearGradient>

        <linearGradient id="aavora-gold-spark" x1="20" y1="6" x2="28" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8C98F" />
          <stop offset="100%" stopColor="#C5A880" />
        </linearGradient>
      </defs>

      {/* Rounded Pebble / Badge Foundation */}
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="14"
        fill={isLight ? "rgba(255, 255, 255, 0.12)" : "url(#aavora-emerald-grad)"}
        stroke={isLight ? "rgba(255, 255, 255, 0.25)" : "#2F5245"}
        strokeWidth="1.2"
      />

      {/* The Letter "A" Mountain Crest Contour */}
      <path
        d="M24 9L11 37H17L24 21L31 37H37L24 9Z"
        fill={isLight ? "url(#aavora-light-grad)" : "#FAF8F5"}
      />

      {/* Sinuous Kali River Flow cutting gracefully through the A */}
      <path
        d="M16 29C19 25 21 31 25 27C28 24 31 26 34 22"
        stroke="url(#aavora-river-mint)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Western Ghats Forest Canopy Leaf Accent / Golden Sun at Apex */}
      <circle
        cx="24"
        cy="10"
        r="2"
        fill="url(#aavora-gold-spark)"
      />

      {/* Gentle Morning Mist / River Ripple Base */}
      <path
        d="M17 34C20 32.5 22 34.5 25 33C27.5 31.8 29.5 33 31 32.5"
        stroke={isLight ? "rgba(101, 230, 181, 0.6)" : "rgba(101, 230, 181, 0.45)"}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function AavoraLogo({
  variant = "full",
  theme = "dark",
  size = "md",
  className = "",
  showTagline = true,
  href = "/",
}: AavoraLogoProps) {
  const isLight = theme === "light";

  const sizeDimensions = {
    xs: { mark: 24, text: "text-base sm:text-lg", sub: "text-[8px]" },
    sm: { mark: 30, text: "text-lg sm:text-xl", sub: "text-[9px]" },
    md: { mark: 34, text: "text-xl sm:text-2xl", sub: "text-[10px]" },
    lg: { mark: 44, text: "text-2xl sm:text-3xl", sub: "text-xs" },
    xl: { mark: 54, text: "text-3xl sm:text-4xl", sub: "text-sm" },
  }[size];

  let language = "en";
  try {
    const langContext = useLanguage();
    if (langContext) language = langContext.language;
  } catch {
    // fallback if outside LanguageProvider
  }

  const content = (
    <div className={`inline-flex items-center gap-2 sm:gap-3 group select-none ${className}`}>
      {/* Custom Vector Mark */}
      <AavoraMark size={sizeDimensions.mark} theme={theme} />

      {/* Typography Wordmark & Brand Identity */}
      {variant !== "mark-only" && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 leading-none">
            <span
              className={`font-serif font-black tracking-[0.22em] uppercase transition-colors duration-200 ${
                sizeDimensions.text
              } ${isLight ? "text-white group-hover:text-emerald-200" : "text-[#173D32] group-hover:text-[#244D3E]"}`}
            >
              AAVORA
            </span>
          </div>

          {showTagline && variant !== "compact" && (
            <span
              suppressHydrationWarning
              className={`hidden sm:block tracking-[0.24em] uppercase font-semibold mt-1 transition-colors whitespace-nowrap ${
                sizeDimensions.sub
              } ${isLight ? "text-white/75" : "text-[#55665D]"}`}
            >
              {language === "kn" ? "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಪ್ರಶಾಂತ ನಿಸರ್ಗಧಾಮಗಳು" : "Sanctuaries of the Western Ghats"}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg">
        {content}
      </Link>
    );
  }

  return content;
}
