import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Activity,
  BarChart3,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Home,
  Lock,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react-native";
import { Theme } from "../src/constants/theme";
import { useAuth } from "../src/context/AuthContext";
import { useLanguage } from "../src/context/LanguageContext";
import { useResponsiveLayout } from "../src/components/ResponsiveWrap";
import { BreakdownBarList, ChartBucket, RevenueTrendChart } from "../src/components/PortalCharts";
import { ResortEditorModal } from "../src/components/ResortEditorModal";
import { showAlert, showConfirm } from "../src/lib/crossAlert";
import { Category, Destination } from "../src/types";
import {
  AdminAuditLogItem,
  AdminBookingItem,
  AdminCacheStats,
  AdminDashboardStats,
  AdminOrgItem,
  AdminPropertyItem,
  AdminReviewItem,
  AdminUserItem,
  CreateAdminOwnerResponse,
  addAdminDestination,
  createAdminOwnerAccount,
  deleteAdminDestination,
  deleteAdminProperty,
  deleteAdminReview,
  deleteAdminUser,
  getAdminAuditLogs,
  getAdminBackupSnapshot,
  getAdminBookings,
  getAdminCacheStats,
  getAdminDashboard,
  getAdminOrganizations,
  getAdminProperties,
  getAdminReviews,
  getAdminUsers,
  getCategories,
  getDestinations,
  moderateAdminProperty,
  moderateAdminReview,
  resetAdminUserPassword,
  toggleAdminOrgVerification,
  toggleAdminPropertyFeatured,
  updateAdminBookingStatus,
  updateAdminUserRole,
} from "../src/lib/api";

type AdminTab =
  | "overview"
  | "properties"
  | "destinations"
  | "bookings"
  | "organizations"
  | "users"
  | "reviews"
  | "logs";

export default function SuperAdminScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isLoading: authLoading, logout } = useAuth();
  const { formatPrice, formatNumber } = useLanguage();
  const { containerStyle } = useResponsiveLayout();

  const isAdmin = Boolean(
    user && (user.role === "PlatformAdmin" || (user.role as string) === "Admin")
  );

  const [tab, setTab] = useState<AdminTab>("overview");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [properties, setProperties] = useState<AdminPropertyItem[]>([]);
  const [bookings, setBookings] = useState<AdminBookingItem[]>([]);
  const [orgs, setOrgs] = useState<AdminOrgItem[]>([]);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [logs, setLogs] = useState<AdminAuditLogItem[]>([]);
  const [cacheStats, setCacheStats] = useState<AdminCacheStats | null>(null);
  const [exportingBackup, setExportingBackup] = useState(false);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPropId, setEditingPropId] = useState<string | null>(null);
  const [newHubName, setNewHubName] = useState("");
  const [newHubDistrict, setNewHubDistrict] = useState("Uttara Kannada");
  const [newHubDesc, setNewHubDesc] = useState("");
  const [addingHub, setAddingHub] = useState(false);

  // Create Resort Owner Login state
  const [ownerName, setOwnerName] = useState("");
  const [ownerOrgName, setOwnerOrgName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerAssignPropId, setOwnerAssignPropId] = useState("");
  const [creatingOwner, setCreatingOwner] = useState(false);
  const [createdOwnerCreds, setCreatedOwnerCreds] = useState<{
    email: string;
    password: string;
    orgName: string;
    assignedPropertyName?: string | null;
  } | null>(null);
  const [resetUserTarget, setResetUserTarget] = useState<AdminUserItem | null>(null);
  const [resetUserNewPass, setResetUserNewPass] = useState("");
  const [resettingUserPass, setResettingUserPass] = useState(false);
  const [issuedCredsMap, setIssuedCredsMap] = useState<Record<string, string>>({});
  const [revealedOrgIds, setRevealedOrgIds] = useState<Record<string, boolean>>({});

  const ADMIN_OWNER_CREDS_KEY = "sahyora_admin_issued_owner_creds_v1";

  useEffect(() => {
    AsyncStorage.getItem(ADMIN_OWNER_CREDS_KEY)
      .then((raw) => {
        if (raw) {
          setIssuedCredsMap(JSON.parse(raw) as Record<string, string>);
        }
      })
      .catch(() => {});
  }, []);

  const persistIssuedPassword = useCallback((emailKey: string, pwd: string) => {
    const cleanKey = emailKey.trim().toLowerCase();
    if (!cleanKey || !pwd) return;
    setIssuedCredsMap((prev) => {
      const next = { ...prev, [cleanKey]: pwd };
      void AsyncStorage.setItem(ADMIN_OWNER_CREDS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const loadAll = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoadError(null);
    try {
      const [s, p, b, o, u, r, l, d, c, cs] = await Promise.all([
        getAdminDashboard(),
        getAdminProperties(),
        getAdminBookings(),
        getAdminOrganizations(),
        getAdminUsers(),
        getAdminReviews(),
        getAdminAuditLogs(50),
        getDestinations(),
        getCategories(),
        getAdminCacheStats().catch(() => null),
      ]);
      setStats(s);
      setProperties(p);
      setBookings(b);
      setOrgs(o);
      setUsers(u);
      setReviews(r);
      setLogs(l);
      setDestinations(d);
      setCategories(c);
      setCacheStats(cs);
    } catch (err: any) {
      setLoadError(err?.message || "Failed to load Super Admin data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading) {
      void loadAll();
    }
  }, [authLoading, loadAll]);

  const query = search.trim().toLowerCase();

  const monthlyRevenueBuckets = useMemo<ChartBucket[]>(() => {
    const map = new Map<string, ChartBucket>();
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
      const label = dt.toLocaleString("en-US", { month: "short" });
      map.set(key, { label, revenue: 0, count: 0 });
    }
    for (const b of bookings) {
      if (b.status === "Cancelled") continue;
      const dt = new Date(b.createdAtUtc || b.checkInDate);
      if (Number.isNaN(dt.getTime())) continue;
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
      const existing = map.get(key);
      if (existing) {
        existing.revenue += Number(b.totalAmount || 0);
        existing.count += 1;
      }
    }
    return Array.from(map.values());
  }, [bookings]);

  const destinationShare = useMemo(() => {
    const palette = ["#173D32", "#0D9488", "#10B981", "#D97706", "#2563EB", "#7C3AED"];
    const counts = new Map<string, number>();
    for (const p of properties) {
      const dest = p.destinationName || "Other";
      counts.set(dest, (counts.get(dest) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([label, value], idx) => ({
        label,
        value,
        subtitle: "resorts",
        color: palette[idx % palette.length],
      }));
  }, [properties]);

  const bookingStatusBreakdown = useMemo(() => {
    const confirmed = bookings.filter(
      (b) => b.status === "Confirmed" || b.status === "CheckedIn" || b.status === "Completed"
    );
    const pending = bookings.filter((b) => b.status === "PendingPayment");
    const cancelled = bookings.filter((b) => b.status === "Cancelled");
    return [
      {
        label: "Confirmed & Completed",
        value: confirmed.reduce((s, b) => s + Number(b.totalAmount || 0), 0),
        subtitle: `${confirmed.length} bookings`,
        color: "#173D32",
      },
      {
        label: "Pending Payment",
        value: pending.reduce((s, b) => s + Number(b.totalAmount || 0), 0),
        subtitle: `${pending.length} bookings`,
        color: "#D97706",
      },
      {
        label: "Cancelled",
        value: cancelled.reduce((s, b) => s + Number(b.totalAmount || 0), 0),
        subtitle: `${cancelled.length} bookings`,
        color: "#DC2626",
      },
    ];
  }, [bookings]);

  const filteredProperties = useMemo(
    () =>
      !query
        ? properties
        : properties.filter(
            (p) =>
              p.name.toLowerCase().includes(query) ||
              p.destinationName.toLowerCase().includes(query) ||
              p.organizationName.toLowerCase().includes(query) ||
              p.status.toLowerCase().includes(query)
          ),
    [properties, query]
  );

  const filteredBookings = useMemo(
    () =>
      !query
        ? bookings
        : bookings.filter(
            (b) =>
              b.bookingReference.toLowerCase().includes(query) ||
              b.propertyName.toLowerCase().includes(query) ||
              (b.guestName || "").toLowerCase().includes(query) ||
              (b.guestEmail || "").toLowerCase().includes(query)
          ),
    [bookings, query]
  );

  const filteredUsers = useMemo(
    () =>
      !query
        ? users
        : users.filter(
            (u) =>
              u.fullName.toLowerCase().includes(query) ||
              u.email.toLowerCase().includes(query) ||
              u.role.toLowerCase().includes(query)
          ),
    [users, query]
  );

  const filteredReviews = useMemo(
    () =>
      !query
        ? reviews
        : reviews.filter(
            (r) =>
              r.propertyName.toLowerCase().includes(query) ||
              r.customerName.toLowerCase().includes(query) ||
              r.comment.toLowerCase().includes(query) ||
              r.status.toLowerCase().includes(query)
          ),
    [reviews, query]
  );

  const runAction = async (id: string, fn: () => Promise<any>) => {
    setBusyId(id);
    try {
      await fn();
      await loadAll();
    } catch (err: any) {
      showAlert("Action Failed", err?.message || "Could not update record.");
    } finally {
      setBusyId(null);
    }
  };

  const renderReviewCard = (r: AdminReviewItem) => (
    <View key={r.id} style={styles.itemCard}>
      <View style={styles.itemTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.itemTitle}>
            {r.propertyName} · {r.rating}/5 ★
          </Text>
          <Text style={styles.itemSub}>
            By {r.customerName} · {new Date(r.createdAtUtc).toLocaleDateString()}: &ldquo;{r.comment}&rdquo;
          </Text>
        </View>
        <View style={[styles.statusBadge, r.status === "Approved" ? styles.badgeGreen : styles.badgeAmber]}>
          <Text style={styles.statusText}>{r.status}</Text>
        </View>
      </View>
      <View style={styles.actionRow}>
        <Pressable
          disabled={busyId === r.id}
          onPress={() => void runAction(r.id, () => moderateAdminReview(r.id, "Approved"))}
          style={styles.approveBtn}
        >
          <Text style={styles.approveBtnText}>Approve</Text>
        </Pressable>
        <Pressable
          disabled={busyId === r.id}
          onPress={() => void runAction(r.id, () => moderateAdminReview(r.id, "Hidden"))}
          style={styles.outlineBtn}
        >
          <Text style={styles.outlineBtnText}>Hide</Text>
        </Pressable>
        <Pressable
          disabled={busyId === r.id}
          onPress={() =>
            showConfirm(
              "Delete Review",
              `Permanently delete ${r.customerName}'s review for "${r.propertyName}"?`,
              () => void runAction(r.id, () => deleteAdminReview(r.id)),
              "Delete"
            )
          }
          style={styles.dangerBtn}
        >
          <Trash2 size={13} color={Theme.colors.danger} />
          <Text style={styles.dangerBtnText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );

  if (authLoading) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
        <Text style={styles.mutedText}>Verifying Super Admin access...</Text>
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.centerScreen}>
        <View style={styles.lockBox}>
          <Lock size={34} color={Theme.colors.forestDeep} />
          <Text style={styles.lockTitle}>Super Admin Only</Text>
          <Text style={styles.mutedText}>
            This command center is private to Karavali Go Platform Administrators and is hidden from traveler accounts.
          </Text>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
            <Pressable onPress={() => router.replace("/auth")} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Admin Sign In</Text>
            </Pressable>
            <Pressable onPress={() => router.replace("/(tabs)")} style={styles.outlineBtn}>
              <Text style={styles.outlineBtnText}>Traveler Home</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 42 + insets.bottom }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadAll();
            }}
          />
        }
      >
        {/* Dedicated Standalone Super Admin Header (No Traveler UI Mixing) */}
        <View style={styles.hero}>
          <View style={[containerStyle, styles.heroInner]}>
            <View style={{ flexGrow: 1, flexShrink: 1, minWidth: 240, maxWidth: "100%" }}>
              <View style={styles.badge}>
                <ShieldCheck size={13} color={Theme.colors.mintFresh} />
                <Text style={styles.badgeText}>KARAVALI GO · SUPER ADMIN PORTAL (PRIVATE)</Text>
              </View>
              <Text style={styles.heroTitle}>Executive Platform Command Center</Text>
              <Text style={styles.heroSub}>
                Signed in as {user?.fullName} ({user?.email})
              </Text>
            </View>

            <View style={styles.heroActions}>
              <Pressable
                onPress={() => {
                  setEditingPropId(null);
                  setEditorOpen(true);
                }}
                style={styles.heroBtn}
              >
                <Plus size={14} color={Theme.colors.forestDeep} />
                <Text style={styles.heroBtnText}>Add Resort</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setRefreshing(true);
                  void loadAll();
                }}
                style={styles.heroOutlineBtn}
              >
                <RefreshCw size={14} color={Theme.colors.white} />
                <Text style={styles.heroOutlineBtnText}>Refresh</Text>
              </Pressable>
              <Pressable onPress={() => router.push("/(tabs)")} style={styles.heroOutlineBtn}>
                <Home size={14} color={Theme.colors.white} />
                <Text style={styles.heroOutlineBtnText}>Storefront</Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  await logout();
                  router.replace("/auth");
                }}
                style={[styles.heroOutlineBtn, { borderColor: "rgba(255,140,140,0.45)" }]}
              >
                <LogOut size={14} color="#FCA5A5" />
                <Text style={[styles.heroOutlineBtnText, { color: "#FCA5A5" }]}>Sign Out</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={[containerStyle, { paddingHorizontal: 16, paddingTop: 16, gap: 16 }]}>
          {loadError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{loadError}</Text>
            </View>
          )}

          {/* Top Executive KPI Cards */}
          {stats && (
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Total Collected (GMV)</Text>
                <Text style={styles.statVal}>
                  {formatPrice(Number(stats.platformGrossBookingValue || 0))}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Platform Money (Your Fee)</Text>
                <Text style={styles.statVal}>
                  {formatPrice(Number(stats.platformFeeRevenue ?? 0))}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Resort Owner Payouts</Text>
                <Text style={styles.statVal}>
                  {formatPrice(
                    Number(
                      stats.resortOwnerPayouts ??
                        Math.max(
                          0,
                          Number(stats.platformGrossBookingValue || 0) -
                            Number(stats.platformFeeRevenue ?? 0)
                        )
                    )
                  )}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Resorts</Text>
                <Text style={styles.statVal}>{formatNumber(stats.totalProperties || 0)}</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Bookings</Text>
                <Text style={styles.statVal}>{formatNumber(stats.totalBookings || 0)}</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Host Orgs</Text>
                <Text style={styles.statVal}>{formatNumber(stats.totalOrganizations || 0)}</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Total Users</Text>
                <Text style={styles.statVal}>{formatNumber(stats.totalUsers || 0)}</Text>
              </View>
            </View>
          )}

          {/* Navigation Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
            {(
              [
                { key: "overview", label: "Revenue & Charts", icon: BarChart3 },
                { key: "properties", label: `Resorts (${properties.length})`, icon: Building2 },
                { key: "destinations", label: `Hubs (${destinations.length})`, icon: MapPin },
                { key: "bookings", label: `Bookings (${bookings.length})`, icon: CalendarCheck },
                { key: "organizations", label: `Owners & Orgs (${orgs.length})`, icon: ShieldCheck },
                { key: "users", label: `Users (${users.length})`, icon: Users },
                { key: "reviews", label: `Reviews (${reviews.length})`, icon: Star },
                { key: "logs", label: `Audit Logs (${logs.length})`, icon: Activity },
              ] as const
            ).map((item) => {
              const IconComp = item.icon;
              const active = tab === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setTab(item.key)}
                  style={[styles.tabPill, active && styles.tabPillActive]}
                >
                  <IconComp
                    size={14}
                    color={active ? Theme.colors.mintFresh : Theme.colors.forestDeep}
                  />
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {tab !== "overview" && (
            <View style={styles.searchBar}>
              <Search size={16} color={Theme.colors.slateMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search resorts, bookings, hosts, or users..."
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.searchInput}
              />
            </View>
          )}

          {loading ? (
            <View style={{ paddingVertical: 40, alignItems: "center" }}>
              <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {tab === "overview" && (
                <>
                  <RevenueTrendChart
                    title="Platform Monthly Revenue Trend"
                    subtitle="Last 6 months gross booking value across all Karavali Go sanctuaries"
                    data={monthlyRevenueBuckets}
                    formatPrice={formatPrice}
                  />

                  <BreakdownBarList
                    title="Booking & Payment Status Breakdown"
                    items={bookingStatusBreakdown}
                    valueFormatter={formatPrice}
                  />

                  <BreakdownBarList
                    title="Resorts by Destination Hub"
                    items={destinationShare}
                  />

                  <View style={[styles.itemCard, { gap: 10 }]}>
                    <View style={styles.toolbarRow}>
                      <Text style={styles.lockTitle}>Recent Guest Reviews ({reviews.length})</Text>
                      <Pressable onPress={() => setTab("reviews")} style={styles.outlineBtn}>
                        <Text style={styles.outlineBtnText}>View All Reviews</Text>
                      </Pressable>
                    </View>
                    {reviews.length === 0 ? (
                      <Text style={styles.itemSub}>No guest reviews submitted yet.</Text>
                    ) : (
                      reviews.slice(0, 5).map(renderReviewCard)
                    )}
                  </View>
                </>
              )}

              {tab === "properties" && (
                <>
                  <View style={styles.toolbarRow}>
                    <Text style={styles.sectionHint}>
                      Add new resorts, upload real property photos, or moderate existing stays.
                    </Text>
                    <Pressable
                      onPress={() => {
                        setEditingPropId(null);
                        setEditorOpen(true);
                      }}
                      style={styles.approveBtn}
                    >
                      <Plus size={13} color={Theme.colors.white} />
                      <Text style={styles.approveBtnText}>Add New Resort</Text>
                    </Pressable>
                  </View>

                  {filteredProperties.map((p) => (
                    <View key={p.id} style={styles.itemCard}>
                      <View style={styles.itemTop}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{p.name}</Text>
                          <Text style={styles.itemSub}>
                            {p.destinationName} · {p.categoryName} · Host: {p.organizationName}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.statusBadge,
                            p.status === "Approved"
                              ? styles.badgeGreen
                              : p.status === "Suspended"
                              ? styles.badgeRed
                              : styles.badgeAmber,
                          ]}
                        >
                          <Text style={styles.statusText}>{p.status}</Text>
                        </View>
                      </View>

                      <View style={styles.actionRow}>
                        <Pressable
                          onPress={() => {
                            setEditingPropId(p.id);
                            setEditorOpen(true);
                          }}
                          style={styles.approveBtn}
                        >
                          <Pencil size={12} color={Theme.colors.white} />
                          <Text style={styles.approveBtnText}>Edit Details &amp; Photos</Text>
                        </Pressable>

                        <Pressable
                          disabled={busyId === p.id}
                          onPress={() =>
                            void runAction(p.id, () => moderateAdminProperty(p.id, "Approved"))
                          }
                          style={styles.outlineBtn}
                        >
                          <CheckCircle2 size={13} color={Theme.colors.forestDeep} />
                          <Text style={styles.outlineBtnText}>Approve</Text>
                        </Pressable>

                        <Pressable
                          disabled={busyId === p.id}
                          onPress={() =>
                            void runAction(p.id, () =>
                              moderateAdminProperty(p.id, "Suspended", "Suspended by Super Admin")
                            )
                          }
                          style={styles.dangerBtn}
                        >
                          <XCircle size={13} color={Theme.colors.danger} />
                          <Text style={styles.dangerBtnText}>Suspend</Text>
                        </Pressable>

                        <Pressable
                          disabled={busyId === p.id}
                          onPress={() =>
                            void runAction(p.id, () => toggleAdminPropertyFeatured(p.id))
                          }
                          style={[styles.outlineBtn, p.isFeatured && styles.featuredActive]}
                        >
                          <Star
                            size={13}
                            color={Theme.colors.forestDeep}
                            fill={p.isFeatured ? Theme.colors.amberGold : "transparent"}
                          />
                          <Text style={styles.outlineBtnText}>
                            {p.isFeatured ? "Featured" : "Feature"}
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() =>
                            router.push({ pathname: "/stay/[slug]", params: { slug: p.slug } })
                          }
                          style={styles.outlineBtn}
                        >
                          <ExternalLink size={13} color={Theme.colors.forestDeep} />
                          <Text style={styles.outlineBtnText}>View</Text>
                        </Pressable>

                        <Pressable
                          disabled={busyId === p.id}
                          onPress={() =>
                            showConfirm(
                              "Delete Resort",
                              `Delete "${p.name}"? This removes the resort along with its rooms, photos, and any linked bookings.`,
                              () => void runAction(p.id, () => deleteAdminProperty(p.id, true)),
                              "Delete"
                            )
                          }
                          style={styles.dangerBtn}
                        >
                          <Trash2 size={13} color={Theme.colors.danger} />
                          <Text style={styles.dangerBtnText}>Delete</Text>
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </>
              )}

              {tab === "destinations" && (
                <>
                  <View style={styles.itemCard}>
                    <Text style={styles.itemTitle}>Add New Destination Hub</Text>
                    <Text style={styles.itemSub}>
                      Add new towns or sanctuary hubs (e.g. Sirsi, Kumta, Yellapur) for resorts.
                    </Text>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                      <TextInput
                        value={newHubName}
                        onChangeText={setNewHubName}
                        placeholder="Hub Name (e.g. Sirsi)"
                        placeholderTextColor={Theme.colors.slateMuted}
                        style={[styles.searchBar, { flex: 1, minWidth: 160 }]}
                      />
                      <TextInput
                        value={newHubDistrict}
                        onChangeText={setNewHubDistrict}
                        placeholder="District (Uttara Kannada)"
                        placeholderTextColor={Theme.colors.slateMuted}
                        style={[styles.searchBar, { flex: 1, minWidth: 160 }]}
                      />
                    </View>
                    <TextInput
                      value={newHubDesc}
                      onChangeText={setNewHubDesc}
                      placeholder="Short description..."
                      placeholderTextColor={Theme.colors.slateMuted}
                      style={styles.searchBar}
                    />
                    <Pressable
                      disabled={addingHub}
                      onPress={async () => {
                        if (!newHubName.trim()) {
                          showAlert("Required", "Please enter a Destination Hub name.");
                          return;
                        }
                        setAddingHub(true);
                        try {
                          await addAdminDestination({
                            name: newHubName.trim(),
                            district: newHubDistrict.trim() || "Uttara Kannada",
                            state: "Karnataka",
                            description: newHubDesc.trim() || `${newHubName.trim()} nature stays.`,
                          });
                          setNewHubName("");
                          setNewHubDesc("");
                          await loadAll();
                        } catch (err: any) {
                          showAlert("Failed", err?.message || "Could not add destination hub.");
                        } finally {
                          setAddingHub(false);
                        }
                      }}
                      style={[styles.approveBtn, { alignSelf: "flex-start" }]}
                    >
                      <Plus size={13} color={Theme.colors.white} />
                      <Text style={styles.approveBtnText}>
                        {addingHub ? "Adding..." : "Add Destination Hub"}
                      </Text>
                    </Pressable>
                  </View>

                  {destinations.map((d) => (
                    <View key={d.id} style={styles.itemCard}>
                      <View style={styles.itemTop}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>
                            {d.name} ({d.district}, {d.state})
                          </Text>
                          <Text style={styles.itemSub}>
                            Slug: {d.slug} · {d.propertiesCount} properties
                          </Text>
                        </View>
                        <Pressable
                          disabled={busyId === d.id}
                          onPress={() => {
                            const hasProps = d.propertiesCount > 0;
                            showConfirm(
                              "Remove Destination Hub",
                              hasProps
                                ? `"${d.name}" has ${d.propertiesCount} resort(s). Remove "${d.name}" AND all linked resorts/bookings?`
                                : `Remove destination hub "${d.name}"?`,
                              () => void runAction(d.id, () => deleteAdminDestination(d.id, hasProps)),
                              "Remove"
                            );
                          }}
                          style={styles.dangerBtn}
                        >
                          <Trash2 size={13} color={Theme.colors.danger} />
                          <Text style={styles.dangerBtnText}>Remove</Text>
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </>
              )}

              {tab === "bookings" &&
                filteredBookings.map((b) => (
                  <View key={b.id} style={styles.itemCard}>
                    <View style={styles.itemTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle}>
                          {b.bookingReference} · {b.propertyName}
                        </Text>
                        <Text style={styles.itemSub}>
                          Host: {b.organizationName} · Guest: {b.guestName} ({b.guestEmail})
                        </Text>
                        <Text style={styles.priceLine}>
                          {b.checkInDate} → {b.checkOutDate} · Guest Paid: {formatPrice(b.totalAmount)} · Resort Share:{" "}
                          {formatPrice(
                            Number(
                              b.ownerPayoutAmount ??
                                Math.max(0, Number(b.totalAmount || 0) - Number(b.feesAmount || 0))
                            )
                          )}{" "}
                          · Platform Fee: {formatPrice(Number(b.feesAmount || 0))} · Payment:{" "}
                          {b.paymentStatus || "Pending"}
                        </Text>
                      </View>
                      <View style={[styles.statusBadge, styles.badgeGreen]}>
                        <Text style={styles.statusText}>{b.status}</Text>
                      </View>
                    </View>
                    <View style={styles.actionRow}>
                      {["Confirmed", "CheckedIn", "Completed", "Cancelled"].map((st) => (
                        <Pressable
                          key={st}
                          disabled={busyId === b.id || b.status === st}
                          onPress={() =>
                            void runAction(b.id, () => updateAdminBookingStatus(b.id, st))
                          }
                          style={[styles.outlineBtn, b.status === st && { opacity: 0.45 }]}
                        >
                          <Text style={styles.outlineBtnText}>{st}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                ))}

              {tab === "organizations" && (
                <>
                  <View style={styles.itemCard}>
                    <Text style={styles.itemTitle}>Create Resort Owner Login Credentials</Text>
                    <Text style={styles.itemSub}>
                      Give each resort owner their own isolated login. When they sign in on the same /auth page, their private Resort Owner Portal opens automatically — showing only their resorts, bookings, guest details, payments, and revenue.
                    </Text>

                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                      <TextInput
                        value={ownerName}
                        onChangeText={setOwnerName}
                        placeholder="Owner Full Name (e.g. Ramesh Kulkarni)"
                        placeholderTextColor={Theme.colors.slateMuted}
                        style={[styles.searchBar, { flex: 1, minWidth: 180 }]}
                      />
                      <TextInput
                        value={ownerOrgName}
                        onChangeText={setOwnerOrgName}
                        placeholder="Resort / Host Name (e.g. Kali River Eco Stay)"
                        placeholderTextColor={Theme.colors.slateMuted}
                        style={[styles.searchBar, { flex: 1, minWidth: 180 }]}
                      />
                    </View>

                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                      <TextInput
                        value={ownerEmail}
                        onChangeText={setOwnerEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholder="Owner Login Email (e.g. owner@resort.in)"
                        placeholderTextColor={Theme.colors.slateMuted}
                        style={[styles.searchBar, { flex: 1, minWidth: 180 }]}
                      />
                      <TextInput
                        value={ownerPhone}
                        onChangeText={setOwnerPhone}
                        keyboardType="phone-pad"
                        placeholder="Phone (Optional)"
                        placeholderTextColor={Theme.colors.slateMuted}
                        style={[styles.searchBar, { flex: 1, minWidth: 150 }]}
                      />
                    </View>

                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                      <TextInput
                        value={ownerPassword}
                        onChangeText={setOwnerPassword}
                        autoCapitalize="none"
                        placeholder="Login Password (min 8 chars)"
                        placeholderTextColor={Theme.colors.slateMuted}
                        style={[styles.searchBar, { flex: 1, minWidth: 180 }]}
                      />
                      <Pressable
                        onPress={() =>
                          setOwnerPassword(`Owner@${Math.floor(1000 + Math.random() * 9000)}`)
                        }
                        style={styles.outlineBtn}
                      >
                        <Text style={styles.outlineBtnText}>Generate Password</Text>
                      </Pressable>
                    </View>

                    {properties.length > 0 && (
                      <View style={{ gap: 6 }}>
                        <Text style={[styles.itemSub, { fontWeight: "700" }]}>
                          Optional: Assign an existing resort to this owner exclusively
                        </Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                          <Pressable
                            onPress={() => setOwnerAssignPropId("")}
                            style={[styles.outlineBtn, !ownerAssignPropId && styles.featuredActive]}
                          >
                            <Text style={styles.outlineBtnText}>Owner adds their own resort</Text>
                          </Pressable>
                          {properties.slice(0, 20).map((p) => (
                            <Pressable
                              key={p.id}
                              onPress={() => setOwnerAssignPropId(p.id)}
                              style={[
                                styles.outlineBtn,
                                ownerAssignPropId === p.id && styles.featuredActive,
                              ]}
                            >
                              <Text style={styles.outlineBtnText}>{p.name}</Text>
                            </Pressable>
                          ))}
                        </ScrollView>
                      </View>
                    )}

                    <Pressable
                      disabled={creatingOwner}
                      onPress={async () => {
                        if (!ownerName.trim() || !ownerEmail.trim() || ownerPassword.trim().length < 8) {
                          showAlert(
                            "Required Fields",
                            "Enter Owner Name, Email, and a Password (at least 8 characters)."
                          );
                          return;
                        }
                        setCreatingOwner(true);
                        try {
                          const created: CreateAdminOwnerResponse = await createAdminOwnerAccount({
                            fullName: ownerName.trim(),
                            email: ownerEmail.trim(),
                            password: ownerPassword.trim(),
                            phoneNumber: ownerPhone.trim() || undefined,
                            organizationName: ownerOrgName.trim() || undefined,
                            assignPropertyId: ownerAssignPropId || undefined,
                          });
                          setCreatedOwnerCreds({
                            email: created.email,
                            password: ownerPassword.trim(),
                            orgName: created.organizationName,
                            assignedPropertyName: created.assignedPropertyName,
                          });
                          persistIssuedPassword(created.email, ownerPassword.trim());
                          setOwnerName("");
                          setOwnerOrgName("");
                          setOwnerEmail("");
                          setOwnerPassword("");
                          setOwnerPhone("");
                          setOwnerAssignPropId("");
                          await loadAll();
                        } catch (err: any) {
                          showAlert("Could Not Create Owner", err?.message || "Failed to create resort owner.");
                        } finally {
                          setCreatingOwner(false);
                        }
                      }}
                      style={[styles.approveBtn, { alignSelf: "flex-start" }]}
                    >
                      <Plus size={13} color={Theme.colors.white} />
                      <Text style={styles.approveBtnText}>
                        {creatingOwner ? "Creating Owner..." : "Create Resort Owner Login"}
                      </Text>
                    </Pressable>

                    {createdOwnerCreds && (
                      <View
                        style={{
                          marginTop: 6,
                          padding: 12,
                          borderRadius: 12,
                          backgroundColor: "#E5F4EC",
                          borderWidth: 1,
                          borderColor: "#A7DFC1",
                          gap: 4,
                        }}
                      >
                        <Text style={[styles.itemTitle, { color: Theme.colors.forestDeep }]}>
                          Owner Credentials Created ({createdOwnerCreds.orgName})
                        </Text>
                        <Text style={styles.itemSub}>
                          Login Email: {createdOwnerCreds.email} · Password: {createdOwnerCreds.password}
                        </Text>
                        {createdOwnerCreds.assignedPropertyName ? (
                          <Text style={styles.itemSub}>
                            Assigned Resort: {createdOwnerCreds.assignedPropertyName}
                          </Text>
                        ) : null}
                        <Pressable
                          onPress={() => {
                            const text = `KaravaliGo Resort Owner Login\nEmail: ${createdOwnerCreds.email}\nPassword: ${createdOwnerCreds.password}\nOrganization: ${createdOwnerCreds.orgName}`;
                            if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
                              void navigator.clipboard.writeText(text);
                              showAlert("Copied", "Owner login credentials copied to clipboard.");
                            } else {
                              showAlert("Owner Credentials", text);
                            }
                          }}
                          style={[styles.outlineBtn, { alignSelf: "flex-start", marginTop: 4 }]}
                        >
                          <Text style={styles.outlineBtnText}>Copy Login Credentials</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>

                  {orgs.map((o) => {
                    const ownerEmail = (o.primaryOwnerEmail || o.contactEmail || "").trim();
                    const emailKey = ownerEmail.toLowerCase();
                    const savedPwd = issuedCredsMap[emailKey];
                    const isRevealed = Boolean(revealedOrgIds[o.id]);
                    const matchedUser =
                      users.find((u) => u.id === o.primaryOwnerUserId) ||
                      users.find((u) => u.email.toLowerCase() === emailKey);

                    return (
                      <View key={o.id} style={styles.itemCard}>
                        <View style={styles.itemTop}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.itemTitle}>{o.name}</Text>
                            <Text style={styles.itemSub}>
                              {ownerEmail} · {o.propertiesCount} properties · {o.membersCount} members
                            </Text>
                            {savedPwd ? (
                              <Text style={[styles.priceLine, { marginTop: 6 }]}>
                                Owner Password: {isRevealed ? savedPwd : "••••••••"}
                              </Text>
                            ) : (
                              <Text style={[styles.itemSub, { marginTop: 4, fontStyle: "italic" }]}>
                                Password is encrypted on server — click Set / Reset Password to issue &amp; view a new one.
                              </Text>
                            )}
                          </View>
                          <View style={[styles.statusBadge, o.isVerified ? styles.badgeGreen : styles.badgeAmber]}>
                            <Text style={styles.statusText}>{o.isVerified ? "Verified" : "Unverified"}</Text>
                          </View>
                        </View>
                        <View style={styles.actionRow}>
                          <Pressable
                            disabled={busyId === o.id}
                            onPress={() => void runAction(o.id, () => toggleAdminOrgVerification(o.id))}
                            style={styles.approveBtn}
                          >
                            <ShieldCheck size={13} color={Theme.colors.white} />
                            <Text style={styles.approveBtnText}>
                              {o.isVerified ? "Revoke Verification" : "Verify Host Org"}
                            </Text>
                          </Pressable>

                          {savedPwd && (
                            <>
                              <Pressable
                                onPress={() =>
                                  setRevealedOrgIds((prev) => ({ ...prev, [o.id]: !prev[o.id] }))
                                }
                                style={styles.outlineBtn}
                              >
                                {isRevealed ? (
                                  <EyeOff size={13} color={Theme.colors.forestDeep} />
                                ) : (
                                  <Eye size={13} color={Theme.colors.forestDeep} />
                                )}
                                <Text style={styles.outlineBtnText}>
                                  {isRevealed ? "Hide Password" : "Show Password"}
                                </Text>
                              </Pressable>
                              <Pressable
                                onPress={() => {
                                  const text = `KaravaliGo Resort Owner Login\nEmail: ${ownerEmail}\nPassword: ${savedPwd}\nOrganization: ${o.name}`;
                                  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
                                    void navigator.clipboard.writeText(text);
                                    showAlert("Copied", "Owner login credentials copied.");
                                  } else {
                                    showAlert("Owner Credentials", text);
                                  }
                                }}
                                style={styles.outlineBtn}
                              >
                                <Text style={styles.outlineBtnText}>Copy Credentials</Text>
                              </Pressable>
                            </>
                          )}

                          {matchedUser && (
                            <Pressable
                              onPress={() => {
                                setResetUserTarget(matchedUser);
                                setResetUserNewPass(`Owner@${Math.floor(1000 + Math.random() * 9000)}`);
                              }}
                              style={styles.outlineBtn}
                            >
                              <Lock size={12} color={Theme.colors.forestDeep} />
                              <Text style={styles.outlineBtnText}>Set / Reset Password</Text>
                            </Pressable>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </>
              )}

              {tab === "users" &&
                filteredUsers.map((u) => (
                  <View key={u.id} style={styles.itemCard}>
                    <View style={styles.itemTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle}>{u.fullName}</Text>
                        <Text style={styles.itemSub}>
                          {u.email} · {u.bookingsCount} bookings
                        </Text>
                      </View>
                      <View style={[styles.statusBadge, styles.badgeGreen]}>
                        <Text style={styles.statusText}>{u.role}</Text>
                      </View>
                    </View>
                    <View style={styles.actionRow}>
                      {["Customer", "OrgMember", "PlatformAdmin"].map((role) => (
                        <Pressable
                          key={role}
                          disabled={busyId === u.id || u.role === role}
                          onPress={() => void runAction(u.id, () => updateAdminUserRole(u.id, role))}
                          style={[styles.outlineBtn, u.role === role && styles.featuredActive]}
                        >
                          <Text style={styles.outlineBtnText}>{role}</Text>
                        </Pressable>
                      ))}
                      <Pressable
                        onPress={() => {
                          setResetUserTarget(u);
                          setResetUserNewPass("");
                        }}
                        style={styles.outlineBtn}
                      >
                        <Lock size={12} color={Theme.colors.forestDeep} />
                        <Text style={styles.outlineBtnText}>Reset Password</Text>
                      </Pressable>
                      {u.role !== "PlatformAdmin" && (
                        <Pressable
                          disabled={busyId === u.id}
                          onPress={() => {
                            const hasBookings = u.bookingsCount > 0;
                            showConfirm(
                              "Delete User Account",
                              hasBookings
                                ? `"${u.fullName}" (${u.email}) has ${u.bookingsCount} booking(s). Permanently delete this account and its bookings?`
                                : `Permanently delete "${u.fullName}" (${u.email})?`,
                              () => void runAction(u.id, () => deleteAdminUser(u.id, hasBookings)),
                              "Delete"
                            );
                          }}
                          style={styles.dangerBtn}
                        >
                          <Trash2 size={12} color={Theme.colors.danger} />
                          <Text style={styles.dangerBtnText}>Delete</Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                ))}

              {tab === "reviews" &&
                (filteredReviews.length === 0 ? (
                  <View style={styles.itemCard}>
                    <Text style={styles.itemTitle}>No Reviews Found</Text>
                    <Text style={styles.itemSub}>
                      Guest reviews submitted on stay pages or booking vouchers appear here for moderation or deletion.
                    </Text>
                  </View>
                ) : (
                  filteredReviews.map(renderReviewCard)
                ))}

              {tab === "logs" && (
                <>
                  <View style={[styles.itemCard, { gap: 10 }]}>
                    <View style={styles.toolbarRow}>
                      <View style={{ flex: 1, minWidth: 220 }}>
                        <Text style={styles.itemTitle}>Server Cache &amp; Disaster Recovery</Text>
                        <Text style={styles.itemSub}>
                          {cacheStats
                            ? `IMemoryCache · Hits: ${cacheStats.hits} · Misses: ${cacheStats.misses} (${cacheStats.hitRatePercent}% hit rate) · Catalog v${cacheStats.catalogVersion}`
                            : "IMemoryCache active on catalog endpoints; live bookings & payments remain real-time."}
                        </Text>
                      </View>
                      <Pressable
                        disabled={exportingBackup}
                        onPress={async () => {
                          setExportingBackup(true);
                          try {
                            const snapshot = await getAdminBackupSnapshot();
                            const jsonText = JSON.stringify(snapshot, null, 2);
                            const stamp = new Date().toISOString().replace(/[:.]/g, "-");
                            const fileName = `karavaligo-backup-${stamp}.json`;

                            if (Platform.OS === "web" && typeof document !== "undefined") {
                              const blob = new Blob([jsonText], { type: "application/json" });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = fileName;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              URL.revokeObjectURL(url);
                            } else {
                              await Share.share({ title: fileName, message: jsonText });
                            }

                            const counts = snapshot?.counts || {};
                            showAlert(
                              "Backup Exported",
                              `Snapshot saved (${counts.users ?? 0} users, ${counts.properties ?? 0} resorts, ${counts.bookings ?? 0} bookings). Passwords and binary secrets are excluded.`
                            );
                            await loadAll();
                          } catch (err: any) {
                            showAlert("Backup Export Failed", err?.message || "Could not export backup snapshot.");
                          } finally {
                            setExportingBackup(false);
                          }
                        }}
                        style={styles.approveBtn}
                      >
                        <Download size={13} color={Theme.colors.white} />
                        <Text style={styles.approveBtnText}>
                          {exportingBackup ? "Exporting..." : "Download DB Backup"}
                        </Text>
                      </Pressable>
                    </View>
                    <View
                      style={{
                        backgroundColor: "#F2F7F4",
                        borderRadius: 10,
                        padding: 10,
                        borderWidth: 1,
                        borderColor: Theme.colors.sageBorder,
                        gap: 3,
                      }}
                    >
                      <Text style={[styles.itemSub, { fontWeight: "700", color: Theme.colors.forestDeep, marginTop: 0 }]}>
                        Automated Disaster Recovery Policy
                      </Text>
                      <Text style={[styles.itemSub, { marginTop: 0 }]}>
                        • Scheduled Daily Backup: Encrypted pg_dump (.dump.enc via AES-256-PBKDF2) in GitHub Actions
                      </Text>
                      <Text style={[styles.itemSub, { marginTop: 0 }]}>
                        • Off-Provider Storage &amp; Retention: 30-day artifact retention + Neon PostgreSQL PITR
                      </Text>
                      <Text style={[styles.itemSub, { marginTop: 0 }]}>
                        • Automated Restore Test: Every backup is decrypted &amp; restored via pg_restore in an isolated Postgres container
                      </Text>
                    </View>
                  </View>

                  {logs.map((l) => (
                    <View key={l.id} style={styles.itemCard}>
                      <Text style={styles.itemTitle}>
                        {l.action} · {l.entityName}
                      </Text>
                      <Text style={styles.itemSub}>{l.details}</Text>
                      <Text style={[styles.itemSub, { fontSize: 11, marginTop: 4 }]}>
                        {new Date(l.timestampUtc).toLocaleString()}
                      </Text>
                    </View>
                  ))}
                </>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      <ResortEditorModal
        visible={editorOpen}
        mode="admin"
        propertyId={editingPropId}
        destinations={destinations}
        categories={categories}
        organizations={orgs}
        onDestinationAdded={(dest) =>
          setDestinations((prev) => (prev.some((d) => d.id === dest.id) ? prev : [...prev, dest]))
        }
        onClose={() => setEditorOpen(false)}
        onSaved={loadAll}
      />

      <Modal
        visible={Boolean(resetUserTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setResetUserTarget(null)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(10, 27, 20, 0.55)",
            justifyContent: "center",
            alignItems: "center",
            padding: 18,
          }}
        >
          <View style={[styles.itemCard, { width: "100%", maxWidth: 400, gap: 10 }]}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={styles.itemTitle}>Reset Password</Text>
              <Pressable onPress={() => setResetUserTarget(null)}>
                <X size={18} color={Theme.colors.forestDeep} />
              </Pressable>
            </View>
            <Text style={styles.itemSub}>
              Set a new password (min 8 chars) for {resetUserTarget?.fullName} ({resetUserTarget?.email})
            </Text>
            <TextInput
              value={resetUserNewPass}
              onChangeText={setResetUserNewPass}
              autoCapitalize="none"
              placeholder="New Password (e.g. Owner@2026)"
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.searchBar}
            />
            <Pressable
              disabled={resettingUserPass}
              onPress={async () => {
                if (!resetUserTarget || resetUserNewPass.trim().length < 8) {
                  showAlert("Invalid Password", "Enter at least 8 characters.");
                  return;
                }
                setResettingUserPass(true);
                try {
                  const newPass = resetUserNewPass.trim();
                  const targetEmail = resetUserTarget.email;
                  const res = await resetAdminUserPassword(resetUserTarget.id, newPass);
                  persistIssuedPassword(targetEmail, newPass);
                  setResetUserTarget(null);
                  setResetUserNewPass("");
                  showAlert("Password Reset", `${res.message}\nSaved password: ${newPass}`);
                } catch (err: any) {
                  showAlert("Failed", err?.message || "Could not reset password.");
                } finally {
                  setResettingUserPass(false);
                }
              }}
              style={[styles.approveBtn, { alignSelf: "flex-start" }]}
            >
              <Text style={styles.approveBtnText}>
                {resettingUserPass ? "Saving..." : "Save New Password"}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.colors.warmIvory },
  centerScreen: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 10 },
  mutedText: { fontSize: 13, color: Theme.colors.slateMuted, textAlign: "center", lineHeight: 20 },
  lockBox: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 28,
    maxWidth: 420,
    width: "100%",
    alignItems: "center",
    gap: 8,
  },
  lockTitle: { fontSize: 18, fontWeight: "800", color: Theme.colors.forestDeep, marginTop: 6 },
  hero: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingVertical: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroInner: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  badge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(101, 230, 181, 0.14)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Theme.radius.full,
    marginBottom: 8,
  },
  badgeText: { fontSize: 10, fontWeight: "800", color: Theme.colors.mintFresh, letterSpacing: 0.6 },
  heroTitle: { fontSize: 22, fontWeight: "800", color: Theme.colors.white },
  heroSub: { fontSize: 12, color: Theme.colors.mutedSage, marginTop: 3 },
  heroActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
    maxWidth: "100%",
    flexShrink: 1,
  },
  heroBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Theme.radius.full,
  },
  heroBtnText: { fontSize: 12, fontWeight: "800", color: Theme.colors.forestDeep },
  heroOutlineBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Theme.radius.full,
  },
  heroOutlineBtnText: { fontSize: 12, fontWeight: "700", color: Theme.colors.white },
  errorBanner: {
    backgroundColor: Theme.colors.dangerBg,
    borderRadius: Theme.radius.md,
    padding: 12,
  },
  errorText: { fontSize: 12, fontWeight: "700", color: Theme.colors.danger },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  statCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
    minWidth: 140,
    flex: 1,
  },
  statLabel: { fontSize: 11, fontWeight: "700", color: Theme.colors.slateMuted, textTransform: "uppercase" },
  statVal: { fontSize: 20, fontWeight: "800", color: Theme.colors.forestDeep, marginTop: 4 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  searchInput: { flex: 1, fontSize: 13, color: Theme.colors.charcoal },
  tabsRow: { gap: 8, paddingVertical: 2 },
  tabPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Theme.radius.full,
  },
  tabPillActive: {
    backgroundColor: Theme.colors.forestDeep,
    borderColor: Theme.colors.forestDeep,
  },
  tabText: { fontSize: 12, fontWeight: "700", color: Theme.colors.forestDeep },
  tabTextActive: { color: Theme.colors.white },
  toolbarRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  sectionHint: { fontSize: 12, color: Theme.colors.slateMuted, flex: 1 },
  itemCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
    gap: 10,
  },
  itemTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  itemTitle: { fontSize: 15, fontWeight: "800", color: Theme.colors.charcoal },
  itemSub: { fontSize: 12, color: Theme.colors.slateMuted, marginTop: 2, lineHeight: 17 },
  priceLine: { fontSize: 12, fontWeight: "700", color: Theme.colors.forestDeep, marginTop: 4 },
  statusBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: Theme.radius.full },
  badgeGreen: { backgroundColor: "#E5F4EC" },
  badgeAmber: { backgroundColor: "#FEF3C7" },
  badgeRed: { backgroundColor: Theme.colors.dangerBg },
  statusText: { fontSize: 11, fontWeight: "800", color: Theme.colors.forestDeep },
  actionRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  approveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Theme.radius.full,
  },
  approveBtnText: { fontSize: 11.5, fontWeight: "700", color: Theme.colors.white },
  dangerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.dangerBg,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Theme.radius.full,
  },
  dangerBtnText: { fontSize: 11.5, fontWeight: "700", color: Theme.colors.danger },
  outlineBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Theme.radius.full,
  },
  featuredActive: { backgroundColor: "#E5F4EC", borderColor: Theme.colors.forestDeep },
  outlineBtnText: { fontSize: 11.5, fontWeight: "700", color: Theme.colors.forestDeep },
  primaryBtn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: Theme.radius.full,
  },
  primaryBtnText: { fontSize: 13, fontWeight: "800", color: Theme.colors.white },
});
