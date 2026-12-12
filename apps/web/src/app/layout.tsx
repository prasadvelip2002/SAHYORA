import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { WalletProvider } from "@/context/WalletContext";
import Navbar from "@/components/Navbar";
import MobileBottomNav from "@/components/MobileBottomNav";
import Footer from "@/components/Footer";
import OnboardingModal from "@/components/OnboardingModal";
import WalletModal from "@/components/WalletModal";
import AppDownloadSuggestion from "@/components/AppDownloadSuggestion";
import { Suspense } from "react";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#F8F6F0",
};

export const metadata: Metadata = {
  title: "AAVORA — Closer to Nature. Farther from Ordinary.",
  description:
    "Discover authentic riverfront cottages, heritage plantation homestays, and serene rainforest sanctuaries across Joida, Dandeli, and Uttara Kannada, Karnataka.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AAVORA",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  keywords: [
    "AAVORA",
    "Joida homestay",
    "Kali river cottage",
    "Dandeli nature resorts",
    "Uttara Kannada stays",
    "Western Ghats retreats",
    "Karnataka eco resorts",
  ],
  openGraph: {
    title: "AAVORA — Closer to Nature. Farther from Ordinary.",
    description: "Discover welcoming homestays and riverfront nature escapes across Karnataka.",
    type: "website",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const initialLang = (cookieStore.get("aavora_language")?.value as "en" | "kn") || "en";

  return (
    <html
      lang={initialLang}
      className={initialLang === "kn" ? "lang-kn" : ""}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Anek+Kannada:wght@300;400;500;600;700;800&family=Noto+Serif+Kannada:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className={`min-h-screen flex flex-col bg-[#F8F6F0] text-[#202722] font-sans antialiased selection:bg-[#173D32] selection:text-[#65E6B5] ${
          initialLang === "kn" ? "lang-kn" : ""
        }`}
      >
        <AuthProvider>
          <LanguageProvider initialLanguage={initialLang}>
            <WalletProvider>
              <AppDownloadSuggestion />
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
              <WalletModal />
            </WalletProvider>
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
