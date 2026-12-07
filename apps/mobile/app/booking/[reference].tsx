import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { AlertTriangle, CheckCircle2, Share2, Star, Ticket, X } from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useLanguage } from "../../src/context/LanguageContext";
import { cancelBooking, getBookingByReference, submitReview } from "../../src/lib/api";
import { Booking } from "../../src/types";

export default function BookingVoucherScreen() {
  const { reference } = useLocalSearchParams<{ reference: string }>();
  const router = useRouter();
  const { t, formatPrice, formatNumber } = useLanguage();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (!reference) return;
    getBookingByReference(reference)
      .then(setBooking)
      .catch(() => {
        Alert.alert("Not Found", "Could not retrieve this travel voucher.");
        router.back();
      })
      .finally(() => setLoading(false));
  }, [reference, router]);

  const handleShare = async () => {
    if (!booking) return;
    await Share.share({
      message: `SAHYORA Travel Voucher\nRef: ${booking.bookingReference}\nStay: ${booking.propertyName} (${booking.unitName})\nCheck-in: ${booking.checkInDate}\nCheck-out: ${booking.checkOutDate}\nTotal Paid: ₹${booking.totalAmount}`,
    });
  };

  const handleCancel = () => {
    if (!booking) return;
    Alert.alert("Cancel Reservation?", "Are you sure you want to cancel this stay?", [
      { text: "Keep Stay", style: "cancel" },
      {
        text: "Cancel Booking",
        style: "destructive",
        onPress: async () => {
          await cancelBooking(booking.id, "Cancelled by traveler via mobile app");
          setBooking({ ...booking, status: "Cancelled" });
        },
      },
    ]);
  };

  const handleReviewSubmit = async () => {
    if (!booking || !comment.trim()) return;
    await submitReview({ bookingId: booking.id, rating, comment: comment.trim() });
    setReviewOpen(false);
    setComment("");
    Alert.alert("Review Submitted", t.myBookings.reviewSuccess);
  };

  if (loading || !booking) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{
        padding: 18,
        paddingBottom: 36,
        width: "100%",
        maxWidth: 760,
        alignSelf: "center",
      }}
    >
      <Stack.Screen
        options={{
          title: booking.bookingReference,
          headerRight: () => (
            <Pressable onPress={handleShare} hitSlop={8}>
              <Share2 size={20} color={Theme.colors.white} />
            </Pressable>
          ),
        }}
      />

      {/* Official Pass Banner */}
      <View style={styles.passHeader}>
        <View style={styles.badgeRow}>
          <Ticket size={16} color={Theme.colors.forestDeep} />
          <Text style={styles.badgeText}>{t.voucherPage.badge}</Text>
        </View>
        <Text style={styles.propName}>{booking.propertyName}</Text>
        <Text style={styles.unitName}>{booking.unitName}</Text>

        <View style={styles.refBox}>
          <View>
            <Text style={styles.refLabel}>{t.voucherPage.refLabel}</Text>
            <Text style={styles.refCode}>{booking.bookingReference}</Text>
          </View>
          <View style={styles.statusChip}>
            <CheckCircle2 size={14} color={Theme.colors.forestDeep} />
            <Text style={styles.statusChipText}>{booking.status}</Text>
          </View>
        </View>
      </View>

      {/* Itinerary Card */}
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>{t.voucherPage.checkIn}</Text>
            <Text style={styles.val}>{booking.checkInDate}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>{t.voucherPage.checkOut}</Text>
            <Text style={styles.val}>{booking.checkOutDate}</Text>
          </View>
          <View>
            <Text style={styles.label}>Duration</Text>
            <Text style={styles.val}>{formatNumber(booking.totalNights)} nights</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.label}>{t.voucherPage.primaryGuest}</Text>
        <Text style={styles.val}>{booking.primaryGuestName}</Text>
        <Text style={styles.subVal}>
          {booking.primaryGuestEmail} · {booking.primaryGuestPhone}
        </Text>

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.totalLabel}>{t.voucherPage.totalPaid}</Text>
          <Text style={styles.totalVal}>{formatPrice(booking.totalAmount)}</Text>
        </View>
        {booking.payment && (
          <Text style={styles.subVal}>
            {booking.payment.provider} · Ref: {booking.payment.paymentReference}
          </Text>
        )}
      </View>

      {/* Forest Connectivity Advisory */}
      <View style={styles.advisory}>
        <AlertTriangle size={18} color={Theme.colors.warning} />
        <View style={{ flex: 1 }}>
          <Text style={styles.advisoryTitle}>{t.voucherPage.advisoryTitle}</Text>
          <Text style={styles.advisoryText}>{t.voucherPage.advisoryText}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <Pressable onPress={() => setReviewOpen(true)} style={styles.reviewBtn}>
          <Star size={16} color={Theme.colors.forestDeep} />
          <Text style={styles.reviewBtnText}>Write a Review</Text>
        </Pressable>

        {booking.status !== "Cancelled" && (
          <Pressable onPress={handleCancel} style={styles.cancelBtn}>
            <Text style={styles.cancelBtnText}>{t.myBookings.cancelButton}</Text>
          </Pressable>
        )}
      </View>

      {/* Review Modal */}
      <Modal visible={reviewOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.myBookings.reviewModalTitle}</Text>
              <Pressable onPress={() => setReviewOpen(false)}>
                <X size={20} color={Theme.colors.charcoal} />
              </Pressable>
            </View>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Pressable key={s} onPress={() => setRating(s)}>
                  <Star
                    size={28}
                    color={Theme.colors.amberGold}
                    fill={s <= rating ? Theme.colors.amberGold : "transparent"}
                  />
                </Pressable>
              ))}
            </View>
            <TextInput
              value={comment}
              onChangeText={setComment}
              multiline
              placeholder={t.myBookings.reviewPlaceholder}
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.modalInput}
            />
            <Pressable onPress={handleReviewSubmit} style={styles.submitReviewBtn}>
              <Text style={styles.submitReviewText}>{t.myBookings.reviewSubmit}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.colors.warmIvory },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  passHeader: {
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: Theme.radius.lg,
    padding: 18,
    marginBottom: 14,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 10,
  },
  badgeText: { fontSize: 11, fontWeight: "800", color: Theme.colors.forestDeep },
  propName: { fontSize: 20, fontWeight: "800", color: Theme.colors.white },
  unitName: { fontSize: 13, color: Theme.colors.mutedSage, marginTop: 2, marginBottom: 14 },
  refBox: {
    backgroundColor: Theme.colors.forestEvergreen,
    borderRadius: Theme.radius.md,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  refLabel: { fontSize: 10, color: Theme.colors.mintMuted, textTransform: "uppercase" },
  refCode: { fontSize: 18, fontWeight: "800", color: Theme.colors.white, letterSpacing: 1 },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusChipText: { fontSize: 12, fontWeight: "800", color: Theme.colors.forestDeep },
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 16,
    marginBottom: 14,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 11, fontWeight: "700", color: Theme.colors.slateMuted, textTransform: "uppercase" },
  val: { fontSize: 15, fontWeight: "700", color: Theme.colors.charcoal, marginTop: 2 },
  subVal: { fontSize: 12, color: Theme.colors.slateMuted, marginTop: 3 },
  divider: { height: 1, backgroundColor: Theme.colors.sandLight, marginVertical: 12 },
  totalLabel: { fontSize: 15, fontWeight: "800", color: Theme.colors.charcoal },
  totalVal: { fontSize: 18, fontWeight: "800", color: Theme.colors.forestDeep },
  advisory: {
    backgroundColor: Theme.colors.warningBg,
    borderRadius: Theme.radius.md,
    padding: 14,
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  advisoryTitle: { fontSize: 13, fontWeight: "800", color: Theme.colors.warning, marginBottom: 3 },
  advisoryText: { fontSize: 12, lineHeight: 17, color: Theme.colors.charcoal },
  actions: { flexDirection: "row", gap: 10 },
  reviewBtn: {
    flex: 1,
    backgroundColor: Theme.colors.mintFresh,
    borderRadius: Theme.radius.md,
    paddingVertical: 13,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  reviewBtnText: { fontSize: 14, fontWeight: "800", color: Theme.colors.forestDeep },
  cancelBtn: {
    flex: 1,
    backgroundColor: Theme.colors.dangerBg,
    borderRadius: Theme.radius.md,
    paddingVertical: 13,
    alignItems: "center",
  },
  cancelBtnText: { fontSize: 14, fontWeight: "800", color: Theme.colors.danger },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(10,27,20,0.6)", justifyContent: "flex-end" },
  modalSheet: {
    backgroundColor: Theme.colors.warmIvory,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 32,
  },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  modalTitle: { fontSize: 17, fontWeight: "800", color: Theme.colors.charcoal },
  starsRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  modalInput: {
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.md,
    padding: 12,
    minHeight: 90,
    textAlignVertical: "top",
    color: Theme.colors.charcoal,
  },
  submitReviewBtn: {
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: Theme.radius.md,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 14,
  },
  submitReviewText: { color: Theme.colors.white, fontSize: 14, fontWeight: "800" },
});
