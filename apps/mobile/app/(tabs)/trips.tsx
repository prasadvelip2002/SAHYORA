import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Briefcase, Calendar, MessageSquare, Ticket } from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useAuth } from "../../src/context/AuthContext";
import { useLanguage } from "../../src/context/LanguageContext";
import { getCustomerBookings } from "../../src/lib/api";
import { Booking } from "../../src/types";
import { useResponsiveLayout } from "../../src/components/ResponsiveWrap";

export default function TripsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { language, t, formatPrice, formatNumber } = useLanguage();
  const { containerStyle } = useResponsiveLayout();
  const isKn = language === "kn";

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "confirmed" | "pending" | "cancelled">("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadBookings = useCallback(async () => {
    if (!user) {
      setBookings([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      const items = await getCustomerBookings();
      setBookings(items);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === "all") return bookings;
    if (statusFilter === "confirmed") {
      return bookings.filter(
        (b) => b.status === "Confirmed" || b.status === "CheckedIn" || b.status === "Completed"
      );
    }
    if (statusFilter === "pending") {
      return bookings.filter((b) => b.status === "PendingPayment");
    }
    return bookings.filter((b) => b.status === "Cancelled" || b.status === "Rejected");
  }, [bookings, statusFilter]);

  useFocusEffect(
    useCallback(() => {
      loadBookings();
    }, [loadBookings])
  );

  const getStatusStyle = (status: Booking["status"]) => {
    if (status === "Confirmed" || status === "CheckedIn" || status === "Completed") {
      return { bg: Theme.colors.successBg, text: Theme.colors.success };
    }
    if (status === "Cancelled" || status === "Rejected") {
      return { bg: Theme.colors.dangerBg, text: Theme.colors.danger };
    }
    return { bg: Theme.colors.warningBg, text: Theme.colors.warning };
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <View style={styles.headerTextWrap}>
          <Text style={styles.title} numberOfLines={2}>
            {t.myBookings.title}
          </Text>
          <Text style={styles.subtitle}>
            {isKn ? "ವೋಚರ್‌ಗಳು, ಚೆಕ್-ಇನ್ ಪಾಸ್ ಮತ್ತು ಸ್ಥಿತಿ" : "Vouchers, check-in passes & stay status"}
          </Text>
        </View>
        <Pressable onPress={() => router.push("/enquiries")} style={styles.enqBtn}>
          <MessageSquare size={16} color={Theme.colors.forestDeep} />
          <Text style={styles.enqBtnText}>{t.nav.enquiries}</Text>
        </Pressable>
      </View>

      {!user ? (
        <View style={styles.emptyCard}>
          <Briefcase size={40} color={Theme.colors.forestEvergreen} />
          <Text style={styles.emptyTitle}>{t.myBookings.signInPromptTitle}</Text>
          <Text style={styles.emptyDesc}>{t.myBookings.signInPromptSubtitle}</Text>
          <Pressable onPress={() => router.push("/auth")} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>{t.myBookings.signInButton}</Text>
          </Pressable>
        </View>
      ) : loading ? (
        <ActivityIndicator size="large" color={Theme.colors.forestDeep} style={{ marginTop: 40 }} />
      ) : (
        <>
          {bookings.length > 0 && (
            <View style={[styles.filterBar, containerStyle]}>
              {(
                [
                  { id: "all", label: isKn ? `ಎಲ್ಲಾ (${formatNumber(bookings.length)})` : `All (${bookings.length})` },
                  { id: "confirmed", label: isKn ? "ದೃಢೀಕರಿಸಿದ" : "Confirmed" },
                  { id: "pending", label: isKn ? "ಬಾಕಿ ಇರುವ" : "Pending" },
                  { id: "cancelled", label: isKn ? "ರದ್ದಾದ" : "Cancelled" },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <Pressable
                    key={tab.id}
                    onPress={() => setStatusFilter(tab.id)}
                    style={[styles.filterPill, active && styles.filterPillActive]}
                  >
                    <Text style={[styles.filterText, active && styles.filterTextActive]}>
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          <FlatList
            data={filteredBookings}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadBookings();
              }}
            />
          }
          contentContainerStyle={[styles.list, containerStyle]}
          renderItem={({ item }) => {
            const st = getStatusStyle(item.status);
            return (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/booking/[reference]",
                    params: { reference: item.bookingReference },
                  })
                }
                style={styles.card}
              >
                <View style={styles.cardTop}>
                  <Image
                    source={{
                      uri:
                        item.primaryImageUrl ||
                        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
                    }}
                    style={styles.thumb}
                  />
                  <View style={{ flex: 1 }}>
                    <View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
                      <Text style={[styles.statusText, { color: st.text }]}>{item.status}</Text>
                    </View>
                    <Text style={styles.propName} numberOfLines={1}>
                      {item.propertyName}
                    </Text>
                    <Text style={styles.unitName} numberOfLines={1}>
                      {item.unitName}
                    </Text>
                  </View>
                </View>

                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Calendar size={14} color={Theme.colors.forestEvergreen} />
                    <Text style={styles.metaText}>
                      {item.checkInDate} → {item.checkOutDate} ({formatNumber(item.totalNights)}n)
                    </Text>
                  </View>
                  <Text style={styles.amount}>{formatPrice(item.totalAmount)}</Text>
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.refText}>
                    {t.myBookings.refLabel} {item.bookingReference}
                  </Text>
                  <View style={styles.voucherCta}>
                    <Ticket size={14} color={Theme.colors.forestDeep} />
                    <Text style={styles.voucherCtaText}>{t.myBookings.viewVoucher}</Text>
                  </View>
                </View>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Briefcase size={40} color={Theme.colors.forestEvergreen} />
              <Text style={styles.emptyTitle}>{t.myBookings.noBookingsTitle}</Text>
              <Text style={styles.emptyDesc}>{t.myBookings.noBookingsSubtitle}</Text>
              <Pressable
                onPress={() => router.push("/(tabs)/explore")}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>{t.myBookings.exploreButton}</Text>
              </Pressable>
            </View>
          }
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
  },
  header: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingBottom: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  headerTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 19,
    fontWeight: "800",
    color: Theme.colors.white,
  },
  subtitle: {
    fontSize: 12,
    color: Theme.colors.mintMuted,
    marginTop: 2,
  },
  enqBtn: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
    gap: 5,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Theme.radius.full,
  },
  enqBtnText: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  list: {
    padding: 16,
    paddingBottom: 28,
  },
  filterBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Theme.radius.full,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  filterPillActive: {
    backgroundColor: Theme.colors.forestDeep,
    borderColor: Theme.colors.forestDeep,
  },
  filterText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  filterTextActive: {
    color: Theme.colors.white,
  },
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
    marginBottom: 14,
  },
  cardTop: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.mutedSage,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Theme.radius.full,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "800",
  },
  propName: {
    fontSize: 16,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  unitName: {
    fontSize: 12,
    color: Theme.colors.slateMuted,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sandLight,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  amount: {
    fontSize: 16,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  refText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
  },
  voucherCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Theme.radius.sm,
  },
  voucherCtaText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  emptyCard: {
    margin: 20,
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 26,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: Theme.colors.charcoal,
    marginTop: 12,
    textAlign: "center",
  },
  emptyDesc: {
    fontSize: 13,
    color: Theme.colors.slateMuted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 18,
    lineHeight: 19,
  },
  primaryBtn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: Theme.radius.md,
  },
  primaryBtnText: {
    color: Theme.colors.white,
    fontSize: 14,
    fontWeight: "700",
  },
});
