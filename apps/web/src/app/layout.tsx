import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import Navbar from "@/components/Navbar";
import MobileBottomNav from "@/components/MobileBottomNav";
import Footer from "@/components/Footer";
import OnboardingModal from "@/components/OnboardingModal";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FAF8F5",
};

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AAVORA — Find your place. Feel at home.",
  description:
    "Discover welcoming homestays, peaceful nature escapes, and memorable riverside cottages across Karnataka, starting in Joida. Transparent rates, verified availability, and authentic hospitality.",
  keywords: [
    "AAVORA",
    "Joida homestay",
    "Joida accommodation",
    "Uttara Kannada stays",
    "Dandeli resorts",
    "Western Ghats retreats",
    "Karnataka nature stays",
  ],
  openGraph: {
    title: "AAVORA — Find your place. Feel at home.",
    description: "Discover welcoming stays and peaceful nature escapes across Karnataka.",
    type: "website",
  },
};

import { Suspense } from "react";

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1A201C] font-sans antialiased selection:bg-[#1B3B2B] selection:text-white">
        <AuthProvider>
          <LanguageProvider>
            <Suspense fallback={null}>
              <Navbar />
            </Suspense>
            <main className="flex-1">
              <Suspense fallback={<div className="p-12 text-center text-sm text-[#596A60]">Loading...</div>}>
                {children}
              </Suspense>
            </main>
            <Footer />
            <Suspense fallback={null}>
              <MobileBottomNav />
            </Suspense>
            <OnboardingModal />
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
