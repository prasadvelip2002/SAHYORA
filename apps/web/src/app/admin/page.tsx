"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getAdminDashboard,
  getAdminProperties,
  moderateProperty,
  addAdminDestination,
  getAdminAuditLogs,
  getAdminUsers,
  updateAdminUserRole,
  getAdminOrganizations,
  toggleAdminOrgVerification,
  getAdminBookings,
  getAdminReviews,
  moderateAdminReview,
  toggleAdminPropertyFeatured,
  updateAdminBookingStatus,
} from "@/lib/api";
import {
  ShieldAlert,
  ShieldCheck,
  Building2,
  Users,
  Compass,
  CheckCircle2,
  XCircle,
  Plus,
  Loader2,
  TrendingUp,
  FileText,
  CalendarCheck,
  Star,
  Activity,
  X,
  Search,
  Filter,
  RefreshCw,
  Lock,
  ExternalLink,
  ArrowUpRight,
  Check,
  Eye,
  AlertTriangle,
  Layers,
  Sparkles,
  LogOut,
  ChevronRight,
  Clock,
  MapPin,
  Mail,
  Phone,
  SlidersHorizontal,
} from "lucide-react";
import { AavoraMark } from "@/components/AavoraLogo";

export const dynamic = "force-dynamic";

export default function AdminDashboardPage() {
  const { user, isAdmin, login, logout } = useAuth();
  const { formatPrice } = useLanguage();

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    "overview" | "properties" | "destinations" | "users" | "organizations" | "bookings" | "reviews" | "audit"
  >("overview");

  // Platform Data
  const [stats, setStats] = useState<any>(null);
  const [properties, setProperties] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [bookingsList, setBookingsList] = useState<any[]>([]);
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Search & Filters per Tab
  const [propSearch, setPropSearch] = useState("");
  const [propStatusFilter, setPropStatusFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [orgSearch, setOrgSearch] = useState("");
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [reviewFilter, setReviewFilter] = useState("all");

  // Moderation Dialog State
  const [modModal, setModModal] = useState<{
    isOpen: boolean;
    propertyId: string;
    propertyName: string;
    targetStatus: string;
    reason: string;
  }>({
    isOpen: false,
    propertyId: "",
    propertyName: "",
    targetStatus: "Approved",
    reason: "Editorial quality & sanctuary guidelines verified.",
  });

  // Booking Status Modal
  const [bookingModal, setBookingModal] = useState<{
    isOpen: boolean;
    bookingId: string;
    reference: string;
    targetStatus: string;
  }>({
    isOpen: false,
    bookingId: "",
    reference: "",
    targetStatus: "Confirmed",
  });

  // Add Destination Modal
  const [isAddDestOpen, setIsAddDestOpen] = useState(false);
  const [destName, setDestName] = useState("");
  const [destSlug, setDestSlug] = useState("");
  const [destDistrict, setDestDistrict] = useState("Uttara Kannada");
  const [destState, setDestState] = useState("Karnataka");
  const [destDesc, setDestDesc] = useState("");
  const [destImage, setDestImage] = useState("");
  const [isCreatingDest, setIsCreatingDest] = useState(false);

  // Inline Admin Login Form (for direct /admin navigation)
  const [loginEmail, setLoginEmail] = useState("superadmin@aavora.in");
  const [loginPassword, setLoginPassword] = useState("Admin@123456");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Success / Error Toast
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Current Time Ticker
  const [currentTime, setCurrentTime] = useState("");
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString("en-IN", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  // Load Admin Data
  useEffect(() => {
    if (user && isAdmin) {
      loadAdminData();
    } else {
      setLoading(false);
    }
  }, [user, isAdmin]);

  async function loadAdminData(silent = false) {
    if (!silent) setLoading(true);
    setIsRefreshing(true);
    try {
      const [statsData, propsData, logsData, uData, orgData, bData, rData] = await Promise.all([
        getAdminDashboard().catch(() => null),
        getAdminProperties().catch(() => []),
        getAdminAuditLogs().catch(() => []),
        getAdminUsers().catch(() => []),
        getAdminOrganizations().catch(() => []),
        getAdminBookings().catch(() => []),
        getAdminReviews().catch(() => []),
      ]);

      if (statsData) setStats(statsData);
      setProperties(propsData);
      setAuditLogs(logsData);
      setUsersList(uData);
      setOrganizations(orgData);
      setBookingsList(bData);
      setReviewsList(rData);
    } catch (err: any) {
      console.error("Failed to load admin data", err);
      setToast({ message: "Network error loading admin telemetry.", type: "error" });
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }

  // Toast Auto-dismiss
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Handle Direct Login
  const handleInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);
    try {
      const loggedIn = await login(loginEmail, loginPassword);
      if (loggedIn.role !== "PlatformAdmin" && (loggedIn as any).role !== "Admin") {
        throw new Error("This account does not have Super Admin governance privileges.");
      }
      setToast({ message: `Welcome back, Super Administrator ${loggedIn.fullName}!`, type: "success" });
    } catch (err: any) {
      setLoginError(err.message || "Failed to authenticate Super Admin credentials.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Property Moderation Actions
  const openModerationModal = (propertyId: string, propertyName: string, targetStatus: string) => {
    setModModal({
      isOpen: true,
      propertyId,
      propertyName,
      targetStatus,
      reason:
        targetStatus === "Approved"
          ? "Approved for immediate traveler booking after verifying property documentation."
          : targetStatus === "Suspended"
          ? "Temporarily suspended pending safety inspection and permit verification."
          : "Moved to Under Review for quality assurance.",
    });
  };

  const submitModeration = async () => {
    try {
      await moderateProperty(modModal.propertyId, modModal.targetStatus, modModal.reason);
      setToast({
        message: `Property "${modModal.propertyName}" set to ${modModal.targetStatus}.`,
        type: "success",
      });
      setModModal((prev) => ({ ...prev, isOpen: false }));
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to update property status.", type: "error" });
    }
  };

  const handleToggleFeatured = async (propertyId: string, currentFeatured: boolean) => {
    try {
      await toggleAdminPropertyFeatured(propertyId);
      setToast({
        message: `Property ${currentFeatured ? "removed from" : "promoted to"} Featured Sanctuaries.`,
        type: "success",
      });
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to toggle featured status.", type: "error" });
    }
  };

  // User Role Management
  const handleUserRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateAdminUserRole(userId, newRole);
      setToast({ message: `User role elevated/updated to ${newRole}.`, type: "success" });
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to update user role.", type: "error" });
    }
  };

  // Organization KYC Verification
  const handleToggleOrgVerification = async (orgId: string, orgName: string) => {
    try {
      const res = await toggleAdminOrgVerification(orgId);
      setToast({
        message: `${orgName} verification status updated to ${res.isVerified ? "VERIFIED" : "UNVERIFIED"}.`,
        type: "success",
      });
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to toggle organization status.", type: "error" });
    }
  };

  // Booking Status Override
  const submitBookingStatus = async () => {
    try {
      await updateAdminBookingStatus(bookingModal.bookingId, bookingModal.targetStatus);
      setToast({
        message: `Booking #${bookingModal.reference} status set to ${bookingModal.targetStatus}.`,
        type: "success",
      });
      setBookingModal((prev) => ({ ...prev, isOpen: false }));
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to update booking status.", type: "error" });
    }
  };

  // Review Moderation
  const handleReviewModeration = async (reviewId: string, status: string) => {
    try {
      await moderateAdminReview(reviewId, status);
      setToast({ message: `Review moderation status set to ${status}.`, type: "success" });
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to moderate review.", type: "error" });
    }
  };

  // Add Destination
  const handleAddDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingDest(true);
    try {
      await addAdminDestination({
        name: destName,
        slug: destSlug || destName.toLowerCase().replace(/\s+/g, "-"),
        district: destDistrict,
        state: destState,
        description: destDesc,
        imageUrl:
          destImage ||
          "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
      });
      setToast({ message: `New destination "${destName}" launched into Karnataka catalog!`, type: "success" });
      setIsAddDestOpen(false);
      setDestName("");
      setDestSlug("");
      setDestDesc("");
      setDestImage("");
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to create destination.", type: "error" });
    } finally {
      setIsCreatingDest(false);
    }
  };

  // Filtered Properties
  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(propSearch.toLowerCase()) ||
        p.organizationName?.toLowerCase().includes(propSearch.toLowerCase()) ||
        p.destinationName?.toLowerCase().includes(propSearch.toLowerCase());
      const matchStatus =
        propStatusFilter === "all" || p.status.toLowerCase() === propStatusFilter.toLowerCase();
      return matchSearch && matchStatus;
    });
  }, [properties, propSearch, propStatusFilter]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const matchSearch =
        u.fullName?.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.phoneNumber?.toLowerCase().includes(userSearch.toLowerCase());
      const matchRole = userRoleFilter === "all" || u.role === userRoleFilter;
      return matchSearch && matchRole;
    });
  }, [usersList, userSearch, userRoleFilter]);

  // Filtered Bookings
  const filteredBookings = useMemo(() => {
    return bookingsList.filter((b) => {
      const matchSearch =
        b.bookingReference?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.propertyName?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.primaryGuestName?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.primaryGuestEmail?.toLowerCase().includes(bookingSearch.toLowerCase());
      const matchStatus =
        bookingStatusFilter === "all" || b.status.toLowerCase() === bookingStatusFilter.toLowerCase();
      return matchSearch && matchStatus;
    });
  }, [bookingsList, bookingSearch, bookingStatusFilter]);

  // Filtered Orgs
  const filteredOrgs = useMemo(() => {
    return organizations.filter((o) => {
      return (
        o.name?.toLowerCase().includes(orgSearch.toLowerCase()) ||
        o.contactEmail?.toLowerCase().includes(orgSearch.toLowerCase()) ||
        o.contactPhone?.toLowerCase().includes(orgSearch.toLowerCase())
      );
    });
  }, [organizations, orgSearch]);

  // Filtered Reviews
  const filteredReviews = useMemo(() => {
    return reviewsList.filter((r) => {
      if (reviewFilter === "all") return true;
      return r.status.toLowerCase() === reviewFilter.toLowerCase();
    });
  }, [reviewsList, reviewFilter]);

  // ==========================================
  // 1. UNAUTHENTICATED / NON-ADMIN VIEW
  // ==========================================
  if (!user || !isAdmin) {
    return (
      <div className="min-h-[85vh] bg-gradient-to-b from-[#0B1E18] via-[#0F2921] to-[#173D32] flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md bg-[#132E25]/90 border border-emerald-500/20 backdrop-blur-md rounded-3xl p-8 shadow-2xl text-white relative overflow-hidden">
          {/* Subtle Glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#65E6B5]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl">
              <ShieldCheck className="w-8 h-8 text-[#65E6B5]" />
            </div>
          </div>

          <div className="text-center mb-6">
            <span className="text-[10px] font-mono tracking-widest text-[#65E6B5] uppercase bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/30">
              Restricted Platform Governance
            </span>
            <h1 className="text-2xl font-serif font-bold text-white tracking-tight mt-3">
              Super Admin Command Center
            </h1>
            <p className="text-xs text-emerald-200/70 mt-1">
              Verify your root authority credentials to govern statewide stays, host payouts, and platform security.
            </p>
          </div>

          {/* Quick Demo Super Admin Button */}
          <div className="mb-6 p-3.5 bg-emerald-950/60 rounded-2xl border border-emerald-500/30">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-300 mb-2">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Root Demo Access
              </span>
              <span className="text-[10px] font-mono text-[#65E6B5]">Verified in Neon DB</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoginEmail("superadmin@aavora.in");
                setLoginPassword("Admin@123456");
                setLoginError(null);
              }}
              className="w-full py-2 px-3 bg-gradient-to-r from-emerald-800 to-emerald-700 hover:from-emerald-700 hover:to-emerald-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-between shadow-xs border border-emerald-500/40"
            >
              <span>⚡ Load `superadmin@aavora.in`</span>
              <span className="text-[10px] opacity-80 font-mono">Role: PlatformAdmin</span>
            </button>
          </div>

          {loginError && (
            <div className="mb-4 p-3 bg-red-950/60 border border-red-500/40 rounded-xl flex items-center gap-2 text-xs text-red-300">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleInlineLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-emerald-100 mb-1">
                Super Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="superadmin@aavora.in"
                className="w-full px-4 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-white text-xs placeholder-emerald-500/50 focus:outline-none focus:border-[#65E6B5] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-emerald-100 mb-1">
                Master Security Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-white text-xs placeholder-emerald-500/50 focus:outline-none focus:border-[#65E6B5] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 bg-[#65E6B5] hover:bg-[#7ff5c7] text-[#0F2921] font-bold rounded-xl text-xs tracking-wider uppercase shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Master Credentials...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Enter Super Admin Portal</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-emerald-500/20 flex items-center justify-between text-[11px] text-emerald-300/60">
            <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
              ← Public Site
            </Link>
            <span className="font-mono">Neon TLS 1.3 • ASP.NET 9</span>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. AUTHENTICATED SUPER ADMIN COMMAND CENTER
  // ==========================================
  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#1A201C] pb-20">
      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 animate-in slide-in-from-top-4 duration-300">
          <div
            className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-3 shadow-xl border ${
              toast.type === "success"
                ? "bg-emerald-950 text-emerald-200 border-emerald-500/40"
                : "bg-red-950 text-red-200 border-red-500/40"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-[#65E6B5]" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-400" />
            )}
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-2 hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* TOP COMMAND BAR */}
      <div className="bg-[#0F2921] text-white border-b border-emerald-900 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Identity & Status */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-[#65E6B5]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-[#65E6B5] bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                    SUPER ADMIN COMMAND CENTER
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#65E6B5] animate-pulse" />
                    LIVE PLATFORM
                  </span>
                </div>
                <h1 className="text-xl font-serif font-bold text-white tracking-tight mt-0.5">
                  AAVORA Platform Governance & Operations
                </h1>
              </div>
            </div>

            {/* Actions & Operator Info */}
            <div className="flex items-center flex-wrap gap-2.5 sm:gap-3 text-xs">
              <div className="hidden sm:flex items-center gap-1.5 text-emerald-200/80 bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-800/60 font-mono">
                <Clock className="w-3.5 h-3.5 text-[#65E6B5]" />
                <span>{currentTime || "UTC+5:30 IST"}</span>
              </div>

              <button
                type="button"
                onClick={() => loadAdminData()}
                disabled={isRefreshing}
                className="px-3 py-1.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800/80 text-emerald-100 border border-emerald-700/60 font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
                <span>{isRefreshing ? "Syncing..." : "Sync"}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAddDestOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-[#65E6B5] hover:bg-[#7ff5c7] text-[#0F2921] font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Destination</span>
              </button>

              <div className="border-l border-emerald-800/80 pl-2 flex items-center gap-2">
                <div className="text-right hidden md:block">
                  <p className="text-xs font-bold text-white">{user.fullName}</p>
                  <p className="text-[10px] text-emerald-300/70 font-mono">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  title="Sign Out of Super Admin"
                  className="p-2 rounded-xl bg-emerald-950/80 hover:bg-red-950 hover:text-red-300 text-emerald-200/70 border border-emerald-800/60 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* KPI METRIC CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {/* GMV */}
          <div className="bg-white rounded-2xl p-4 border border-[#E0E7E2] shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-xs text-[#596A61] mb-1">
              <span className="font-semibold">Gross Booking Value</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-[#173D32]">
              {formatPrice(stats?.totalGmv ?? 0)}
            </div>
            <div className="text-[10px] text-emerald-700 font-medium mt-1 flex items-center gap-1">
              <span>Platform Take: 12%</span>
            </div>
          </div>

          {/* Properties */}
          <div className="bg-white rounded-2xl p-4 border border-[#E0E7E2] shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-xs text-[#596A61] mb-1">
              <span className="font-semibold">Sanctuaries</span>
              <Building2 className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-[#173D32]">
              {stats?.totalProperties ?? properties.length}
            </div>
            <div className="text-[10px] text-amber-700 font-medium mt-1">
              {stats?.pendingModeration ?? 0} Pending Review
            </div>
          </div>

          {/* Bookings */}
          <div className="bg-white rounded-2xl p-4 border border-[#E0E7E2] shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-xs text-[#596A61] mb-1">
              <span className="font-semibold">Total Bookings</span>
              <CalendarCheck className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-[#173D32]">
              {stats?.totalBookings ?? bookingsList.length}
            </div>
            <div className="text-[10px] text-[#596A61] mt-1">
              Across 4 Coastal Hubs
            </div>
          </div>

          {/* Host Orgs */}
          <div className="bg-white rounded-2xl p-4 border border-[#E0E7E2] shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-xs text-[#596A61] mb-1">
              <span className="font-semibold">Host Organizations</span>
              <Layers className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-[#173D32]">
              {stats?.totalOrgs ?? organizations.length}
            </div>
            <div className="text-[10px] text-emerald-700 font-medium mt-1">
              KYC Vetted Partners
            </div>
          </div>

          {/* Users */}
          <div className="bg-white rounded-2xl p-4 border border-[#E0E7E2] shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-xs text-[#596A61] mb-1">
              <span className="font-semibold">Travelers & Members</span>
              <Users className="w-4 h-4 text-purple-600" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-[#173D32]">
              {stats?.totalUsers ?? usersList.length}
            </div>
            <div className="text-[10px] text-emerald-700 font-medium mt-1">
              Active Verified Accounts
            </div>
          </div>

          {/* Reviews */}
          <div className="bg-white rounded-2xl p-4 border border-[#E0E7E2] shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-xs text-[#596A61] mb-1">
              <span className="font-semibold">Guest Reviews</span>
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-[#173D32]">
              {stats?.totalReviews ?? reviewsList.length}
            </div>
            <div className="text-[10px] text-emerald-700 font-medium mt-1">
              Community Moderated
            </div>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="bg-white rounded-2xl p-1.5 border border-[#E0E7E2] shadow-xs flex items-center gap-1 overflow-x-auto scrollbar-none">
          {[
            { id: "overview", label: "Overview", icon: Activity, badge: null },
            {
              id: "properties",
              label: "Stays & Resorts",
              icon: Building2,
              badge: stats?.pendingModeration ? `${stats.pendingModeration} Pending` : null,
              badgeColor: "bg-amber-100 text-amber-800",
            },
            { id: "organizations", label: "Host Organizations", icon: Layers, badge: `${organizations.length}` },
            { id: "bookings", label: "Bookings Ledger", icon: CalendarCheck, badge: `${bookingsList.length}` },
            { id: "users", label: "User Directory", icon: Users, badge: `${usersList.length}` },
            { id: "reviews", label: "Reviews Moderation", icon: Star, badge: `${reviewsList.length}` },
            { id: "destinations", label: "Destinations Catalog", icon: Compass, badge: null },
            { id: "audit", label: "Audit Logs", icon: FileText, badge: `${auditLogs.length}` },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#173D32] text-white shadow-sm"
                    : "text-[#596A61] hover:text-[#173D32] hover:bg-[#F2EFE9]"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-[#65E6B5]" : "text-[#596A61]"}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                      isActive
                        ? "bg-emerald-950 text-[#65E6B5]"
                        : tab.badgeColor || "bg-[#EBF1ED] text-[#173D32]"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Properties Needing Moderation */}
              <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-[#E0E7E2] shadow-xs">
                <div className="flex items-center justify-between pb-4 border-b border-[#F0EFEB] mb-4">
                  <div>
                    <h2 className="text-base font-bold text-[#173D32] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Priority Property Moderation Queue
                    </h2>
                    <p className="text-xs text-[#596A61]">
                      Accommodations awaiting Super Administrator review before appearing on public discovery.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("properties")}
                    className="text-xs font-bold text-[#173D32] hover:underline flex items-center gap-1"
                  >
                    View All ({properties.length})
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {properties.filter((p) => p.status === "UnderReview").length === 0 ? (
                  <div className="py-12 text-center">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                    <p className="text-sm font-bold text-[#173D32]">Moderation Queue Clear</p>
                    <p className="text-xs text-[#596A61] mt-0.5">
                      All accommodation listings across Karnataka have been approved or reviewed.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {properties
                      .filter((p) => p.status === "UnderReview")
                      .map((p) => (
                        <div
                          key={p.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-[#F9FBF9] rounded-2xl border border-amber-200/60 gap-3"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#173D32]">{p.name}</span>
                              <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                                Under Review
                              </span>
                            </div>
                            <p className="text-xs text-[#596A61] mt-0.5">
                              {p.destinationName} • {p.categoryName || "Sanctuary"} • Host: {p.organizationName}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openModerationModal(p.id, p.name, "Approved")}
                              className="px-3 py-1.5 bg-[#173D32] hover:bg-[#204e40] text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Approve Listing
                            </button>
                            <button
                              onClick={() => openModerationModal(p.id, p.name, "Suspended")}
                              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold border border-red-200 transition-colors"
                            >
                              Suspend
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Platform Launch Hubs */}
              <div className="bg-white rounded-3xl p-6 border border-[#E0E7E2] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-4 border-b border-[#F0EFEB]">
                  <div>
                    <h2 className="text-base font-bold text-[#173D32] flex items-center gap-2">
                      <Compass className="w-4 h-4 text-[#173D32]" />
                      Launch Hubs
                    </h2>
                    <p className="text-xs text-[#596A61]">Active Karnataka destination clusters</p>
                  </div>
                  <button
                    onClick={() => setIsAddDestOpen(true)}
                    className="p-1.5 rounded-xl bg-[#EBF1ED] hover:bg-[#D8DFD9] text-[#173D32]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  {[
                    { name: "Joida", district: "Uttara Kannada", tag: "Virgin Evergreen Forest" },
                    { name: "Dandeli", district: "Uttara Kannada", tag: "Kali River Rapids" },
                    { name: "Gokarna", district: "Uttara Kannada", tag: "Om Beach & Cliffside" },
                    { name: "Karwar", district: "Uttara Kannada", tag: "Kurumgad Island & Bay" },
                  ].map((hub) => (
                    <div
                      key={hub.name}
                      className="p-3 bg-[#F9FBF9] rounded-2xl border border-[#E0E7E2] flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#173D32]">{hub.name}</div>
                        <div className="text-[11px] text-[#596A61]">
                          {hub.district} • {hub.tag}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                        Active Hub
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Audit Logs Strip */}
            <div className="bg-white rounded-3xl p-6 border border-[#E0E7E2] shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0EFEB] mb-4">
                <div>
                  <h2 className="text-base font-bold text-[#173D32] flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#173D32]" />
                    Live System Audit Trail
                  </h2>
                  <p className="text-xs text-[#596A61]">
                    Tamper-evident logs of administrative actions, moderation overrides, and KYC changes.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("audit")}
                  className="text-xs font-bold text-[#173D32] hover:underline flex items-center gap-1"
                >
                  View Full Audit Log
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2">
                {auditLogs.slice(0, 5).map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-[#F9FBF9] text-xs gap-2 border border-[#F0EFEB]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] uppercase font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        {log.action}
                      </span>
                      <span className="font-medium text-[#1A201C]">{log.details}</span>
                    </div>
                    <span className="text-[11px] font-mono text-[#596A61] whitespace-nowrap">
                      {new Date(log.timestampUtc).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROPERTIES & RESORTS */}
        {activeTab === "properties" && (
          <div className="bg-white rounded-3xl p-6 border border-[#E0E7E2] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-lg font-bold text-[#173D32]">Sanctuaries & Resorts Moderation</h2>
                <p className="text-xs text-[#596A61]">
                  Review, approve, suspend, or feature accommodation listings across Karnataka.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#596A61]" />
                  <input
                    type="text"
                    value={propSearch}
                    onChange={(e) => setPropSearch(e.target.value)}
                    placeholder="Search by stay, host, destination..."
                    className="pl-9 pr-3 py-2 text-xs rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#173D32] w-64"
                  />
                </div>
                <select
                  value={propStatusFilter}
                  onChange={(e) => setPropStatusFilter(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl border border-[#D5E0D8] bg-white text-[#173D32] font-semibold focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="approved">Approved</option>
                  <option value="underreview">Under Review</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E0E7E2] text-[#596A61] uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-3">Sanctuary Name</th>
                    <th className="py-3 px-3">Host Org</th>
                    <th className="py-3 px-3">Destination</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Featured</th>
                    <th className="py-3 px-3 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EFEB]">
                  {filteredProperties.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F9FBF9] transition-colors">
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#173D32] flex items-center gap-1.5">
                          {p.name}
                          <Link
                            href={`/stays/${p.slug}`}
                            target="_blank"
                            title="Preview public listing"
                            className="text-[#596A61] hover:text-[#173D32]"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        </div>
                        <div className="text-[10px] text-[#596A61] font-mono">{p.slug}</div>
                      </td>
                      <td className="py-3 px-3 text-[#202722] font-medium">{p.organizationName}</td>
                      <td className="py-3 px-3 text-[#596A61]">{p.destinationName}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === "Approved"
                              ? "bg-emerald-100 text-emerald-800"
                              : p.status === "UnderReview"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(p.id, p.isFeatured)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                            p.isFeatured
                              ? "bg-amber-100 text-amber-900 border border-amber-300"
                              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                          }`}
                        >
                          {p.isFeatured ? "★ Featured" : "Standard"}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {p.status !== "Approved" && (
                            <button
                              type="button"
                              onClick={() => openModerationModal(p.id, p.name, "Approved")}
                              className="px-2.5 py-1 bg-[#173D32] hover:bg-[#204e40] text-white rounded-lg text-[11px] font-bold"
                            >
                              Approve
                            </button>
                          )}
                          {p.status !== "UnderReview" && (
                            <button
                              type="button"
                              onClick={() => openModerationModal(p.id, p.name, "UnderReview")}
                              className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[11px] font-bold"
                            >
                              Review
                            </button>
                          )}
                          {p.status !== "Suspended" && (
                            <button
                              type="button"
                              onClick={() => openModerationModal(p.id, p.name, "Suspended")}
                              className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg text-[11px] font-bold"
                            >
                              Suspend
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: HOST ORGANIZATIONS */}
        {activeTab === "organizations" && (
          <div className="bg-white rounded-3xl p-6 border border-[#E0E7E2] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-lg font-bold text-[#173D32]">Host Partner Organizations</h2>
                <p className="text-xs text-[#596A61]">
                  KYC compliance, host identity verification, registered tax IDs, and property counts.
                </p>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#596A61]" />
                <input
                  type="text"
                  value={orgSearch}
                  onChange={(e) => setOrgSearch(e.target.value)}
                  placeholder="Search organizations..."
                  className="pl-9 pr-3 py-2 text-xs rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#173D32] w-64"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredOrgs.map((org) => (
                <div
                  key={org.id}
                  className="p-5 rounded-2xl bg-[#F9FBF9] border border-[#E0E7E2] hover:border-emerald-500/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-sm text-[#173D32]">{org.name}</h3>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          org.isVerified
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {org.isVerified ? "KYC Verified" : "Pending KYC"}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs text-[#596A61]">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" />
                        <span>{org.contactEmail || "No email on file"}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        <span>{org.contactPhone || "No phone on file"}</span>
                      </div>
                      {org.taxId && (
                        <div className="text-[11px] font-mono text-[#173D32]">
                          Tax ID / GST: {org.taxId}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#E8EFEA] flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#596A61]">
                      {org.propertyCount ?? 0} Stays Assigned
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleOrgVerification(org.id, org.name)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        org.isVerified
                          ? "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
                          : "bg-[#173D32] text-white hover:bg-[#204e40]"
                      }`}
                    >
                      {org.isVerified ? "Revoke Verification" : "Mark Verified"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: BOOKINGS LEDGER */}
        {activeTab === "bookings" && (
          <div className="bg-white rounded-3xl p-6 border border-[#E0E7E2] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-lg font-bold text-[#173D32]">Platform Bookings & Transactions</h2>
                <p className="text-xs text-[#596A61]">
                  Platform-wide reservations ledger, guest itinerary dates, payment settlement, and manual override.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#596A61]" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search by ref, guest, stay..."
                    className="pl-9 pr-3 py-2 text-xs rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#173D32] w-64"
                  />
                </div>
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl border border-[#D5E0D8] bg-white text-[#173D32] font-semibold focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E0E7E2] text-[#596A61] uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-3">Reference</th>
                    <th className="py-3 px-3">Sanctuary</th>
                    <th className="py-3 px-3">Guest Details</th>
                    <th className="py-3 px-3">Dates</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EFEB]">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#F9FBF9] transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-[#173D32]">
                        #{b.bookingReference}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#202722]">{b.propertyName}</div>
                        <div className="text-[10px] text-[#596A61]">{b.organizationName}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-[#1A201C]">{b.primaryGuestName}</div>
                        <div className="text-[10px] text-[#596A61]">{b.primaryGuestEmail}</div>
                      </td>
                      <td className="py-3 px-3 text-[#596A61]">
                        {new Date(b.checkInDate).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        →{" "}
                        {new Date(b.checkOutDate).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="py-3 px-3 font-bold text-[#173D32]">
                        {formatPrice(b.totalAmount)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            b.status === "Confirmed"
                              ? "bg-emerald-100 text-emerald-800"
                              : b.status === "Completed"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setBookingModal({
                              isOpen: true,
                              bookingId: b.id,
                              reference: b.bookingReference,
                              targetStatus: b.status,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg border border-[#D5E0D8] hover:bg-[#EBF1ED] text-[11px] font-bold text-[#173D32]"
                        >
                          Override
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: USER DIRECTORY & ROLES */}
        {activeTab === "users" && (
          <div className="bg-white rounded-3xl p-6 border border-[#E0E7E2] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-lg font-bold text-[#173D32]">Platform User Directory & Role Governance</h2>
                <p className="text-xs text-[#596A61]">
                  Elevate or demote user permissions (Customer, OrgMember, PlatformAdmin).
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#596A61]" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search users..."
                    className="pl-9 pr-3 py-2 text-xs rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#173D32] w-64"
                  />
                </div>
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl border border-[#D5E0D8] bg-white text-[#173D32] font-semibold focus:outline-none"
                >
                  <option value="all">All Roles</option>
                  <option value="Customer">Customer</option>
                  <option value="OrgMember">OrgMember (Host)</option>
                  <option value="PlatformAdmin">PlatformAdmin</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E0E7E2] text-[#596A61] uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-3">User</th>
                    <th className="py-3 px-3">Contact</th>
                    <th className="py-3 px-3">Current Role</th>
                    <th className="py-3 px-3">Bookings</th>
                    <th className="py-3 px-3">Joined Date</th>
                    <th className="py-3 px-3 text-right">Governance Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EFEB]">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F9FBF9] transition-colors">
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#173D32]">{u.fullName || "Unnamed User"}</div>
                        <div className="text-[10px] text-[#596A61]">{u.email}</div>
                      </td>
                      <td className="py-3 px-3 text-[#596A61]">{u.phoneNumber || "No phone"}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.role === "PlatformAdmin"
                              ? "bg-purple-100 text-purple-900 border border-purple-300"
                              : u.role === "OrgMember"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {u.role === "PlatformAdmin"
                            ? "🛡️ PlatformAdmin"
                            : u.role === "OrgMember"
                            ? "🏡 Host (OrgMember)"
                            : "👤 Customer"}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#173D32]">
                        {u.totalBookings ?? 0}
                      </td>
                      <td className="py-3 px-3 text-[#596A61] font-mono text-[11px]">
                        {new Date(u.createdAtUtc).toLocaleDateString("en-IN")}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <select
                          value={u.role}
                          onChange={(e) => handleUserRoleChange(u.id, e.target.value)}
                          className="px-2.5 py-1 text-xs rounded-lg border border-[#D5E0D8] bg-white text-[#173D32] font-semibold focus:outline-none"
                        >
                          <option value="Customer">Customer</option>
                          <option value="OrgMember">OrgMember (Host)</option>
                          <option value="PlatformAdmin">PlatformAdmin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: REVIEWS MODERATION */}
        {activeTab === "reviews" && (
          <div className="bg-white rounded-3xl p-6 border border-[#E0E7E2] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-lg font-bold text-[#173D32]">Guest Reviews & Ratings</h2>
                <p className="text-xs text-[#596A61]">
                  Filter and moderate guest reviews to maintain high community trust.
                </p>
              </div>
              <select
                value={reviewFilter}
                onChange={(e) => setReviewFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-[#D5E0D8] bg-white text-[#173D32] font-semibold focus:outline-none"
              >
                <option value="all">All Reviews</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected / Hidden</option>
              </select>
            </div>

            <div className="space-y-3">
              {filteredReviews.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#596A61]">
                  No reviews match the selected filter.
                </div>
              ) : (
                filteredReviews.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 rounded-2xl bg-[#F9FBF9] border border-[#E0E7E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-[#173D32]">{r.propertyName}</span>
                        <div className="flex items-center text-amber-500 text-xs">
                          {Array.from({ length: r.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                          ))}
                        </div>
                        <span className="text-[10px] text-[#596A61]">by {r.customerName}</span>
                      </div>
                      <p className="text-xs text-[#202722] mt-1.5 italic">
                        "{r.comment}"
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          r.status === "Approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {r.status}
                      </span>
                      {r.status !== "Approved" && (
                        <button
                          type="button"
                          onClick={() => handleReviewModeration(r.id, "Approved")}
                          className="px-2.5 py-1 bg-[#173D32] text-white rounded-lg text-xs font-bold hover:bg-[#204e40]"
                        >
                          Publish
                        </button>
                      )}
                      {r.status !== "Rejected" && (
                        <button
                          type="button"
                          onClick={() => handleReviewModeration(r.id, "Rejected")}
                          className="px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-bold hover:bg-red-100"
                        >
                          Censor
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 7: DESTINATIONS CATALOG */}
        {activeTab === "destinations" && (
          <div className="bg-white rounded-3xl p-6 border border-[#E0E7E2] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-lg font-bold text-[#173D32]">Regional Destinations Catalog</h2>
                <p className="text-xs text-[#596A61]">
                  Launch and curate destination clusters across Uttara Kannada and Western Ghats.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddDestOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Regional Destination</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  name: "Joida",
                  slug: "joida",
                  district: "Uttara Kannada",
                  desc: "Silent evergreen canopy, Supa backwaters, hornbill sanctuaries.",
                  img: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80",
                },
                {
                  name: "Dandeli",
                  slug: "dandeli",
                  district: "Uttara Kannada",
                  desc: "Grade 3 Kali river white rapids, teak forests, and wildlife safari.",
                  img: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
                },
                {
                  name: "Gokarna",
                  slug: "gokarna",
                  district: "Uttara Kannada",
                  desc: "Om beach cliffside trails, sacred Mahabaleshwar temple shores.",
                  img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
                },
                {
                  name: "Karwar",
                  slug: "karwar",
                  district: "Uttara Kannada",
                  desc: "Kurumgad island dolphin bay, Rabindranath Tagore beach & estuaries.",
                  img: "https://images.unsplash.com/photo-1510414842594-a61752af3337?auto=format&fit=crop&w=800&q=80",
                },
              ].map((dest) => (
                <div
                  key={dest.slug}
                  className="rounded-2xl border border-[#E0E7E2] overflow-hidden bg-[#F9FBF9] flex flex-col justify-between"
                >
                  <div className="h-36 relative overflow-hidden">
                    <img
                      src={dest.img}
                      alt={dest.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-2.5 right-2.5 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs">
                      {dest.district}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-[#173D32]">{dest.name}</h3>
                      <p className="text-xs text-[#596A61] mt-1 line-clamp-2">{dest.desc}</p>
                    </div>
                    <div className="mt-4 pt-2 border-t border-[#E8EFEA] flex items-center justify-between text-[11px] font-mono text-emerald-800 font-bold">
                      <span>/{dest.slug}</span>
                      <span className="text-[10px] bg-emerald-100 px-2 py-0.5 rounded-full">Active</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 8: AUDIT LOGS */}
        {activeTab === "audit" && (
          <div className="bg-white rounded-3xl p-6 border border-[#E0E7E2] shadow-xs space-y-4">
            <div className="pb-4 border-b border-[#F0EFEB]">
              <h2 className="text-lg font-bold text-[#173D32]">Immutable Security Audit Trail</h2>
              <p className="text-xs text-[#596A61]">
                Complete tamper-evident chronology of moderation updates, destination creations, and role changes.
              </p>
            </div>

            <div className="space-y-2">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3.5 rounded-2xl bg-[#F9FBF9] border border-[#E0E7E2] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] uppercase font-bold text-purple-900 bg-purple-100 px-2 py-0.5 rounded">
                        {log.action}
                      </span>
                      <span className="font-bold text-[#173D32]">{log.entityName}</span>
                      <span className="text-[10px] text-[#596A61] font-mono">#{log.entityId}</span>
                    </div>
                    <p className="text-xs text-[#202722] mt-1 font-medium">{log.details}</p>
                  </div>
                  <span className="text-[11px] font-mono text-[#596A61] whitespace-nowrap">
                    {new Date(log.timestampUtc).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODAL: PROPERTY MODERATION */}
      {modModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#D5E0D8]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#173D32]">
                Moderate "{modModal.propertyName}"
              </h3>
              <button
                onClick={() => setModModal((prev) => ({ ...prev, isOpen: false }))}
                className="p-1 text-[#596A61] hover:text-[#173D32]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#173D32] mb-1">Target Status</label>
                <select
                  value={modModal.targetStatus}
                  onChange={(e) =>
                    setModModal((prev) => ({ ...prev, targetStatus: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#D5E0D8] bg-white font-semibold text-[#173D32]"
                >
                  <option value="Approved">Approved (Publicly Searchable & Bookable)</option>
                  <option value="UnderReview">Under Review (Hidden for QA inspection)</option>
                  <option value="Suspended">Suspended (Blocked from Platform)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#173D32] mb-1">
                  Reason for Audit Trail
                </label>
                <textarea
                  rows={3}
                  value={modModal.reason}
                  onChange={(e) => setModModal((prev) => ({ ...prev, reason: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#D5E0D8] text-[#1A201C] focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModModal((prev) => ({ ...prev, isOpen: false }))}
                  className="flex-1 py-2 rounded-xl border border-[#D5E0D8] text-xs font-bold text-[#596A61]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={submitModeration}
                  className="flex-1 py-2 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold"
                >
                  Confirm Status
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BOOKING STATUS OVERRIDE */}
      {bookingModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-[#D5E0D8]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#173D32]">
                Override #{bookingModal.reference}
              </h3>
              <button
                onClick={() => setBookingModal((prev) => ({ ...prev, isOpen: false }))}
                className="p-1 text-[#596A61]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#173D32] mb-1">New Booking Status</label>
                <select
                  value={bookingModal.targetStatus}
                  onChange={(e) =>
                    setBookingModal((prev) => ({ ...prev, targetStatus: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#D5E0D8] bg-white font-semibold text-[#173D32]"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingModal((prev) => ({ ...prev, isOpen: false }))}
                  className="flex-1 py-2 rounded-xl border border-[#D5E0D8] text-xs font-bold text-[#596A61]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={submitBookingStatus}
                  className="flex-1 py-2 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold"
                >
                  Apply Override
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD DESTINATION */}
      {isAddDestOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#D5E0D8]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#173D32]">Add New Regional Destination</h3>
              <button onClick={() => setIsAddDestOpen(false)} className="p-1 text-[#596A61]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDestination} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#173D32] mb-1">Destination Name</label>
                <input
                  type="text"
                  required
                  value={destName}
                  onChange={(e) => setDestName(e.target.value)}
                  placeholder="e.g. Sirsi or Kumta"
                  className="w-full px-3 py-2 rounded-xl border border-[#D5E0D8] text-[#1A201C] focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-[#173D32] mb-1">District</label>
                  <input
                    type="text"
                    value={destDistrict}
                    onChange={(e) => setDestDistrict(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#173D32] mb-1">State</label>
                  <input
                    type="text"
                    value={destState}
                    onChange={(e) => setDestState(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#173D32] mb-1">Image URL</label>
                <input
                  type="url"
                  value={destImage}
                  onChange={(e) => setDestImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#173D32] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={destDesc}
                  onChange={(e) => setDestDesc(e.target.value)}
                  placeholder="Sanctuary highlights, canopy description..."
                  className="w-full px-3 py-2 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                />
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddDestOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#D5E0D8] text-xs font-bold text-[#596A61]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingDest}
                  className="flex-1 py-2.5 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  {isCreatingDest ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Create Destination</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
