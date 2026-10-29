"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getNotifications } from "@/lib/api";
import {
  Compass,
  Calendar,
  User as UserIcon,
  Globe,
  Bell,
  Menu,
  X,
  Heart,
  Wallet,
  MessageSquare,
  ShieldAlert,
  Building2,
  LogOut,
  Sparkles,
  ChevronDown,
  ArrowUpRight,
  PlusCircle,
  MapPin
} from "lucide-react";
import AuthModal from "@/components/AuthModal";
import AavoraLogo from "@/components/AavoraLogo";
import { useWallet } from "@/context/WalletContext";
import { toKannadaDigits } from "@/lib/translations";

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, isHost, isAdmin } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { totalBalance, openWallet } = useWallet();
  const isKn = language === "kn";
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
    { href: "/explore", label: t.nav.explore },
    { href: "/activities", label: t.nav.activities },
    { href: "/experiences", label: t.nav.experiences },
    { href: "/destinations/joida", label: t.nav.destinations },
    { href: "/about", label: t.nav.about },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "bg-[#F8F6F0]/95 backdrop-blur-md border-b border-[#D8DFD9] shadow-[0_4px_20px_rgba(23,61,50,0.06)]"
            : "bg-[#F8F6F0]/90 backdrop-blur-sm border-b border-[#D8DFD9]/60"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4 xl:gap-8">
            {/* 1. Brand Logo */}
            <div className="shrink-0 flex items-center">
              <AavoraLogo variant="full" size="md" />
            </div>

            {/* 2. Desktop Navigation Capsule - Uncongested & Professional */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 bg-white/95 p-1.5 rounded-full border border-[#DCE4DF] shadow-[0_2px_12px_rgba(23,61,50,0.04)] backdrop-blur-md shrink-0">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3.5 xl:px-4.5 py-2 rounded-full text-[12.5px] xl:text-[13px] font-semibold whitespace-nowrap tracking-normal transition-all duration-200 select-none ${
                      isActive
                        ? "bg-[#173D32] text-white shadow-xs font-bold"
                        : "text-[#415349] hover:text-[#173D32] hover:bg-[#173D32]/6"
                    }`}
                  >
                    <span suppressHydrationWarning className="whitespace-nowrap inline-block">{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* 3. Action Group - 100% Mobile Responsive */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Host Portal / List Property CTA */}
              <Link
                href={isHost ? "/owner" : "/owner/onboarding"}
                className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#173D32] hover:bg-[#173D32]/8 transition-all btn-spring whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                <span suppressHydrationWarning>{isHost ? t.nav.ownerPortal : t.nav.hostCta}</span>
              </Link>

              {/* Language Switcher - Slim & Crisp (Fits perfectly on all screens) */}
              <div
                suppressHydrationWarning
                className="flex items-center bg-white/90 rounded-full p-0.5 border border-[#DCE4DF] shadow-2xs"
              >
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setLanguage("en")}
                  className={`px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-bold rounded-full transition-all ${
                    language === "en"
                      ? "bg-[#173D32] text-white shadow-2xs"
                      : "text-[#596A61] hover:text-[#173D32]"
                  }`}
                  title="Switch to English"
                >
                  EN
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setLanguage("kn")}
                  className={`px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-bold rounded-full transition-all ${
                    language === "kn"
                      ? "bg-[#173D32] text-white shadow-2xs"
                      : "text-[#596A61] hover:text-[#173D32]"
                  }`}
                  title="ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ"
                >
                  ಕನ್ನಡ
                </button>
              </div>

              {/* Subtle Vertical Divider */}
              <div className="hidden sm:block h-4 w-[1px] bg-[#DCE4DF] mx-0.5" />

              {/* Saved / Wishlist Link */}
              <Link
                href="/saved"
                suppressHydrationWarning
                className="w-8 h-8 text-[#596A61] hover:text-[#173D32] hover:bg-white rounded-full border border-transparent hover:border-[#DCE4DF] transition-all hidden sm:flex items-center justify-center shadow-none hover:shadow-2xs"
                title={t.nav.savedStays}
              >
                <Heart className="w-4 h-4" />
              </Link>

              {/* Sanctuary Wallet Button (Live Balance & One-Click Drawer) */}
              <button
                type="button"
                onClick={openWallet}
                className="flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1 rounded-full bg-white hover:bg-[#173D32] text-[#173D32] hover:text-[#65E6B5] border border-[#DCE4DF] hover:border-[#173D32] shadow-2xs hover:shadow-xs transition-all duration-200 cursor-pointer group"
                title={isKn ? "ಆವೋರ ನಿಸರ್ಗ ವಾಲೆಟ್" : "Aavora Sanctuary Wallet"}
              >
                <div className="relative">
                  <Wallet className="w-3.5 h-3.5 text-emerald-700 group-hover:text-[#65E6B5] transition-colors" />
                  <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-emerald-500 rounded-full ring-1 ring-white" />
                </div>
                <span className="text-[11px] sm:text-xs font-bold font-mono tracking-tight whitespace-nowrap">
                  {isKn
                    ? toKannadaDigits(`₹${totalBalance.toLocaleString("en-IN")}`)
                    : `₹${totalBalance.toLocaleString("en-IN")}`}
                </span>
              </button>

              {/* Notifications Icon (When signed in on desktop) */}
              {user && (
                <Link
                  href="/account/notifications"
                  className="relative w-8 h-8 text-[#596A61] hover:text-[#173D32] hover:bg-white rounded-full border border-transparent hover:border-[#DCE4DF] transition-all hidden sm:flex items-center justify-center shadow-none hover:shadow-2xs"
                  title={t.nav.notifications}
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full ring-2 ring-white" />
                  )}
                </Link>
              )}

              {/* Desktop User Account Pill (Hidden on mobile to preserve layout) */}
              {user ? (
                <div className="relative group hidden lg:block">
                  <button
                    type="button"
                    className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-[#DCE4DF] bg-white hover:border-[#173D32] transition-all text-xs font-bold text-[#173D32] shadow-2xs cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#173D32] text-[#65E6B5] flex items-center justify-center text-xs font-serif font-black shadow-inner">
                      {user.fullName.charAt(0).toUpperCase()}
                    </div>
                    <span className="max-w-[90px] xl:max-w-[120px] truncate">
                      {user.fullName.split(" ")[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#596A61] group-hover:rotate-180 transition-transform duration-200" />
                  </button>

                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-[#D8DFD9] p-2 hidden group-hover:block transition-all z-50">
                    <div className="px-3 py-2.5 border-b border-[#E8EFEA] mb-1">
                      <p className="text-xs font-bold text-[#173D32]">{user.fullName}</p>
                      <p className="text-[11px] text-[#596A61] truncate">{user.email}</p>
                    </div>

                    <Link
                      href="/bookings"
                      className="flex items-center gap-2.5 px-3 py-2 text-xs text-[#202722] hover:bg-[#F8F6F0] rounded-xl font-medium"
                    >
                      <Calendar className="w-4 h-4 text-[#596A61]" />
                      {t.nav.myBookings}
                    </Link>

                    <Link
                      href="/saved"
                      className="flex items-center gap-2.5 px-3 py-2 text-xs text-[#202722] hover:bg-[#F8F6F0] rounded-xl font-medium"
                    >
                      <Heart className="w-4 h-4 text-[#596A61]" />
                      {t.nav.savedStays}
                    </Link>

                    <button
                      type="button"
                      onClick={openWallet}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs text-[#202722] hover:bg-[#F8F6F0] rounded-xl font-medium cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Wallet className="w-4 h-4 text-emerald-700" />
                        <span>{isKn ? "ನಿಸರ್ಗ ವಾಲೆಟ್" : "Sanctuary Wallet"}</span>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {isKn
                          ? toKannadaDigits(`₹${totalBalance.toLocaleString("en-IN")}`)
                          : `₹${totalBalance.toLocaleString("en-IN")}`}
                      </span>
                    </button>

                    <Link
                      href="/enquiries"
                      className="flex items-center gap-2.5 px-3 py-2 text-xs text-[#202722] hover:bg-[#F8F6F0] rounded-xl font-medium"
                    >
                      <MessageSquare className="w-4 h-4 text-[#596A61]" />
                      {t.nav.enquiries}
                    </Link>

                    {isHost && (
                      <Link
                        href="/owner"
                        className="flex items-center gap-2.5 px-3 py-2 text-xs text-[#173D32] bg-[#E8EFEA] hover:bg-[#D8DFD9] rounded-xl font-bold mt-1"
                      >
                        <Building2 className="w-4 h-4 text-[#173D32]" />
                        {t.nav.ownerPortal}
                      </Link>
                    )}

                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="flex items-center justify-between px-3 py-2 text-xs text-white bg-gradient-to-r from-[#0F2921] to-[#173D32] hover:from-[#173D32] hover:to-[#225546] rounded-xl font-bold mt-1 shadow-xs border border-emerald-800/40"
                      >
                        <span className="flex items-center gap-2">
                          <ShieldAlert className="w-4 h-4 text-[#65E6B5]" />
                          {language === "kn" ? "ಅಡ್ಮಿನ್ ಪೋರ್ಟಲ್" : "Super Admin Portal"}
                        </span>
                        <span className="text-[9px] bg-emerald-400/20 text-[#65E6B5] px-1.5 py-0.5 rounded font-mono">
                          {language === "kn" ? "ಲೈವ್" : "LIVE"}
                        </span>
                      </Link>
                    )}

                    <Link
                      href="/account/profile"
                      className="flex items-center gap-2.5 px-3 py-2 text-xs text-[#202722] hover:bg-[#F8F6F0] rounded-xl font-medium"
                    >
                      <UserIcon className="w-4 h-4 text-[#596A61]" />
                      {t.nav.profile}
                    </Link>

                    <div className="border-t border-[#E8EFEA] my-1" />

                    <button
                      type="button"
                      onClick={logout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-xl font-medium text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      {t.nav.signOut}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setIsAuthModalOpen(true)}
                  className="hidden sm:inline-flex px-4.5 py-2 rounded-full bg-gradient-to-r from-[#173D32] to-[#244D3E] hover:from-[#244D3E] hover:to-[#2d6655] text-white text-xs font-bold tracking-wide shadow-sm hover:shadow-md btn-spring shimmer-hover transition-all"
                >
                  <span suppressHydrationWarning>{t.nav.signIn}</span>
                </button>
              )}

              {/* Mobile User Avatar (When logged in on mobile) */}
              {user && (
                <Link
                  href="/account/profile"
                  className="lg:hidden w-7 h-7 rounded-full bg-[#173D32] text-[#65E6B5] flex items-center justify-center text-xs font-serif font-black shadow-inner shrink-0"
                  title="My Profile"
                >
                  {user.fullName.charAt(0).toUpperCase()}
                </Link>
              )}

              {/* Mobile Menu Trigger */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-1.5 sm:p-2 rounded-xl text-[#173D32] hover:bg-[#E8EFEA] transition-colors shrink-0"
                aria-label="Toggle Navigation Menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-[#F8F6F0] border-b border-[#D8DFD9] px-4 pt-3 pb-6 space-y-3 shadow-xl animate-in slide-in-from-top-2">
            {/* If user logged in: display user card */}
            {user ? (
              <div className="p-3 bg-white rounded-2xl border border-[#DCE4DF] shadow-2xs flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#173D32] text-[#65E6B5] flex items-center justify-center text-sm font-serif font-black shadow-inner">
                    {user.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#173D32]">{user.fullName}</p>
                    <p className="text-[10px] text-[#596A61] truncate max-w-[180px]">{user.email}</p>
                  </div>
                </div>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="px-2.5 py-1 rounded-full bg-[#0F2921] text-[#65E6B5] text-[10px] font-bold border border-emerald-700/50"
                  >
                    {language === "kn" ? "ಅಡ್ಮಿನ್" : "Admin"}
                  </Link>
                )}
              </div>
            ) : null}

            {/* Navigation Links */}
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#202722] hover:bg-white hover:text-[#173D32] transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* List Your Stay / Host Portal */}
            <Link
              href={isHost ? "/owner" : "/owner/onboarding"}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold text-[#173D32] bg-[#E8EFEA] hover:bg-[#DCE4DF] transition-colors"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                {isHost ? t.nav.ownerPortal : t.nav.hostCta}
              </span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            {/* Authenticated Links */}
            {user ? (
              <div className="pt-2 border-t border-[#D8DFD9] space-y-1">
                <Link
                  href="/bookings"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#415349] hover:text-[#173D32] rounded-lg hover:bg-white"
                >
                  <Calendar className="w-4 h-4" />
                  {t.nav.myBookings}
                </Link>
                <Link
                  href="/saved"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#415349] hover:text-[#173D32] rounded-lg hover:bg-white"
                >
                  <Heart className="w-4 h-4" />
                  {t.nav.savedStays}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    openWallet();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-[#173D32] rounded-lg hover:bg-white"
                >
                  <span className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-emerald-700" />
                    <span>{isKn ? "ನಿಸರ್ಗ ವಾಲೆಟ್" : "Sanctuary Wallet"}</span>
                  </span>
                  <span className="font-mono font-bold bg-[#E8EFEA] px-2 py-0.5 rounded text-[11px]">
                    {isKn
                      ? toKannadaDigits(`₹${totalBalance.toLocaleString("en-IN")}`)
                      : `₹${totalBalance.toLocaleString("en-IN")}`}
                  </span>
                </button>
                <Link
                  href="/account/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#415349] hover:text-[#173D32] rounded-lg hover:bg-white"
                >
                  <UserIcon className="w-4 h-4" />
                  {t.nav.profile}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg text-left transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  {t.nav.signOut}
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-[#D8DFD9]">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsAuthModalOpen(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#173D32] text-white font-bold text-sm text-center shadow-xs hover:bg-[#244D3E] transition-colors"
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
