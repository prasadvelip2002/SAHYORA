import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { addDays, format } from "date-fns";
import { Stack, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Baby,
  Building2,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  MapPin,
  Maximize2,
  Search,
  Sparkles,
  Star,
  User,
  Users,
  X,
} from "lucide-react-native";
import { Theme } from "../src/constants/theme";
import { useLanguage } from "../src/context/LanguageContext";
import { useAuth } from "../src/context/AuthContext";
import { useResponsiveLayout } from "../src/components/ResponsiveWrap";
import { WebTopNav } from "../src/components/WebTopNav";
import { AnimatedHoverCard } from "../src/components/AnimatedHoverCard";
import { CheckoutModal, RazorpayVerifiedResult } from "../src/components/CheckoutModal";
import { CalendarPickerModal } from "../src/components/CalendarPickerModal";
import { ActivityPhotoGalleryModal } from "../src/components/ActivityPhotoGalleryModal";
import { Footer } from "../src/components/Footer";
import { createActivityBooking, searchProperties } from "../src/lib/api";
import { Booking, PropertySummary } from "../src/types";
import { showAlert, showConfirm } from "../src/lib/crossAlert";
import {
  ACTIVITIES_DATA,
  type ActivityItem,
  type TravelTribe,
} from "../src/lib/activitiesData";

type RegionFilter = "all" | "dandeli" | "joida" | "gokarna" | "karwar";
type SortOption = "featured" | "price-asc" | "price-desc" | "rating";

const REGIONS: { id: RegionFilter; label: string; labelKn: string }[] = [
  { id: "all", label: "All Regions", labelKn: "ಎಲ್ಲಾ" },
  { id: "dandeli", label: "Dandeli", labelKn: "ದಾಂಡೇಲಿ" },
  { id: "joida", label: "Joida", labelKn: "ಜೋಯಿಡಾ" },
  { id: "gokarna", label: "Gokarna", labelKn: "ಗೋಕರ್ಣ" },
  { id: "karwar", label: "Karwar", labelKn: "ಕಾರವಾರ" },
];

const SORT_LABELS: Record<SortOption, { en: string; kn: string }> = {
  featured: { en: "Featured", kn: "ವಿಶೇಷ" },
  "price-asc": { en: "Price: Low-High", kn: "ಕಡಿಮೆ-ಹೆಚ್ಚು" },
  "price-desc": { en: "Price: High-Low", kn: "ಹೆಚ್ಚು-ಕಡಿಮೆ" },
  rating: { en: "Top Rated", kn: "ಟಾಪ್ ರೇಟಿಂಗ್" },
};

export default function ActivitiesScreen() {
  const router = useRouter();
  const { language, formatNumber } = useLanguage();
  const { user } = useAuth();
  const { width, isTablet, isDesktop, isWideWeb, containerStyle } =
    useResponsiveLayout();
  const isKn = language === "kn";

  const [selectedTribe, setSelectedTribe] = useState<TravelTribe>("all");
  const [selectedRegion, setSelectedRegion] = useState<RegionFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [openDropdown, setOpenDropdown] = useState<"region" | "tribe" | "sort" | null>(null);

  const [detailsActivity, setDetailsActivity] = useState<ActivityItem | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [galleryActivity, setGalleryActivity] = useState<ActivityItem | null>(null);
  const [galleryPhotoIndex, setGalleryPhotoIndex] = useState(0);

  const [bookingActivity, setBookingActivity] = useState<ActivityItem | null>(null);
  const [guestCount, setGuestCount] = useState(2);
  const [preferredDate, setPreferredDate] = useState(() =>
    format(addDays(new Date(), 1), "yyyy-MM-dd")
  );
  const [guestName, setGuestName] = useState(user?.fullName || "");
  const [guestContact, setGuestContact] = useState(user?.email || "");
  const [bookingNotes, setBookingNotes] = useState("");
  const [bookingRef, setBookingRef] = useState<string | null>(null);
  const [allResorts, setAllResorts] = useState<PropertySummary[]>([]);
  const [selectedResortId, setSelectedResortId] = useState<string>("");
  const [resortPickerOpen, setResortPickerOpen] = useState(false);
  const [resortSearchQuery, setResortSearchQuery] = useState("");
  const [resortRegionFilter, setResortRegionFilter] = useState<RegionFilter>("all");
  const [resortVisibleLimit, setResortVisibleLimit] = useState(24);
  const [pendingBooking, setPendingBooking] = useState<Booking | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const loadAllResorts = async () => {
      try {
        const first = await searchProperties({ page: 1, pageSize: 100 });
        const combined = [...(first.items || [])];
        const totalPages = Math.min(first.totalPages || 1, 10);
        if (totalPages > 1) {
          const rest = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, i) =>
              searchProperties({ page: i + 2, pageSize: 100 })
            )
          );
          rest.forEach((r) => {
            if (r?.items?.length) combined.push(...r.items);
          });
        }
        const seen = new Set<string>();
        const unique = combined.filter((p) => {
          if (!p?.id || seen.has(p.id)) return false;
          seen.add(p.id);
          return true;
        });
        if (active) setAllResorts(unique);
      } catch {}
    };
    loadAllResorts();
    return () => {
      active = false;
    };
  }, []);

  const hubResorts = useMemo(() => {
    if (!bookingActivity) return [];
    const targetDest = bookingActivity.destination.toLowerCase();
    const matched = allResorts.filter(
      (p) =>
        p.destinationSlug?.toLowerCase() === targetDest ||
        p.destinationName?.toLowerCase().includes(targetDest)
    );
    return matched.length > 0 ? matched : allResorts;
  }, [allResorts, bookingActivity]);

  const resortCountsByRegion = useMemo(() => {
    const q = resortSearchQuery.trim().toLowerCase();
    const counts: Record<RegionFilter, number> = {
      all: 0,
      dandeli: 0,
      joida: 0,
      gokarna: 0,
      karwar: 0,
    };
    allResorts.forEach((p) => {
      if (q) {
        const hay = `${p.name} ${p.destinationName || ""} ${p.addressLine || ""} ${p.categoryName || ""}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      counts.all += 1;
      const slug = (p.destinationSlug || p.destinationName || "").toLowerCase();
      (["dandeli", "joida", "gokarna", "karwar"] as RegionFilter[]).forEach((hub) => {
        if (slug === hub || slug.includes(hub)) counts[hub] += 1;
      });
    });
    return counts;
  }, [allResorts, resortSearchQuery]);

  const filteredResorts = useMemo(() => {
    const q = resortSearchQuery.trim().toLowerCase();
    return allResorts.filter((p) => {
      if (resortRegionFilter !== "all") {
        const slug = (p.destinationSlug || p.destinationName || "").toLowerCase();
        if (slug !== resortRegionFilter && !slug.includes(resortRegionFilter)) {
          return false;
        }
      }
      if (q) {
        const hay = `${p.name} ${p.destinationName || ""} ${p.addressLine || ""} ${p.categoryName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allResorts, resortRegionFilter, resortSearchQuery]);

  const visibleResorts = useMemo(
    () => filteredResorts.slice(0, resortVisibleLimit),
    [filteredResorts, resortVisibleLimit]
  );

  const selectedResort = useMemo(
    () => allResorts.find((r) => r.id === selectedResortId) || hubResorts[0] || allResorts[0] || null,
    [allResorts, hubResorts, selectedResortId]
  );

  useEffect(() => {
    setPendingBooking(null);
  }, [bookingActivity?.id, guestCount, preferredDate, selectedResort?.id]);
  const [paidMethod, setPaidMethod] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState("");

  // Region & search filtered list drives the exact tribe chip counts
  const regionFilteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ACTIVITIES_DATA.filter((item) => {
      if (selectedRegion !== "all" && item.destination !== selectedRegion) return false;
      if (q) {
        const hay = [
          item.title,
          item.titleKn,
          item.destinationName,
          item.destinationNameKn,
          item.description,
          item.badge,
          item.provider || "",
          item.tribeLabel,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedRegion, searchQuery]);

  const tribeCounts = useMemo(() => {
    const counts: Record<TravelTribe, number> = {
      all: regionFilteredActivities.length,
      single: 0,
      couple: 0,
      group: 0,
      family: 0,
    };
    regionFilteredActivities.forEach((a) => {
      counts[a.tribe] = (counts[a.tribe] || 0) + 1;
    });
    return counts;
  }, [regionFilteredActivities]);

  const tribeOptions = useMemo(
    () => [
      {
        id: "all" as TravelTribe,
        label: isKn ? "ಎಲ್ಲಾ" : "All",
        count: tribeCounts.all,
      },
      {
        id: "single" as TravelTribe,
        label: isKn ? "ಒಂಟಿ" : "Solo",
        count: tribeCounts.single,
      },
      {
        id: "couple" as TravelTribe,
        label: isKn ? "ಜೋಡಿ" : "Couples",
        count: tribeCounts.couple,
      },
      {
        id: "group" as TravelTribe,
        label: isKn ? "ಗುಂಪು" : "Squad",
        count: tribeCounts.group,
      },
      {
        id: "family" as TravelTribe,
        label: isKn ? "ಕುಟುಂಬ" : "Family",
        count: tribeCounts.family,
      },
    ],
    [isKn, tribeCounts]
  );

  const filteredActivities = useMemo(() => {
    const list =
      selectedTribe === "all"
        ? regionFilteredActivities
        : regionFilteredActivities.filter((item) => item.tribe === selectedTribe);

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.pricePerPerson - b.pricePerPerson);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.pricePerPerson - a.pricePerPerson);
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => b.rating - a.rating);
    }
    return sorted;
  }, [regionFilteredActivities, selectedTribe, sortBy]);

  const activeRegionOption = useMemo(
    () => REGIONS.find((r) => r.id === selectedRegion) || REGIONS[0],
    [selectedRegion]
  );

  const activeTribeOption = useMemo(
    () => tribeOptions.find((t) => t.id === selectedTribe) || tribeOptions[0],
    [tribeOptions, selectedTribe]
  );

  const regionCounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const counts: Record<RegionFilter, number> = {
      all: 0,
      dandeli: 0,
      joida: 0,
      gokarna: 0,
      karwar: 0,
    };
    ACTIVITIES_DATA.forEach((item) => {
      if (q) {
        const hay = [
          item.title,
          item.titleKn,
          item.destinationName,
          item.destinationNameKn,
          item.description,
          item.badge,
          item.provider || "",
          item.tribeLabel,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return;
      }
      counts.all += 1;
      if (item.destination in counts) {
        counts[item.destination as RegionFilter] += 1;
      }
    });
    return counts;
  }, [searchQuery]);

  const openDetails = (act: ActivityItem) => {
    setActivePhotoIndex(0);
    setDetailsActivity(act);
  };

  const openPhotoGallery = (act: ActivityItem, startIdx = 0) => {
    setGalleryPhotoIndex(startIdx);
    setGalleryActivity(act);
  };

  const openBooking = (act: ActivityItem) => {
    setDetailsActivity(null);
    setBookingActivity(act);
    setBookingRef(null);
    setPendingBooking(null);
    setPaidMethod(null);
    setBookingError("");
    setCheckoutOpen(false);
    setGuestCount(act.tribe === "single" ? 1 : act.tribe === "group" ? 4 : 2);
    setResortPickerOpen(false);
    setResortSearchQuery("");
    setResortRegionFilter(
      (["dandeli", "joida", "gokarna", "karwar"].includes(act.destination.toLowerCase())
        ? (act.destination.toLowerCase() as RegionFilter)
        : "all")
    );
    setResortVisibleLimit(24);
    const matching = allResorts.filter(
      (p) =>
        p.destinationSlug?.toLowerCase() === act.destination.toLowerCase() ||
        p.destinationName?.toLowerCase().includes(act.destination.toLowerCase())
    );
    setSelectedResortId((matching[0] || allResorts[0])?.id || "");
    if (!guestName && user?.fullName) setGuestName(user.fullName);
    if (!guestContact && user?.email) setGuestContact(user.email);
  };

  const activityBaseAmount = bookingActivity ? bookingActivity.pricePerPerson * guestCount : 0;
  const activityHospitalityCharges = Math.round(activityBaseAmount * 0.10);
  const activityTotalPayable = activityBaseAmount + activityHospitalityCharges;

  const confirmBooking = () => {
    if (!bookingActivity) return;
    setBookingError("");
    if (!user) {
      showConfirm(
        isKn ? "ಸೈನ್ ಇನ್ ಅಗತ್ಯವಿದೆ" : "Sign In Required",
        isKn
          ? "ರೇಜರ್‌ಪೇ ಮೂಲಕ ಪಾವತಿಸಿ ಚಟುವಟಿಕೆ ಕಾಯ್ದಿರಿಸಲು ದಯವಿಟ್ಟು ಸೈನ್ ಇನ್ ಮಾಡಿ."
          : "Please sign in to pay via Razorpay and reserve this activity.",
        () => {
          setBookingActivity(null);
          router.push("/auth");
        },
        isKn ? "ಸೈನ್ ಇನ್" : "Sign In"
      );
      return;
    }
    if (!guestName.trim() || !guestContact.trim()) {
      const msg = isKn
        ? "ದಯವಿಟ್ಟು ಪೂರ್ಣ ಹೆಸರು ಮತ್ತು ಫೋನ್/ಇಮೇಲ್ ನಮೂದಿಸಿ."
        : "Please enter your full name and phone number or email before proceeding to payment.";
      setBookingError(msg);
      showAlert(isKn ? "ವಿವರಗಳು ಅಗತ್ಯವಿದೆ" : "Details Required", msg);
      return;
    }
    setCheckoutOpen(true);
  };

  const handlePrepareActivityBooking = async (): Promise<Booking> => {
    if (!bookingActivity) {
      throw new Error("No activity selected.");
    }
    if (pendingBooking) {
      return pendingBooking;
    }
    const created = await createActivityBooking({
      activityId: bookingActivity.id,
      activityTitle: bookingActivity.title,
      destinationName: bookingActivity.destinationName,
      destinationSlug: bookingActivity.destination,
      propertyId: selectedResort?.id,
      duration: bookingActivity.duration,
      imageUrl: bookingActivity.images[0],
      preferredDate,
      guests: guestCount,
      pricePerPerson: bookingActivity.pricePerPerson,
      guestName: guestName.trim(),
      guestContact: guestContact.trim(),
      notes: bookingNotes,
      paymentProvider: "Razorpay",
      skipAutoPay: true,
    });
    setPendingBooking(created);
    return created;
  };

  const handlePaymentConfirm = async (method: string, paymentReference?: string) => {
    if (!bookingActivity) return;
    const saved = await createActivityBooking({
      activityId: bookingActivity.id,
      activityTitle: bookingActivity.title,
      destinationName: bookingActivity.destinationName,
      destinationSlug: bookingActivity.destination,
      propertyId: selectedResort?.id,
      duration: bookingActivity.duration,
      imageUrl: bookingActivity.images[0],
      preferredDate,
      guests: guestCount,
      pricePerPerson: bookingActivity.pricePerPerson,
      guestName: guestName.trim(),
      guestContact: guestContact.trim(),
      notes: bookingNotes,
      paymentProvider: method,
      paymentReference,
    });
    setPaidMethod(method);
    setBookingRef(saved.bookingReference);
    setCheckoutOpen(false);
  };

  const handleActivityRazorpaySuccess = async (result: RazorpayVerifiedResult) => {
    const ref = result.booking?.bookingReference || pendingBooking?.bookingReference;
    if (ref) {
      setPaidMethod(result.method);
      setBookingRef(ref);
      setPendingBooking(null);
      setCheckoutOpen(false);
      return;
    }
    await handlePaymentConfirm(result.method, result.paymentId);
  };

  const gridCols = width >= 1100 ? 3 : width >= 680 ? 2 : 1;

  const renderTribeIcon = (id: TravelTribe, active: boolean) => {
    const color = active ? Theme.colors.white : Theme.colors.forestEvergreen;
    if (id === "single") return <User size={13} color={color} />;
    if (id === "couple") return <Heart size={13} color={color} />;
    if (id === "group") return <Users size={13} color={color} />;
    if (id === "family") return <Baby size={13} color={color} />;
    return <Sparkles size={13} color={color} />;
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Stack.Screen
        options={{
          title: isKn ? "ಚಟುವಟಿಕೆಗಳು · KaravaliGo" : "Activities · KaravaliGo",
          headerShown: !isWideWeb,
          headerStyle: { backgroundColor: Theme.colors.forestDeep },
          headerTintColor: Theme.colors.white,
        }}
      />

      {isWideWeb && <WebTopNav />}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, isWideWeb && { paddingTop: 22 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. COMPACT MOBILE HEADER OR EDITORIAL DESKTOP BANNER */}
        <View style={[containerStyle, styles.sectionWrap]}>
          {isTablet ? (
            <LinearGradient
              colors={["#173D32", "#0F2A22"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroCardWide}
            >
              <View style={styles.heroInnerRow}>
                <View style={styles.heroLeft}>
                  <View style={styles.eyebrowPill}>
                    <Sparkles size={12} color={Theme.colors.goldWarm} />
                    <Text style={styles.eyebrowText}>
                      {isKn
                        ? "ಪಶ್ಚಿಮ ಘಟ್ಟದ ಪ್ರಮಾಣೀಕೃತ ಸಾಹಸಗಳು"
                        : "WESTERN GHATS VETTED SANCTUARY PURSUITS"}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.heroTitle,
                      {
                        fontFamily: isKn ? Theme.fonts.kannada : Theme.fonts.serif,
                        fontSize: isKn ? (isDesktop ? 28 : 22) : isDesktop ? 40 : 32,
                        lineHeight: isKn ? (isDesktop ? 40 : 32) : isDesktop ? 48 : 38,
                      },
                    ]}
                  >
                    {isKn ? "ಅರಣ್ಯ ಸಾಹಸಗಳು. " : "The Field Chronicles. "}
                    <Text style={styles.heroTitleAccent}>
                      {isKn ? "ನಿಮ್ಮ ಗುಂಪಿಗೆ ತಕ್ಕಂತೆ." : "Crafted by Tribe."}
                    </Text>
                  </Text>

                  <Text style={styles.heroSub}>
                    {isKn
                      ? "ಜೋಯಿಡಾದ ಹಾರ್ನ್‌ಬಿಲ್ ವೀಕ್ಷಣೆಯಿಂದ ದಾಂಡೇಲಿಯ ಕಾಳಿ ನದಿ ರಾಫ್ಟಿಂಗ್, ಗೋಕರ್ಣ ಕಡಲತೀರದ ಚಾರಣ ಮತ್ತು ಕಾರವಾರದ ದ್ವೀಪ ಯಾನದವರೆಗೆ."
                      : "From dawn hornbill hides in Joida to Class-3 Kali river rapids in Dandeli, Gokarna sea cliff trails, and Karwar mangrove sails."}
                  </Text>
                </View>

                <View style={styles.statsBox}>
                  <View style={styles.statCol}>
                    <Text style={styles.statValue}>{ACTIVITIES_DATA.length}</Text>
                    <Text style={styles.statLabel}>
                      {isKn ? "ಸಾಹಸಗಳು" : "CURATED PURSUITS"}
                    </Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statCol}>
                    <View style={styles.statRatingRow}>
                      <Star size={16} color={Theme.colors.mintFresh} fill={Theme.colors.mintFresh} />
                      <Text style={styles.statValue}>4.9</Text>
                    </View>
                    <Text style={styles.statLabel}>
                      {isKn ? "ರೇಟಿಂಗ್" : "GUEST RATING"}
                    </Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          ) : (
            <View style={styles.mobileBanner}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.mobileBannerTitle, isKn && { fontFamily: Theme.fonts.kannada, fontSize: 15.5, lineHeight: 23 }]}>
                  {isKn ? "ಅರಣ್ಯ ಸಾಹಸಗಳು & ಚಟುವಟಿಕೆಗಳು" : "Curated Sanctuary Activities"}
                </Text>
                <Text style={styles.mobileBannerSub}>
                  {isKn
                    ? "ಸ್ಥಳೀಯ ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನದ ಪ್ರವಾಸಗಳು"
                    : "Guided river rapids, forest trails & coastal escapes"}
                </Text>
              </View>
              <View style={styles.mobileRatingBadge}>
                <Star size={12} color={Theme.colors.amberGold} fill={Theme.colors.amberGold} />
                <Text style={styles.mobileRatingText}>4.9</Text>
              </View>
            </View>
          )}
        </View>

        {/* 2. CLEAN SEARCH & DROPDOWN FILTERS */}
        <View style={[containerStyle, styles.sectionWrap, { gap: 10 }]}>
          <View style={[styles.searchBox]}>
            <Search size={16} color={Theme.colors.forestEvergreen} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={
                isKn
                  ? "ಸಾಹಸ, ರಾಫ್ಟಿಂಗ್, ಸ್ಥಳ ಹುಡುಕಿ..."
                  : "Search rafting, treks, birding, or hub..."
              }
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <X size={15} color={Theme.colors.slateMuted} />
              </Pressable>
            )}
          </View>

          <View style={styles.dropdownRow}>
            <Pressable
              onPress={() => setOpenDropdown("region")}
              style={[
                styles.dropdownTrigger,
                selectedRegion !== "all" && styles.dropdownTriggerActive,
              ]}
            >
              <MapPin
                size={14}
                color={
                  selectedRegion !== "all"
                    ? Theme.colors.white
                    : Theme.colors.forestEvergreen
                }
              />
              <View style={styles.dropdownLabelGroup}>
                <Text
                  style={[
                    styles.dropdownPrefix,
                    selectedRegion !== "all" && styles.dropdownPrefixActive,
                  ]}
                >
                  {isKn ? "ಪ್ರದೇಶ" : "Region"}
                </Text>
                <Text
                  style={[
                    styles.dropdownValue,
                    selectedRegion !== "all" && styles.dropdownValueActive,
                  ]}
                  numberOfLines={1}
                >
                  {isKn ? activeRegionOption.labelKn : activeRegionOption.label}
                </Text>
              </View>
              <ChevronDown
                size={15}
                color={
                  selectedRegion !== "all"
                    ? Theme.colors.white
                    : Theme.colors.forestDeep
                }
              />
            </Pressable>

            <Pressable
              onPress={() => setOpenDropdown("tribe")}
              style={[
                styles.dropdownTrigger,
                selectedTribe !== "all" && styles.dropdownTriggerActive,
              ]}
            >
              {renderTribeIcon(selectedTribe, selectedTribe !== "all")}
              <View style={styles.dropdownLabelGroup}>
                <Text
                  style={[
                    styles.dropdownPrefix,
                    selectedTribe !== "all" && styles.dropdownPrefixActive,
                  ]}
                >
                  {isKn ? "ಗುಂಪು" : "Group"}
                </Text>
                <Text
                  style={[
                    styles.dropdownValue,
                    selectedTribe !== "all" && styles.dropdownValueActive,
                  ]}
                  numberOfLines={1}
                >
                  {activeTribeOption.label} ({activeTribeOption.count})
                </Text>
              </View>
              <ChevronDown
                size={15}
                color={
                  selectedTribe !== "all"
                    ? Theme.colors.white
                    : Theme.colors.forestDeep
                }
              />
            </Pressable>

            <Pressable
              onPress={() => setOpenDropdown("sort")}
              style={[
                styles.dropdownTrigger,
                sortBy !== "featured" && styles.dropdownTriggerActive,
              ]}
            >
              <ArrowUpDown
                size={14}
                color={
                  sortBy !== "featured"
                    ? Theme.colors.white
                    : Theme.colors.forestEvergreen
                }
              />
              <View style={styles.dropdownLabelGroup}>
                <Text
                  style={[
                    styles.dropdownPrefix,
                    sortBy !== "featured" && styles.dropdownPrefixActive,
                  ]}
                >
                  {isKn ? "ವಿಂಗಡಣೆ" : "Sort"}
                </Text>
                <Text
                  style={[
                    styles.dropdownValue,
                    sortBy !== "featured" && styles.dropdownValueActive,
                  ]}
                  numberOfLines={1}
                >
                  {isKn ? SORT_LABELS[sortBy].kn : SORT_LABELS[sortBy].en}
                </Text>
              </View>
              <ChevronDown
                size={15}
                color={
                  sortBy !== "featured"
                    ? Theme.colors.white
                    : Theme.colors.forestDeep
                }
              />
            </Pressable>
          </View>
        </View>

        {/* 3. COMPACT META BAR */}
        <View style={[containerStyle, styles.resultsMetaRow]}>
          <Text style={styles.resultsCount}>
            {isKn
              ? `${filteredActivities.length} ಸಾಹಸಗಳು`
              : `${filteredActivities.length} pursuit${filteredActivities.length === 1 ? "" : "s"}`}
          </Text>
          <View style={styles.metaActions}>
            {(selectedRegion !== "all" || selectedTribe !== "all" || sortBy !== "featured" || searchQuery.trim() !== "") && (
              <Pressable
                onPress={() => {
                  setSelectedRegion("all");
                  setSelectedTribe("all");
                  setSortBy("featured");
                  setSearchQuery("");
                }}
                style={styles.sortBtn}
              >
                <X size={12} color={Theme.colors.forestDeep} />
                <Text style={styles.sortValue}>
                  {isKn ? "ಮರುಹೊಂದಿಸಿ" : "Reset"}
                </Text>
              </Pressable>
            )}
            <Pressable onPress={() => router.push("/experiences")} style={styles.crossLinkBtn}>
              <Compass size={13} color={Theme.colors.forestDeep} />
              <Text style={styles.crossLinkText}>
                {isKn ? "ಅನುಭವಗಳು" : "Journals"}
              </Text>
              <ArrowRight size={12} color={Theme.colors.forestDeep} />
            </Pressable>
          </View>
        </View>

        {/* 4. RESPONSIVE ACTIVITIES GRID */}
        <View style={[containerStyle, styles.sectionWrap]}>
          {filteredActivities.length === 0 ? (
            <View style={styles.emptyBox}>
              <Compass size={32} color={Theme.colors.forestDeep} />
              <Text style={styles.emptyTitle}>
                {isKn ? "ಯಾವುದೇ ಚಟುವಟಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ" : "No pursuits match these filters"}
              </Text>
              <Text style={styles.emptySub}>
                {isKn
                  ? "ಹುಡುಕಾಟವನ್ನು ತೆರವುಗೊಳಿಸಿ ಅಥವಾ ಬೇರೆ ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಿ."
                  : "Try clearing your search or switching back to All Regions."}
              </Text>
              <Pressable
                onPress={() => {
                  setSelectedTribe("all");
                  setSelectedRegion("all");
                  setSearchQuery("");
                }}
                style={styles.resetBtn}
              >
                <Text style={styles.resetBtnText}>
                  {isKn ? "ಫಿಲ್ಟರ್ ಮರುಹೊಂದಿಸಿ" : "Reset All Filters"}
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={[styles.grid, gridCols > 1 && styles.gridMulti]}>
              {filteredActivities.map((act) => {
                const cardWidth =
                  gridCols === 3 ? "31.8%" : gridCols === 2 ? "48.4%" : "100%";
                const inclusions = isKn ? act.whatsIncludedKn : act.whatsIncluded;

                return (
                  <AnimatedHoverCard
                    key={act.id}
                    onPress={() => openDetails(act)}
                    style={[styles.card, { width: cardWidth }]}
                    hoveredStyle={styles.cardHovered}
                    hoverTranslateY={-5}
                    hoverScale={1.015}
                  >
                    <View style={[styles.cardImageWrap, !isTablet && { height: 176 }]}>
                      <Image
                        source={{ uri: act.images[0] }}
                        style={styles.cardImage}
                        resizeMode="cover"
                      />
                      <LinearGradient
                        colors={["rgba(10,27,20,0.22)", "transparent", "rgba(10,27,20,0.82)"]}
                        style={StyleSheet.absoluteFill}
                      />

                      <View style={styles.cardTopBadges}>
                        <View style={styles.badgePill}>
                          <Text style={styles.badgeText} numberOfLines={1}>
                            {isKn ? act.badgeKn : act.badge}
                          </Text>
                        </View>
                        <View style={styles.cardTopRight}>
                          {act.images.length > 0 && (
                            <Pressable
                              onPress={(e) => {
                                e?.stopPropagation?.();
                                openPhotoGallery(act, 0);
                              }}
                              style={styles.photoCountPill}
                            >
                              <Camera size={11} color={Theme.colors.white} />
                              <Text style={styles.photoCountText}>
                                {act.images.length} {isKn ? "ಚಿತ್ರಗಳು" : "Photos"}
                              </Text>
                            </Pressable>
                          )}
                          <View style={styles.ratingPill}>
                            <Star size={11} color="#FBBF24" fill="#FBBF24" />
                            <Text style={styles.ratingText}>
                              {act.rating.toFixed(1)} ({act.reviewsCount})
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={styles.cardBottomImgMeta}>
                        <View style={styles.locationRow}>
                          <MapPin size={12} color={Theme.colors.mintFresh} />
                          <Text style={styles.locationText} numberOfLines={1}>
                            {isKn ? act.destinationNameKn : act.destinationName}
                          </Text>
                        </View>
                        <View style={styles.tribeTagPill}>
                          <Text style={styles.tribeTagText}>
                            {isKn ? act.tribeLabelKn : act.tribeLabel}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.cardBody}>
                      <View style={{ gap: 6 }}>
                        <Text
                          style={[styles.cardTitle, isKn && { fontFamily: Theme.fonts.kannada, fontSize: 15.5, lineHeight: 23 }]}
                          numberOfLines={2}
                        >
                          {isKn ? act.titleKn : act.title}
                        </Text>

                        {act.provider ? (
                          <Text style={styles.providerText} numberOfLines={1}>
                            {isKn ? act.providerKn || act.provider : act.provider}
                          </Text>
                        ) : null}

                        <Text style={styles.cardDesc} numberOfLines={isTablet ? 3 : 2}>
                          {isKn ? act.descriptionKn : act.description}
                        </Text>

                        <View style={styles.specRow}>
                          <View style={styles.specChip}>
                            <Clock size={11} color={Theme.colors.forestEvergreen} />
                            <Text style={styles.specText}>
                              {isKn ? act.durationKn : act.duration}
                            </Text>
                          </View>
                          <View style={styles.specChip}>
                            <Users size={11} color={Theme.colors.forestEvergreen} />
                            <Text style={styles.specText}>
                              {isKn ? act.groupSizeKn : act.groupSize}
                            </Text>
                          </View>
                          {isTablet && (
                            <View style={styles.specChip}>
                              <Text style={styles.specText}>
                                {isKn ? act.ageRecommendationKn : act.ageRecommendation}
                              </Text>
                            </View>
                          )}
                        </View>

                        {isTablet && (
                          <View style={styles.includedBox}>
                            <Text style={styles.includedHeading}>
                              ✓ {isKn ? "ಸೇರಿಸಲಾದ ಸೌಲಭ್ಯಗಳು" : "What's Included"}
                            </Text>
                            {inclusions.slice(0, 2).map((inc, idx) => (
                              <View key={idx} style={styles.includedItem}>
                                <Check size={11} color={Theme.colors.forestEvergreen} />
                                <Text style={styles.includedText} numberOfLines={1}>
                                  {inc}
                                </Text>
                              </View>
                            ))}
                          </View>
                        )}
                      </View>

                      <View style={styles.cardFooter}>
                        <View>
                          <Text style={styles.rateLabel}>
                            {isKn ? "ಪ್ರತಿ ವ್ಯಕ್ತಿಗೆ" : "DIRECT HOST RATE"}
                          </Text>
                          <View style={styles.priceRow}>
                            <Text style={[styles.priceValue, isKn && { fontFamily: Theme.fonts.kannada, fontSize: 16.5, lineHeight: 24 }]}>
                              ₹{formatNumber(act.pricePerPerson)}
                            </Text>
                            <Text style={styles.priceUnit}>
                              {" "}
                              {isKn ? act.priceUnitKn : act.priceUnit}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.cardActions}>
                          <Pressable
                            onPress={() => openDetails(act)}
                            style={styles.detailsBtn}
                          >
                            <Text style={styles.detailsBtnText}>
                              {isKn ? "ವಿವರ" : "Details"}
                            </Text>
                          </Pressable>
                          <Pressable
                            onPress={() => openBooking(act)}
                            style={styles.reserveBtn}
                          >
                            <Text style={styles.reserveBtnText}>
                              {isKn ? "ಬುಕ್" : "Reserve"}
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  </AnimatedHoverCard>
                );
              })}
            </View>
          )}
        </View>

        <Footer />
      </ScrollView>

      {/* QUICK DETAILS MODAL */}
      <Modal
        visible={!!detailsActivity && !galleryActivity}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailsActivity(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, isTablet && { maxWidth: 640 }]}>
            {detailsActivity && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeaderRow}>
                  <View style={styles.modalBadgePill}>
                    <Text style={styles.modalBadgeText}>
                      {isKn ? detailsActivity.badgeKn : detailsActivity.badge}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setDetailsActivity(null)}
                    style={styles.modalCloseBtn}
                  >
                    <X size={18} color={Theme.colors.charcoal} />
                  </Pressable>
                </View>

                <View style={styles.modalHeroWrap}>
                  <Pressable
                    onPress={() => openPhotoGallery(detailsActivity, activePhotoIndex)}
                    style={{ width: "100%" }}
                  >
                    <Image
                      source={{
                        uri:
                          detailsActivity.images[activePhotoIndex] ||
                          detailsActivity.images[0],
                      }}
                      style={styles.modalHeroImg}
                      resizeMode="cover"
                    />
                  </Pressable>

                  {detailsActivity.images.length > 1 && (
                    <>
                      <Pressable
                        onPress={() =>
                          setActivePhotoIndex((prev) =>
                            (prev - 1 + detailsActivity.images.length) %
                            detailsActivity.images.length
                          )
                        }
                        style={[styles.heroNavArrow, { left: 10 }]}
                      >
                        <ChevronLeft size={16} color={Theme.colors.white} />
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          setActivePhotoIndex((prev) =>
                            (prev + 1) % detailsActivity.images.length
                          )
                        }
                        style={[styles.heroNavArrow, { right: 10 }]}
                      >
                        <ChevronRight size={16} color={Theme.colors.white} />
                      </Pressable>
                    </>
                  )}

                  <View style={styles.heroOverlayBar}>
                    <View style={styles.heroCounterPill}>
                      <Camera size={11} color={Theme.colors.white} />
                      <Text style={styles.heroCounterText}>
                        {activePhotoIndex + 1} / {detailsActivity.images.length}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => openPhotoGallery(detailsActivity, activePhotoIndex)}
                      style={styles.heroCounterPill}
                    >
                      <Maximize2 size={11} color={Theme.colors.white} />
                      <Text style={styles.heroCounterText}>
                        {isKn ? "ಪೂರ್ಣ ಚಿತ್ರ" : "Full Photos"}
                      </Text>
                    </Pressable>
                  </View>
                </View>

                {detailsActivity.images.length > 1 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.thumbRow}
                  >
                    {detailsActivity.images.map((img, i) => (
                      <Pressable
                        key={i}
                        onPress={() => setActivePhotoIndex(i)}
                        style={[
                          styles.thumbWrap,
                          activePhotoIndex === i && styles.thumbWrapActive,
                        ]}
                      >
                        <Image source={{ uri: img }} style={styles.thumbImg} />
                      </Pressable>
                    ))}
                  </ScrollView>
                )}

                <Text style={styles.modalTitle}>
                  {isKn ? detailsActivity.titleKn : detailsActivity.title}
                </Text>

                <View style={styles.modalMetaRow}>
                  <MapPin size={13} color={Theme.colors.forestEvergreen} />
                  <Text style={styles.modalMetaText}>
                    {isKn
                      ? detailsActivity.destinationNameKn
                      : detailsActivity.destinationName}
                  </Text>
                  <Text style={styles.modalMetaDot}>•</Text>
                  <Clock size={13} color={Theme.colors.forestEvergreen} />
                  <Text style={styles.modalMetaText}>
                    {isKn ? detailsActivity.durationKn : detailsActivity.duration}
                  </Text>
                </View>

                <Text style={styles.modalDesc}>
                  {isKn ? detailsActivity.descriptionKn : detailsActivity.description}
                </Text>

                <View style={styles.modalDetailGrid}>
                  <View style={styles.modalDetailCell}>
                    <Text style={styles.modalCellLabel}>
                      {isKn ? "ತೀವ್ರತೆ" : "INTENSITY"}
                    </Text>
                    <Text style={styles.modalCellVal}>
                      {isKn ? detailsActivity.intensityKn : detailsActivity.intensity}
                    </Text>
                  </View>
                  <View style={styles.modalDetailCell}>
                    <Text style={styles.modalCellLabel}>
                      {isKn ? "ಉತ್ತಮ ಸಮಯ" : "BEST WINDOW"}
                    </Text>
                    <Text style={styles.modalCellVal}>
                      {isKn ? detailsActivity.bestTimeKn : detailsActivity.bestTime}
                    </Text>
                  </View>
                </View>

                <View style={styles.includedBox}>
                  <Text style={styles.includedHeading}>
                    ✓ {isKn ? "ಪೂರ್ಣ ವಿವರಗಳು" : "Everything Included"}
                  </Text>
                  {(isKn
                    ? detailsActivity.whatsIncludedKn
                    : detailsActivity.whatsIncluded
                  ).map((item, idx) => (
                    <View key={idx} style={styles.includedItem}>
                      <Check size={12} color={Theme.colors.forestEvergreen} />
                      <Text style={styles.includedText}>{item}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.modalFooter}>
                  <View style={{ flex: 1, minWidth: 160 }}>
                    <Text style={styles.rateLabel}>
                      {isKn ? "ಒಟ್ಟು ದರ" : "DIRECT RATE"}
                    </Text>
                    <Text style={styles.priceValue}>
                      ₹{formatNumber(detailsActivity.pricePerPerson)}{" "}
                      <Text style={styles.priceUnit}>
                        {isKn ? detailsActivity.priceUnitKn : detailsActivity.priceUnit}
                      </Text>
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => openBooking(detailsActivity)}
                    style={[styles.modalPrimaryBtn, { flexShrink: 0 }]}
                  >
                    <Text style={styles.modalPrimaryBtnText}>
                      {isKn ? "ಈಗಲೇ ಕಾಯ್ದಿರಿಸಿ" : "Reserve This Pursuit"}
                    </Text>
                  </Pressable>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* RESERVE PURSUIT MODAL */}
      <Modal
        visible={!!bookingActivity && !checkoutOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setBookingActivity(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, isTablet && { maxWidth: 520 }]}>
            {bookingActivity && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeaderRow}>
                  {resortPickerOpen && !bookingRef ? (
                    <Pressable
                      onPress={() => setResortPickerOpen(false)}
                      style={styles.resortBackBtn}
                    >
                      <ArrowLeft size={16} color={Theme.colors.forestDeep} />
                      <Text style={styles.resortBackBtnText}>
                        {isKn ? "ಬುಕಿಂಗ್‌ಗೆ ಹಿಂತಿರುಗಿ" : "Select Partner Resort"}
                      </Text>
                    </Pressable>
                  ) : (
                    <Text style={styles.bookingHeader}>
                      {isKn ? "ಸಾಹಸ ಕಾಯ್ದಿರಿಸುವಿಕೆ" : "Reserve & Pay for Pursuit"}
                    </Text>
                  )}
                  <Pressable
                    onPress={() => {
                      setResortPickerOpen(false);
                      setBookingActivity(null);
                    }}
                    style={styles.modalCloseBtn}
                  >
                    <X size={18} color={Theme.colors.charcoal} />
                  </Pressable>
                </View>

                {bookingRef ? (
                  <View style={styles.confirmedBox}>
                    <CheckCircle2 size={44} color={Theme.colors.success} />
                    <Text style={styles.confirmedTitle}>
                      {isKn ? "ಪಾವತಿ ಮತ್ತು ಕಾಯ್ದಿರಿಸುವಿಕೆ ಯಶಸ್ವಿ!" : "Pursuit Paid & Confirmed!"}
                    </Text>
                    <Text style={styles.confirmedRef}>Ref: {bookingRef}</Text>
                    {paidMethod && (
                      <Text style={styles.paidChip}>
                        {isKn
                          ? `ಪಾವತಿಸಿದ ಮೊತ್ತ: ₹${formatNumber(activityTotalPayable)} · ${paidMethod}`
                          : `Paid ₹${formatNumber(activityTotalPayable)} via ${paidMethod}`}
                      </Text>
                    )}
                    <Text style={styles.confirmedSub}>
                      {isKn
                        ? `${bookingActivity.titleKn} (${guestCount} ಅತಿಥಿಗಳು • ${preferredDate}) ದೃಢೀಕರಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಟ್ರಿಪ್ಸ್ ವಿಭಾಗದಲ್ಲಿ ವೋಚರ್ ಲಭ್ಯವಿದೆ.`
                        : `Your confirmed booking for ${bookingActivity.title} (${guestCount} guests • ${preferredDate}) has been saved to My Trips.`}
                    </Text>
                    <View style={styles.confirmedBtnRow}>
                      <Pressable
                        onPress={() => {
                          const ref = bookingRef;
                          setBookingActivity(null);
                          if (ref) {
                            router.push({
                              pathname: "/booking/[reference]",
                              params: { reference: ref },
                            });
                          }
                        }}
                        style={styles.modalPrimaryBtn}
                      >
                        <Text style={styles.modalPrimaryBtnText}>
                          {isKn ? "ವೋಚರ್ ನೋಡಿ" : "View Voucher"}
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setBookingActivity(null)}
                        style={styles.modalSecondaryBtn}
                      >
                        <Text style={styles.modalSecondaryBtnText}>
                          {isKn ? "ಮುಕ್ತಾಯಗೊಳಿಸಿ" : "Done Exploring"}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : resortPickerOpen ? (
                  <View style={styles.resortPickerWrap}>
                    <Text style={styles.resortPickerHint}>
                      {isKn
                        ? "ಈ ಸಾಹಸವನ್ನು ಯಾವ ಪಾಲುದಾರ ರೆಸಾರ್ಟ್‌ನೊಂದಿಗೆ ಬುಕ್ ಮಾಡಬೇಕು ಎಂಬುದನ್ನು ಹುಡುಕಿ ಮತ್ತು ಆಯ್ಕೆಮಾಡಿ."
                        : `Search by resort name or filter by hub (${allResorts.length} partner resorts).`}
                    </Text>

                    <View style={styles.resortSearchBox}>
                      <Search size={15} color={Theme.colors.slateMuted} />
                      <TextInput
                        value={resortSearchQuery}
                        onChangeText={(val) => {
                          setResortSearchQuery(val);
                          setResortVisibleLimit(24);
                        }}
                        placeholder={
                          isKn
                            ? "ರೆಸಾರ್ಟ್ ಹೆಸರು ಅಥವಾ ಸ್ಥಳ ಹುಡುಕಿ..."
                            : "Search resort by name or location..."
                        }
                        placeholderTextColor={Theme.colors.slateMuted}
                        style={styles.resortSearchInput}
                      />
                      {resortSearchQuery.length > 0 && (
                        <Pressable
                          onPress={() => {
                            setResortSearchQuery("");
                            setResortVisibleLimit(24);
                          }}
                          style={{ padding: 4 }}
                        >
                          <X size={14} color={Theme.colors.slateMuted} />
                        </Pressable>
                      )}
                    </View>

                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.resortFilterRow}
                    >
                      {REGIONS.map((reg) => {
                        const active = resortRegionFilter === reg.id;
                        const count = resortCountsByRegion[reg.id] ?? 0;
                        return (
                          <Pressable
                            key={reg.id}
                            onPress={() => {
                              setResortRegionFilter(reg.id);
                              setResortVisibleLimit(24);
                            }}
                            style={[
                              styles.quickDatePill,
                              active && styles.quickDatePillActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.quickDateText,
                                active && styles.quickDateTextActive,
                              ]}
                            >
                              {isKn ? reg.labelKn : reg.label} ({count})
                            </Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>

                    <Text style={styles.resortResultCount}>
                      {filteredResorts.length}{" "}
                      {filteredResorts.length === 1 ? "partner resort" : "partner resorts"} found
                    </Text>

                    {visibleResorts.length === 0 ? (
                      <View style={styles.resortEmptyBox}>
                        <Building2 size={24} color={Theme.colors.slateMuted} />
                        <Text style={styles.resortEmptyTitle}>
                          No partner resorts match "{resortSearchQuery}"
                        </Text>
                        <Pressable
                          onPress={() => {
                            setResortSearchQuery("");
                            setResortRegionFilter("all");
                          }}
                          style={styles.resortChangeBtn}
                        >
                          <Text style={styles.resortChangeBtnText}>Show All Resorts</Text>
                        </Pressable>
                      </View>
                    ) : (
                      <View style={styles.resortCardList}>
                        {visibleResorts.map((r) => {
                          const isSelected = selectedResort?.id === r.id;
                          const photoUri = r.primaryImageUrl || r.imageUrls?.[0] || "";
                          const locationLabel = r.addressLine
                            ? `${r.destinationName || ""} · ${r.addressLine}`
                            : r.destinationName || "Karavali Sanctuary";
                          return (
                            <Pressable
                              key={r.id}
                              onPress={() => {
                                setSelectedResortId(r.id);
                                setResortPickerOpen(false);
                              }}
                              style={[
                                styles.resortPickCard,
                                isSelected && styles.resortPickCardActive,
                              ]}
                            >
                              {photoUri ? (
                                <Image
                                  source={{ uri: photoUri }}
                                  style={styles.resortPickImg}
                                  resizeMode="cover"
                                />
                              ) : (
                                <View style={styles.resortPickImgFallback}>
                                  <Building2 size={20} color={Theme.colors.forestDeep} />
                                </View>
                              )}

                              <View style={styles.resortPickBody}>
                                <Text style={styles.resortPickName} numberOfLines={2}>
                                  {r.name}
                                </Text>
                                <View style={styles.resortPickLocRow}>
                                  <MapPin size={11} color={Theme.colors.slateMuted} />
                                  <Text style={styles.resortPickLoc} numberOfLines={1}>
                                    {locationLabel}
                                  </Text>
                                </View>
                                <View style={styles.resortPickMetaRow}>
                                  {!!r.categoryName && (
                                    <View style={styles.resortCategoryTag}>
                                      <Text style={styles.resortCategoryTagText} numberOfLines={1}>
                                        {r.categoryName}
                                      </Text>
                                    </View>
                                  )}
                                  {r.averageRating > 0 && (
                                    <View style={styles.resortRatingWrap}>
                                      <Star
                                        size={11}
                                        color={Theme.colors.goldWarm}
                                        fill={Theme.colors.goldWarm}
                                      />
                                      <Text style={styles.resortRatingText}>
                                        {r.averageRating.toFixed(1)}
                                      </Text>
                                    </View>
                                  )}
                                </View>
                              </View>

                              <View
                                style={[
                                  styles.resortSelectCircle,
                                  isSelected && styles.resortSelectCircleActive,
                                ]}
                              >
                                {isSelected && <Check size={13} color={Theme.colors.white} />}
                              </View>
                            </Pressable>
                          );
                        })}

                        {filteredResorts.length > visibleResorts.length && (
                          <Pressable
                            onPress={() => setResortVisibleLimit((prev) => prev + 24)}
                            style={styles.resortLoadMoreBtn}
                          >
                            <Text style={styles.resortLoadMoreText}>
                              Show More Resorts ({visibleResorts.length} of {filteredResorts.length})
                            </Text>
                          </Pressable>
                        )}
                      </View>
                    )}
                  </View>
                ) : (
                  <>
                    <Text style={styles.bookingActivityTitle}>
                      {isKn ? bookingActivity.titleKn : bookingActivity.title}
                    </Text>
                    <Text style={styles.bookingSub}>
                      {isKn
                        ? bookingActivity.destinationNameKn
                        : bookingActivity.destinationName}{" "}
                      · ₹{formatNumber(bookingActivity.pricePerPerson)}{" "}
                      {isKn ? bookingActivity.priceUnitKn : bookingActivity.priceUnit}
                    </Text>

                    {allResorts.length > 0 && (
                      <>
                        <Text style={styles.fieldLabel}>
                          {isKn
                            ? `ಪಾಲುದಾರ ರೆಸಾರ್ಟ್ (${bookingActivity.destination.toUpperCase()})`
                            : `Base Destination & Partner Resort (${bookingActivity.destination.toUpperCase()})`}
                        </Text>
                        <Pressable
                          onPress={() => setResortPickerOpen(true)}
                          style={styles.selectedResortCard}
                        >
                          {(selectedResort?.primaryImageUrl || selectedResort?.imageUrls?.[0]) ? (
                            <Image
                              source={{
                                uri: selectedResort.primaryImageUrl || selectedResort.imageUrls?.[0],
                              }}
                              style={styles.selectedResortThumb}
                              resizeMode="cover"
                            />
                          ) : (
                            <View style={styles.selectedResortThumbFallback}>
                              <Building2 size={18} color={Theme.colors.forestDeep} />
                            </View>
                          )}

                          <View style={styles.selectedResortInfo}>
                            <Text style={styles.selectedResortName} numberOfLines={1}>
                              {selectedResort?.name || "Select a Partner Resort"}
                            </Text>
                            <View style={styles.resortPickLocRow}>
                              <MapPin size={11} color={Theme.colors.slateMuted} />
                              <Text style={styles.selectedResortLoc} numberOfLines={1}>
                                {selectedResort?.addressLine
                                  ? `${selectedResort.destinationName} · ${selectedResort.addressLine}`
                                  : selectedResort?.destinationName || bookingActivity.destinationName}
                              </Text>
                            </View>
                            <Text style={styles.selectedResortOwnerNote} numberOfLines={1}>
                              {isKn
                                ? `${allResorts.length} ಪಾಲುದಾರ ರೆಸಾರ್ಟ್‌ಗಳು ಲಭ್ಯವಿದೆ`
                                : `Linked to resort owner · ${hubResorts.length} in ${bookingActivity.destinationName}`}
                            </Text>
                          </View>

                          <View style={styles.resortChangeBtn}>
                            <Search size={12} color={Theme.colors.forestDeep} />
                            <Text style={styles.resortChangeBtnText}>
                              {isKn ? "ಬದಲಿಸಿ" : "Change"}
                            </Text>
                          </View>
                        </Pressable>
                      </>
                    )}

                    <Text style={styles.fieldLabel}>
                      {isKn ? "ದಿನಾಂಕ ಆಯ್ಕೆ" : "Preferred Date"}
                    </Text>
                    <View style={styles.quickDatesRow}>
                      <Pressable
                        onPress={() => setCalendarOpen(true)}
                        style={[
                          styles.quickDatePill,
                          /^\d{4}-\d{2}-\d{2}$/.test(preferredDate) && styles.quickDatePillActive,
                        ]}
                      >
                        <Calendar
                          size={11}
                          color={
                            /^\d{4}-\d{2}-\d{2}$/.test(preferredDate)
                              ? Theme.colors.white
                              : Theme.colors.forestDeep
                          }
                        />
                        <Text
                          style={[
                            styles.quickDateText,
                            /^\d{4}-\d{2}-\d{2}$/.test(preferredDate) && styles.quickDateTextActive,
                          ]}
                        >
                          {isKn ? "ಕ್ಯಾಲೆಂಡರ್" : "Pick on Calendar"}
                        </Text>
                      </Pressable>
                      {["Tomorrow", "This Weekend", "Next Week"].map((d) => (
                        <Pressable
                          key={d}
                          onPress={() => setPreferredDate(d)}
                          style={[
                            styles.quickDatePill,
                            preferredDate === d && styles.quickDatePillActive,
                          ]}
                        >
                          <Calendar
                            size={11}
                            color={
                              preferredDate === d
                                ? Theme.colors.white
                                : Theme.colors.forestDeep
                            }
                          />
                          <Text
                            style={[
                              styles.quickDateText,
                              preferredDate === d && styles.quickDateTextActive,
                            ]}
                          >
                            {d}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                    <Pressable
                      onPress={() => setCalendarOpen(true)}
                      style={[
                        styles.inputField,
                        { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
                      ]}
                    >
                      <Text style={{ fontSize: 13.5, fontWeight: "700", color: Theme.colors.charcoal }}>
                        {preferredDate}
                      </Text>
                      <Calendar size={15} color={Theme.colors.forestDeep} />
                    </Pressable>

                    <Text style={styles.fieldLabel}>
                      {isKn ? "ಭಾಗವಹಿಸುವವರ ಸಂಖ್ಯೆ" : "Explorers / Guests"}
                    </Text>
                    <View style={styles.stepperRow}>
                      <Pressable
                        onPress={() => setGuestCount((c) => Math.max(1, c - 1))}
                        style={styles.stepperBtn}
                      >
                        <Text style={styles.stepperBtnText}>−</Text>
                      </Pressable>
                      <Text style={styles.stepperVal}>{guestCount}</Text>
                      <Pressable
                        onPress={() => setGuestCount((c) => Math.min(20, c + 1))}
                        style={styles.stepperBtn}
                      >
                        <Text style={styles.stepperBtnText}>+</Text>
                      </Pressable>
                    </View>

                    <Text style={styles.fieldLabel}>
                      {isKn ? "ನಿಮ್ಮ ಹೆಸರು" : "Full Name"}
                    </Text>
                    <TextInput
                      value={guestName}
                      onChangeText={setGuestName}
                      placeholder={isKn ? "ಹೆಸರು ನಮೂದಿಸಿ" : "Enter full name"}
                      placeholderTextColor={Theme.colors.slateMuted}
                      style={styles.inputField}
                    />

                    <Text style={styles.fieldLabel}>
                      {isKn ? "ಫೋನ್ ಅಥವಾ ಇಮೇಲ್" : "Phone or Email"}
                    </Text>
                    <TextInput
                      value={guestContact}
                      onChangeText={setGuestContact}
                      placeholder="+91 98... or you@example.com"
                      placeholderTextColor={Theme.colors.slateMuted}
                      style={styles.inputField}
                    />

                    <Text style={styles.fieldLabel}>
                      {isKn ? "ವಿಶೇಷ ಸೂಚನೆಗಳು (ಐಚ್ಛಿಕ)" : "Notes (Optional)"}
                    </Text>
                    <TextInput
                      value={bookingNotes}
                      onChangeText={setBookingNotes}
                      placeholder="Pickup request, dietary preference, camera gear..."
                      placeholderTextColor={Theme.colors.slateMuted}
                      style={[styles.inputField, { minHeight: 62 }]}
                      multiline
                    />

                    {bookingError ? (
                      <Text style={styles.errorBanner}>{bookingError}</Text>
                    ) : null}

                    <View
                      style={{
                        backgroundColor: Theme.colors.sandLight,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: Theme.colors.sageBorder,
                        padding: 12,
                        marginTop: 12,
                        gap: 6,
                      }}
                    >
                      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text style={styles.rateLabel}>
                          {isKn
                            ? `ಚಟುವಟಿಕೆ ಶುಲ್ಕ (₹${formatNumber(bookingActivity.pricePerPerson)} × ${formatNumber(guestCount)})`
                            : `Activity Rate (₹${formatNumber(bookingActivity.pricePerPerson)} × ${formatNumber(guestCount)})`}
                        </Text>
                        <Text style={[styles.rateLabel, { color: Theme.colors.charcoal }]}>
                          ₹{formatNumber(activityBaseAmount)}
                        </Text>
                      </View>
                      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text style={styles.rateLabel}>
                          {isKn
                            ? "ಬುಕಿಂಗ್ ಮತ್ತು ಆತಿಥ್ಯ ಶುಲ್ಕಗಳು"
                            : "Booking & Hospitality Charges"}
                        </Text>
                        <Text style={[styles.rateLabel, { color: Theme.colors.charcoal }]}>
                          ₹{formatNumber(activityHospitalityCharges)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.totalBar}>
                      <View style={{ flex: 1, minWidth: 140 }}>
                        <Text style={styles.rateLabel}>
                          {isKn ? "ಪಾವತಿಸಬೇಕಾದ ಮೊತ್ತ" : "TOTAL PAYABLE"}
                        </Text>
                        <Text style={styles.priceValue}>
                          ₹{formatNumber(activityTotalPayable)}
                        </Text>
                      </View>
                      <Pressable
                        onPress={confirmBooking}
                        style={[styles.modalPrimaryBtn, { flexShrink: 0 }]}
                      >
                        <Text style={styles.modalPrimaryBtnText}>
                          {isKn ? "ಪಾವತಿಗೆ ಮುಂದುವರಿಯಿರಿ" : "Proceed to Payment"}
                        </Text>
                      </Pressable>
                    </View>
                  </>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={openDropdown !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setOpenDropdown(null)}
      >
        <Pressable
          style={styles.dropdownBackdrop}
          onPress={() => setOpenDropdown(null)}
        >
          <Pressable
            style={styles.dropdownMenuCard}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.dropdownMenuHeader}>
              <Text style={styles.dropdownMenuTitle}>
                {openDropdown === "region"
                  ? isKn
                    ? "ಪ್ರದೇಶ ಆಯ್ಕೆಮಾಡಿ"
                    : "Choose Region"
                  : openDropdown === "tribe"
                  ? isKn
                    ? "ಗುಂಪಿನ ವಿಧ ಆಯ್ಕೆಮಾಡಿ"
                    : "Choose Group Type"
                  : isKn
                  ? "ವಿಂಗಡಣೆ ಆಯ್ಕೆಮಾಡಿ"
                  : "Sort Pursuits"}
              </Text>
              <Pressable onPress={() => setOpenDropdown(null)} hitSlop={10}>
                <X size={18} color={Theme.colors.forestDeep} />
              </Pressable>
            </View>

            {openDropdown === "region" &&
              REGIONS.map((reg) => {
                const active = selectedRegion === reg.id;
                return (
                  <Pressable
                    key={reg.id}
                    onPress={() => {
                      setSelectedRegion(reg.id);
                      setOpenDropdown(null);
                    }}
                    style={[
                      styles.dropdownOptionRow,
                      active && styles.dropdownOptionRowActive,
                    ]}
                  >
                    <View style={styles.dropdownOptionLeft}>
                      <MapPin
                        size={15}
                        color={
                          active
                            ? Theme.colors.forestDeep
                            : Theme.colors.slateMuted
                        }
                      />
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          active && styles.dropdownOptionTextActive,
                        ]}
                      >
                        {isKn ? reg.labelKn : reg.label}
                      </Text>
                    </View>
                    <View style={styles.dropdownOptionRight}>
                      <View style={styles.dropdownOptionCountPill}>
                        <Text style={styles.dropdownOptionCountText}>
                          {regionCounts[reg.id]}
                        </Text>
                      </View>
                      {active && (
                        <Check size={16} color={Theme.colors.forestDeep} />
                      )}
                    </View>
                  </Pressable>
                );
              })}

            {openDropdown === "tribe" &&
              tribeOptions.map((tr) => {
                const active = selectedTribe === tr.id;
                return (
                  <Pressable
                    key={tr.id}
                    onPress={() => {
                      setSelectedTribe(tr.id);
                      setOpenDropdown(null);
                    }}
                    style={[
                      styles.dropdownOptionRow,
                      active && styles.dropdownOptionRowActive,
                    ]}
                  >
                    <View style={styles.dropdownOptionLeft}>
                      {renderTribeIcon(tr.id, false)}
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          active && styles.dropdownOptionTextActive,
                        ]}
                      >
                        {tr.label}
                      </Text>
                    </View>
                    <View style={styles.dropdownOptionRight}>
                      <View style={styles.dropdownOptionCountPill}>
                        <Text style={styles.dropdownOptionCountText}>
                          {tr.count}
                        </Text>
                      </View>
                      {active && (
                        <Check size={16} color={Theme.colors.forestDeep} />
                      )}
                    </View>
                  </Pressable>
                );
              })}

            {openDropdown === "sort" &&
              (["featured", "price-asc", "price-desc", "rating"] as SortOption[]).map(
                (key) => {
                  const active = sortBy === key;
                  return (
                    <Pressable
                      key={key}
                      onPress={() => {
                        setSortBy(key);
                        setOpenDropdown(null);
                      }}
                      style={[
                        styles.dropdownOptionRow,
                        active && styles.dropdownOptionRowActive,
                      ]}
                    >
                      <View style={styles.dropdownOptionLeft}>
                        <ArrowUpDown
                          size={15}
                          color={
                            active
                              ? Theme.colors.forestDeep
                              : Theme.colors.slateMuted
                          }
                        />
                        <Text
                          style={[
                            styles.dropdownOptionText,
                            active && styles.dropdownOptionTextActive,
                          ]}
                        >
                          {isKn ? SORT_LABELS[key].kn : SORT_LABELS[key].en}
                        </Text>
                      </View>
                      {active && (
                        <Check size={16} color={Theme.colors.forestDeep} />
                      )}
                    </Pressable>
                  );
                }
              )}
          </Pressable>
        </Pressable>
      </Modal>

      <CalendarPickerModal
        visible={calendarOpen}
        mode="single"
        title={isKn ? "ಚಟುವಟಿಕೆಯ ದಿನಾಂಕ ಆಯ್ಕೆಮಾಡಿ" : "Choose Activity Date"}
        initialStartDate={/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) ? preferredDate : undefined}
        onClose={() => setCalendarOpen(false)}
        onSelectSingle={(dateIso) => setPreferredDate(dateIso)}
      />

      <ActivityPhotoGalleryModal
        visible={!!galleryActivity}
        title={
          galleryActivity
            ? isKn
              ? galleryActivity.titleKn
              : galleryActivity.title
            : ""
        }
        subtitle={
          galleryActivity
            ? isKn
              ? galleryActivity.destinationNameKn
              : galleryActivity.destinationName
            : undefined
        }
        images={galleryActivity?.images || []}
        initialIndex={galleryPhotoIndex}
        ctaLabel={isKn ? "ಈಗಲೇ ಕಾಯ್ದಿರಿಸಿ" : "Reserve This Pursuit"}
        onCtaPress={() => {
          if (!galleryActivity) return;
          const act = galleryActivity;
          setGalleryActivity(null);
          openBooking(act);
        }}
        onClose={() => setGalleryActivity(null)}
      />

      {bookingActivity && (
        <CheckoutModal
          visible={checkoutOpen}
          amount={activityTotalPayable}
          propertyName={
            isKn ? bookingActivity.titleKn : bookingActivity.title
          }
          bookingId={pendingBooking?.id}
          receipt={
            pendingBooking?.bookingReference ||
            `ACT-${bookingActivity.id.slice(0, 12)}-${Date.now().toString().slice(-6)}`
          }
          customerName={guestName.trim()}
          customerEmail={guestContact.includes("@") ? guestContact.trim() : user?.email}
          customerPhone={!guestContact.includes("@") ? guestContact.trim() : user?.phoneNumber}
          prepareBooking={handlePrepareActivityBooking}
          onClose={() => setCheckoutOpen(false)}
          onConfirmPayment={handlePaymentConfirm}
          onRazorpaySuccess={handleActivityRazorpaySuccess}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 12,
    paddingBottom: 44,
    gap: 12,
  },
  sectionWrap: {
    width: "100%",
    paddingHorizontal: 14,
  },
  mobileBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  mobileBannerTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  mobileBannerSub: {
    fontSize: 11.5,
    color: Theme.colors.mintMuted,
    marginTop: 2,
  },
  mobileRatingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.white,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  mobileRatingText: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  heroCardWide: {
    padding: 26,
    borderRadius: 24,
  },
  heroInnerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 28,
  },
  heroLeft: {
    flex: 1,
    gap: 10,
  },
  eyebrowPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  eyebrowText: {
    color: Theme.colors.mintMuted,
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 0.9,
  },
  heroTitle: {
    fontFamily: Theme.fonts.serif,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  heroTitleAccent: {
    color: Theme.colors.mintFresh,
  },
  heroSub: {
    fontSize: 14,
    lineHeight: 21,
    color: "rgba(248, 246, 240, 0.85)",
    maxWidth: 660,
  },
  statsBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(10, 27, 20, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.25)",
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 18,
  },
  statCol: {
    gap: 2,
  },
  statRatingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  statValue: {
    fontFamily: Theme.fonts.serif,
    fontSize: 22,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  statLabel: {
    fontSize: 9.5,
    fontWeight: "700",
    color: Theme.colors.mintMuted,
    letterSpacing: 0.8,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(101, 230, 181, 0.25)",
  },
  searchAndRegions: {
    gap: 8,
  },
  searchAndRegionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 40,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: Theme.colors.charcoal,
    fontSize: 13.5,
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
  },
  pillsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 1,
  },
  dropdownRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  dropdownTrigger: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 105,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 7,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  dropdownTriggerActive: {
    backgroundColor: Theme.colors.forestDeep,
    borderColor: Theme.colors.forestDeep,
  },
  dropdownLabelGroup: {
    flex: 1,
    minWidth: 0,
  },
  dropdownPrefix: {
    fontSize: 9.5,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  dropdownPrefixActive: {
    color: Theme.colors.mintMuted,
  },
  dropdownValue: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  dropdownValueActive: {
    color: Theme.colors.white,
  },
  dropdownBackdrop: {
    flex: 1,
    backgroundColor: "rgba(10, 27, 20, 0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  dropdownMenuCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: Theme.colors.white,
    borderRadius: 20,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    shadowColor: "#0E241A",
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 10,
  },
  dropdownMenuHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.sageBorder,
    marginBottom: 4,
  },
  dropdownMenuTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 17,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  dropdownOptionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
  },
  dropdownOptionRowActive: {
    backgroundColor: Theme.colors.mutedSage,
  },
  dropdownOptionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dropdownOptionRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dropdownOptionText: {
    fontSize: 14,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  dropdownOptionTextActive: {
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  dropdownOptionCountPill: {
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  dropdownOptionCountText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  regionPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.white,
  },
  regionPillActive: {
    backgroundColor: Theme.colors.forestDeep,
    borderColor: Theme.colors.forestDeep,
  },
  regionText: {
    fontSize: 12,
    lineHeight: 19,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  regionTextActive: {
    color: Theme.colors.white,
    fontWeight: "700",
  },
  tribePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  tribePillActive: {
    backgroundColor: Theme.colors.forestEvergreen,
    borderColor: Theme.colors.forestEvergreen,
  },
  tribeText: {
    fontSize: 12,
    lineHeight: 19,
    fontWeight: "600",
    color: Theme.colors.forestDeep,
  },
  tribeTextActive: {
    color: Theme.colors.white,
    fontWeight: "700",
  },
  countBadge: {
    backgroundColor: Theme.colors.white,
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  countBadgeActive: {
    backgroundColor: Theme.colors.mintFresh,
  },
  countBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  countBadgeTextActive: {
    color: Theme.colors.forestMidnight,
  },
  resultsMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    gap: 8,
  },
  resultsCount: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
  },
  metaActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sortBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.white,
  },
  sortValue: {
    fontSize: 11.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  crossLinkBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  crossLinkText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  grid: {
    gap: 14,
  },
  gridMulti: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: 16,
  },
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    overflow: "hidden",
    shadowColor: Theme.colors.forestDark,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHovered: {
    borderColor: Theme.colors.forestEvergreen,
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 6,
  },
  cardImageWrap: {
    height: 196,
    position: "relative",
    backgroundColor: Theme.colors.mutedSage,
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  cardTopBadges: {
    position: "absolute",
    top: 10,
    left: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  badgePill: {
    backgroundColor: "rgba(23, 61, 50, 0.9)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    maxWidth: "52%",
  },
  cardTopRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  photoCountPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(10, 27, 20, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  photoCountText: {
    color: Theme.colors.white,
    fontSize: 10.5,
    fontWeight: "700",
  },
  badgeText: {
    color: Theme.colors.mintFresh,
    fontSize: 10,
    fontWeight: "700",
  },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(10, 27, 20, 0.85)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  ratingText: {
    color: Theme.colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  cardBottomImgMeta: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  locationText: {
    color: Theme.colors.white,
    fontSize: 11.5,
    fontWeight: "700",
  },
  tribeTagPill: {
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  tribeTagText: {
    color: Theme.colors.forestDeep,
    fontSize: 10,
    fontWeight: "800",
  },
  cardBody: {
    padding: 14,
    gap: 10,
    flex: 1,
    justifyContent: "space-between",
  },
  cardTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 17,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    lineHeight: 22,
  },
  providerText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: Theme.colors.forestEvergreen,
  },
  cardDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    color: Theme.colors.slateMuted,
  },
  specRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 2,
  },
  specChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.sandLight,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  specText: {
    color: Theme.colors.charcoal,
    fontSize: 11,
    fontWeight: "600",
  },
  includedBox: {
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 12,
    padding: 10,
    gap: 5,
    marginTop: 4,
  },
  includedHeading: {
    color: Theme.colors.forestDeep,
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 2,
  },
  includedItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  includedText: {
    color: Theme.colors.charcoal,
    fontSize: 11.5,
    flex: 1,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sandLight,
    paddingTop: 10,
    gap: 8,
  },
  rateLabel: {
    fontSize: 9.5,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
    letterSpacing: 0.7,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  priceValue: {
    fontFamily: Theme.fonts.serif,
    fontSize: 19,
    lineHeight: 25,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  priceUnit: {
    fontSize: 11,
    color: Theme.colors.slateMuted,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailsBtn: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.warmIvory,
  },
  detailsBtnText: {
    color: Theme.colors.forestDeep,
    fontSize: 12,
    fontWeight: "700",
  },
  reserveBtn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  reserveBtnText: {
    color: Theme.colors.white,
    fontSize: 12,
    fontWeight: "800",
  },
  emptyBox: {
    backgroundColor: Theme.colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 30,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 19,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  emptySub: {
    fontSize: 13,
    color: Theme.colors.slateMuted,
    textAlign: "center",
  },
  resetBtn: {
    marginTop: 4,
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  resetBtnText: {
    color: Theme.colors.white,
    fontWeight: "800",
    fontSize: 12.5,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(10, 27, 20, 0.68)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxHeight: "90%",
    backgroundColor: Theme.colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 18,
  },
  modalHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  modalBadgePill: {
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  modalBadgeText: {
    color: Theme.colors.forestDeep,
    fontSize: 11,
    fontWeight: "800",
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Theme.colors.sandLight,
    alignItems: "center",
    justifyContent: "center",
  },
  modalHeroImg: {
    width: "100%",
    height: 200,
    borderRadius: 14,
    marginBottom: 10,
  },
  thumbRow: {
    gap: 8,
    marginBottom: 12,
  },
  thumbWrap: {
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "transparent",
    overflow: "hidden",
  },
  thumbWrapActive: {
    borderColor: Theme.colors.forestDeep,
  },
  thumbImg: {
    width: 58,
    height: 44,
  },
  modalTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 21,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    marginBottom: 6,
  },
  modalMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  modalMetaText: {
    color: Theme.colors.forestEvergreen,
    fontSize: 12,
    fontWeight: "600",
  },
  modalMetaDot: {
    color: Theme.colors.slateMuted,
  },
  modalDesc: {
    color: Theme.colors.charcoal,
    fontSize: 13.5,
    lineHeight: 20,
    marginBottom: 14,
  },
  modalDetailGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  modalDetailCell: {
    flex: 1,
    backgroundColor: Theme.colors.sandLight,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    gap: 3,
  },
  modalCellLabel: {
    color: Theme.colors.forestEvergreen,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  modalCellVal: {
    color: Theme.colors.charcoal,
    fontSize: 12,
    fontWeight: "700",
  },
  modalFooter: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sandLight,
  },
  modalPrimaryBtn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
  },
  modalPrimaryBtnText: {
    color: Theme.colors.white,
    fontSize: 13,
    fontWeight: "800",
  },
  bookingHeader: {
    fontFamily: Theme.fonts.serif,
    fontSize: 20,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  bookingActivityTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
    marginBottom: 2,
  },
  bookingSub: {
    fontSize: 12.5,
    color: Theme.colors.slateMuted,
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    marginBottom: 6,
    marginTop: 8,
  },
  quickDatesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  quickDatePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.warmIvory,
  },
  quickDatePillActive: {
    backgroundColor: Theme.colors.forestDeep,
    borderColor: Theme.colors.forestDeep,
  },
  quickDateText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: Theme.colors.forestDeep,
  },
  quickDateTextActive: {
    color: Theme.colors.white,
    fontWeight: "700",
  },
  inputField: {
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: Theme.colors.charcoal,
    fontSize: 13.5,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperBtnText: {
    color: Theme.colors.forestDeep,
    fontSize: 18,
    fontWeight: "700",
  },
  stepperVal: {
    fontFamily: Theme.fonts.serif,
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    minWidth: 24,
    textAlign: "center",
  },
  totalBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sandLight,
  },
  confirmedBox: {
    alignItems: "center",
    paddingVertical: 18,
    gap: 10,
  },
  confirmedTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 22,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
    textAlign: "center",
  },
  confirmedRef: {
    backgroundColor: Theme.colors.mutedSage,
    color: Theme.colors.forestDeep,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    fontSize: 12.5,
    fontWeight: "800",
  },
  confirmedSub: {
    fontSize: 13,
    lineHeight: 20,
    color: Theme.colors.slateMuted,
    textAlign: "center",
    marginBottom: 8,
  },
  paidChip: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.success,
    backgroundColor: Theme.colors.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  confirmedBtnRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  modalSecondaryBtn: {
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSecondaryBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  errorBanner: {
    backgroundColor: Theme.colors.dangerBg,
    color: Theme.colors.danger,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    fontSize: 12.5,
    fontWeight: "600",
    marginTop: 10,
  },
  resortBackBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  resortBackBtnText: {
    fontFamily: Theme.fonts.serif,
    fontSize: 17,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  selectedResortCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  selectedResortThumb: {
    width: 52,
    height: 52,
    borderRadius: 9,
    backgroundColor: Theme.colors.sandLight,
  },
  selectedResortThumbFallback: {
    width: 52,
    height: 52,
    borderRadius: 9,
    backgroundColor: Theme.colors.mutedSage,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedResortInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  selectedResortName: {
    fontSize: 13.5,
    fontWeight: "800",
    color: Theme.colors.charcoal,
  },
  selectedResortLoc: {
    fontSize: 11.5,
    color: Theme.colors.slateMuted,
    flex: 1,
  },
  selectedResortOwnerNote: {
    fontSize: 10.5,
    fontWeight: "600",
    color: Theme.colors.forestEvergreen,
  },
  resortChangeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    flexShrink: 0,
  },
  resortChangeBtnText: {
    fontSize: 11.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  resortPickerWrap: {
    gap: 10,
    paddingBottom: 8,
  },
  resortPickerHint: {
    fontSize: 12,
    color: Theme.colors.slateMuted,
  },
  resortSearchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  resortSearchInput: {
    flex: 1,
    fontSize: 13.5,
    color: Theme.colors.charcoal,
    paddingVertical: 2,
  },
  resortFilterRow: {
    gap: 7,
    paddingVertical: 2,
  },
  resortResultCount: {
    fontSize: 11.5,
    fontWeight: "700",
    color: Theme.colors.forestEvergreen,
  },
  resortEmptyBox: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 28,
    backgroundColor: Theme.colors.warmIvory,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  resortEmptyTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.slateMuted,
    textAlign: "center",
  },
  resortCardList: {
    gap: 9,
  },
  resortPickCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.white,
  },
  resortPickCardActive: {
    borderColor: Theme.colors.forestDeep,
    borderWidth: 1.5,
    backgroundColor: Theme.colors.warmIvory,
  },
  resortPickImg: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: Theme.colors.sandLight,
  },
  resortPickImgFallback: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: Theme.colors.mutedSage,
    alignItems: "center",
    justifyContent: "center",
  },
  resortPickBody: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  resortPickName: {
    fontSize: 13.5,
    fontWeight: "800",
    color: Theme.colors.charcoal,
  },
  resortPickLocRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  resortPickLoc: {
    fontSize: 11.5,
    color: Theme.colors.slateMuted,
    flex: 1,
  },
  resortPickMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  resortCategoryTag: {
    backgroundColor: Theme.colors.sandLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    maxWidth: 140,
  },
  resortCategoryTagText: {
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  resortRatingWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  resortRatingText: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  resortSelectCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: Theme.colors.sageBorder,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  resortSelectCircleActive: {
    backgroundColor: Theme.colors.forestDeep,
    borderColor: Theme.colors.forestDeep,
  },
  resortLoadMoreBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.warmIvory,
    marginTop: 4,
  },
  resortLoadMoreText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  modalHeroWrap: {
    position: "relative",
    width: "100%",
    marginBottom: 10,
  },
  heroNavArrow: {
    position: "absolute",
    top: "50%",
    marginTop: -17,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(10, 27, 20, 0.72)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroOverlayBar: {
    position: "absolute",
    bottom: 18,
    left: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroCounterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(10, 27, 20, 0.8)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  heroCounterText: {
    color: Theme.colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
});
