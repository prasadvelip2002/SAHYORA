"use client";

import React, { useEffect, useState } from "react";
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
  moderateAdminReview
} from "@/lib/api";
import {
  ShieldAlert,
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
  ShieldCheck,
  X,
  Search,
  Filter
} from "lucide-react";

export const dynamic = "force-dynamic";

export default function AdminDashboardPage() {
  const { user, isAdmin } = useAuth();
  const { formatPrice } = useLanguage();

  const [activeTab, setActiveTab] = useState<
    "overview" | "properties" | "destinations" | "users" | "organizations" | "bookings" | "reviews" | "audit"
  >("overview");

  const [stats, setStats] = useState<any>(null);
  const [properties, setProperties] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [bookingsList, setBookingsList] = useState<any[]>([]);
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Destination Modal
  const [isAddDestOpen, setIsAddDestOpen] = useState(false);
  const [destName, setDestName] = useState("");
  const [destSlug, setDestSlug] = useState("");
  const [destDistrict, setDestDistrict] = useState("Uttara Kannada");
  const [destState, setDestState] = useState("Karnataka");
  const [destDesc, setDestDesc] = useState("");
  const [isCreatingDest, setIsCreatingDest] = useState(false);

  // Success / Error toast
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    if (user && isAdmin) {
      loadAdminData();
    }
  }, [user, isAdmin]);

  async function loadAdminData() {
    setLoading(true);
    try {
      const [statsData, propsData, logsData, uData, orgData, bData, rData] = await Promise.all([
        getAdminDashboard(),
        getAdminProperties(),
        getAdminAuditLogs(),
        getAdminUsers().catch(() => []),
        getAdminOrganizations().catch(() => []),
        getAdminBookings().catch(() => []),
        getAdminReviews().catch(() => []),
      ]);
      setStats(statsData);
      setProperties(propsData);
      setAuditLogs(logsData);
      setUsersList(uData);
      setOrganizations(orgData);
      setBookingsList(bData);
      setReviewsList(rData);
    } catch (err) {
      console.error("Failed to load admin data", err);
    } finally {
      setLoading(false);
    }
  }

  const handleModeration = async (propertyId: string, status: string) => {
    const reason = prompt(`Reason for setting status to ${status}:`, "Standard platform review");
    if (reason === null) return;

    try {
      await moderateProperty(propertyId, status, reason);
      setToast({ message: `Property status set to ${status}.`, type: "success" });
      await loadAdminData();
    } catch (err: any) {
      setToast({ message: err.message || "Failed to update property status.", type: "error" });
    }
  };

  const handleUserRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateAdminUserRole(userId, newRole);
      setToast({ message: `User role updated to ${newRole}.`, type: "success" });
      await loadAdminData();
    } catch (err: any) {
      setToast({ message: err.message || "Failed to update user role.", type: "error" });
    }
  };

  const handleToggleOrgVerification = async (orgId: string) => {
    try {
      const res = await toggleAdminOrgVerification(orgId);
      setToast({ message: res.message, type: "success" });
      await loadAdminData();
    } catch (err: any) {
      setToast({ message: err.message || "Failed to toggle organization verification.", type: "error" });
    }
  };

  const handleReviewModeration = async (reviewId: string, status: string) => {
    try {
      await moderateAdminReview(reviewId, status);
      setToast({ message: `Review set to ${status}.`, type: "success" });
      await loadAdminData();
    } catch (err: any) {
      setToast({ message: err.message || "Failed to moderate review.", type: "error" });
    }
  };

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
      });

      setIsAddDestOpen(false);
      setDestName("");
      setDestSlug("");
      setDestDesc("");
      setToast({ message: "New destination added to platform hierarchy!", type: "success" });
      await loadAdminData();
    } catch (err: any) {
      setToast({ message: err.message || "Failed to add destination.", type: "error" });
    } finally {
      setIsCreatingDest(false);
    }
  };

  if (!user || !isAdmin) {
    return (
      <div className="max-w-md mx-auto py-24 text-center px-4">
        <ShieldAlert className="w-12 h-12 text-red-600 mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-charcoal mb-2">Access Restricted</h2>
        <p className="text-sm text-slate-muted mb-6">
          Platform Administration requires elevated authorization credentials.
        </p>
        <Link href="/" className="px-6 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold">
          Return to Public Site
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Toast */}
      {toast && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center justify-between border shadow-sm ${
            toast.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="p-1 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/10">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-900 bg-purple-100 px-3 py-1 rounded-full">
            Super Administrator Portal
          </span>
          <h1 className="text-3xl font-serif font-black text-forest-green tracking-tight mt-2">
            Platform Command Center
          </h1>
          <p className="text-xs text-slate-muted">
            Statewide Karnataka expansion, property moderation, host organizations, and revenue oversight.
          </p>
        </div>

        <button
          onClick={() => setIsAddDestOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-green/90 shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Destination</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-black/5 scrollbar-none">
        {[
          { id: "overview", label: "Overview & GMV", icon: TrendingUp },
          { id: "properties", label: `Properties (${properties.length})`, icon: Building2 },
          { id: "users", label: `Users (${usersList.length})`, icon: Users },
          { id: "organizations", label: `Hosts (${organizations.length})`, icon: ShieldCheck },
          { id: "bookings", label: `Bookings (${bookingsList.length})`, icon: CalendarCheck },
          { id: "reviews", label: `Reviews (${reviewsList.length})`, icon: Star },
          { id: "destinations", label: "Destinations", icon: Compass },
          { id: "audit", label: `Audit Trail (${auditLogs.length})`, icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                isActive
                  ? "bg-forest-green text-white shadow-sm"
                  : "bg-white text-charcoal hover:bg-black/5 border border-black/5"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-black/5">
          <Loader2 className="w-8 h-8 animate-spin text-forest-green mx-auto mb-2" />
          <p className="text-xs text-slate-muted">Loading platform data...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-3xl bg-white border border-black/5 shadow-xs">
                  <span className="text-xs font-bold uppercase text-slate-muted block">Platform GMV</span>
                  <span className="text-2xl font-black text-forest-green block mt-1">
                    {formatPrice(stats?.platformGrossBookingValue || 0)}
                  </span>
                  <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-1">
                    <TrendingUp className="w-3.5 h-3.5" /> Gross Booking Volume
                  </span>
                </div>

                <div className="p-5 rounded-3xl bg-white border border-black/5 shadow-xs">
                  <span className="text-xs font-bold uppercase text-slate-muted block">Total Stays</span>
                  <span className="text-2xl font-black text-charcoal block mt-1">
                    {stats?.totalProperties || 0}
                  </span>
                  <span className="text-[11px] text-amber-700 font-semibold block mt-1">
                    {stats?.pendingModerationProperties || 0} pending review
                  </span>
                </div>

                <div className="p-5 rounded-3xl bg-white border border-black/5 shadow-xs">
                  <span className="text-xs font-bold uppercase text-slate-muted block">Host Organizations</span>
                  <span className="text-2xl font-black text-charcoal block mt-1">
                    {stats?.totalOrganizations || 0}
                  </span>
                  <span className="text-[11px] text-slate-muted block mt-1">
                    Multi-tenant isolated
                  </span>
                </div>

                <div className="p-5 rounded-3xl bg-white border border-black/5 shadow-xs">
                  <span className="text-xs font-bold uppercase text-slate-muted block">Total Travelers</span>
                  <span className="text-2xl font-black text-charcoal block mt-1">
                    {stats?.totalUsers || 0}
                  </span>
                  <span className="text-[11px] text-slate-muted block mt-1">
                    {stats?.totalBookings || 0} lifetime bookings
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PROPERTIES MODERATION */}
          {activeTab === "properties" && (
            <div className="bg-white rounded-3xl border border-black/5 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-black/5 flex items-center justify-between">
                <h2 className="text-base font-bold text-forest-green">All Platform Stays</h2>
                <span className="text-xs text-slate-muted font-medium">{properties.length} Total</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted-sage/30 text-slate-muted font-bold uppercase border-b border-black/5">
                    <tr>
                      <th className="py-3 px-5">Property</th>
                      <th className="py-3 px-5">Host Organization</th>
                      <th className="py-3 px-5">Destination</th>
                      <th className="py-3 px-5">Status</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {properties.map((p) => (
                      <tr key={p.id} className="hover:bg-warm-ivory/50 transition">
                        <td className="py-3.5 px-5">
                          <Link href={`/stays/${p.slug}`} className="font-bold text-forest-green hover:underline">
                            {p.name}
                          </Link>
                          <div className="text-[10px] text-slate-muted">{p.categoryName}</div>
                        </td>
                        <td className="py-3.5 px-5 font-medium text-charcoal">{p.organizationName}</td>
                        <td className="py-3.5 px-5 font-medium text-charcoal">{p.destinationName}</td>
                        <td className="py-3.5 px-5">
                          <span
                            className={`px-2.5 py-1 rounded-full font-bold text-[10px] uppercase ${
                              p.status === "Approved"
                                ? "bg-emerald-100 text-emerald-800"
                                : p.status === "Suspended"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right space-x-1.5">
                          {p.status !== "Approved" && (
                            <button
                              onClick={() => handleModeration(p.id, "Approved")}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition"
                            >
                              Approve
                            </button>
                          )}
                          {p.status !== "Suspended" && (
                            <button
                              onClick={() => handleModeration(p.id, "Suspended")}
                              className="px-2.5 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-bold transition"
                            >
                              Suspend
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: USERS MANAGEMENT */}
          {activeTab === "users" && (
            <div className="bg-white rounded-3xl border border-black/5 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-black/5 flex items-center justify-between">
                <h2 className="text-base font-bold text-forest-green">Registered Platform Users</h2>
                <span className="text-xs text-slate-muted font-medium">{usersList.length} Accounts</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted-sage/30 text-slate-muted font-bold uppercase border-b border-black/5">
                    <tr>
                      <th className="py-3 px-5">User</th>
                      <th className="py-3 px-5">Role</th>
                      <th className="py-3 px-5 text-center">Bookings</th>
                      <th className="py-3 px-5 text-center">Language</th>
                      <th className="py-3 px-5 text-right">Change Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {usersList.map((u) => (
                      <tr key={u.id} className="hover:bg-warm-ivory/50 transition">
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-forest-green">{u.fullName}</div>
                          <div className="text-[10px] text-slate-muted">{u.email}</div>
                        </td>
                        <td className="py-3.5 px-5">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              u.role === "PlatformAdmin"
                                ? "bg-purple-100 text-purple-800"
                                : u.role === "OrgMember"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-center font-bold">{u.bookingsCount}</td>
                        <td className="py-3.5 px-5 text-center uppercase font-medium">{u.preferredLanguage}</td>
                        <td className="py-3.5 px-5 text-right">
                          <select
                            value={u.role}
                            onChange={(e) => handleUserRoleChange(u.id, e.target.value)}
                            className="border border-black/10 rounded-lg px-2 py-1 text-xs bg-warm-ivory"
                          >
                            <option value="Customer">Customer</option>
                            <option value="OrgMember">OrgMember</option>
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

          {/* TAB 4: ORGANIZATIONS */}
          {activeTab === "organizations" && (
            <div className="bg-white rounded-3xl border border-black/5 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-black/5 flex items-center justify-between">
                <h2 className="text-base font-bold text-forest-green">Accommodation Organizations</h2>
                <span className="text-xs text-slate-muted font-medium">{organizations.length} Businesses</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted-sage/30 text-slate-muted font-bold uppercase border-b border-black/5">
                    <tr>
                      <th className="py-3 px-5">Organization</th>
                      <th className="py-3 px-5">Contact</th>
                      <th className="py-3 px-5 text-center">Listings</th>
                      <th className="py-3 px-5 text-center">Staff Members</th>
                      <th className="py-3 px-5 text-right">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {organizations.map((org) => (
                      <tr key={org.id} className="hover:bg-warm-ivory/50 transition">
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-forest-green">{org.name}</div>
                          {org.taxId && <div className="text-[10px] text-slate-muted">GST: {org.taxId}</div>}
                        </td>
                        <td className="py-3.5 px-5">
                          <div>{org.contactEmail}</div>
                          <div className="text-[10px] text-slate-muted">{org.contactPhone}</div>
                        </td>
                        <td className="py-3.5 px-5 text-center font-bold">{org.propertiesCount}</td>
                        <td className="py-3.5 px-5 text-center font-bold">{org.membersCount}</td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            onClick={() => handleToggleOrgVerification(org.id)}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                              org.isVerified
                                ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                : "bg-black/5 text-slate-muted hover:bg-black/10"
                            }`}
                          >
                            {org.isVerified ? "✓ Verified" : "Unverified"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: BOOKINGS */}
          {activeTab === "bookings" && (
            <div className="bg-white rounded-3xl border border-black/5 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-black/5 flex items-center justify-between">
                <h2 className="text-base font-bold text-forest-green">Platform Bookings Stream</h2>
                <span className="text-xs text-slate-muted font-medium">{bookingsList.length} Recent</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted-sage/30 text-slate-muted font-bold uppercase border-b border-black/5">
                    <tr>
                      <th className="py-3 px-5">Ref #</th>
                      <th className="py-3 px-5">Stay & Host</th>
                      <th className="py-3 px-5">Guest</th>
                      <th className="py-3 px-5">Dates</th>
                      <th className="py-3 px-5 text-center">Amount</th>
                      <th className="py-3 px-5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {bookingsList.map((b) => (
                      <tr key={b.id} className="hover:bg-warm-ivory/50 transition">
                        <td className="py-3.5 px-5 font-mono font-bold text-forest-green">{b.bookingReference}</td>
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-charcoal">{b.propertyName}</div>
                          <div className="text-[10px] text-slate-muted">{b.organizationName}</div>
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="font-bold">{b.guestName}</div>
                          <div className="text-[10px] text-slate-muted">{b.guestEmail}</div>
                        </td>
                        <td className="py-3.5 px-5 text-slate-muted">
                          {b.checkInDate} → {b.checkOutDate}
                        </td>
                        <td className="py-3.5 px-5 text-center font-bold text-forest-green">
                          {formatPrice(b.totalAmount)}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                              b.status === "Confirmed"
                                ? "bg-emerald-100 text-emerald-800"
                                : b.status === "Completed"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: REVIEWS */}
          {activeTab === "reviews" && (
            <div className="bg-white rounded-3xl border border-black/5 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-black/5 flex items-center justify-between">
                <h2 className="text-base font-bold text-forest-green">Guest Reviews Moderation</h2>
                <span className="text-xs text-slate-muted font-medium">{reviewsList.length} Reviews</span>
              </div>

              <div className="divide-y divide-black/5">
                {reviewsList.map((r) => (
                  <div key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-forest-green">{r.propertyName}</span>
                        <div className="flex items-center text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span className="text-xs font-bold ml-1">{r.rating}/5</span>
                        </div>
                      </div>
                      <p className="text-xs text-charcoal italic">&ldquo;{r.comment}&rdquo;</p>
                      <span className="text-[10px] text-slate-muted block">
                        By {r.customerName} on {new Date(r.createdAtUtc).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === "Approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {r.status}
                      </span>
                      {r.status !== "Approved" && (
                        <button
                          onClick={() => handleReviewModeration(r.id, "Approved")}
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                      )}
                      {r.status !== "Rejected" && (
                        <button
                          onClick={() => handleReviewModeration(r.id, "Rejected")}
                          className="px-3 py-1 rounded-lg border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: DESTINATIONS */}
          {activeTab === "destinations" && (
            <div className="bg-white p-6 rounded-3xl border border-black/5 shadow-xs space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-serif font-bold text-forest-green">Karnataka Geographic Expansion</h2>
                  <p className="text-xs text-slate-muted">
                    Hierarchical structure: Country (India) → State (Karnataka) → District → Taluk → Destination.
                  </p>
                </div>
                <button
                  onClick={() => setIsAddDestOpen(true)}
                  className="px-4 py-2 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-green/90"
                >
                  + Add Destination
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { name: "Joida", district: "Uttara Kannada", tag: "Initial Launch Hub" },
                  { name: "Dandeli", district: "Uttara Kannada", tag: "Adventure & Rafting" },
                  { name: "Gokarna", district: "Uttara Kannada", tag: "Coastal Cliffs" },
                  { name: "Karwar", district: "Uttara Kannada", tag: "Island Retreats" },
                ].map((d, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-warm-ivory border border-black/5 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-emerald-800">{d.tag}</span>
                    <h3 className="text-base font-bold text-forest-green">{d.name}</h3>
                    <p className="text-xs text-slate-muted">{d.district}, Karnataka</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: AUDIT LOGS */}
          {activeTab === "audit" && (
            <div className="bg-white rounded-3xl border border-black/5 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-black/5">
                <h2 className="text-base font-bold text-forest-green">System Audit Trail</h2>
                <p className="text-xs text-slate-muted">Immutable log of security, authorization, and administrative events.</p>
              </div>

              <div className="divide-y divide-black/5">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-4 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-forest-green">{log.action}</span>
                      <span className="text-slate-muted ml-2">on {log.entityName} #{log.entityId}</span>
                      <div className="text-[11px] text-charcoal mt-0.5">{log.details}</div>
                    </div>
                    <span className="text-slate-muted text-[10px]">
                      {new Date(log.timestampUtc).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal: Add Destination */}
      {isAddDestOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-black/5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-black/5">
              <h3 className="text-lg font-serif font-bold text-forest-green">Add New Karnataka Destination</h3>
              <button onClick={() => setIsAddDestOpen(false)} className="p-1 rounded-full text-slate-muted hover:bg-black/5">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDestination} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Destination Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Yellapur, Sirsi, Kumta, Sakleshpur"
                  value={destName}
                  onChange={(e) => setDestName(e.target.value)}
                  className="w-full border border-black/10 rounded-2xl p-2.5 text-xs bg-warm-ivory"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">District</label>
                  <input
                    type="text"
                    required
                    value={destDistrict}
                    onChange={(e) => setDestDistrict(e.target.value)}
                    className="w-full border border-black/10 rounded-2xl p-2.5 text-xs bg-warm-ivory"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={destState}
                    onChange={(e) => setDestState(e.target.value)}
                    className="w-full border border-black/10 rounded-2xl p-2.5 text-xs bg-warm-ivory"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Short Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Highlights, topography, and travel character..."
                  value={destDesc}
                  onChange={(e) => setDestDesc(e.target.value)}
                  className="w-full border border-black/10 rounded-2xl p-2.5 text-xs bg-warm-ivory"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddDestOpen(false)}
                  className="px-4 py-2 border border-black/10 rounded-full text-xs font-semibold text-charcoal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingDest}
                  className="px-5 py-2 bg-forest-green text-white rounded-full text-xs font-bold hover:bg-forest-green/90 transition shadow-sm"
                >
                  {isCreatingDest ? "Saving..." : "Create Destination"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
