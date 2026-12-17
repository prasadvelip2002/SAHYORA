import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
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
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Calendar,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Globe,
  Heart,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  Phone,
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
  getCustomerBookings,
  getPropertyBySlug,
  getReviewForBooking,
  submitEnquiry,
  submitReview,
} from "../../src/lib/api";
import { AccommodationUnit, Booking, PropertyDetail, QuoteResponse } from "../../src/types";
import { CheckoutModal, RazorpayVerifiedResult } from "../../src/components/CheckoutModal";
import { CalendarPickerModal, diffDaysIso, toIsoDate } from "../../src/components/CalendarPickerModal";
import { ActivityPhotoGalleryModal } from "../../src/components/ActivityPhotoGalleryModal";
import { getActivityImagesForTitle } from "../../src/lib/activitiesData";
import { SanctuaryNativeMap } from "../../src/components/SanctuaryNativeMap";
import { MAX_WEB_WIDTH, useResponsiveLayout } from "../../src/components/ResponsiveWrap";
import { showAlert, showConfirm } from "../../src/lib/crossAlert";
import {
  buildGoogleMapsUrl,
  openExternalUrl,
  sanitizeWebsiteUrl,
} from "../../src/lib/externalLinks";

export default function StayDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, isTablet, isWideWeb, containerStyle } = useResponsiveLayout();
  const galleryWidth = Math.min(width, MAX_WEB_WIDTH);
  const galleryHeight = isWideWeb ? 430 : isTablet ? 350 : 280;
  const galleryRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const { user } = useAuth();
  const { formatPrice, formatNumber } = useLanguage();
  const { savedIds, toggleSaved } = useSaved();

  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<AccommodationUnit | null>(null);
  const [loading, setLoading] = useState(true);

  const [checkInOffset, setCheckInOffset] = useState(1);
  const [nights, setNights] = useState(2);
  const [guests, setGuests] = useState(2);
  const [selectedActivities, setSelectedActivities] = useState<Record<string, number>>({});
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [quote, setQuote] = useState<QuoteResponse | null>(null);

  const [guestName, setGuestName] = useState(user?.fullName || "");
  const [guestEmail, setGuestEmail] = useState(user?.email || "");
  const [guestPhone, setGuestPhone] = useState(user?.phoneNumber || "");
  const [specialRequests, setSpecialRequests] = useState("");
  const [formError, setFormError] = useState("");
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pendingBooking, setPendingBooking] = useState<Booking | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryMsg, setEnquiryMsg] = useState("");
  const [sendingEnquiry, setSendingEnquiry] = useState(false);

  const [eligibleBooking, setEligibleBooking] = useState<Booking | null>(null);
  const [hasExistingReview, setHasExistingReview] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [activityGallery, setActivityGallery] = useState<{
    title: string;
    subtitle?: string;
    images: string[];
  } | null>(null);

  const checkInDate = useMemo(
    () => format(addDays(new Date(), checkInOffset), "yyyy-MM-dd"),
    [checkInOffset]
  );
  const checkOutDate = useMemo(
    () => format(addDays(new Date(), checkInOffset + nights), "yyyy-MM-dd"),
    [checkInOffset, nights]
  );

  const prefilledUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (user && prefilledUserIdRef.current !== user.id) {
      prefilledUserIdRef.current = user.id;
      setGuestName((prev) => prev || user.fullName || "");
      setGuestEmail((prev) => prev || user.email || "");
      setGuestPhone((prev) => prev || user.phoneNumber || "");
    } else if (!user) {
      prefilledUserIdRef.current = null;
    }
  }, [user]);

  const loadPropertyDetails = useCallback(() => {
    if (!slug) return;
    getPropertyBySlug(slug)
      .then((res) => {
        setProperty(res);
        setSelectedUnit((prev) => prev || res.units[0] || null);
      })
      .catch(() => {
        showAlert("Not Found", "Unable to load this sanctuary.");
        router.back();
      })
      .finally(() => setLoading(false));
  }, [slug, router]);

  useFocusEffect(
    useCallback(() => {
      loadPropertyDetails();
    }, [loadPropertyDetails])
  );

  useEffect(() => {
    if (!user || !property) {
      setEligibleBooking(null);
      setHasExistingReview(false);
      return;
    }
    getCustomerBookings()
      .then(async (bookings) => {
        const matched = bookings.find(
          (b) =>
            (b.propertyId === property.id || b.propertySlug === property.slug) &&
            (b.status === "Confirmed" || b.status === "CheckedIn" || b.status === "Completed")
        );
        setEligibleBooking(matched || null);
        if (matched) {
          const existing = await getReviewForBooking(matched.id, matched.bookingReference);
          if (existing) {
            setHasExistingReview(true);
            setReviewRating(existing.rating);
            setReviewComment(existing.comment);
          } else {
            setHasExistingReview(false);
          }
        }
      })
      .catch(() => setEligibleBooking(null));
  }, [user, property?.id, property?.slug]);

  const activitySelections = useMemo(
    () =>
      Object.entries(selectedActivities)
        .filter(([, q]) => q > 0)
        .map(([activityId, quantity]) => ({ activityId, quantity })),
    [selectedActivities]
  );

  const fallbackActivitiesTotal = useMemo(() => {
    if (!property?.activities) return 0;
    return property.activities.reduce((sum, a) => {
      const q = selectedActivities[a.id] || 0;
      return sum + (q > 0 ? a.pricePerPerson * q : 0);
    }, 0);
  }, [property?.activities, selectedActivities]);

  useEffect(() => {
    if (!property || !selectedUnit) return;
    calculateQuote({
      propertyId: property.id,
      unitId: selectedUnit.id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests,
      activities: activitySelections,
      fallbackActivitiesTotal,
    })
      .then(setQuote)
      .catch(() => {});
  }, [property, selectedUnit, checkInDate, checkOutDate, guests, activitySelections, fallbackActivitiesTotal]);

  useEffect(() => {
    setPendingBooking(null);
  }, [selectedUnit?.id, checkInDate, checkOutDate, guests, selectedActivities]);

  if (loading || !property) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
      </View>
    );
  }

  const isSaved = savedIds.has(property.id);

  const handleOpenBooking = () => {
    setFormError("");
    if (!user) {
      showConfirm(
        "Sign In Required",
        "Please sign in to reserve your stay.",
        () => router.push("/auth"),
        "Sign In"
      );
      return;
    }
    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) {
      const msg =
        "Please fill in guest name, email, and mobile number in Primary Guest Details above.";
      setFormError(msg);
      showAlert("Guest Details Needed", msg);
      return;
    }
    setCheckoutOpen(true);
  };

  const handlePrepareBooking = async () => {
    if (!selectedUnit) {
      throw new Error("Please select an accommodation unit.");
    }
    if (pendingBooking) {
      return pendingBooking;
    }
    const created = await createBooking({
      propertyId: property.id,
      unitId: selectedUnit.id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests,
      primaryGuestName: guestName.trim(),
      primaryGuestEmail: guestEmail.trim(),
      primaryGuestPhone: guestPhone.trim(),
      specialRequests: specialRequests.trim() || undefined,
      activities: activitySelections,
      skipAutoPay: true,
    });
    setPendingBooking(created);
    return created;
  };

  const handleRazorpaySuccess = async (result: RazorpayVerifiedResult) => {
    const ref = result.booking?.bookingReference || pendingBooking?.bookingReference;
    setCheckoutOpen(false);
    setPendingBooking(null);
    if (ref) {
      router.replace({
        pathname: "/booking/[reference]",
        params: { reference: ref },
      });
    }
  };

  const handleConfirmPayment = async (method: string) => {
    if (!selectedUnit) return;
    try {
      const booking = pendingBooking
        ? pendingBooking
        : await createBooking({
            propertyId: property.id,
            unitId: selectedUnit.id,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            guests,
            primaryGuestName: guestName.trim(),
            primaryGuestEmail: guestEmail.trim(),
            primaryGuestPhone: guestPhone.trim(),
            specialRequests: specialRequests.trim() || undefined,
            activities: activitySelections,
            paymentProvider: method,
          });
      setCheckoutOpen(false);
      setPendingBooking(null);
      router.replace({
        pathname: "/booking/[reference]",
        params: { reference: booking.bookingReference },
      });
    } catch (err: any) {
      showAlert("Booking Failed", err?.message || "Could not complete reservation.");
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
      showConfirm(
        "Enquiry Sent",
        "Your message has been delivered to the sanctuary host.",
        () => router.push("/enquiries"),
        "View Enquiries"
      );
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

      <ScrollView ref={scrollRef} contentContainerStyle={{ paddingBottom: 110 + insets.bottom }}>
        {/* Image Gallery */}
        <View style={[containerStyle, styles.galleryWrap, isWideWeb && styles.galleryWrapWide]}>
          <View style={[styles.galleryHeroBox, isWideWeb && styles.galleryHeroBoxWide]}>
            <ScrollView
              ref={galleryRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              style={{ width: galleryWidth, height: galleryHeight }}
              onMomentumScrollEnd={(e) => {
                const idx = Math.round(e.nativeEvent.contentOffset.x / Math.max(1, galleryWidth));
                setActivePhotoIdx(idx);
              }}
            >
              {property.images.length === 0 ? (
                <View
                  style={{
                    width: galleryWidth,
                    height: galleryHeight,
                    backgroundColor: Theme.colors.mutedSage,
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 20,
                  }}
                >
                  <MapPin size={28} color={Theme.colors.forestDeep} />
                  <Text style={{ color: Theme.colors.forestDeep, fontWeight: "700", marginTop: 8 }}>
                    Host property photos pending upload
                  </Text>
                </View>
              ) : (
                property.images.map((img) => (
                  <View key={img.id} style={{ width: galleryWidth, height: galleryHeight }}>
                    <Image
                      source={{ uri: img.imageUrl }}
                      style={{ width: galleryWidth, height: galleryHeight, backgroundColor: Theme.colors.mutedSage }}
                      resizeMode="cover"
                    />
                    {img.caption ? (
                      <View style={styles.captionScrim}>
                        <Text style={styles.captionText} numberOfLines={1}>
                          {img.caption}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ))
              )}
            </ScrollView>

            {property.images.length > 1 && (
              <>
                <View style={styles.photoCounterPill}>
                  <Text style={styles.photoCounterText}>
                    {activePhotoIdx + 1} / {property.images.length}
                  </Text>
                </View>

                <Pressable
                  onPress={() => {
                    const prev =
                      (activePhotoIdx - 1 + property.images.length) % property.images.length;
                    setActivePhotoIdx(prev);
                    galleryRef.current?.scrollTo({ x: prev * galleryWidth, animated: true });
                  }}
                  style={[styles.galleryNavBtn, { left: 12 }]}
                  hitSlop={8}
                >
                  <ChevronLeft size={20} color={Theme.colors.white} />
                </Pressable>

                <Pressable
                  onPress={() => {
                    const next = (activePhotoIdx + 1) % property.images.length;
                    setActivePhotoIdx(next);
                    galleryRef.current?.scrollTo({ x: next * galleryWidth, animated: true });
                  }}
                  style={[styles.galleryNavBtn, { right: 12 }]}
                  hitSlop={8}
                >
                  <ChevronRight size={20} color={Theme.colors.white} />
                </Pressable>
              </>
            )}
          </View>

          {property.images.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbStrip}
            >
              {property.images.map((img, idx) => {
                const active = idx === activePhotoIdx;
                return (
                  <Pressable
                    key={`${img.id}-thumb`}
                    onPress={() => {
                      setActivePhotoIdx(idx);
                      galleryRef.current?.scrollTo({ x: idx * galleryWidth, animated: true });
                    }}
                    style={[styles.thumbBox, active && styles.thumbBoxActive]}
                  >
                    <Image
                      source={{ uri: img.imageUrl }}
                      style={styles.thumbImg}
                      resizeMode="cover"
                    />
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>

        <View style={[styles.content, containerStyle]}>
          {/* Header Info */}
          <View style={styles.metaRow}>
            <View style={styles.catBadge}>
              <Text style={styles.catBadgeText}>{property.categoryName}</Text>
            </View>
            <View style={styles.ratingRow}>
              <Star size={14} color={Theme.colors.amberGold} fill={Theme.colors.amberGold} />
              <Text style={styles.ratingText}>
                {formatNumber((property.averageRating || 0).toFixed(1))} ({formatNumber(property.reviewCount || 0)} reviews)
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
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 18, marginBottom: 10 }}>
            <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>Dates &amp; Travelers</Text>
            <Pressable
              onPress={() => setCalendarOpen(true)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: Theme.colors.forestDeep,
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: Theme.radius.full,
              }}
            >
              <Calendar size={13} color={Theme.colors.mintFresh} />
              <Text style={{ fontSize: 12, fontWeight: "700", color: Theme.colors.white }}>
                Open Calendar
              </Text>
            </Pressable>
          </View>
          <View style={styles.bookingConfigCard}>
            <View style={styles.stepperRow}>
              <Pressable onPress={() => setCalendarOpen(true)} style={styles.stepperLabelWrap}>
                <Calendar size={16} color={Theme.colors.forestDeep} />
                <View>
                  <Text style={styles.stepperTitle}>Check-in Date (Tap for Calendar)</Text>
                  <Text style={styles.stepperSub}>{checkInDate}</Text>
                </View>
              </Pressable>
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
              <Pressable onPress={() => setCalendarOpen(true)} style={styles.stepperLabelWrap}>
                <Clock size={16} color={Theme.colors.forestDeep} />
                <View>
                  <Text style={styles.stepperTitle}>Check-out ({checkOutDate})</Text>
                  <Text style={styles.stepperSub}>{formatNumber(nights)} nights · Tap for Calendar</Text>
                </View>
              </Pressable>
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

          {/* Resort Activities Add-On */}
          {property.activities && property.activities.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Add Resort Activities (Optional)</Text>
              <Text style={[styles.stepperSub, { marginBottom: 10 }]}>
                Activities hosted directly by {property.name} — reserve together with your stay.
              </Text>
              {property.activities.map((act) => {
                const qty = selectedActivities[act.id] || 0;
                const isSelected = qty > 0;
                const actImages = getActivityImagesForTitle(act.title, (act as any).imageUrl);
                return (
                  <View
                    key={act.id}
                    style={[styles.unitCard, isSelected && styles.unitCardActive]}
                  >
                    <Pressable
                      onPress={() =>
                        setActivityGallery({
                          title: act.title,
                          subtitle: `${property.name} · ${act.duration}`,
                          images: actImages,
                        })
                      }
                      style={styles.actThumbWrap}
                    >
                      <Image
                        source={{ uri: actImages[0] }}
                        style={styles.actThumbImg}
                        resizeMode="cover"
                      />
                      <View style={styles.actThumbBadge}>
                        <Camera size={9} color={Theme.colors.white} />
                        <Text style={styles.actThumbBadgeText}>{actImages.length}</Text>
                      </View>
                    </Pressable>

                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <Text style={styles.unitName}>{act.title}</Text>
                      <Text style={styles.unitMeta}>
                        {act.duration} · {formatPrice(act.pricePerPerson)} / guest
                      </Text>
                      {act.description ? (
                        <Text style={[styles.unitMeta, { marginTop: 4 }]} numberOfLines={2}>
                          {act.description}
                        </Text>
                      ) : null}
                    </View>

                    {!isSelected ? (
                      <Pressable
                        onPress={() =>
                          setSelectedActivities((prev) => ({
                            ...prev,
                            [act.id]: Math.max(1, guests),
                          }))
                        }
                        style={styles.addActBtn}
                      >
                        <Plus size={13} color={Theme.colors.forestDeep} />
                        <Text style={styles.addActBtnText}>Add</Text>
                      </Pressable>
                    ) : (
                      <View style={{ alignItems: "flex-end", gap: 6 }}>
                        <View style={styles.stepperBtns}>
                          <Pressable
                            onPress={() =>
                              setSelectedActivities((prev) => {
                                const nextQty = (prev[act.id] || 1) - 1;
                                if (nextQty <= 0) {
                                  const copy = { ...prev };
                                  delete copy[act.id];
                                  return copy;
                                }
                                return { ...prev, [act.id]: nextQty };
                              })
                            }
                            style={styles.stepBtn}
                          >
                            <Minus size={14} color={Theme.colors.forestDeep} />
                          </Pressable>
                          <View style={{ justifyContent: "center", minWidth: 22, alignItems: "center" }}>
                            <Text style={styles.stepperTitle}>{formatNumber(qty)}</Text>
                          </View>
                          <Pressable
                            onPress={() =>
                              setSelectedActivities((prev) => ({
                                ...prev,
                                [act.id]: Math.min(Math.max(10, guests * 2), (prev[act.id] || 1) + 1),
                              }))
                            }
                            style={styles.stepBtn}
                          >
                            <Plus size={14} color={Theme.colors.forestDeep} />
                          </Pressable>
                        </View>
                        <Text style={styles.unitNight}>
                          {formatPrice(act.pricePerPerson * qty)}
                        </Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </>
          )}

          {/* Guest Contact Inputs */}
          <Text style={styles.sectionTitle}>Primary Guest Details</Text>
          {formError ? <Text style={styles.formErrorText}>{formError}</Text> : null}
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
              {(quote.activitiesTotal || 0) > 0 && (
                <View style={styles.quoteRow}>
                  <Text style={styles.quoteLabel}>
                    Resort Activities ({formatNumber(activitySelections.length)} selected)
                  </Text>
                  <Text style={styles.quoteVal}>{formatPrice(quote.activitiesTotal || 0)}</Text>
                </View>
              )}
              <View style={styles.quoteRow}>
                <Text style={styles.quoteLabel}>Taxes &amp; Hospitality Charges</Text>
                <Text style={styles.quoteVal}>
                  {formatPrice((quote.taxAmount || 0) + (quote.feesAmount || 0))}
                </Text>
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

          {(() => {
            const mapsUrl = buildGoogleMapsUrl(
              property.latitude,
              property.longitude,
              property.googleMapsUri
            );
            const websiteUrl = sanitizeWebsiteUrl(property.officialWebsiteUrl);
            return (
              <View style={styles.externalLinksWrap}>
                <View style={styles.externalLinksRow}>
                  {mapsUrl ? (
                    <Pressable
                      onPress={() => void openExternalUrl(mapsUrl)}
                      style={styles.mapsActionBtn}
                    >
                      <MapPin size={15} color={Theme.colors.forestDeep} />
                      <Text style={styles.mapsActionText}>Open in Google Maps</Text>
                      <ExternalLink size={13} color={Theme.colors.forestDeep} />
                    </Pressable>
                  ) : (
                    <Text style={styles.externalUnavailableText}>
                      Location coordinates unavailable for map directions.
                    </Text>
                  )}

                  {websiteUrl ? (
                    <Pressable
                      onPress={() => void openExternalUrl(websiteUrl)}
                      style={styles.websiteActionBtn}
                    >
                      <Globe size={15} color={Theme.colors.forestDeep} />
                      <Text style={styles.websiteActionText}>Official Resort Website</Text>
                      <ExternalLink size={13} color={Theme.colors.forestDeep} />
                    </Pressable>
                  ) : null}

                  {property.contactPhone ? (
                    <Pressable
                      onPress={() =>
                        void openExternalUrl(
                          `tel:${property.contactPhone!.replace(/[^+\d]/g, "")}`
                        )
                      }
                      style={styles.websiteActionBtn}
                    >
                      <Phone size={15} color={Theme.colors.forestDeep} />
                      <Text style={styles.websiteActionText}>{property.contactPhone}</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            );
          })()}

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
          <View style={styles.reviewsHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionTitle, { marginBottom: 2 }]}>Traveler Reviews</Text>
              <Text style={styles.reviewsSub}>
                {(property.reviewCount || 0) > 0
                  ? `${formatNumber((property.averageRating || 0).toFixed(1))} ★ across ${formatNumber(property.reviewCount)} verified review(s)`
                  : "Verified feedback from guests who stayed here"}
              </Text>
            </View>
            {eligibleBooking ? (
              <Pressable
                onPress={() => setReviewOpen(true)}
                style={styles.writeReviewBtn}
              >
                <Star size={14} color={Theme.colors.forestDeep} fill={Theme.colors.amberGold} />
                <Text style={styles.writeReviewBtnText}>
                  {hasExistingReview ? "Edit Review" : "Write Review"}
                </Text>
              </Pressable>
            ) : (
              <View style={styles.reviewHintPill}>
                <Text style={styles.reviewHintText}>
                  {user ? "Book stay to review" : "Sign in & book to review"}
                </Text>
              </View>
            )}
          </View>

          {(property.reviews?.length ?? 0) > 0 ? (
            (property.reviews || []).map((rev) => (
              <View key={rev.id} style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <View>
                    <Text style={styles.reviewAuthor}>{rev.customerName}</Text>
                    <Text style={styles.reviewDate}>
                      {new Date(rev.createdAtUtc).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.ratingRow}>
                    <Star size={12} color={Theme.colors.amberGold} fill={Theme.colors.amberGold} />
                    <Text style={styles.ratingText}>{rev.rating}.0</Text>
                  </View>
                </View>
                <Text style={styles.reviewComment}>{rev.comment}</Text>
              </View>
            ))
          ) : (
            <View style={styles.reviewCard}>
              <Text style={styles.reviewComment}>
                No guest reviews yet. After booking your stay, you can leave a verified rating and review right here or on your travel voucher.
              </Text>
            </View>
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

      <CalendarPickerModal
        visible={calendarOpen}
        mode="range"
        title="Select Stay Dates"
        initialStartDate={checkInDate}
        initialEndDate={checkOutDate}
        onClose={() => setCalendarOpen(false)}
        onSelectRange={(startIso, _endIso, rangeNights) => {
          const todayIso = toIsoDate(new Date());
          const offset = Math.max(0, diffDaysIso(todayIso, startIso));
          setCheckInOffset(offset);
          setNights(Math.max(1, Math.min(30, rangeNights)));
        }}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        visible={checkoutOpen}
        amount={quote?.totalPayable || (selectedUnit?.baseNightlyRate || 3500) * nights}
        propertyName={property.name}
        bookingId={pendingBooking?.id}
        receipt={pendingBooking?.bookingReference}
        customerName={guestName.trim()}
        customerEmail={guestEmail.trim()}
        customerPhone={guestPhone.trim()}
        prepareBooking={handlePrepareBooking}
        onClose={() => setCheckoutOpen(false)}
        onConfirmPayment={handleConfirmPayment}
        onRazorpaySuccess={handleRazorpaySuccess}
      />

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

      {/* Write / Edit Review Modal */}
      <Modal
        visible={reviewOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setReviewOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Review {property.name}</Text>
              <Pressable onPress={() => setReviewOpen(false)}>
                <X size={20} color={Theme.colors.charcoal} />
              </Pressable>
            </View>
            <Text style={styles.modalSub}>
              Booking Ref: {eligibleBooking?.bookingReference}
            </Text>
            <View style={styles.reviewStarsRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Pressable key={s} onPress={() => setReviewRating(s)}>
                  <Star
                    size={28}
                    color={Theme.colors.amberGold}
                    fill={s <= reviewRating ? Theme.colors.amberGold : "transparent"}
                  />
                </Pressable>
              ))}
            </View>
            <TextInput
              value={reviewComment}
              onChangeText={setReviewComment}
              multiline
              numberOfLines={4}
              placeholder="Share what you loved about your stay, meals, and hospitality..."
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.modalInput}
            />
            <Pressable
              disabled={submittingReview || !reviewComment.trim()}
              onPress={async () => {
                if (!eligibleBooking || !reviewComment.trim()) return;
                setSubmittingReview(true);
                try {
                  await submitReview({
                    bookingId: eligibleBooking.id,
                    bookingReference: eligibleBooking.bookingReference,
                    propertyId: property.id,
                    propertySlug: property.slug,
                    propertyName: property.name,
                    customerName: user?.fullName || eligibleBooking.primaryGuestName,
                    rating: reviewRating,
                    comment: reviewComment.trim(),
                  });
                  setReviewOpen(false);
                  setReviewComment("");
                  loadPropertyDetails();
                  showAlert("Review Published", "Thank you! Your verified review is now visible on this resort page.");
                } catch (err: any) {
                  showAlert("Review Failed", err?.message || "Could not publish review.");
                } finally {
                  setSubmittingReview(false);
                }
              }}
              style={[styles.modalSendBtn, (!reviewComment.trim() || submittingReview) && { opacity: 0.6 }]}
            >
              {submittingReview ? (
                <ActivityIndicator color={Theme.colors.forestDeep} />
              ) : (
                <Text style={styles.modalSendText}>Publish Review</Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
      <ActivityPhotoGalleryModal
        visible={!!activityGallery}
        title={activityGallery?.title || ""}
        subtitle={activityGallery?.subtitle}
        images={activityGallery?.images || []}
        onClose={() => setActivityGallery(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.colors.warmIvory },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  galleryWrap: { width: "100%" },
  galleryWrapWide: { paddingTop: 14 },
  galleryHeroBox: { position: "relative", overflow: "hidden", backgroundColor: Theme.colors.mutedSage },
  galleryHeroBoxWide: { borderRadius: 18 },
  galleryImg: { height: 280, backgroundColor: Theme.colors.mutedSage },
  captionScrim: {
    position: "absolute",
    left: 14,
    bottom: 14,
    backgroundColor: "rgba(18, 42, 34, 0.78)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    maxWidth: "78%",
  },
  captionText: { fontSize: 12, fontWeight: "600", color: Theme.colors.white },
  photoCounterPill: {
    position: "absolute",
    top: 14,
    right: 14,
    backgroundColor: "rgba(18, 42, 34, 0.78)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  photoCounterText: { fontSize: 11.5, fontWeight: "700", color: Theme.colors.white },
  galleryNavBtn: {
    position: "absolute",
    top: "50%",
    marginTop: -19,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(18, 42, 34, 0.72)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  thumbStrip: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 2,
    gap: 10,
  },
  thumbBox: {
    width: 86,
    height: 58,
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "transparent",
    opacity: 0.72,
  },
  thumbBoxActive: {
    borderColor: Theme.colors.forestDeep,
    opacity: 1,
  },
  thumbImg: { width: "100%", height: "100%" },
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
  formErrorText: {
    color: Theme.colors.danger,
    fontSize: 12.5,
    fontWeight: "700",
    backgroundColor: Theme.colors.dangerBg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 8,
  },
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
  addActBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Theme.radius.full,
  },
  addActBtnText: { fontSize: 12.5, fontWeight: "800", color: Theme.colors.forestDeep },
  actThumbWrap: {
    width: 64,
    height: 64,
    borderRadius: 10,
    overflow: "hidden",
    marginRight: 10,
    backgroundColor: Theme.colors.mutedSage,
    position: "relative",
    flexShrink: 0,
  },
  actThumbImg: { width: "100%", height: "100%" },
  actThumbBadge: {
    position: "absolute",
    bottom: 4,
    right: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "rgba(10, 27, 20, 0.82)",
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 999,
  },
  actThumbBadgeText: { color: Theme.colors.white, fontSize: 9.5, fontWeight: "700" },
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
  externalLinksWrap: { marginTop: 10, gap: 6 },
  externalLinksRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  mapsActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Theme.radius.md,
  },
  mapsActionText: { fontSize: 13, fontWeight: "800", color: Theme.colors.forestDeep },
  websiteActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Theme.radius.md,
  },
  websiteActionText: { fontSize: 13, fontWeight: "700", color: Theme.colors.forestDeep },
  externalUnavailableText: { fontSize: 12, color: Theme.colors.slateMuted },
  attributionText: { fontSize: 11, color: Theme.colors.slateMuted },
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
  reviewTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 },
  reviewAuthor: { fontSize: 14, fontWeight: "700", color: Theme.colors.charcoal },
  reviewDate: { fontSize: 11, color: Theme.colors.slateMuted, marginTop: 1 },
  reviewComment: { fontSize: 13, lineHeight: 19, color: Theme.colors.slateMuted },
  reviewsHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 14,
    marginBottom: 10,
  },
  reviewsSub: { fontSize: 12, color: Theme.colors.slateMuted },
  writeReviewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  writeReviewBtnText: { fontSize: 12.5, fontWeight: "800", color: Theme.colors.forestDeep },
  reviewHintPill: {
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  reviewHintText: { fontSize: 11, fontWeight: "700", color: Theme.colors.forestDeep },
  reviewStarsRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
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
