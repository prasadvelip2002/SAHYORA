import React, { useMemo, useState } from "react";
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
import { Stack, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import {
  ArrowRight,
  ArrowUpDown,
  Baby,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Heart,
  MapPin,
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
import {
  ACTIVITIES_DATA,
  type ActivityItem,
  type TravelTribe,
} from "../src/lib/activitiesData";

type RegionFilter = "all" | "dandeli" | "joida" | "gokarna" | "karwar";
type SortOption = "featured" | "price-asc" | "price-desc" | "rating";

const REGIONS: { id: RegionFilter; label: string; labelKn: string }[] = [
  { id: "all", label: "All Regions", labelKn: "ಎಲ್ಲಾ ಪ್ರದೇಶಗಳು" },
  { id: "dandeli", label: "Dandeli Rapids", labelKn: "ದಾಂಡೇಲಿ ಜಲಪಾತಗಳು" },
  { id: "joida", label: "Joida Canopies", labelKn: "ಜೋಯಿಡಾ ಕಾನನ" },
  { id: "gokarna", label: "Gokarna Coast", labelKn: "ಗೋಕರ್ಣ ತೀರ" },
  { id: "karwar", label: "Karwar Bays", labelKn: "ಕಾರವಾರ ಕೊಲ್ಲಿಗಳು" },
];

const SORT_LABELS: Record<SortOption, { en: string; kn: string }> = {
  featured: { en: "Featured", kn: "ವಿಶೇಷ" },
  "price-asc": { en: "Price: Low-High", kn: "ಬೆಲೆ: ಕಡಿಮೆ-ಹೆಚ್ಚು" },
  "price-desc": { en: "Price: High-Low", kn: "ಬೆಲೆ: ಹೆಚ್ಚು-ಕಡಿಮೆ" },
  rating: { en: "Top Rated", kn: "ಅತಿ ಹೆಚ್ಚು ರೇಟಿಂಗ್" },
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

  const [detailsActivity, setDetailsActivity] = useState<ActivityItem | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const [bookingActivity, setBookingActivity] = useState<ActivityItem | null>(null);
  const [guestCount, setGuestCount] = useState(2);
  const [preferredDate, setPreferredDate] = useState("This Weekend");
  const [guestName, setGuestName] = useState(user?.fullName || "");
  const [guestContact, setGuestContact] = useState(user?.email || "");
  const [bookingNotes, setBookingNotes] = useState("");
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  const tribeCounts = useMemo(() => {
    const counts: Record<TravelTribe, number> = {
      all: ACTIVITIES_DATA.length,
      single: 0,
      couple: 0,
      group: 0,
      family: 0,
    };
    ACTIVITIES_DATA.forEach((a) => {
      counts[a.tribe] = (counts[a.tribe] || 0) + 1;
    });
    return counts;
  }, []);

  const tribeOptions = useMemo(
    () => [
      {
        id: "all" as TravelTribe,
        label: isKn ? "ಎಲ್ಲಾ ಸಾಹಸಗಳು" : "All Pursuits",
        count: tribeCounts.all,
      },
      {
        id: "single" as TravelTribe,
        label: isKn ? "ಒಂಟಿ ಸಾಹಸಿ" : "Solo Explorer",
        count: tribeCounts.single,
      },
      {
        id: "couple" as TravelTribe,
        label: isKn ? "ಜೋಡಿ ಪ್ರಣಯ" : "Couples Romance",
        count: tribeCounts.couple,
      },
      {
        id: "group" as TravelTribe,
        label: isKn ? "ಗೆಳೆಯರ ಬಳಗ" : "Friends Squad",
        count: tribeCounts.group,
      },
      {
        id: "family" as TravelTribe,
        label: isKn ? "ಕುಟುಂಬ ಮತ್ತು ಮಕ್ಕಳು" : "Family & Kids",
        count: tribeCounts.family,
      },
    ],
    [isKn, tribeCounts]
  );

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ACTIVITIES_DATA.filter((item) => {
      if (selectedTribe !== "all" && item.tribe !== selectedTribe) return false;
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

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.pricePerPerson - b.pricePerPerson);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.pricePerPerson - a.pricePerPerson);
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => b.rating - a.rating);
    }
    return sorted;
  }, [selectedTribe, selectedRegion, searchQuery, sortBy]);

  const cycleSort = () => {
    const order: SortOption[] = ["featured", "price-asc", "price-desc", "rating"];
    const next = order[(order.indexOf(sortBy) + 1) % order.length];
    setSortBy(next);
  };

  const openDetails = (act: ActivityItem) => {
    setActivePhotoIndex(0);
    setDetailsActivity(act);
  };

  const openBooking = (act: ActivityItem) => {
    setDetailsActivity(null);
    setBookingActivity(act);
    setBookingRef(null);
    setGuestCount(act.tribe === "single" ? 1 : act.tribe === "group" ? 4 : 2);
    if (!guestName && user?.fullName) setGuestName(user.fullName);
    if (!guestContact && user?.email) setGuestContact(user.email);
  };

  const confirmBooking = () => {
    if (!bookingActivity) return;
    const code = `SAH-ACT-${Math.floor(1000 + Math.random() * 9000)}`;
    setBookingRef(code);
  };

  const gridCols = width >= 1100 ? 3 : width >= 680 ? 2 : 1;

  const renderTribeIcon = (id: TravelTribe, active: boolean) => {
    const color = active ? Theme.colors.mintFresh : "rgba(232, 239, 234, 0.72)";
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
          title: isKn ? "ಚಟುವಟಿಕೆಗಳು · SAHYORA" : "Activities · SAHYORA",
          headerShown: !isWideWeb,
          headerStyle: { backgroundColor: Theme.colors.forestMidnight },
          headerTintColor: Theme.colors.white,
        }}
      />

      {isWideWeb && <WebTopNav />}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. HERO BANNER CARD */}
        <View style={[containerStyle, styles.sectionWrap]}>
          <LinearGradient
            colors={["#0F2F24", "#0C2119"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.heroCard, isTablet && styles.heroCardWide]}
          >
            <View style={[styles.heroInner, isTablet && styles.heroInnerRow]}>
              <View style={styles.heroLeft}>
                <View style={styles.eyebrowPill}>
                  <Sparkles size={12} color="#FDE047" />
                  <Text style={styles.eyebrowText}>
                    {isKn
                      ? "ಪಶ್ಚಿಮ ಘಟ್ಟದ ಪ್ರಮಾಣೀಕೃತ ಸಾಹಸಗಳು"
                      : "WESTERN GHATS VETTED SANCTUARY PURSUITS"}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.heroTitle,
                    { fontSize: isDesktop ? 40 : isTablet ? 32 : 26, lineHeight: isDesktop ? 48 : isTablet ? 38 : 32 },
                  ]}
                >
                  {isKn ? "ಅರಣ್ಯ ಸಾಹಸಗಳು. " : "The Field Chronicles. "}
                  <Text style={styles.heroTitleAccent}>
                    {isKn ? "ನಿಮ್ಮ ಗುಂಪಿಗೆ ತಕ್ಕಂತೆ." : "Crafted by Tribe."}
                  </Text>
                </Text>

                <Text style={[styles.heroSub, isTablet && { fontSize: 15, lineHeight: 23 }]}>
                  {isKn
                    ? "ಜೋಯಿಡಾದ ಹಾರ್ನ್‌ಬಿಲ್ ವೀಕ್ಷಣೆಯಿಂದ ದಾಂಡೇಲಿಯ ಕಾಳಿ ನದಿ ರಾಫ್ಟಿಂಗ್, ಗೋಕರ್ಣ ಕಡಲತೀರದ ಚಾರಣ ಮತ್ತು ಕಾರವಾರದ ಮ್ಯಾಂಗ್ರೋವ್ ದ್ವೀಪ ಯಾನದವರೆಗೆ."
                    : "From solitary dawn hornbill hides in Joida to foaming Class-3 Kali river rapids in Dandeli, secluded Gokarna sea cliff trails, and island mangrove sails. Handcrafted, unhurried, and led by generational elders."}
                </Text>
              </View>

              <View style={[styles.statsBox, !isTablet && styles.statsBoxMobile]}>
                <View style={styles.statCol}>
                  <Text style={styles.statValue}>{ACTIVITIES_DATA.length}</Text>
                  <Text style={styles.statLabel}>
                    {isKn ? "ಆಯ್ದ ಸಾಹಸಗಳು" : "CURATED PURSUITS"}
                  </Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statCol}>
                  <View style={styles.statRatingRow}>
                    <Star size={16} color={Theme.colors.mintFresh} fill={Theme.colors.mintFresh} />
                    <Text style={styles.statValue}>4.9</Text>
                  </View>
                  <Text style={styles.statLabel}>
                    {isKn ? "ಪ್ರವಾಸಿಗರ ರೇಟಿಂಗ್" : "GUEST RATING"}
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* 2. SEARCH + REGION + TRIBE + SORT COMMAND BAR */}
        <View style={[containerStyle, styles.sectionWrap]}>
          <View style={styles.filterPanel}>
            {/* Row 1: Search Input + Region Pills */}
            <View style={[styles.searchAndRegions, isDesktop && styles.searchAndRegionsRow]}>
              <View style={[styles.searchBox, isDesktop && { flex: 1 }]}>
                <Search size={16} color={Theme.colors.mintFresh} />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder={
                    isKn
                      ? "ಸಾಹಸ, ರಾಫ್ಟಿಂಗ್, ಪಕ್ಷಿ ವೀಕ್ಷಣೆ ಹುಡುಕಿ..."
                      : "Search by pursuit, rapids, birding, or region..."
                  }
                  placeholderTextColor="rgba(232, 239, 234, 0.45)"
                  style={styles.searchInput}
                />
                {searchQuery.length > 0 && (
                  <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                    <X size={15} color="rgba(232, 239, 234, 0.65)" />
                  </Pressable>
                )}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.regionsRow}
              >
                {REGIONS.map((reg) => {
                  const active = selectedRegion === reg.id;
                  return (
                    <Pressable
                      key={reg.id}
                      onPress={() => setSelectedRegion(reg.id)}
                      style={[styles.regionPill, active && styles.regionPillActive]}
                    >
                      <Text style={[styles.regionText, active && styles.regionTextActive]}>
                        {isKn ? reg.labelKn : reg.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Row 2: Tribe Pills + Sort Toggle */}
            <View style={[styles.tribeAndSortRow, isTablet && styles.tribeAndSortRowWide]}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tribeRow}
              >
                {tribeOptions.map((tr) => {
                  const active = selectedTribe === tr.id;
                  return (
                    <Pressable
                      key={tr.id}
                      onPress={() => setSelectedTribe(tr.id)}
                      style={[styles.tribePill, active && styles.tribePillActive]}
                    >
                      {renderTribeIcon(tr.id, active)}
                      <Text style={[styles.tribeText, active && styles.tribeTextActive]}>
                        {tr.label}
                      </Text>
                      <View style={[styles.countBadge, active && styles.countBadgeActive]}>
                        <Text
                          style={[
                            styles.countBadgeText,
                            active && styles.countBadgeTextActive,
                          ]}
                        >
                          {tr.count}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Pressable onPress={cycleSort} style={styles.sortBtn}>
                <ArrowUpDown size={13} color={Theme.colors.mintFresh} />
                <Text style={styles.sortLabel}>
                  {isKn ? "ಕ್ರಮ:" : "Sort:"}{" "}
                  <Text style={styles.sortValue}>
                    {isKn ? SORT_LABELS[sortBy].kn : SORT_LABELS[sortBy].en}
                  </Text>
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* 3. RESULTS COUNT & LINK TO EXPERIENCES */}
        <View style={[containerStyle, styles.resultsMetaRow]}>
          <Text style={styles.resultsCount}>
            {isKn
              ? `${filteredActivities.length} ಸಾಹಸಗಳು ಲಭ್ಯವಿದೆ`
              : `Showing ${filteredActivities.length} curated pursuit${filteredActivities.length === 1 ? "" : "s"}`}
          </Text>
          <Pressable
            onPress={() => router.push("/experiences")}
            style={styles.crossLinkBtn}
          >
            <Compass size={14} color={Theme.colors.mintFresh} />
            <Text style={styles.crossLinkText}>
              {isKn ? "ಪ್ರವಾಸಿಗರ ಅನುಭವಗಳು" : "Field Journals & Expeditions"}
            </Text>
            <ArrowRight size={13} color={Theme.colors.mintFresh} />
          </Pressable>
        </View>

        {/* 4. RESPONSIVE ACTIVITIES GRID */}
        <View style={[containerStyle, styles.sectionWrap]}>
          {filteredActivities.length === 0 ? (
            <View style={styles.emptyBox}>
              <Compass size={32} color={Theme.colors.mintFresh} />
              <Text style={styles.emptyTitle}>
                {isKn ? "ಯಾವುದೇ ಚಟುವಟಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ" : "No pursuits match these filters"}
              </Text>
              <Text style={styles.emptySub}>
                {isKn
                  ? "ಹುಡುಕಾಟವನ್ನು ತೆರವುಗೊಳಿಸಿ ಅಥವಾ ಬೇರೆ ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಿ."
                  : "Try clearing the search term or switching back to All Regions."}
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
                  <View key={act.id} style={[styles.card, { width: cardWidth }]}>
                    {/* Image Header */}
                    <Pressable
                      onPress={() => openDetails(act)}
                      style={styles.cardImageWrap}
                    >
                      <Image
                        source={{ uri: act.images[0] }}
                        style={styles.cardImage}
                        resizeMode="cover"
                      />
                      <LinearGradient
                        colors={["rgba(10,27,20,0.25)", "transparent", "rgba(10,27,20,0.88)"]}
                        style={StyleSheet.absoluteFill}
                      />

                      {/* Top Badges */}
                      <View style={styles.cardTopBadges}>
                        <View style={styles.badgePill}>
                          <Text style={styles.badgeText} numberOfLines={1}>
                            {isKn ? act.badgeKn : act.badge}
                          </Text>
                        </View>
                        <View style={styles.ratingPill}>
                          <Star size={11} color="#FBBF24" fill="#FBBF24" />
                          <Text style={styles.ratingText}>
                            {act.rating.toFixed(1)} ({act.reviewsCount})
                          </Text>
                        </View>
                      </View>

                      {/* Bottom Location & Tribe */}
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
                    </Pressable>

                    {/* Card Content */}
                    <View style={styles.cardBody}>
                      <Pressable onPress={() => openDetails(act)}>
                        <Text style={styles.cardTitle} numberOfLines={2}>
                          {isKn ? act.titleKn : act.title}
                        </Text>
                      </Pressable>

                      {act.provider ? (
                        <Text style={styles.providerText} numberOfLines={1}>
                          {isKn ? act.providerKn || act.provider : act.provider}
                        </Text>
                      ) : null}

                      <Text style={styles.cardDesc} numberOfLines={3}>
                        {isKn ? act.descriptionKn : act.description}
                      </Text>

                      {/* Spec Chips */}
                      <View style={styles.specRow}>
                        <View style={styles.specChip}>
                          <Clock size={11} color={Theme.colors.mintFresh} />
                          <Text style={styles.specText}>
                            {isKn ? act.durationKn : act.duration}
                          </Text>
                        </View>
                        <View style={styles.specChip}>
                          <Users size={11} color={Theme.colors.mintFresh} />
                          <Text style={styles.specText}>
                            {isKn ? act.groupSizeKn : act.groupSize}
                          </Text>
                        </View>
                        <View style={styles.specChip}>
                          <Text style={styles.specText}>
                            {isKn ? act.ageRecommendationKn : act.ageRecommendation}
                          </Text>
                        </View>
                      </View>

                      {/* What's Included Box */}
                      <View style={styles.includedBox}>
                        <Text style={styles.includedHeading}>
                          ✓ {isKn ? "ಸೇರಿಸಲಾದ ಸೌಲಭ್ಯಗಳು" : "What's Included"}
                        </Text>
                        {inclusions.slice(0, 3).map((inc, idx) => (
                          <View key={idx} style={styles.includedItem}>
                            <Check size={11} color={Theme.colors.mintFresh} />
                            <Text style={styles.includedText} numberOfLines={1}>
                              {inc}
                            </Text>
                          </View>
                        ))}
                        {inclusions.length > 3 && (
                          <Text style={styles.includedMore}>
                            +{inclusions.length - 3}{" "}
                            {isKn ? "ಹೆಚ್ಚಿನ ವಿವರಗಳಿಗೆ" : "more included"}
                          </Text>
                        )}
                      </View>

                      {/* Price & Action Footer */}
                      <View style={styles.cardFooter}>
                        <View>
                          <Text style={styles.rateLabel}>
                            {isKn ? "ನೇರ ಆತಿಥೇಯ ದರ" : "DIRECT HOST RATE"}
                          </Text>
                          <View style={styles.priceRow}>
                            <Text style={styles.priceValue}>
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
                              {isKn ? "ಬುಕ್ ಮಾಡಿ" : "Reserve"}
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* QUICK DETAILS MODAL */}
      <Modal
        visible={!!detailsActivity}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailsActivity(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, isTablet && { maxWidth: 640 }]}>
            {detailsActivity && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeaderRow}>
                  <View style={styles.badgePill}>
                    <Text style={styles.badgeText}>
                      {isKn ? detailsActivity.badgeKn : detailsActivity.badge}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setDetailsActivity(null)}
                    style={styles.modalCloseBtn}
                  >
                    <X size={18} color={Theme.colors.white} />
                  </Pressable>
                </View>

                <Image
                  source={{
                    uri:
                      detailsActivity.images[activePhotoIndex] ||
                      detailsActivity.images[0],
                  }}
                  style={styles.modalHeroImg}
                  resizeMode="cover"
                />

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
                  <MapPin size={13} color={Theme.colors.mintFresh} />
                  <Text style={styles.modalMetaText}>
                    {isKn
                      ? detailsActivity.destinationNameKn
                      : detailsActivity.destinationName}
                  </Text>
                  <Text style={styles.modalMetaDot}>•</Text>
                  <Clock size={13} color={Theme.colors.mintFresh} />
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
                      <Check size={12} color={Theme.colors.mintFresh} />
                      <Text style={styles.includedText}>{item}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.modalFooter}>
                  <View>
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
                    style={styles.modalPrimaryBtn}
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
        visible={!!bookingActivity}
        transparent
        animationType="fade"
        onRequestClose={() => setBookingActivity(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, isTablet && { maxWidth: 520 }]}>
            {bookingActivity && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeaderRow}>
                  <Text style={styles.bookingHeader}>
                    {isKn ? "ಸಾಹಸ ಕಾಯ್ದಿರಿಸುವಿಕೆ" : "Reserve Field Pursuit"}
                  </Text>
                  <Pressable
                    onPress={() => setBookingActivity(null)}
                    style={styles.modalCloseBtn}
                  >
                    <X size={18} color={Theme.colors.white} />
                  </Pressable>
                </View>

                {bookingRef ? (
                  <View style={styles.confirmedBox}>
                    <CheckCircle2 size={44} color={Theme.colors.mintFresh} />
                    <Text style={styles.confirmedTitle}>
                      {isKn
                        ? "ವಿನಂತಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ!"
                        : "Pursuit Slot Reserved!"}
                    </Text>
                    <Text style={styles.confirmedRef}>Ref: {bookingRef}</Text>
                    <Text style={styles.confirmedSub}>
                      {isKn
                        ? `${bookingActivity.titleKn} (${guestCount} ಅತಿಥಿಗಳು • ${preferredDate}) ಗಾಗಿ ಆತಿಥೇಯ ಮಾರ್ಗದರ್ಶಕರು ಶೀಘ್ರದಲ್ಲೇ ಸಂಪರ್ಕಿಸುತ್ತಾರೆ.`
                        : `Your local naturalist guide for ${bookingActivity.title} (${guestCount} guests • ${preferredDate}) will confirm meeting coordinates shortly.`}
                    </Text>
                    <Pressable
                      onPress={() => setBookingActivity(null)}
                      style={styles.modalPrimaryBtn}
                    >
                      <Text style={styles.modalPrimaryBtnText}>
                        {isKn ? "ಮುಕ್ತಾಯಗೊಳಿಸಿ" : "Done Exploring"}
                      </Text>
                    </Pressable>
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

                    <Text style={styles.fieldLabel}>
                      {isKn ? "ದಿನಾಂಕ ಆಯ್ಕೆ" : "Preferred Date"}
                    </Text>
                    <View style={styles.quickDatesRow}>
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
                                ? Theme.colors.forestMidnight
                                : Theme.colors.mintFresh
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
                    <TextInput
                      value={preferredDate}
                      onChangeText={setPreferredDate}
                      placeholder="YYYY-MM-DD or date window"
                      placeholderTextColor="rgba(232,239,234,0.45)"
                      style={styles.inputField}
                    />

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
                      placeholderTextColor="rgba(232,239,234,0.45)"
                      style={styles.inputField}
                    />

                    <Text style={styles.fieldLabel}>
                      {isKn ? "ಫೋನ್ ಅಥವಾ ಇಮೇಲ್" : "Phone or Email"}
                    </Text>
                    <TextInput
                      value={guestContact}
                      onChangeText={setGuestContact}
                      placeholder="+91 98... or you@example.com"
                      placeholderTextColor="rgba(232,239,234,0.45)"
                      style={styles.inputField}
                    />

                    <Text style={styles.fieldLabel}>
                      {isKn ? "ವಿಶೇಷ ಸೂಚನೆಗಳು (ಐಚ್ಛಿಕ)" : "Notes (Optional)"}
                    </Text>
                    <TextInput
                      value={bookingNotes}
                      onChangeText={setBookingNotes}
                      placeholder="Pickup request, dietary preference, camera gear..."
                      placeholderTextColor="rgba(232,239,234,0.45)"
                      style={[styles.inputField, { minHeight: 62 }]}
                      multiline
                    />

                    <View style={styles.totalBar}>
                      <View>
                        <Text style={styles.rateLabel}>
                          {isKn ? "ಅಂದಾಜು ಮೊತ್ತ" : "TOTAL ESTIMATE"}
                        </Text>
                        <Text style={styles.priceValue}>
                          ₹{formatNumber(bookingActivity.pricePerPerson * guestCount)}
                        </Text>
                      </View>
                      <Pressable onPress={confirmBooking} style={styles.modalPrimaryBtn}>
                        <Text style={styles.modalPrimaryBtnText}>
                          {isKn ? "ಕಾಯ್ದಿರಿಸಿ" : "Confirm Slot"}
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Theme.colors.forestMidnight,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 14,
    paddingBottom: 48,
    gap: 16,
  },
  sectionWrap: {
    width: "100%",
    paddingHorizontal: 16,
  },
  heroCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.2)",
    padding: 20,
  },
  heroCardWide: {
    padding: 28,
    borderRadius: 26,
  },
  heroInner: {
    gap: 18,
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
    backgroundColor: "rgba(101, 230, 181, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.28)",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  eyebrowText: {
    color: "#E8EFEA",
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
    fontStyle: "italic",
    color: Theme.colors.mintFresh,
  },
  heroSub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: "rgba(232, 239, 234, 0.78)",
    maxWidth: 680,
  },
  statsBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(10, 27, 20, 0.7)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.18)",
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 18,
  },
  statsBoxMobile: {
    alignSelf: "flex-start",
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
    color: "rgba(232, 239, 234, 0.65)",
    letterSpacing: 0.8,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(101, 230, 181, 0.2)",
  },
  filterPanel: {
    backgroundColor: "#0D241B",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.16)",
    padding: 12,
    gap: 12,
  },
  searchAndRegions: {
    gap: 10,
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
    backgroundColor: "rgba(10, 27, 20, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.2)",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: Theme.colors.white,
    fontSize: 13.5,
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
  },
  regionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  regionPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.2)",
    backgroundColor: "rgba(10, 27, 20, 0.55)",
  },
  regionPillActive: {
    backgroundColor: Theme.colors.mintFresh,
    borderColor: Theme.colors.mintFresh,
  },
  regionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(232, 239, 234, 0.85)",
  },
  regionTextActive: {
    color: Theme.colors.forestMidnight,
    fontWeight: "700",
  },
  tribeAndSortRow: {
    gap: 10,
  },
  tribeAndSortRowWide: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tribeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tribePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(23, 61, 50, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.16)",
  },
  tribePillActive: {
    backgroundColor: "rgba(101, 230, 181, 0.16)",
    borderColor: Theme.colors.mintFresh,
  },
  tribeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(232, 239, 234, 0.82)",
  },
  tribeTextActive: {
    color: Theme.colors.white,
    fontWeight: "700",
  },
  countBadge: {
    backgroundColor: "rgba(10, 27, 20, 0.7)",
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
    color: "rgba(232, 239, 234, 0.75)",
  },
  countBadgeTextActive: {
    color: Theme.colors.forestMidnight,
  },
  sortBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.22)",
    backgroundColor: "rgba(10, 27, 20, 0.65)",
  },
  sortLabel: {
    fontSize: 12,
    color: "rgba(232, 239, 234, 0.65)",
  },
  sortValue: {
    color: Theme.colors.white,
    fontWeight: "700",
  },
  resultsMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 16,
  },
  resultsCount: {
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(232, 239, 234, 0.78)",
  },
  crossLinkBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.28)",
    backgroundColor: "rgba(23, 61, 50, 0.55)",
  },
  crossLinkText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
  },
  grid: {
    gap: 16,
  },
  gridMulti: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: 16,
  },
  card: {
    backgroundColor: "#0F271E",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.18)",
    overflow: "hidden",
  },
  cardImageWrap: {
    height: 200,
    position: "relative",
    backgroundColor: "#0A1B14",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  cardTopBadges: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  badgePill: {
    backgroundColor: "rgba(10, 27, 20, 0.86)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.35)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    maxWidth: "68%",
  },
  badgeText: {
    color: Theme.colors.mintFresh,
    fontSize: 10.5,
    fontWeight: "700",
  },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(10, 27, 20, 0.86)",
    paddingHorizontal: 9,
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
    left: 12,
    right: 12,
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
    fontWeight: "600",
  },
  tribeTagPill: {
    backgroundColor: "rgba(101, 230, 181, 0.18)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  tribeTagText: {
    color: Theme.colors.mintMuted,
    fontSize: 10,
    fontWeight: "700",
  },
  cardBody: {
    padding: 16,
    gap: 10,
    flex: 1,
    justifyContent: "space-between",
  },
  cardTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 17.5,
    fontWeight: "700",
    color: Theme.colors.white,
    lineHeight: 23,
  },
  providerText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: Theme.colors.mintFresh,
    marginTop: -4,
  },
  cardDesc: {
    fontSize: 12.5,
    lineHeight: 18.5,
    color: "rgba(232, 239, 234, 0.76)",
  },
  specRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  specChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(10, 27, 20, 0.65)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.14)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  specText: {
    color: "#D8EAE0",
    fontSize: 11,
    fontWeight: "600",
  },
  includedBox: {
    backgroundColor: "rgba(10, 27, 20, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.12)",
    borderRadius: 12,
    padding: 10,
    gap: 5,
  },
  includedHeading: {
    color: Theme.colors.mintFresh,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  includedItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  includedText: {
    color: "rgba(232, 239, 234, 0.84)",
    fontSize: 11.5,
    flex: 1,
  },
  includedMore: {
    color: Theme.colors.mintMuted,
    fontSize: 10.5,
    fontWeight: "600",
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "rgba(101, 230, 181, 0.12)",
    paddingTop: 12,
    marginTop: 2,
    gap: 8,
  },
  rateLabel: {
    fontSize: 9.5,
    fontWeight: "700",
    color: "rgba(163, 243, 211, 0.72)",
    letterSpacing: 0.8,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  priceValue: {
    fontFamily: Theme.fonts.serif,
    fontSize: 19,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  priceUnit: {
    fontSize: 11,
    color: "rgba(232, 239, 234, 0.65)",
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
    borderColor: "rgba(101, 230, 181, 0.25)",
  },
  detailsBtnText: {
    color: "#E8EFEA",
    fontSize: 12,
    fontWeight: "700",
  },
  reserveBtn: {
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  reserveBtnText: {
    color: Theme.colors.forestMidnight,
    fontSize: 12,
    fontWeight: "800",
  },
  emptyBox: {
    backgroundColor: "#0F271E",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.18)",
    padding: 36,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 20,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  emptySub: {
    fontSize: 13,
    color: "rgba(232, 239, 234, 0.72)",
    textAlign: "center",
  },
  resetBtn: {
    marginTop: 6,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  resetBtnText: {
    color: Theme.colors.forestMidnight,
    fontWeight: "800",
    fontSize: 12.5,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(4, 12, 9, 0.82)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxHeight: "90%",
    backgroundColor: "#0F271E",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.25)",
    padding: 18,
  },
  modalHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(10, 27, 20, 0.7)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalHeroImg: {
    width: "100%",
    height: 210,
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
    borderColor: Theme.colors.mintFresh,
  },
  thumbImg: {
    width: 58,
    height: 44,
  },
  modalTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 22,
    fontWeight: "700",
    color: Theme.colors.white,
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
    color: Theme.colors.mintMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  modalMetaDot: {
    color: "rgba(232, 239, 234, 0.45)",
  },
  modalDesc: {
    color: "rgba(232, 239, 234, 0.85)",
    fontSize: 13.5,
    lineHeight: 20,
    marginBottom: 14,
  },
  modalDetailGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  modalDetailCell: {
    flex: 1,
    backgroundColor: "rgba(10, 27, 20, 0.65)",
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.14)",
    gap: 3,
  },
  modalCellLabel: {
    color: Theme.colors.mintFresh,
    fontSize: 9.5,
    fontWeight: "700",
    letterSpacing: 0.7,
  },
  modalCellVal: {
    color: Theme.colors.white,
    fontSize: 12,
    fontWeight: "600",
  },
  modalFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(101, 230, 181, 0.14)",
  },
  modalPrimaryBtn: {
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
  },
  modalPrimaryBtnText: {
    color: Theme.colors.forestMidnight,
    fontSize: 13,
    fontWeight: "800",
  },
  bookingHeader: {
    fontFamily: Theme.fonts.serif,
    fontSize: 20,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  bookingActivityTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
    marginBottom: 2,
  },
  bookingSub: {
    fontSize: 12.5,
    color: "rgba(232, 239, 234, 0.72)",
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "#E8EFEA",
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
    borderColor: "rgba(101, 230, 181, 0.28)",
    backgroundColor: "rgba(10, 27, 20, 0.65)",
  },
  quickDatePillActive: {
    backgroundColor: Theme.colors.mintFresh,
    borderColor: Theme.colors.mintFresh,
  },
  quickDateText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "#E8EFEA",
  },
  quickDateTextActive: {
    color: Theme.colors.forestMidnight,
    fontWeight: "700",
  },
  inputField: {
    backgroundColor: "rgba(10, 27, 20, 0.78)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.22)",
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: Theme.colors.white,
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
    backgroundColor: "rgba(101, 230, 181, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  stepperBtnText: {
    color: Theme.colors.white,
    fontSize: 18,
    fontWeight: "700",
  },
  stepperVal: {
    fontFamily: Theme.fonts.serif,
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.white,
    minWidth: 24,
    textAlign: "center",
  },
  totalBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(101, 230, 181, 0.16)",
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
    color: Theme.colors.white,
    textAlign: "center",
  },
  confirmedRef: {
    backgroundColor: "rgba(101, 230, 181, 0.16)",
    color: Theme.colors.mintFresh,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    fontSize: 12.5,
    fontWeight: "800",
  },
  confirmedSub: {
    fontSize: 13,
    lineHeight: 20,
    color: "rgba(232, 239, 234, 0.8)",
    textAlign: "center",
    marginBottom: 8,
  },
});
