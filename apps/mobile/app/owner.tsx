import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BarChart3,
  BedDouble,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  Home,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Trees,
  X,
} from "lucide-react-native";
import { Theme } from "../src/constants/theme";
import { useAuth } from "../src/context/AuthContext";
import { useLanguage } from "../src/context/LanguageContext";
import { useResponsiveLayout } from "../src/components/ResponsiveWrap";
import { BreakdownBarList, ChartBucket, RevenueTrendChart } from "../src/components/PortalCharts";
import { ResortEditorModal } from "../src/components/ResortEditorModal";
import { showAlert } from "../src/lib/crossAlert";
import { Booking, Category, Destination, PropertySummary } from "../src/types";
import {
  OwnerDashboardStats,
  OwnerReportData,
  OwnerReviewItem,
  addOwnerUnit,
  getCategories,
  getDestinations,
  getOwnerDashboard,
  getOwnerProperties,
  getOwnerReports,
  getOwnerReservations,
  getOwnerReviews,
  publishOwnerProperty,
  updateOwnerReservationStatus,
} from "../src/lib/api";

type OwnerTab = "reservations" | "resorts" | "reviews" | "analytics";

export default function ResortOwnerPortalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isLoading: authLoading, logout } = useAuth();
  const { formatPrice, formatNumber } = useLanguage();
  const { containerStyle } = useResponsiveLayout();

  const isOwner = Boolean(
    user &&
      (user.role === "OrgMember" ||
        user.role === "PlatformAdmin" ||
        (user.role as string) === "Admin" ||
        (user.memberships && user.memberships.length > 0))
  );

  const [tab, setTab] = useState<OwnerTab>("reservations");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<OwnerDashboardStats | null>(null);
  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [reservations, setReservations] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<OwnerReviewItem[]>([]);
  const [reports, setReports] = useState<OwnerReportData | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Resort Editor Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPropId, setEditingPropId] = useState<string | null>(null);

  // Add Room / Unit Modal
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [unitPropId, setUnitPropId] = useState("");
  const [unitName, setUnitName] = useState("");
  const [bedConfig, setBedConfig] = useState("1 Queen Bed");
  const [maxGuests, setMaxGuests] = useState("2");
  const [baseRate, setBaseRate] = useState("3000");
  const [savingUnit, setSavingUnit] = useState(false);

  const loadAll = useCallback(async () => {
    if (!isOwner) {
      setLoading(false);
      return;
    }
    setLoadError(null);
    try {
      const [dash, props, resvs, rep, dests, cats, revs] = await Promise.all([
        getOwnerDashboard(),
        getOwnerProperties(),
        getOwnerReservations(),
        getOwnerReports("90days"),
        getDestinations(),
        getCategories(),
        getOwnerReviews().catch(() => [] as OwnerReviewItem[]),
      ]);
      setDashboard(dash);
      setProperties(props);
      if (props.length === 0) {
        setTab("resorts");
      }
      setReservations(resvs);
      setReports(rep);
      setDestinations(dests);
      setCategories(cats);
      setReviews(revs);
    } catch (err: any) {
      setLoadError(err?.message || "Failed to load Resort Owner Portal.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isOwner]);

  useEffect(() => {
    if (!authLoading) {
      void loadAll();
    }
  }, [authLoading, loadAll]);

  const paidRevenue = useMemo(
    () =>
      reservations
        .filter((b) => b.status === "Confirmed" || b.status === "CheckedIn" || b.status === "Completed")
        .reduce((s, b) => s + Number(b.totalAmount || 0), 0),
    [reservations]
  );

  const pendingRevenue = useMemo(
    () =>
      reservations
        .filter((b) => b.status === "PendingPayment")
        .reduce((s, b) => s + Number(b.totalAmount || 0), 0),
    [reservations]
  );

  const monthlyTrend = useMemo<ChartBucket[]>(() => {
    if (reports?.monthlyTrend?.length) {
      return reports.monthlyTrend.map((m) => ({
        label: m.month.split(" ")[0] || m.month,
        revenue: Number(m.revenue || 0),
        count: m.bookings || 0,
      }));
    }
    return [];
  }, [reports]);

  const resortRevenueBreakdown = useMemo(() => {
    if (reports?.propertyBreakdown?.length) {
      return reports.propertyBreakdown.map((p) => ({
        label: p.propertyName,
        value: Number(p.revenue || 0),
        subtitle: `${p.bookings} bookings`,
      }));
    }
    return [];
  }, [reports]);

  const handleSaveUnit = async () => {
    if (!unitPropId || !unitName.trim()) {
      showAlert("Required", "Enter a room or cottage unit name.");
      return;
    }
    setSavingUnit(true);
    try {
      await addOwnerUnit(unitPropId, {
        name: unitName.trim(),
        unitType: "ExclusiveUnit",
        maxGuests: Math.max(1, Number(maxGuests) || 2),
        bedConfiguration: bedConfig.trim() || "1 Queen Bed",
        baseNightlyRate: Math.max(500, Number(baseRate) || 3000),
        totalUnits: 1,
        amenities: ["Private Bathroom", "Linen Included"],
      });
      setUnitModalOpen(false);
      setUnitName("");
      await loadAll();
    } catch (err: any) {
      showAlert("Failed", err?.message || "Could not add room unit.");
    } finally {
      setSavingUnit(false);
    }
  };

  if (authLoading) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
        <Text style={styles.mutedText}>Loading Resort Owner workspace...</Text>
      </View>
    );
  }

  if (!isOwner) {
    return (
      <View style={styles.centerScreen}>
        <View style={styles.lockBox}>
          <Lock size={34} color={Theme.colors.forestDeep} />
          <Text style={styles.lockTitle}>Resort Owner Access Required</Text>
          <Text style={styles.mutedText}>
            Sign in with your Resort Owner account to manage only your own resorts, photos, guest bookings, and private revenue ledger.
          </Text>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
            <Pressable onPress={() => router.replace("/auth")} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Owner Sign In</Text>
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
        {/* Standalone Resort Owner Command Header */}
        <View style={styles.hero}>
          <View style={[containerStyle, styles.heroInner]}>
            <View style={{ flexGrow: 1, flexShrink: 1, minWidth: 240, maxWidth: "100%" }}>
              <View style={styles.badge}>
                <ShieldCheck size={13} color={Theme.colors.mintFresh} />
                <Text style={styles.badgeText}>PRIVATE RESORT OWNER PORTAL</Text>
              </View>
              <Text style={styles.heroTitle}>{user?.fullName}&apos;s Resorts &amp; Revenue</Text>
              <Text style={styles.heroSub}>
                Private to your organization ({user?.email}) · Other hosts &amp; guests cannot view your revenue or bookings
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

          {/* Private Revenue & Occupancy KPIs */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Your Confirmed Revenue</Text>
              <Text style={styles.statVal}>{formatPrice(dashboard?.totalRevenue ?? paidRevenue)}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Pending Payments</Text>
              <Text style={styles.statVal}>{formatPrice(pendingRevenue)}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Your Bookings</Text>
              <Text style={styles.statVal}>{formatNumber(reservations.length)}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Your Resorts</Text>
              <Text style={styles.statVal}>{formatNumber(properties.length)}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>30-Day Occupancy</Text>
              <Text style={styles.statVal}>
                {dashboard ? `${dashboard.currentMonthOccupancyRate ?? 0}%` : "0%"}
              </Text>
            </View>
          </View>

          {/* Owner Portal Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
            {(
              [
                { key: "reservations", label: `Bookings & Payments (${reservations.length})`, icon: CalendarCheck },
                { key: "resorts", label: `My Resorts (${properties.length})`, icon: Building2 },
                { key: "reviews", label: `Guest Reviews (${reviews.length})`, icon: Star },
                { key: "analytics", label: "Revenue Charts", icon: BarChart3 },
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

          {loading ? (
            <View style={{ paddingVertical: 40, alignItems: "center" }}>
              <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {tab === "reservations" && (
                <>
                  {reservations.length === 0 ? (
                    <View style={styles.emptyCard}>
                      <CalendarCheck size={28} color={Theme.colors.forestDeep} style={{ opacity: 0.5 }} />
                      <Text style={styles.itemTitle}>No Guest Bookings Yet</Text>
                      <Text style={styles.itemSub}>
                        When travelers book any of your resorts, their guest details, payment reference, and your earnings will appear privately here.
                      </Text>
                    </View>
                  ) : (
                    reservations.map((b) => (
                      <View key={b.id} style={styles.itemCard}>
                        <View style={styles.itemTop}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.itemTitle}>
                              {b.bookingReference} · {b.propertyName}
                            </Text>
                            <Text style={styles.itemSub}>
                              Room: {b.unitName} · {b.checkInDate} → {b.checkOutDate} ({b.totalNights} nights, {b.totalGuests} guests)
                            </Text>
                            <Text style={styles.guestLine}>
                              Guest: {b.primaryGuestName} · {b.primaryGuestEmail} · {b.primaryGuestPhone}
                            </Text>
                            {b.activities && b.activities.length > 0 && (
                              <Text style={styles.guestLine}>
                                Activities:{" "}
                                {b.activities
                                  .map((a) => `${a.title} (${a.guestsCount} guests)`)
                                  .join(", ")}
                              </Text>
                            )}
                            <View style={styles.paymentBox}>
                              <Text style={styles.paymentAmount}>
                                Your Resort Payout: {formatPrice(b.totalAmount)}
                              </Text>
                              <Text style={styles.paymentMeta}>
                                {b.activities && b.activities.length > 0 ? "Stay & Activities" : "Stay"}{" "}
                                {formatPrice(b.baseAmount)} + GST {formatPrice(b.taxesAmount)} ·{" "}
                                {b.payment
                                  ? `${b.payment.provider} (${b.payment.status}) · Ref: ${b.payment.paymentReference}`
                                  : "Awaiting payment confirmation"}
                              </Text>
                            </View>
                          </View>

                          <View
                            style={[
                              styles.statusBadge,
                              b.status === "Confirmed" || b.status === "Completed"
                                ? styles.badgeGreen
                                : b.status === "Cancelled"
                                ? styles.badgeRed
                                : styles.badgeAmber,
                            ]}
                          >
                            <Text style={styles.statusText}>{b.status}</Text>
                          </View>
                        </View>

                        <View style={styles.actionRow}>
                          {["Confirmed", "CheckedIn", "Completed", "Cancelled"].map((st) => (
                            <Pressable
                              key={st}
                              disabled={busyId === b.id || b.status === st}
                              onPress={async () => {
                                setBusyId(b.id);
                                try {
                                  await updateOwnerReservationStatus(b.id, st);
                                  await loadAll();
                                } catch (err: any) {
                                  showAlert("Failed", err?.message || "Could not update status.");
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              style={[styles.outlineBtn, b.status === st && { opacity: 0.45 }]}
                            >
                              <Text style={styles.outlineBtnText}>{st}</Text>
                            </Pressable>
                          ))}
                        </View>
                      </View>
                    ))
                  )}
                </>
              )}

              {tab === "resorts" && (
                <>
                  {properties.length === 0 ? (
                    <View style={styles.emptyCard}>
                      <Building2 size={28} color={Theme.colors.forestDeep} style={{ opacity: 0.5 }} />
                      <Text style={styles.itemTitle}>No Resorts Added Yet</Text>
                      <Text style={styles.itemSub}>
                        Add your resort details, upload real photos or import from your website, and start accepting bookings.
                      </Text>
                      <Pressable
                        onPress={() => {
                          setEditingPropId(null);
                          setEditorOpen(true);
                        }}
                        style={[styles.approveBtn, { marginTop: 8 }]}
                      >
                        <Plus size={14} color={Theme.colors.white} />
                        <Text style={styles.approveBtnText}>Add Your First Resort</Text>
                      </Pressable>
                    </View>
                  ) : (
                    properties.map((p) => (
                      <View key={p.id} style={styles.itemCard}>
                        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                          {p.primaryImageUrl ? (
                            <Image source={{ uri: p.primaryImageUrl }} style={styles.propThumb} />
                          ) : (
                            <View style={[styles.propThumb, { alignItems: "center", justifyContent: "center" }]}>
                              <Trees size={22} color={Theme.colors.forestDeep} />
                            </View>
                          )}
                          <View style={{ flex: 1 }}>
                            <Text style={styles.itemTitle}>{p.name}</Text>
                            <Text style={styles.itemSub}>{p.addressLine}</Text>
                            <Text style={styles.paymentAmount}>
                              Starting {formatPrice(p.startingPrice)} / night · {p.status || "Approved"}
                            </Text>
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
                            onPress={() => {
                              setUnitPropId(p.id);
                              setUnitModalOpen(true);
                            }}
                            style={styles.outlineBtn}
                          >
                            <BedDouble size={13} color={Theme.colors.forestDeep} />
                            <Text style={styles.outlineBtnText}>Add Room / Unit</Text>
                          </Pressable>

                          {(!p.isPublished || p.status === "Draft") && (
                            <Pressable
                              disabled={busyId === p.id}
                              onPress={async () => {
                                setBusyId(p.id);
                                try {
                                  await publishOwnerProperty(p.id);
                                  await loadAll();
                                } catch (err: any) {
                                  showAlert("Failed", err?.message || "Could not publish.");
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              style={styles.outlineBtn}
                            >
                              <CheckCircle2 size={13} color={Theme.colors.forestDeep} />
                              <Text style={styles.outlineBtnText}>Publish Live</Text>
                            </Pressable>
                          )}

                          <Pressable
                            onPress={() =>
                              router.push({ pathname: "/stay/[slug]", params: { slug: p.slug } })
                            }
                            style={styles.outlineBtn}
                          >
                            <ExternalLink size={13} color={Theme.colors.forestDeep} />
                            <Text style={styles.outlineBtnText}>Preview</Text>
                          </Pressable>
                        </View>
                      </View>
                    ))
                  )}
                </>
              )}

              {tab === "reviews" && (
                <>
                  {reviews.length === 0 ? (
                    <View style={styles.emptyCard}>
                      <Star size={28} color={Theme.colors.forestDeep} style={{ opacity: 0.5 }} />
                      <Text style={styles.itemTitle}>No Guest Reviews Yet</Text>
                      <Text style={styles.itemSub}>
                        Verified reviews submitted by guests who booked your resorts will appear here.
                      </Text>
                    </View>
                  ) : (
                    reviews.map((rev) => (
                      <View key={rev.id} style={styles.itemCard}>
                        <View style={styles.itemTop}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.itemTitle}>
                              {rev.propertyName} · {rev.rating}/5 ★
                            </Text>
                            <Text style={styles.itemSub}>
                              By {rev.customerName} · {new Date(rev.createdAtUtc).toLocaleDateString()}
                            </Text>
                            <Text style={[styles.guestLine, { marginTop: 6, color: Theme.colors.charcoal }]}>
                              &ldquo;{rev.comment}&rdquo;
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.statusBadge,
                              rev.status === "Approved" ? styles.badgeGreen : styles.badgeAmber,
                            ]}
                          >
                            <Text style={styles.statusText}>{rev.status}</Text>
                          </View>
                        </View>
                      </View>
                    ))
                  )}
                </>
              )}

              {tab === "analytics" && (
                <>
                  <RevenueTrendChart
                    title="Your Monthly Resort Revenue"
                    subtitle="Confirmed & completed bookings strictly for your resorts"
                    data={monthlyTrend}
                    formatPrice={formatPrice}
                  />

                  <BreakdownBarList
                    title="Revenue Breakdown by Your Resorts"
                    items={resortRevenueBreakdown}
                    valueFormatter={formatPrice}
                  />
                </>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      <ResortEditorModal
        visible={editorOpen}
        mode="owner"
        propertyId={editingPropId}
        destinations={destinations}
        categories={categories}
        onClose={() => setEditorOpen(false)}
        onSaved={loadAll}
      />

      {/* Add Unit Modal */}
      <Modal
        visible={unitModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setUnitModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.itemTitle}>Add Room / Cottage Unit</Text>
              <Pressable onPress={() => setUnitModalOpen(false)}>
                <X size={18} color={Theme.colors.forestDeep} />
              </Pressable>
            </View>
            <TextInput
              value={unitName}
              onChangeText={setUnitName}
              placeholder="Unit Name (e.g. Riverfront Suite)"
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.input}
            />
            <TextInput
              value={bedConfig}
              onChangeText={setBedConfig}
              placeholder="Bed Config (e.g. 1 King Bed)"
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.input}
            />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TextInput
                value={maxGuests}
                onChangeText={setMaxGuests}
                keyboardType="numeric"
                placeholder="Max Guests"
                placeholderTextColor={Theme.colors.slateMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <TextInput
                value={baseRate}
                onChangeText={setBaseRate}
                keyboardType="numeric"
                placeholder="Nightly Rate ₹"
                placeholderTextColor={Theme.colors.slateMuted}
                style={[styles.input, { flex: 1 }]}
              />
            </View>
            <Pressable
              disabled={savingUnit}
              onPress={handleSaveUnit}
              style={[styles.approveBtn, { alignSelf: "flex-end", paddingHorizontal: 18 }]}
            >
              {savingUnit && <ActivityIndicator size="small" color={Theme.colors.white} />}
              <Text style={styles.approveBtnText}>Save Unit</Text>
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
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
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
  emptyCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 28,
    alignItems: "center",
    gap: 8,
  },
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
  guestLine: { fontSize: 12, fontWeight: "700", color: Theme.colors.forestDeep, marginTop: 4 },
  paymentBox: {
    marginTop: 6,
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#F3FAF6",
    borderWidth: 1,
    borderColor: "#D6ECE0",
  },
  paymentAmount: { fontSize: 12.5, fontWeight: "800", color: Theme.colors.forestDeep, marginTop: 2 },
  paymentMeta: { fontSize: 11, color: Theme.colors.slateMuted, marginTop: 2 },
  propThumb: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: Theme.colors.mutedSage,
  },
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
  outlineBtnText: { fontSize: 11.5, fontWeight: "700", color: Theme.colors.forestDeep },
  primaryBtn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: Theme.radius.full,
  },
  primaryBtnText: { fontSize: 13, fontWeight: "800", color: Theme.colors.white },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(10, 27, 20, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    padding: 18,
    gap: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.sm,
    backgroundColor: Theme.colors.white,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: Theme.colors.charcoal,
  },
});
