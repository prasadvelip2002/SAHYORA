"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Home, Compass, CalendarCheck, User } from "lucide-react";
import AuthModal from "@/components/AuthModal";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Hide mobile bottom nav on owner/admin dashboard and stay detail pages to let booking CTA bar take the bottom
  if (pathname.startsWith("/owner") || pathname.startsWith("/admin") || pathname.startsWith("/stays/")) {
    return null;
  }

  const navItems = [
    {
      href: "/",
      label: language === "kn" ? "ಮುಖಪುಟ" : "Home",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      href: "/explore",
      label: language === "kn" ? "ಅನ್ವೇಷಿಸಿ" : "Explore",
      icon: Compass,
      isActive: pathname === "/explore" || pathname.startsWith("/stays"),
    },
    {
      href: user ? "/bookings" : "#",
      label: language === "kn" ? "ಬುಕಿಂಗ್ಸ್" : "Bookings",
      icon: CalendarCheck,
      isActive: pathname.startsWith("/bookings"),
      requiresAuth: true,
    },
    {
      href: user ? "/account/profile" : "#",
      label: user ? (language === "kn" ? "ಪ್ರೊಫೈಲ್" : "Profile") : (language === "kn" ? "ಲಾಗಿನ್" : "Sign In"),
      icon: User,
      isActive: pathname.startsWith("/account"),
      requiresAuth: true,
    },
  ];

  return (
    <>
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F8F6F0]/95 backdrop-blur-md border-t border-[#D8DFD9] shadow-lg pb-safe w-full max-w-full overflow-hidden">
        <nav className="flex items-center justify-around h-16 px-1 w-full max-w-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const handleClick = (e: React.MouseEvent) => {
              if (item.requiresAuth && !user) {
                e.preventDefault();
                setIsAuthOpen(true);
              }
            };

            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                onClick={handleClick}
                className={`flex flex-col items-center justify-center flex-1 h-full py-1 transition-colors ${
                  item.isActive
                    ? "text-[#173D32] font-bold"
                    : "text-[#596A61] hover:text-[#173D32] font-medium"
                }`}
              >
                <div
                  className={`p-1 rounded-xl transition-all ${
                    item.isActive ? "bg-[#E8EFEA] text-[#173D32]" : ""
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  suppressHydrationWarning
                  className="text-[10px] font-semibold tracking-tight mt-0.5 truncate"
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {isAuthOpen && <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />}
    </>
  );
}
