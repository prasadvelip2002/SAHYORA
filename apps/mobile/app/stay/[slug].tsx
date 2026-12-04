import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { addDays, format } from "date-fns";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Calendar,
  Check,
  Clock,
  Heart,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Users,
  X,
} from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useAuth } from "../../src/context/AuthContext";
import { useLanguage } from "../../src/context/LanguageContext";
import { useSaved } from "../../src/context/SavedContext";
import {
  calculateQuote,
  createBooking,
  getPropertyBySlug,
  submitEnquiry,
} from "../../src/lib/api";
import { AccommodationUnit, PropertyDetail, QuoteResponse } from "../../src/types";
import { CheckoutModal } from "../../src/components/CheckoutModal";
import { SanctuaryNativeMap } from "../../src/components/SanctuaryNativeMap";
import { useResponsiveLayout } from "../../src/components/ResponsiveWrap";

export default function StayDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, containerStyle } = useResponsiveLayout();
  const galleryWidth = Math.min(width, 1140);
  const { user } = useAuth();
  const { formatPrice, formatNumber } = useLanguage();
  const { savedIds, toggleSaved } = useSaved();

  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<AccommodationUnit | null>(null);
  const [loading, setLoading] = useState(true);

  const [checkInOffset, setCheckInOffset] = useState(1);
  const [nights, setNights] = useState(2);
  const [guests, setGuests] = useState(2);
  const [quote, setQuote] = useState<QuoteResponse | null>(null);

  const [guestName, setGuestName] = useState(user?.fullName || "");
  const [guestEmail, setGuestEmail] = useState(user?.email || "");
  const [guestPhone, setGuestPhone] = useState(user?.phoneNumber || "");
  const [specialRequests, setSpecialRequests] = useState("");

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryMsg, setEnquiryMsg] = useState("");
  const [sendingEnquiry, setSendingEnquiry] = useState(false);

  const checkInDate = useMemo(
    () => format(addDays(new Date(), checkInOffset), "yyyy-MM-dd"),
    [checkInOffset]
  );
  const checkOutDate = useMemo(
    () => format(addDays(new Date(), checkInOffset + nights), "yyyy-MM-dd"),
    [checkInOffset, nights]
  );

  useEffect(() => {
    if (user) {
      if (!guestName) setGuestName(user.fullName);
      if (!guestEmail) setGuestEmail(user.email);
      if (!guestPhone && user.phoneNumber) setGuestPhone(user.phoneNumber);
    }
  }, [user, guestName, guestEmail, guestPhone]);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getPropertyBySlug(slug)
      .then((res) => {
        setProperty(res);
        setSelectedUnit(res.units[0] || null);
      })
      .catch(() => {
        Alert.alert("Not Found", "Unable to load this sanctuary.");
        router.back();
      })
      .finally(() => setLoading(false));
  }, [slug, router]);

  useEffect(() => {
    if (!property || !selectedUnit) return;
    calculateQuote({
      propertyId: property.id,
      unitId: selectedUnit.id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests,
    })
      .then(setQuote)
      .catch(() => {});
  }, [property, selectedUnit, checkInDate, checkOutDate, guests]);

  if (loading || !property) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
      </View>
    );
  }

  const isSaved = savedIds.has(property.id);

  const handleOpenBooking = () => {
    if (!user) {
      Alert.alert("Sign In Required", "Please sign in to reserve your stay.", [
        { text: "Cancel", style: "cancel" },
        { text: "Sign In", onPress: () => router.push("/auth") },
      ]);
      return;
    }
    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) {
      Alert.alert(
        "Guest Details Needed",
        "Please fill in guest name, email, and phone number below before proceeding to payment."
      );
      return;
    }
    setCheckoutOpen(true);
  };

  const handleConfirmPayment = async (method: string) => {
    if (!selectedUnit) return;
    try {
      const booking = await createBooking({
        propertyId: property.id,
        unitId: selectedUnit.id,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        guests,
        primaryGuestName: guestName.trim(),
        primaryGuestEmail: guestEmail.trim(),
        primaryGuestPhone: guestPhone.trim(),
        specialRequests: specialRequests.trim() || undefined,
        paymentProvider: method,
      });
      setCheckoutOpen(false);
      router.replace({
        pathname: "/booking/[reference]",
        params: { reference: booking.bookingReference },
      });
    } catch (err: any) {
      Alert.alert("Booking Failed", err?.message || "Could not complete reservation.");
    }
  };

  const handleSendEnquiry = async () => {
    if (!enquiryMsg.trim()) return;
    setSendingEnquiry(true);
    try {
      await submitEnquiry({
        propertyId: property.id,
        propertyName: property.name,
        propertySlug: property.slug,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        guests,
        message: enquiryMsg.trim(),
      });
      setEnquiryOpen(false);
      setEnquiryMsg("");
      Alert.alert("Enquiry Sent", "Your message has been delivered to the sanctuary host.", [
        { text: "View Enquiries", onPress: () => router.push("/enquiries") },
        { text: "OK" },
      ]);
    } finally {
      setSendingEnquiry(false);
    }
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: property.destinationName,
          headerRight: () => (
            <Pressable
              onPress={() =>
                toggleSaved({
                  id: property.id,
                  name: property.name,
                  slug: property.slug,
                  tagline: property.tagline,
                  categoryName: property.categoryName,
                  categorySlug: property.categoryName.toLowerCase(),
                  destinationName: property.destinationName,
                  destinationSlug: property.destinationName.toLowerCase(),
                  addressLine: property.addressLine,
                  primaryImageUrl: property.images[0]?.imageUrl,
                  startingPrice: property.units[0]?.baseNightlyRate || 3500,
                  averageRating: property.averageRating,
                  reviewCount: property.reviewCount,
                  isInstantBookable: property.isInstantBookable,
                  amenities: property.amenities,
                  latitude: property.latitude,
                  longitude: property.longitude,
                })
              }
              hitSlop={10}
            >
              <Heart
                size={22}
                color={isSaved ? Theme.colors.danger : Theme.colors.white}
                fill={isSaved ? Theme.colors.danger : "transparent"}
              />
            </Pressable>
          ),
        }}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }}>
        {/* Image Gallery */}
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={containerStyle}>
          {property.images.map((img) => (
            <Image
              key={img.id}
              source={{ uri: img.imageUrl }}
              style={[styles.galleryImg, { width: galleryWidth }]}
              resizeMode="cover"
            />
          ))}
        </ScrollView>

        <View style={[styles.content, containerStyle]}>
          {/* Header Info */}
          <View style={styles.metaRow}>
            <View style={styles.catBadge}>
              <Text style={styles.catBadgeText}>{property.categoryName}</Text>
            </View>
            <View style={styles.ratingRow}>
              <Star size={14} color={Theme.colors.amberGold} fill={Theme.colors.amberGold} />
              <Text style={styles.ratingText}>
                {formatNumber(property.averageRating.toFixed(1))} ({formatNumber(property.reviewCount)} reviews)
              </Text>
            </View>
          </View>

          <Text style={styles.title}>{property.name}</Text>

          <View style={styles.locRow}>
            <MapPin size={14} color={Theme.colors.forestEvergreen} />
            <Text style={styles.locText}>{property.addressLine}</Text>
          </View>

          <Text style={styles.description}>{property.description}</Text>

          {/* Check-in / Check-out Times */}
          <View style={styles.timesCard}>
            <View style={styles.timeItem}>
              <Clock size={15} color={Theme.colors.forestDeep} />
              <View>
                <Text style={styles.timeLabel}>Check-in</Text>
                <Text style={styles.timeValue}>{property.checkInTime}</Text>
              </View>
            </View>
            <View style={styles.timeDivider} />
            <View style={styles.timeItem}>
              <Clock size={15} color={Theme.colors.forestDeep} />
              <View>
                <Text style={styles.timeLabel}>Check-out</Text>
                <Text style={styles.timeValue}>{property.checkOutTime}</Text>
              </View>
            </View>
          </View>

          {/* Amenities */}
          <Text style={styles.sectionTitle}>Sanctuary Amenities</Text>
          <View style={styles.amenitiesGrid}>
            {property.amenities.map((a) => (
              <View key={a} style={styles.amenityPill}>
                <Check size={13} color={Theme.colors.forestDeep} />
                <Text style={styles.amenityText}>{a}</Text>
              </View>
            ))}
          </View>

          {/* Unit Selection */}
          <Text style={styles.sectionTitle}>Select Accommodation Unit</Text>
          {property.units.map((u) => {
            const active = selectedUnit?.id === u.id;
            return (
              <Pressable
                key={u.id}
                onPress={() => setSelectedUnit(u)}
                style={[styles.unitCard, active && styles.unitCardActive]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.unitName}>{u.name}</Text>
                  <Text style={styles.unitMeta}>
                    Up to {formatNumber(u.maxGuests)} guests · {u.bedConfiguration}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.unitPrice}>{formatPrice(u.baseNightlyRate)}</Text>
                  <Text style={styles.unitNight}>/ night</Text>
                </View>
              </Pressable>
            );
          })}

          {/* Stay Dates & Guests */}
          <Text style={styles.sectionTitle}>Dates & Travelers</Text>
          <View style={styles.bookingConfigCard}>
            <View style={styles.stepperRow}>
              <View style={styles.stepperLabelWrap}>
                <Calendar size={16} color={Theme.colors.forestDeep} />
                <View>
                  <Text style={styles.stepperTitle}>Check-in Date</Text>
                  <Text style={styles.stepperSub}>{checkInDate}</Text>
                </View>
              </View>
              <View style={styles.stepperBtns}>
                <Pressable
                  onPress={() => setCheckInOffset((d) => Math.max(0, d - 1))}
                  style={styles.stepBtn}
                >
                  <Minus size={15} color={Theme.colors.forestDeep} />
                </Pressable>
                <Pressable
                  onPress={() => setCheckInOffset((d) => d + 1)}
                  style={styles.stepBtn}
                >
                  <Plus size={15} color={Theme.colors.forestDeep} />
                </Pressable>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.stepperRow}>
              <View style={styles.stepperLabelWrap}>
                <Clock size={16} color={Theme.colors.forestDeep} />
                <View>
                  <Text style={styles.stepperTitle}>Nights ({checkOutDate})</Text>
                  <Text style={styles.stepperSub}>{formatNumber(nights)} nights</Text>
                </View>
              </View>
              <View style={styles.stepperBtns}>
                <Pressable
                  onPress={() => setNights((n) => Math.max(1, n - 1))}
                  style={styles.stepBtn}
                >
                  <Minus size={15} color={Theme.colors.forestDeep} />
                </Pressable>
                <Pressable
                  onPress={() => setNights((n) => Math.min(14, n + 1))}
                  style={styles.stepBtn}
                >
                  <Plus size={15} color={Theme.colors.forestDeep} />
                </Pressable>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.stepperRow}>
              <View style={styles.stepperLabelWrap}>
                <Users size={16} color={Theme.colors.forestDeep} />
                <View>
                  <Text style={styles.stepperTitle}>Guests</Text>
                  <Text style={styles.stepperSub}>{formatNumber(guests)} travelers</Text>
                </View>
              </View>
              <View style={styles.stepperBtns}>
                <Pressable
                  onPress={() => setGuests((g) => Math.max(1, g - 1))}
                  style={styles.stepBtn}
                >
                  <Minus size={15} color={Theme.colors.forestDeep} />
                </Pressable>
                <Pressable
                  onPress={() =>
                    setGuests((g) => Math.min(selectedUnit?.maxGuests || 6, g + 1))
                  }
                  style={styles.stepBtn}
                >
                  <Plus size={15} color={Theme.colors.forestDeep} />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Guest Contact Inputs */}
          <Text style={styles.sectionTitle}>Primary Guest Details</Text>
          <View style={styles.guestForm}>
            <TextInput
              value={guestName}
              onChangeText={setGuestName}
              placeholder="Primary Guest Full Name"
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.input}
            />
            <TextInput
              value={guestEmail}
              onChangeText={setGuestEmail}
              placeholder="Email Address (for voucher)"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.input}
            />
            <TextInput
              value={guestPhone}
              onChangeText={setGuestPhone}
              placeholder="Mobile Number (+91 ...)"
              keyboardType="phone-pad"
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.input}
            />
            <TextInput
              value={specialRequests}
              onChangeText={setSpecialRequests}
              placeholder="Special requests (e.g. vegetarian Malnad meals, early arrival)"
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.input}
            />
          </View>

          {/* Live Quote Breakdown */}
          {quote && (
            <View style={styles.quoteCard}>
              <Text style={styles.quoteHeading}>Price Breakdown</Text>
              <View style={styles.quoteRow}>
                <Text style={styles.quoteLabel}>
                  {formatPrice(quote.basePricePerNight)} × {formatNumber(quote.totalNights)} nights
                </Text>
                <Text style={styles.quoteVal}>{formatPrice(quote.subtotal)}</Text>
              </View>
              <View style={styles.quoteRow}>
                <Text style={styles.quoteLabel}>GST & Eco-Tourism Taxes</Text>
                <Text style={styles.quoteVal}>{formatPrice(quote.taxAmount)}</Text>
              </View>
              <View style={styles.quoteRow}>
                <Text style={styles.quoteLabel}>Platform Service Fee</Text>
                <Text style={styles.quoteVal}>{formatPrice(quote.feesAmount)}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.quoteRow}>
                <Text style={styles.quoteTotalLabel}>Total Payable</Text>
                <Text style={styles.quoteTotalVal}>{formatPrice(quote.totalPayable)}</Text>
              </View>
            </View>
          )}

          {/* Location Map */}
          <Text style={styles.sectionTitle}>Location on Map</Text>
          <SanctuaryNativeMap
            height={220}
            properties={[
              {
                id: property.id,
                name: property.name,
                slug: property.slug,
                categoryName: property.categoryName,
                categorySlug: property.categoryName.toLowerCase(),
                destinationName: property.destinationName,
                destinationSlug: property.destinationName.toLowerCase(),
                addressLine: property.addressLine,
                primaryImageUrl: property.images[0]?.imageUrl,
                startingPrice: selectedUnit?.baseNightlyRate || 3500,
                averageRating: property.averageRating,
                reviewCount: property.reviewCount,
                isInstantBookable: property.isInstantBookable,
                amenities: property.amenities,
                latitude: property.latitude,
                longitude: property.longitude,
              },
            ]}
            onSelectStay={() => {}}
          />

          {/* House Rules & Cancellation */}
          <Text style={styles.sectionTitle}>House Rules & Cancellation</Text>
          <View style={styles.policyCard}>
            <View style={styles.policyRow}>
              <ShieldCheck size={16} color={Theme.colors.forestEvergreen} />
              <Text style={styles.policyText}>{property.cancellationPolicy}</Text>
            </View>
            <Text style={[styles.policyText, { marginTop: 8 }]}>{property.houseRules}</Text>
          </View>

          {/* Reviews */}
          {property.reviews.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Traveler Reviews</Text>
              {property.reviews.map((rev) => (
                <View key={rev.id} style={styles.reviewCard}>
                  <View style={styles.reviewTop}>
                    <Text style={styles.reviewAuthor}>{rev.customerName}</Text>
                    <View style={styles.ratingRow}>
                      <Star size={12} color={Theme.colors.amberGold} fill={Theme.colors.amberGold} />
                      <Text style={styles.ratingText}>{rev.rating}.0</Text>
                    </View>
                  </View>
                  <Text style={styles.reviewComment}>{rev.comment}</Text>
                </View>
              ))}
            </>
          )}
        </View>
      </ScrollView>

      {/* Bottom Sticky Booking Bar */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View>
          <Text style={styles.bottomPrice}>
            {quote ? formatPrice(quote.totalPayable) : formatPrice(selectedUnit?.baseNightlyRate || 3500)}
          </Text>
          <Text style={styles.bottomSub}>
            {quote ? `Total for ${formatNumber(quote.totalNights)} nights incl. tax` : "per night"}
          </Text>
        </View>

        <View style={styles.bottomActions}>
          <Pressable
            onPress={() => setEnquiryOpen(true)}
            style={styles.enquiryBtn}
          >
            <MessageSquare size={17} color={Theme.colors.forestDeep} />
          </Pressable>
          <Pressable onPress={handleOpenBooking} style={styles.bookBtn}>
            <Text style={styles.bookBtnText}>Book Stay</Text>
          </Pressable>
        </View>
      </View>

      {/* Checkout Modal */}
      {quote && (
        <CheckoutModal
          visible={checkoutOpen}
          amount={quote.totalPayable}
          propertyName={property.name}
          onClose={() => setCheckoutOpen(false)}
          onConfirmPayment={handleConfirmPayment}
        />
      )}

      {/* Ask Host / Enquiry Modal */}
      <Modal
        visible={enquiryOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setEnquiryOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Message Sanctuary Host</Text>
              <Pressable onPress={() => setEnquiryOpen(false)}>
                <X size={20} color={Theme.colors.charcoal} />
              </Pressable>
            </View>
            <Text style={styles.modalSub}>
              Dates: {checkInDate} → {checkOutDate} · {guests} guests
            </Text>
            <TextInput
              value={enquiryMsg}
              onChangeText={setEnquiryMsg}
              multiline
              numberOfLines={4}
              placeholder="Ask about river kayaking, Malnad meals, or group rates..."
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.modalInput}
            />
            <Pressable
              onPress={handleSendEnquiry}
              disabled={sendingEnquiry}
              style={styles.modalSendBtn}
            >
              {sendingEnquiry ? (
                <ActivityIndicator color={Theme.colors.forestDeep} />
              ) : (
                <Text style={styles.modalSendText}>Send Enquiry</Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.colors.warmIvory },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  galleryImg: { height: 280, backgroundColor: Theme.colors.mutedSage },
  content: { padding: 18 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  catBadge: { backgroundColor: Theme.colors.mutedSage, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  catBadgeText: { fontSize: 11, fontWeight: "700", color: Theme.colors.forestDeep },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontSize: 12, fontWeight: "700", color: Theme.colors.charcoal },
  title: { fontSize: 22, fontWeight: "800", color: Theme.colors.charcoal, marginBottom: 6 },
  locRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 12 },
  locText: { fontSize: 13, color: Theme.colors.slateMuted, flex: 1 },
  description: { fontSize: 14, lineHeight: 21, color: Theme.colors.charcoal, marginBottom: 16 },
  timesCard: {
    flexDirection: "row",
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 12,
    marginBottom: 18,
  },
  timeItem: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  timeDivider: { width: 1, backgroundColor: Theme.colors.sageBorder, marginHorizontal: 10 },
  timeLabel: { fontSize: 11, color: Theme.colors.slateMuted },
  timeValue: { fontSize: 14, fontWeight: "700", color: Theme.colors.charcoal },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: Theme.colors.charcoal, marginTop: 18, marginBottom: 10 },
  amenitiesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  amenityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  amenityText: { fontSize: 12, fontWeight: "600", color: Theme.colors.forestDeep },
  unitCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  unitCardActive: { borderColor: Theme.colors.forestDeep, borderWidth: 2, backgroundColor: Theme.colors.mutedSage },
  unitName: { fontSize: 15, fontWeight: "700", color: Theme.colors.charcoal },
  unitMeta: { fontSize: 12, color: Theme.colors.slateMuted, marginTop: 3 },
  unitPrice: { fontSize: 16, fontWeight: "800", color: Theme.colors.forestDeep },
  unitNight: { fontSize: 11, color: Theme.colors.slateMuted },
  bookingConfigCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
  },
  stepperRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6 },
  stepperLabelWrap: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepperTitle: { fontSize: 14, fontWeight: "700", color: Theme.colors.charcoal },
  stepperSub: { fontSize: 12, color: Theme.colors.slateMuted },
  stepperBtns: { flexDirection: "row", gap: 8 },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Theme.colors.mutedSage,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: { height: 1, backgroundColor: Theme.colors.sandLight, marginVertical: 8 },
  guestForm: { gap: 10 },
  input: {
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: Theme.colors.charcoal,
  },
  quoteCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
    marginTop: 14,
  },
  quoteHeading: { fontSize: 14, fontWeight: "800", color: Theme.colors.forestDeep, marginBottom: 8 },
  quoteRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 4 },
  quoteLabel: { fontSize: 13, color: Theme.colors.slateMuted },
  quoteVal: { fontSize: 13, fontWeight: "600", color: Theme.colors.charcoal },
  quoteTotalLabel: { fontSize: 15, fontWeight: "800", color: Theme.colors.charcoal },
  quoteTotalVal: { fontSize: 17, fontWeight: "800", color: Theme.colors.forestDeep },
  policyCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
  },
  policyRow: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  policyText: { fontSize: 13, lineHeight: 19, color: Theme.colors.slateMuted, flex: 1 },
  reviewCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
    marginBottom: 10,
  },
  reviewTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  reviewAuthor: { fontSize: 14, fontWeight: "700", color: Theme.colors.charcoal },
  reviewComment: { fontSize: 13, lineHeight: 19, color: Theme.colors.slateMuted },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sageBorder,
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bottomPrice: { fontSize: 18, fontWeight: "800", color: Theme.colors.forestDeep },
  bottomSub: { fontSize: 11, color: Theme.colors.slateMuted },
  bottomActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  enquiryBtn: {
    width: 44,
    height: 44,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.mutedSage,
    alignItems: "center",
    justifyContent: "center",
  },
  bookBtn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: Theme.radius.md,
  },
  bookBtnText: { color: Theme.colors.mintFresh, fontSize: 14, fontWeight: "800" },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(10,27,20,0.6)", justifyContent: "flex-end" },
  modalSheet: {
    backgroundColor: Theme.colors.warmIvory,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 32,
  },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  modalTitle: { fontSize: 17, fontWeight: "800", color: Theme.colors.charcoal },
  modalSub: { fontSize: 12, color: Theme.colors.slateMuted, marginBottom: 12 },
  modalInput: {
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.md,
    padding: 12,
    minHeight: 100,
    textAlignVertical: "top",
    color: Theme.colors.charcoal,
  },
  modalSendBtn: {
    backgroundColor: Theme.colors.mintFresh,
    borderRadius: Theme.radius.md,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 14,
  },
  modalSendText: { fontSize: 14, fontWeight: "800", color: Theme.colors.forestDeep },
});
