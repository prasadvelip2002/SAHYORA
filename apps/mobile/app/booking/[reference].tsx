import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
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
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Globe,
  MapPin,
  Share2,
  Star,
  Ticket,
  X,
} from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useLanguage } from "../../src/context/LanguageContext";
import {
  cancelBooking,
  getBookingByReference,
  getPropertyBySlug,
  getReviewForBooking,
  payBooking,
  submitReview,
  type StoredUserReview,
} from "../../src/lib/api";
import { Booking } from "../../src/types";
import { CheckoutModal, RazorpayVerifiedResult } from "../../src/components/CheckoutModal";
import { showAlert, showConfirm } from "../../src/lib/crossAlert";
import {
  buildGoogleMapsUrl,
  isValidCoordinates,
  openExternalUrl,
  sanitizeWebsiteUrl,
} from "../../src/lib/externalLinks";

function getArrivalAdvisory(
  booking: Booking,
  language: string
): { title: string; body: string } {
  const isKn = language === "kn";
  const hay = `${booking.propertySlug || ""} ${booking.propertyName || ""} ${booking.unitName || ""}`.toLowerCase();

  if (booking.bookingReference.startsWith("SAH-ACT-") || hay.includes("guided activity")) {
    return {
      title: isKn ? "ಚಟುವಟಿಕೆ ಆಗಮನ ಸಲಹೆ" : "Activity Check-In Advisory",
      body: isKn
        ? "ತ್ವರಿತವಾಗಿ ಒಣಗುವ ಬಟ್ಟೆ, ಹೆಚ್ಚುವರಿ ಪಾದರಕ್ಷೆ ಹಾಗೂ ಮಾನ್ಯ ಗುರುತಿನ ಚೀಟಿ ತರಲು ಮರೆಯದಿರಿ. ನಿಮ್ಮ ಸ್ಲಾಟ್‌ಗಿಂತ ೧೫ ನಿಮಿಷ ಮುಂಚಿತವಾಗಿ ಈ ದೃಢೀಕೃತ ವೋಚರ್‌ನೊಂದಿಗೆ ಹಾಜರಿರಿ."
        : "Carry quick-dry clothing, spare footwear, and a valid photo ID. Please arrive at the meeting point 15 minutes before your scheduled slot with this voucher.",
    };
  }

  if (/(karwar|kurumgad|devbagh|majali|binaga|oyster|kadra|baithkol|sadashivgad)/.test(hay)) {
    return {
      title: isKn ? "ಕಾರವಾರ ಮತ್ತು ಕರಾವಳಿ ಆಗಮನ ಸಲಹೆ" : "Karwar & Coastal Arrival Advisory",
      body: isKn
        ? "ದ್ವೀಪ ಹಾಗೂ ಕಡಲತೀರದ ವಾಸ್ತವ್ಯಗಳಿಗೆ (ಕುರುಂಗಡ್ / ದೇವಬಾಗ್) ದೋಣಿ ಜೆಟ್ಟಿ ಸಮಯವನ್ನು ಮುಂಚಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಮಾನ್ಯ ಗುರುತಿನ ಚೀಟಿ ತನ್ನಿ. ಸಮುದ್ರ ತೀರದಲ್ಲಿ ಮೊಬೈಲ್ ನೆಟ್‌ವರ್ಕ್ ಅಸ್ಥಿರವಾಗಬಹುದಾದ್ದರಿಂದ ಈ ವೋಚರ್ ಅನ್ನು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಉಳಿಸಿ."
        : "For Karwar coastal & island stays (such as Kurumgad or Devbagh), verify boat jetty boarding timings in advance and carry a valid photo ID. Offshore mobile coverage can be intermittent, so keep this voucher saved offline.",
    };
  }

  if (/(gokarna|kudle|om-beach|om beach|belekan|half-moon|half moon|mirjan|kotitirtha)/.test(hay)) {
    return {
      title: isKn ? "ಗೋಕರ್ಣ ಕರಾವಳಿ ಆಗಮನ ಸಲಹೆ" : "Gokarna Coastal Arrival Advisory",
      body: isKn
        ? "ಗೋಕರ್ಣದ ಕಡಲತೀರಗಳು ಮತ್ತು ಗುಡ್ಡದ ಹಾದಿಗಳಲ್ಲಿ ಮೊಬೈಲ್ ಸಿಗ್ನಲ್ ಕೆಲವೆಡೆ ಕಡಿಮೆ ಇರಬಹುದು. ಸುಲಭ ಚೆಕ್-ಇನ್‌ಗಾಗಿ ಈ ವೋಚರ್ ಅನ್ನು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಉಳಿಸಿ."
        : "Coastal cliff paths around Gokarna can have patchy mobile data. Keep this voucher saved offline for smooth check-in and carry your valid photo ID.",
    };
  }

  if (/(sirsi|unchalli|yana|sahasralinga)/.test(hay)) {
    return {
      title: isKn ? "ಶಿರಸಿ & ಸಹ್ಯಾದ್ರಿ ಆಗಮನ ಸಲಹೆ" : "Sirsi & Sahyadri Arrival Advisory",
      body: isKn
        ? "ಶಿರಸಿ ತೋಟದ ರಸ್ತೆಗಳು ಹಾಗೂ ಜಲಪಾತಗಳ ಸಮೀಪ ಮೊಬೈಲ್ ನೆಟ್‌ವರ್ಕ್ ಅಸ್ಥಿರವಾಗಿರಬಹುದು. ತಾಣಕ್ಕೆ ತೆರಳುವ ಮೊದಲು ಈ ವೋಚರ್ ಅನ್ನು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಉಳಿಸಿ."
        : "Mobile signal along Sirsi spice estates and waterfall ghat roads can be intermittent. Save or download this voucher offline before heading into the sanctuary.",
    };
  }

  if (/(dandeli|moulangi|bison|shiroli|kavala|kulgi)/.test(hay)) {
    return {
      title: isKn ? "ದಾಂಡೇಲಿ ಅರಣ್ಯ ಆಗಮನ ಸಲಹೆ" : "Dandeli Forest Arrival Advisory",
      body: isKn
        ? "ದಾಂಡೇಲಿ ಅರಣ್ಯ ವಲಯ ಹಾಗೂ ಕಾಳಿ ನದಿ ತೀರದಲ್ಲಿ ಮೊಬೈಲ್ ನೆಟ್‌ವರ್ಕ್ (BSNL/Jio) ಅಸ್ಥಿರವಾಗಿರಬಹುದು. ಚೆಕ್-ಇನ್ ಹಾಗೂ ಸಫಾರಿ ಬ್ರೀಫಿಂಗ್‌ಗೆ ೨೦ ನಿಮಿಷ ಮುಂಚಿತವಾಗಿ ತಲುಪಿ."
        : "Dandeli forest buffer zones and riverfronts can have intermittent mobile signal (BSNL/Jio). Save this voucher offline and reach 20 minutes early for safari or river check-in.",
    };
  }

  return {
    title: isKn ? "ಪ್ರಮುಖ ಆಗಮನ ಸಲಹೆ" : "Important Arrival Advisory",
    body: isKn
      ? "ಜೋಯಿಡಾ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ದಟ್ಟಾರಣ್ಯ ವಲಯವಾಗಿರುವುದರಿಂದ, ಕಾಡಿನ ರಸ್ತೆಗಳಲ್ಲಿ ಮೊಬೈಲ್ ನೆಟ್‌ವರ್ಕ್ (BSNL/Jio) ಅಸ್ಥಿರವಾಗಿರಬಹುದು. ಕಣಿವೆಗೆ ಪ್ರವೇಶಿಸುವ ಮೊದಲು ಈ ವೋಚರ್ ಅನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ಅಥವಾ ಪ್ರಿಂಟ್ ಮಾಡಲು ನಾವು ಶಿಫಾರಸು ಮಾಡುತ್ತೇವೆ."
      : "As Joida is a pristine Western Ghats rainforest zone, mobile network coverage (BSNL/Jio) can be intermittent along forest roads. We recommend downloading or printing this voucher before entering the valley.",
  };
}

export default function BookingVoucherScreen() {
  const { reference } = useLocalSearchParams<{ reference: string }>();
  const router = useRouter();
  const { language, t, formatPrice, formatNumber } = useLanguage();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [confirmingPay, setConfirmingPay] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submittedReview, setSubmittedReview] = useState<StoredUserReview | null>(null);
  const [resolvedLat, setResolvedLat] = useState<number | undefined>(undefined);
  const [resolvedLng, setResolvedLng] = useState<number | undefined>(undefined);
  const [resolvedWebsite, setResolvedWebsite] = useState<string | undefined>(undefined);
  const [resolvedMapsUri, setResolvedMapsUri] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!reference) return;
    getBookingByReference(reference)
      .then(async (b) => {
        setBooking(b);
        setResolvedLat(b.propertyLatitude);
        setResolvedLng(b.propertyLongitude);
        setResolvedWebsite(b.propertyWebsiteUrl);
        setResolvedMapsUri(b.propertyGoogleMapsUri);

        if (
          !b.bookingReference.startsWith("SAH-ACT-") &&
          b.propertySlug &&
          (!isValidCoordinates(b.propertyLatitude, b.propertyLongitude) || !b.propertyWebsiteUrl)
        ) {
          try {
            const prop = await getPropertyBySlug(b.propertySlug);
            if (!isValidCoordinates(b.propertyLatitude, b.propertyLongitude)) {
              setResolvedLat(prop.latitude);
              setResolvedLng(prop.longitude);
            }
            if (!b.propertyWebsiteUrl && prop.officialWebsiteUrl) {
              setResolvedWebsite(prop.officialWebsiteUrl);
            }
            if (!b.propertyGoogleMapsUri && prop.googleMapsUri) {
              setResolvedMapsUri(prop.googleMapsUri);
            }
          } catch {
            // Keep voucher state if property detail lookup is unavailable
          }
        }

        const existingRev = await getReviewForBooking(b.id, b.bookingReference);
        if (existingRev) {
          setSubmittedReview(existingRev);
          setRating(existingRev.rating);
          setComment(existingRev.comment);
        }
      })
      .catch(() => {
        showAlert("Not Found", "Could not retrieve this travel voucher.");
        router.back();
      })
      .finally(() => setLoading(false));
  }, [reference, router]);

  const handleShare = async () => {
    if (!booking) return;
    await Share.share({
      message: `KaravaliGo Travel Voucher\nRef: ${booking.bookingReference}\nStay: ${booking.propertyName} (${booking.unitName})\nCheck-in: ${booking.checkInDate}\nCheck-out: ${booking.checkOutDate}\nTotal Paid: ₹${booking.totalAmount}`,
    });
  };

  const handleCancel = () => {
    if (!booking) return;
    showConfirm(
      "Cancel Reservation?",
      "Are you sure you want to cancel this stay?",
      async () => {
        await cancelBooking(booking.id, "Cancelled by traveler via mobile app");
        setBooking({ ...booking, status: "Cancelled" });
      },
      "Cancel Booking"
    );
  };

  const handleCompletePayment = () => {
    if (!booking || confirmingPay) return;
    setCheckoutOpen(true);
  };

  const handleVoucherWalletPayment = async (method: string) => {
    if (!booking || confirmingPay) return;
    setConfirmingPay(true);
    try {
      const updated = await payBooking(booking.id, method);
      setBooking(updated);
      setCheckoutOpen(false);
      showAlert("Payment Confirmed", "Your stay reservation is now confirmed.");
    } catch (err: any) {
      showAlert("Payment Update Failed", err?.message || "Please try again.");
    } finally {
      setConfirmingPay(false);
    }
  };

  const handleVoucherRazorpaySuccess = async (result: RazorpayVerifiedResult) => {
    if (result.booking) {
      setBooking(result.booking);
    } else if (booking) {
      setBooking({
        ...booking,
        status: "Confirmed",
        payment: {
          paymentReference: result.paymentId,
          provider: result.method,
          amount: booking.totalAmount,
          currency: booking.currency,
          status: "Paid",
          createdAtUtc: new Date().toISOString(),
        },
      });
    }
    setCheckoutOpen(false);
    showAlert("Payment Confirmed", "Your Razorpay payment is verified and stay is confirmed.");
  };

  const handleReviewSubmit = async () => {
    if (!booking || !comment.trim()) return;
    try {
      const res = await submitReview({
        bookingId: booking.id,
        bookingReference: booking.bookingReference,
        propertyId: booking.propertyId,
        propertySlug: booking.propertySlug,
        propertyName: booking.propertyName,
        customerName: booking.primaryGuestName,
        rating,
        comment: comment.trim(),
      });
      setSubmittedReview(res.savedReview);
      setReviewOpen(false);
      showAlert(
        "Review Published",
        "Your review is now visible below on this voucher and on the sanctuary page."
      );
    } catch (err: any) {
      showAlert("Review Failed", err?.message || "Could not submit review.");
    }
  };

  if (loading || !booking) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
      </View>
    );
  }

  const advisory = getArrivalAdvisory(booking, language);
  const isActivity = booking.bookingReference.startsWith("SAH-ACT-");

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
          <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
            <Text style={styles.refLabel}>{t.voucherPage.refLabel}</Text>
            <Text style={styles.refCode} numberOfLines={1} adjustsFontSizeToFit>
              {booking.bookingReference}
            </Text>
          </View>
          <View
            style={[
              styles.statusChip,
              booking.status === "PendingPayment" && { backgroundColor: Theme.colors.warningBg },
              booking.status === "Cancelled" && { backgroundColor: Theme.colors.dangerBg },
            ]}
          >
            <CheckCircle2
              size={14}
              color={
                booking.status === "PendingPayment"
                  ? Theme.colors.warning
                  : booking.status === "Cancelled"
                    ? Theme.colors.danger
                    : Theme.colors.forestDeep
              }
            />
            <Text
              style={[
                styles.statusChipText,
                booking.status === "PendingPayment" && { color: Theme.colors.warning },
                booking.status === "Cancelled" && { color: Theme.colors.danger },
              ]}
            >
              {booking.status === "PendingPayment" ? "Pending Payment" : booking.status}
            </Text>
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
            <Text style={styles.val}>
              {isActivity
                ? `${formatNumber(booking.totalGuests)} guests`
                : `${formatNumber(booking.totalNights)} nights`}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.label}>{t.voucherPage.primaryGuest}</Text>
        <Text style={styles.val}>{booking.primaryGuestName}</Text>
        <Text style={styles.subVal}>
          {booking.primaryGuestEmail} · {booking.primaryGuestPhone}
        </Text>

        <View style={styles.divider} />

        {booking.activities && booking.activities.length > 0 && (
          <>
            <Text style={styles.label}>Booked Resort Activities</Text>
            {booking.activities.map((act) => (
              <Text key={act.id} style={styles.subVal}>
                • {act.title} ({act.duration} · {formatNumber(act.guestsCount)} guests) —{" "}
                {formatPrice(act.totalPrice)}
              </Text>
            ))}
            <View style={styles.divider} />
          </>
        )}

        <View style={styles.row}>
          <Text style={styles.totalLabel}>{t.voucherPage.totalPaid}</Text>
          <Text style={styles.totalVal}>{formatPrice(booking.totalAmount)}</Text>
        </View>
        {booking.payment && (
          <Text style={styles.subVal}>
            {booking.payment.provider} · Ref: {booking.payment.paymentReference}
          </Text>
        )}

        {(() => {
          const mapsUrl = buildGoogleMapsUrl(resolvedLat, resolvedLng, resolvedMapsUri);
          const websiteUrl = sanitizeWebsiteUrl(resolvedWebsite);
          if (!mapsUrl && !websiteUrl && !isActivity) {
            return (
              <>
                <View style={styles.divider} />
                <Text style={styles.subVal}>Location coordinates unavailable for map directions.</Text>
              </>
            );
          }
          if (!mapsUrl && !websiteUrl) return null;
          return (
            <>
              <View style={styles.divider} />
              <View style={styles.voucherLinksRow}>
                {mapsUrl ? (
                  <Pressable
                    onPress={() => void openExternalUrl(mapsUrl)}
                    style={styles.mapsActionBtn}
                  >
                    <MapPin size={14} color={Theme.colors.forestDeep} />
                    <Text style={styles.mapsActionText}>Open in Google Maps</Text>
                    <ExternalLink size={12} color={Theme.colors.forestDeep} />
                  </Pressable>
                ) : null}
                {websiteUrl ? (
                  <Pressable
                    onPress={() => void openExternalUrl(websiteUrl)}
                    style={styles.websiteActionBtn}
                  >
                    <Globe size={14} color={Theme.colors.forestDeep} />
                    <Text style={styles.websiteActionText}>Official Resort Website</Text>
                    <ExternalLink size={12} color={Theme.colors.forestDeep} />
                  </Pressable>
                ) : null}
              </View>
            </>
          );
        })()}
      </View>

      {/* Destination-Aware Arrival Advisory */}
      <View style={styles.advisory}>
        <AlertTriangle size={18} color={Theme.colors.warning} />
        <View style={{ flex: 1 }}>
          <Text style={styles.advisoryTitle}>{advisory.title}</Text>
          <Text style={styles.advisoryText}>{advisory.body}</Text>
        </View>
      </View>

      {/* Submitted Review Card */}
      {submittedReview && (
        <View style={styles.submittedReviewCard}>
          <View style={styles.submittedReviewHeader}>
            <Text style={styles.submittedReviewTitle}>Your Submitted Review</Text>
            <View style={styles.submittedStarsRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={13}
                  color={Theme.colors.amberGold}
                  fill={s <= submittedReview.rating ? Theme.colors.amberGold : "transparent"}
                />
              ))}
            </View>
          </View>
          <Text style={styles.submittedReviewText}>{submittedReview.comment}</Text>
          {!isActivity && booking.propertySlug ? (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/stay/[slug]",
                  params: { slug: booking.propertySlug },
                })
              }
              style={styles.viewStayLink}
            >
              <ExternalLink size={13} color={Theme.colors.forestDeep} />
              <Text style={styles.viewStayLinkText}>View on Sanctuary Reviews</Text>
            </Pressable>
          ) : null}
        </View>
      )}

      {/* Actions */}
      {booking.status === "PendingPayment" && (
        <Pressable
          onPress={handleCompletePayment}
          disabled={confirmingPay}
          style={[styles.confirmPayBtn, confirmingPay && { opacity: 0.7 }]}
        >
          <CheckCircle2 size={16} color={Theme.colors.white} />
          <Text style={styles.confirmPayBtnText}>
            {confirmingPay ? "Confirming Payment..." : "Confirm & Complete Payment"}
          </Text>
        </Pressable>
      )}
      <View style={styles.actions}>
        <Pressable onPress={() => setReviewOpen(true)} style={styles.reviewBtn}>
          <Star size={16} color={Theme.colors.forestDeep} />
          <Text style={styles.reviewBtnText}>
            {submittedReview ? "Edit Review" : "Write a Review"}
          </Text>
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

      {booking && (
        <CheckoutModal
          visible={checkoutOpen}
          amount={booking.totalAmount}
          propertyName={booking.propertyName}
          bookingId={booking.id}
          receipt={booking.bookingReference}
          customerName={booking.primaryGuestName}
          customerEmail={booking.primaryGuestEmail}
          customerPhone={booking.primaryGuestPhone}
          onClose={() => setCheckoutOpen(false)}
          onConfirmPayment={handleVoucherWalletPayment}
          onRazorpaySuccess={handleVoucherRazorpaySuccess}
        />
      )}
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
  voucherLinksRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  mapsActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: Theme.radius.md,
  },
  mapsActionText: { fontSize: 12.5, fontWeight: "800", color: Theme.colors.forestDeep },
  websiteActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: Theme.radius.md,
  },
  websiteActionText: { fontSize: 12.5, fontWeight: "700", color: Theme.colors.forestDeep },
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
  submittedReviewCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.mintFresh,
    padding: 14,
    marginBottom: 14,
  },
  submittedReviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  submittedReviewTitle: {
    fontSize: 12.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  submittedStarsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  submittedReviewText: {
    fontSize: 13.5,
    lineHeight: 19,
    color: Theme.colors.charcoal,
  },
  viewStayLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    alignSelf: "flex-start",
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  viewStayLinkText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  actions: { flexDirection: "row", gap: 10 },
  confirmPayBtn: {
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: Theme.radius.md,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  confirmPayBtnText: { fontSize: 14, fontWeight: "800", color: Theme.colors.white },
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
