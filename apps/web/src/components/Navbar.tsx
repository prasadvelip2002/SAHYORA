"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getNotifications } from "@/lib/api";
import { NotificationItem } from "@/types";
import {
  Compass,
  Calendar,
  User as UserIcon,
  Globe,
  Bell,
  Menu,
  X,
  Heart,
  MessageSquare,
  ShieldAlert,
  Building2,
  LogOut,
  Sparkles
} from "lucide-react";
import AuthModal from "@/components/AuthModal";

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, isHost, isAdmin } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      getNotifications()
        .then((notifs) => {
          setUnreadCount(notifs.filter((n) => !n.isRead).length);
        })
        .catch(() => {});
    } else {
      setUnreadCount(0);
    }
  }, [user]);

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/explore", label: t.nav.explore },
    { href: "/destinations/joida", label: t.nav.destinations },
    { href: isHost ? "/owner" : "/owner/onboarding", label: t.nav.listProperty },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAFBF9]/95 backdrop-blur-md border-b border-[#E8ECE9] transition-all duration-300">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Brand Logo & Tagline */}
            <Link href="/" className="flex items-center gap-2.5 sm:gap-3.5 group shrink-0">
              <div
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center text-white font-serif font-black text-base sm:text-xl tracking-tight shadow-sm group-hover:scale-105 transition-transform duration-300"
                style={{
                  backgroundColor: "#163A29",
                  backgroundImage: "linear-gradient(135deg, #163A29 0%, #0E241A 100%)",
                  color: "#ffffff"
                }}
              >
                A
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-serif font-black tracking-widest text-[#0E241A] block leading-none">
                  AAVORA
                </span>
                <span className="text-[10px] tracking-widest uppercase font-bold text-[#64748B] hidden sm:block mt-1">
                  Find your place. Feel at home.
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1.5 bg-white p-1.5 rounded-full border border-[#E2EAE5] shadow-2xs">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-4 py-1.5 rounded-full text-xs transition-all duration-200 ${
                      isActive
                        ? "bg-[#163A29] text-white shadow-xs font-bold"
                        : "text-[#334155] hover:text-[#163A29] hover:bg-[#163A29]/5 font-semibold"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Controls: Compact Language Selector on Mobile, Auth on Desktop */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Responsive Language Switcher */}
              <div className="flex items-center bg-white rounded-full p-0.5 sm:p-1 border border-[#E2EAE5] shadow-2xs">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-bold rounded-full transition-all ${
                    language === "en"
                      ? "bg-[#163A29] text-white shadow-2xs"
                      : "text-[#64748B] hover:text-[#163A29]"
                  }`}
                  title="English"
                >
                  <span className="sm:hidden">EN</span>
                  <span className="hidden sm:inline">English</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("kn")}
                  className={`px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-bold rounded-full transition-all ${
                    language === "kn"
                      ? "bg-[#163A29] text-white shadow-2xs"
                      : "text-[#64748B] hover:text-[#163A29]"
                  }`}
                  title="ಕನ್ನಡ"
                >
                  ಕನ್ನಡ
                </button>
              </div>

              {/* Notifications Icon (Authenticated) */}
              {user && (
                <Link
                  href="/account/notifications"
                  className="relative p-2 text-[#596A60] hover:text-[#1B3B2B] hover:bg-[#EBF1ED] rounded-full transition-colors hidden sm:block"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-amber-600 rounded-full ring-2 ring-[#FBF9F4]" />
                  )}
                </Link>
              )}

              {/* User Account / Sign In - Desktop only (Mobile uses bottom nav / drawer) */}
              {user ? (
                <div className="relative group hidden md:block">
                  <button
                    type="button"
                    className="flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#D5E0D8] bg-white hover:border-[#1B3B2B] transition-all text-sm font-semibold text-[#1B3B2B] shadow-2xs"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#1B3B2B] text-white flex items-center justify-center text-xs">
                      {user.fullName.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:inline max-w-[120px] truncate">
                      {user.fullName.split(" ")[0]}
                    </span>
                  </button>

                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#D5E0D8] p-2 hidden group-hover:block transition-all z-50">
                    <div className="px-3 py-2 border-b border-[#EBF1ED] mb-1">
                      <p className="text-xs font-bold text-[#1B3B2B]">{user.fullName}</p>
                      <p className="text-[11px] text-[#596A60] truncate">{user.email}</p>
                    </div>

                    <Link
                      href="/bookings"
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#1A201C] hover:bg-[#EBF1ED] rounded-xl font-medium"
                    >
                      <Calendar className="w-4 h-4 text-[#596A60]" />
                      {t.nav.myBookings}
                    </Link>

                    <Link
                      href="/saved"
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#1A201C] hover:bg-[#EBF1ED] rounded-xl font-medium"
                    >
                      <Heart className="w-4 h-4 text-[#596A60]" />
                      {t.nav.savedStays}
                    </Link>

                    <Link
                      href="/enquiries"
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#1A201C] hover:bg-[#EBF1ED] rounded-xl font-medium"
                    >
                      <MessageSquare className="w-4 h-4 text-[#596A60]" />
                      {t.nav.enquiries}
                    </Link>

                    {isHost && (
                      <Link
                        href="/owner"
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#1B3B2B] bg-[#EBF1ED] hover:bg-[#D5E0D8] rounded-xl font-semibold mt-1"
                      >
                        <Building2 className="w-4 h-4 text-[#1B3B2B]" />
                        {t.nav.ownerPortal}
                      </Link>
                    )}

                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-purple-900 bg-purple-50 hover:bg-purple-100 rounded-xl font-semibold mt-1"
                      >
                        <ShieldAlert className="w-4 h-4 text-purple-700" />
                        {t.nav.adminPortal}
                      </Link>
                    )}

                    <Link
                      href="/account/profile"
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#1A201C] hover:bg-[#EBF1ED] rounded-xl font-medium"
                    >
                      <UserIcon className="w-4 h-4 text-[#596A60]" />
                      {t.nav.profile}
                    </Link>

                    <div className="border-t border-[#EBF1ED] my-1" />

                    <button
                      type="button"
                      onClick={logout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl font-medium text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      {t.nav.signOut}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="hidden md:inline-flex px-5 py-2.5 rounded-full bg-[#163A29] hover:bg-[#0E241A] text-white text-sm font-semibold shadow-sm transition-all hover:shadow"
                >
                  {t.nav.signIn}
                </button>
              )}

              {/* Mobile menu trigger */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-xl text-[#1B3B2B] hover:bg-[#EBF1ED]"
                aria-label="Open Menu"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-[#FBF9F4] border-b border-[#D5E0D8] px-4 pt-3 pb-6 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-base font-semibold text-[#1A201C] hover:bg-[#EBF1ED]"
              >
                {link.label}
              </Link>
            ))}
            {user && (
              <>
                <div className="border-t border-[#D5E0D8] pt-2" />
                <Link
                  href="/bookings"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm font-medium text-[#596A60]"
                >
                  {t.nav.myBookings}
                </Link>
                <Link
                  href="/saved"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm font-medium text-[#596A60]"
                >
                  {t.nav.savedStays}
                </Link>
                {isHost && (
                  <Link
                    href="/owner"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 text-sm font-semibold text-[#1B3B2B]"
                  >
                    {t.nav.ownerPortal}
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 text-sm font-semibold text-purple-700"
                  >
                    {t.nav.adminPortal}
                  </Link>
                )}
              </>
            )}

            {!user && (
              <div className="pt-2 border-t border-[#D5E0D8]">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsAuthModalOpen(true);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-[#163A29] text-white font-bold text-sm text-center shadow-xs"
                >
                  {t.nav.signIn}
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Auth Modal */}
      {isAuthModalOpen && <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />}
    </>
  );
}
