import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { addDays, format } from "date-fns";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bell,
  Calendar,
  Coffee,
  Compass,
  Globe,
  Leaf,
  Lock,
  MapPin,
  Pause,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Trees,
  Users,
  Waves,
  Zap,
} from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useLanguage } from "../../src/context/LanguageContext";
import { getDestinations, searchProperties } from "../../src/lib/api";
import { Destination, PropertySummary } from "../../src/types";
import { PropertyCard } from "../../src/components/PropertyCard";
import { HeroVideoBackground } from "../../src/components/HeroVideoBackground";
import { useResponsiveLayout } from "../../src/components/ResponsiveWrap";
import { AnimatedHoverCard } from "../../src/components/AnimatedHoverCard";
import { Footer } from "../../src/components/Footer";

const HERO_VIDEOS = [
  {
    src: "https://assets.mixkit.co/videos/1087/1087-720.mp4",
    poster: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
    label: "COASTAL SEA WAVES",
    labelKn: "ಕರಾವಳಿ ಸಮುದ್ರ ಅಲೆಗಳು",
  },
  {
    src: "https://assets.mixkit.co/videos/10993/10993-720.mp4",
    poster: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=80",
    label: "FOREST WATERFALL",
    labelKn: "ಕಾಡಿನ ಜಲಪಾತ",
  },
  {
    src: "https://assets.mixkit.co/videos/18162/18162-720.mp4",
    poster: "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1400&q=80",
    label: "RIVER IN THE WOODS",
    labelKn: "ಅರಣ್ಯ ನದಿ",
  },
  {
    src: "https://assets.mixkit.co/videos/50847/50847-720.mp4",
    poster: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=80",
    label: "TRANQUIL FOREST",
    labelKn: "ಶಾಂತ ಕಾಡು",
  },
  {
    src: "https://assets.mixkit.co/videos/41401/41401-720.mp4",
    poster: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1400&q=80",
    label: "AERIAL JUNGLE VISTA",
    labelKn: "ದಟ್ಟಾರಣ್ಯದ ದೃಶ್ಯ",
  },
];

const CURATED_STYLE_IMAGES = [
  "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=700&q=80",
];

const CURATED_STYLE_ICONS = [Waves, Coffee, Compass, Trees, Zap];

const TRENDING_ESCAPES = [
  { label: "Riverside Cottages", param: { category: "cottages" } },
  { label: "Plantation Homestays", param: { category: "homestays" } },
  { label: "Gokarna Beach Stays", param: { destination: "gokarna" } },
  { label: "Kali River Rafting", param: { destination: "dandeli" } },
  { label: "Supa Backwaters", param: { destination: "joida" } },
  { label: "Instant Lock Stays", param: { destination: "all" } },
];

const POPULAR_DEST_VISUALS = [
  {
    slug: "joida",
    name: "Joida, Karnataka",
    nameKn: "ಜೋಯಿಡಾ, ಕರ್ನಾಟಕ",
    badge: "Launch Hub",
    badgeKn: "ಪ್ರಮುಖ ಕೇಂದ್ರ",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "dandeli",
    name: "Dandeli, Karnataka",
    nameKn: "ದಾಂಡೇಲಿ, ಕರ್ನಾಟಕ",
    badge: "River Rapids",
    badgeKn: "ನದಿ ರಾಫ್ಟಿಂಗ್",
    image: "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "gokarna",
    name: "Gokarna, Karnataka",
    nameKn: "ಗೋಕರ್ಣ, ಕರ್ನಾಟಕ",
    badge: "Coastal Stays",
    badgeKn: "ಕಡಲತೀರ ತಾಣಗಳು",
    image: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "karwar",
    name: "Karwar, Karnataka",
    nameKn: "ಕಾರವಾರ, ಕರ್ನಾಟಕ",
    badge: "Island Escapes",
    badgeKn: "ದ್ವೀಪ ವಾಸ್ತವ್ಯ",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "sirsi",
    name: "Sirsi, Karnataka",
    nameKn: "ಶಿರಸಿ, ಕರ್ನಾಟಕ",
    badge: "Waterfalls",
    badgeKn: "ಜಲಪಾತಗಳು",
    image: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=700&q=80",
  },
];

const EXPERIENCE_IMAGES = [
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, setLanguage, t, formatNumber } = useLanguage();
  const { isTablet, isDesktop, isWideWeb, columns, containerStyle } = useResponsiveLayout();
  const isKn = language === "kn";

  const [videoIdx, setVideoIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [centerCatIdx, setCenterCatIdx] = useState(2);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [guests, setGuests] = useState(2);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [allStays, setAllStays] = useState<PropertySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const currentVideo = HERO_VIDEOS[videoIdx];
  const checkInLabel = format(addDays(new Date(), 1), "EEE, d MMM");
  const checkOutLabel = format(addDays(new Date(), 3), "EEE, d MMM");

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setVideoIdx((prev) => (prev + 1) % HERO_VIDEOS.length);
    }, 14000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const loadData = useCallback(async () => {
    try {
      const [dests, staysRes] = await Promise.all([
        getDestinations(),
        searchProperties({ pageSize: 80, sortBy: "rating" }),
      ]);
      setDestinations(dests);
      setAllStays(staysRes.items);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredStays = useMemo(() => {
    const base =
      activeCategory === "all"
        ? allStays
        : allStays.filter(
            (s) =>
              s.categorySlug === activeCategory ||
              s.categoryName.toLowerCase().includes(activeCategory.toLowerCase())
          );

    // Pick diverse destinations and distinct cover photos so cards do not look repetitive
    const seenDests = new Set<string>();
    const pickedIds = new Set<string>();
    const picked: PropertySummary[] = [];

    for (const s of base) {
      const destKey = (s.destinationSlug || s.destinationName || "").toLowerCase();
      if (!seenDests.has(destKey)) {
        seenDests.add(destKey);
        pickedIds.add(s.id);
        picked.push(s);
      }
    }
    for (const s of base) {
      if (!pickedIds.has(s.id)) {
        pickedIds.add(s.id);
        picked.push(s);
      }
    }

    return picked;
  }, [allStays, activeCategory]);

  const regionalDestCards = useMemo(() => {
    const curatedMap = new Map(POPULAR_DEST_VISUALS.map((v) => [v.slug.toLowerCase(), v]));
    const cards = POPULAR_DEST_VISUALS.map((item) => {
      const matched = destinations.find((d) => d.slug.toLowerCase() === item.slug.toLowerCase());
      return {
        ...item,
        count: matched?.propertiesCount,
      };
    });

    for (const d of destinations) {
      const key = d.slug.toLowerCase();
      if (curatedMap.has(key)) continue;
      const sampleStay = allStays.find(
        (s) =>
          (s.destinationSlug || "").toLowerCase() === key ||
          (s.destinationName || "").toLowerCase() === d.name.toLowerCase()
      );
      const cover =
        sampleStay?.primaryImageUrl ||
        sampleStay?.imageUrls?.[0] ||
        d.imageUrl ||
        POPULAR_DEST_VISUALS[0].image;
      cards.unshift({
        slug: d.slug,
        name: `${d.name}, ${d.state || "Karnataka"}`,
        nameKn: d.name,
        badge: d.district || "New Hub",
        badgeKn: d.district || "ಹೊಸ ತಾಣ",
        image: cover,
        count: d.propertiesCount,
      });
    }
    return cards;
  }, [destinations, allStays]);

  const handleDiscover = () => {
    router.push({
      pathname: "/(tabs)/explore",
      params: searchQuery.trim() ? { destination: searchQuery.trim() } : {},
    });
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadData();
          }}
          tintColor={Theme.colors.forestDeep}
        />
      }
    >
      <StatusBar style="dark" />
      {/* Mobile Header Bar (only shown when desktop WebTopNav is hidden) */}
      {!isWideWeb && (
        <View style={[styles.mobileHeader, { paddingTop: insets.top + 8 }]}>
          <View style={styles.mobileBrandRow}>
            <View style={styles.mobileLogoBox}>
              <Leaf size={16} color={Theme.colors.mintFresh} />
            </View>
            <View>
              <Text style={styles.mobileBrandName}>K A R A V A L I G O</Text>
              <Text style={styles.mobileBrandSub}>WESTERN GHATS SANCTUARIES</Text>
            </View>
          </View>

          <View style={styles.mobileHeaderRight}>
            <Pressable
              onPress={() => setLanguage(isKn ? "en" : "kn")}
              style={styles.mobileLangPill}
            >
              <Globe size={13} color={Theme.colors.forestDeep} />
              <Text style={styles.mobileLangText}>{isKn ? "ಕನ್ನಡ" : "EN"}</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push("/notifications")}
              style={styles.mobileBellBtn}
              hitSlop={8}
            >
              <Bell size={16} color={Theme.colors.forestDeep} />
            </Pressable>
          </View>
        </View>
      )}

      {/* 1. ROUNDED CINEMATIC VIDEO HERO CARD ON WARM IVORY CANVAS */}
      <View style={[containerStyle, styles.heroOuter, isWideWeb && { marginTop: 18 }]}>
        <View style={[styles.videoHeroCard, isDesktop && styles.videoHeroCardDesktop]}>
          <HeroVideoBackground
            key={currentVideo.src}
            videoUrl={currentVideo.src}
            posterUrl={currentVideo.poster}
            isPlaying={isPlaying}
          />

          {/* Top-Left Scene Pill */}
          <View style={styles.heroTopBar}>
            <View style={styles.scenePill}>
              <View style={styles.liveDot} />
              <Text style={styles.scenePillText}>
                {isKn ? currentVideo.labelKn : currentVideo.label}
              </Text>
            </View>
          </View>

          {/* Centered Editorial Content */}
          <View style={styles.heroCenter}>
            <View style={styles.storyBadge}>
              <Sparkles size={10} color={Theme.colors.amberGold} />
              <Text style={styles.storyBadgeText} numberOfLines={1}>
                {isTablet
                  ? t.home.heroBadge.replace(/^✦\s*/, "")
                  : "JOIDA & THE WESTERN GHATS"}
              </Text>
            </View>

            <Text
              style={[
                styles.heroLine1,
                isDesktop && styles.heroLine1Desktop,
                isKn && (isDesktop ? styles.heroLine1KnDesktop : styles.heroLine1KnMobile),
              ]}
            >
              {t.home.heroHeadline1}
            </Text>
            <Text
              style={[
                styles.heroLine2,
                isDesktop && styles.heroLine2Desktop,
                isKn && (isDesktop ? styles.heroLine2KnDesktop : styles.heroLine2KnMobile),
              ]}
            >
              {t.home.heroHeadline2}
            </Text>

            <Text
              style={[
                styles.heroSub,
                !isTablet && styles.heroSubMobile,
                isKn && (isTablet ? styles.heroSubKnDesktop : styles.heroSubKnMobile),
              ]}
              numberOfLines={isTablet ? undefined : 2}
            >
              {t.home.heroSubtitle}
            </Text>

            {/* Primary Dual CTAs */}
            <View style={styles.heroCtas}>
              <Pressable
                onPress={() => router.push("/(tabs)/explore")}
                style={[styles.ctaPrimary, !isTablet && styles.ctaCompact]}
              >
                <Text style={[styles.ctaPrimaryText, !isTablet && { fontSize: 11.5 }]}>
                  {isKn ? "ಅನ್ವೇಷಿಸಿ" : isTablet ? "Explore Sanctuaries" : "Explore Stays"}
                </Text>
                <ArrowRight size={13} color={Theme.colors.forestDeep} />
              </Pressable>

              <Pressable
                onPress={() => router.push("/activities")}
                style={[styles.ctaSecondary, !isTablet && styles.ctaCompact]}
              >
                <Text style={[styles.ctaSecondaryText, !isTablet && { fontSize: 11.5 }]}>
                  {isKn ? "ಚಟುವಟಿಕೆಗಳು" : isTablet ? "Sanctuary Activities" : "Activities"}
                </Text>
                <ArrowUpRight size={13} color={Theme.colors.white} />
              </Pressable>
            </View>

            {/* Trending Escapes Row (Tablet/Desktop) */}
            {isTablet && (
              <View style={styles.trendingRow}>
                <Text style={styles.trendingLabel}>Trending Escapes:</Text>
                {TRENDING_ESCAPES.map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={() =>
                      router.push({ pathname: "/(tabs)/explore", params: item.param })
                    }
                    style={styles.trendingChip}
                  >
                    <Text style={styles.trendingChipText}>{item.label}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {/* Floating White Search Capsule */}
            <View style={[styles.searchCapsule, isTablet && styles.searchCapsuleWide]}>
              <View style={styles.searchField}>
                {isTablet && <Text style={styles.searchFieldLabel}>DESTINATION</Text>}
                <View style={styles.searchInputRow}>
                  <MapPin size={15} color={Theme.colors.forestEvergreen} />
                  <TextInput
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder={isTablet ? "Destination or PIN..." : "Search Joida, Sirsi, PIN..."}
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={styles.searchInput}
                    returnKeyType="search"
                    onSubmitEditing={handleDiscover}
                  />
                </View>
              </View>

              {isTablet && (
                <>
                  <View style={styles.searchDivider} />
                  <Pressable onPress={handleDiscover} style={styles.searchMetaField}>
                    <Text style={styles.searchFieldLabel}>CHECK-IN</Text>
                    <View style={styles.searchInputRow}>
                      <Calendar size={14} color={Theme.colors.charcoal} />
                      <Text style={styles.searchMetaVal}>{checkInLabel}</Text>
                    </View>
                  </Pressable>

                  <View style={styles.searchDivider} />
                  <Pressable onPress={handleDiscover} style={styles.searchMetaField}>
                    <View style={styles.checkOutLabelRow}>
                      <Text style={styles.searchFieldLabel}>CHECK-OUT</Text>
                      <View style={styles.nightsPill}>
                        <Text style={styles.nightsPillText}>2 NIGHTS</Text>
                      </View>
                    </View>
                    <View style={styles.searchInputRow}>
                      <Calendar size={14} color={Theme.colors.charcoal} />
                      <Text style={styles.searchMetaVal}>{checkOutLabel}</Text>
                    </View>
                  </Pressable>

                  <View style={styles.searchDivider} />
                  <Pressable
                    onPress={() => setGuests((g) => (g >= 6 ? 1 : g + 1))}
                    style={styles.searchMetaField}
                  >
                    <Text style={styles.searchFieldLabel}>GUESTS</Text>
                    <View style={styles.searchInputRow}>
                      <Users size={14} color={Theme.colors.charcoal} />
                      <Text style={styles.searchMetaVal}>{guests} Guests</Text>
                    </View>
                  </Pressable>
                </>
              )}

              <Pressable
                onPress={handleDiscover}
                style={isTablet ? styles.discoverBtn : styles.discoverIconBtn}
              >
                <Search size={15} color={Theme.colors.white} />
                {isTablet && <Text style={styles.discoverBtnText}>DISCOVER STAYS</Text>}
              </Pressable>
            </View>
          </View>

          {/* Bottom-Right Scene Dots & Play/Pause */}
          <View style={styles.videoControls}>
            <View style={styles.videoDots}>
              {HERO_VIDEOS.map((v, idx) => (
                <Pressable
                  key={v.src}
                  onPress={() => setVideoIdx(idx)}
                  style={[styles.vDot, idx === videoIdx && styles.vDotActive]}
                />
              ))}
            </View>
            <Pressable onPress={() => setIsPlaying((p) => !p)} style={styles.vControlBtn}>
              {isPlaying ? (
                <Pause size={13} color={Theme.colors.white} />
              ) : (
                <Play size={13} color={Theme.colors.white} />
              )}
            </Pressable>
          </View>
        </View>
      </View>

      {/* 2. FOUR-PILLAR VALUE PROPOSITION WHITE CARD */}
      <View style={[containerStyle, styles.sectionPad]}>
        <View style={[styles.pillarsCard, isTablet ? styles.pillarsCardRow : styles.pillarsCardGrid]}>
          <View style={[isTablet ? styles.pillarCol : styles.pillarColMobile]}>
            <View style={styles.pillarIcon}>
              <ShieldCheck size={15} color={Theme.colors.forestDeep} />
            </View>
            <View style={isTablet ? { flex: 1 } : undefined}>
              <Text style={[styles.pillarTitle, !isTablet && styles.pillarTitleMobile]}>
                {t.home.pillars.vettedTitle}
              </Text>
              <Text style={[styles.pillarDesc, !isTablet && styles.pillarDescMobile]} numberOfLines={isTablet ? undefined : 3}>
                {t.home.pillars.vettedDesc}
              </Text>
            </View>
          </View>

          <View style={[isTablet ? styles.pillarCol : styles.pillarColMobile]}>
            <View style={styles.pillarIcon}>
              <Lock size={15} color={Theme.colors.forestDeep} />
            </View>
            <View style={isTablet ? { flex: 1 } : undefined}>
              <Text style={[styles.pillarTitle, !isTablet && styles.pillarTitleMobile]}>
                {t.home.pillars.dateLockTitle}
              </Text>
              <Text style={[styles.pillarDesc, !isTablet && styles.pillarDescMobile]} numberOfLines={isTablet ? undefined : 3}>
                {t.home.pillars.dateLockDesc}
              </Text>
            </View>
          </View>

          <View style={[isTablet ? styles.pillarCol : styles.pillarColMobile]}>
            <View style={styles.pillarIcon}>
              <Award size={15} color={Theme.colors.forestDeep} />
            </View>
            <View style={isTablet ? { flex: 1 } : undefined}>
              <Text style={[styles.pillarTitle, !isTablet && styles.pillarTitleMobile]}>
                {t.home.pillars.directHostTitle}
              </Text>
              <Text style={[styles.pillarDesc, !isTablet && styles.pillarDescMobile]} numberOfLines={isTablet ? undefined : 3}>
                {t.home.pillars.directHostDesc}
              </Text>
            </View>
          </View>

          <View style={[isTablet ? styles.pillarCol : styles.pillarColMobile, styles.pillarHighlight]}>
            <View style={styles.pillarIconDark}>
              <Sparkles size={15} color={Theme.colors.mintFresh} />
            </View>
            <View style={isTablet ? { flex: 1 } : undefined}>
              <Text style={[styles.pillarTitle, !isTablet && styles.pillarTitleMobile]}>
                {t.home.pillars.transparentPricingTitle}
              </Text>
              <Text style={[styles.pillarDesc, !isTablet && styles.pillarDescMobile]} numberOfLines={isTablet ? undefined : 3}>
                {t.home.pillars.transparentPricingDesc}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* 3. TOUR CATEGORIES (Centered Editorial Header + Fan Showcase on Desktop / Snap Track on Mobile) */}
      <View style={[containerStyle, styles.tourSection, !isTablet && { marginTop: 24 }]}>
        <Text style={[styles.tourEyebrow, !isTablet && { fontSize: 13.5 }, isKn && { fontSize: isTablet ? 14 : 12.5 }]}>
          {isKn ? "ನಿಮಗಾಗಿ ವಿಶೇಷ ತಾಣಗಳು" : "Wonderful Place For You"}
        </Text>
        <Text style={[styles.tourTitle, !isTablet && { fontSize: 25 }, isKn && { fontFamily: Theme.fonts.kannada, fontSize: isTablet ? 22 : 18, lineHeight: isTablet ? 32 : 27 }]}>
          {isKn ? "ಪ್ರವಾಸ ವಿಭಾಗಗಳು" : "Tour Categories"}
        </Text>
        <View style={[styles.titleRule, !isTablet && { marginBottom: 12 }]} />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.tourTrack,
            isDesktop && { justifyContent: "center", width: "100%" },
          ]}
        >
          {t.home.curatedCategories.items.map((cat, idx) => {
            const Icon = CURATED_STYLE_ICONS[idx % CURATED_STYLE_ICONS.length];
            const img = CURATED_STYLE_IMAGES[idx % CURATED_STYLE_IMAGES.length];
            const diff = idx - centerCatIdx;
            const isCenter = diff === 0;

            return (
              <AnimatedHoverCard
                key={cat.title}
                onPress={() => {
                  setCenterCatIdx(idx);
                  router.push({
                    pathname: "/(tabs)/explore",
                    params: { category: cat.slug || "all" },
                  });
                }}
                style={[styles.tourCard, !isTablet && styles.tourCardMobile]}
                hoveredStyle={styles.tourCardHovered}
                baseRotateDeg={isDesktop ? diff * 2.5 : 0}
                hoverRotateDeg={0}
                baseTranslateY={isDesktop ? (isCenter ? -10 : Math.abs(diff) * 7) : 0}
                hoverTranslateY={isDesktop ? -18 : -6}
                baseScale={isDesktop ? (isCenter ? 1.04 : 0.96) : 1}
                hoverScale={isDesktop ? 1.07 : 1.03}
                baseZIndex={isDesktop ? (isCenter ? 10 : 5 - Math.abs(diff)) : 1}
                hoverZIndex={30}
              >
                <View style={styles.tourCardInner}>
                  <Image source={{ uri: img }} style={StyleSheet.absoluteFill} />
                  <LinearGradient
                    colors={["rgba(0,0,0,0.22)", "rgba(10,27,20,0.35)", "rgba(10,27,20,0.95)"]}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.tourTopRow}>
                    <View style={styles.tourBadge}>
                      <Text style={[styles.tourBadgeText, !isTablet && { fontSize: 8.5 }]}>{cat.badge}</Text>
                    </View>
                    <View style={styles.tourIconCircle}>
                      <Icon size={13} color={Theme.colors.white} />
                    </View>
                  </View>

                  <View>
                    <Text style={[styles.tourCardTitle, !isTablet && { fontSize: 16 }]} numberOfLines={2}>
                      {cat.title}
                    </Text>
                    <Text style={[styles.tourCardSub, !isTablet && { fontSize: 10.5 }]} numberOfLines={2}>
                      {cat.subtitle}
                    </Text>
                    <View style={styles.readMoreRow}>
                      <Text style={styles.readMoreText}>Read More</Text>
                      <ArrowRight size={12} color={Theme.colors.mintFresh} />
                    </View>
                  </View>
                </View>
              </AnimatedHoverCard>
            );
          })}
        </ScrollView>

        <View style={styles.tourDots}>
          {t.home.curatedCategories.items.map((_, idx) => (
            <Pressable
              key={idx}
              onPress={() => setCenterCatIdx(idx)}
              style={[styles.tourDot, idx === centerCatIdx && styles.tourDotActive]}
            />
          ))}
        </View>
      </View>

      {/* 4. FEATURED SANCTUARIES IN JOIDA & BEYOND (4-Column Grid on Desktop) */}
      <View style={[containerStyle, styles.sectionPad]}>
        <View style={styles.handpickedPill}>
          <View style={styles.smallGreenDot} />
          <Text style={styles.handpickedText}>{t.home.featuredSection.badge}</Text>
        </View>

        <View style={[styles.featuredHeaderRow, isTablet && styles.featuredHeaderRowWide]}>
          <Text
            style={[
              styles.featuredHeading,
              !isTablet && { fontSize: 22 },
              isKn && { fontFamily: Theme.fonts.kannada, fontSize: isTablet ? 21 : 17.5, lineHeight: isTablet ? 31 : 26 },
            ]}
          >
            {t.home.featuredSection.title}
          </Text>

          <View style={styles.filterTabsWrap}>
            {t.home.featuredSection.tabs.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setActiveCategory(tab.id)}
                  style={[styles.filterTab, active && styles.filterTabActive]}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      isKn && { fontFamily: Theme.fonts.kannada, fontSize: 11.5, lineHeight: 19 },
                      active && styles.filterTabTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={Theme.colors.forestDeep} style={{ marginTop: 28 }} />
        ) : (
          <View style={[columns > 1 && styles.cardsGrid]}>
            {filteredStays.slice(0, columns >= 4 ? 4 : columns > 1 ? 6 : 5).map((prop) => (
              <View
                key={prop.id}
                style={
                  columns === 4
                    ? styles.gridItem4
                    : columns === 3
                    ? styles.gridItem3
                    : columns === 2
                    ? styles.gridItem2
                    : undefined
                }
              >
                <PropertyCard
                  property={prop}
                  onPress={() =>
                    router.push({ pathname: "/stay/[slug]", params: { slug: prop.slug } })
                  }
                />
              </View>
            ))}
          </View>
        )}

        <Pressable
          onPress={() => router.push("/(tabs)/explore")}
          style={styles.exploreAllPill}
        >
          <Text style={styles.exploreAllText}>{t.home.featuredSection.exploreAll}</Text>
          <ArrowRight size={14} color={Theme.colors.forestDeep} />
        </Pressable>
      </View>

      {/* 5. TOP REGIONAL DESTINATIONS */}
      <View style={[containerStyle, styles.sectionPad]}>
        <View style={styles.destHeaderRow}>
          <View>
            <Text style={styles.tourEyebrowLeft}>{t.home.destinationsSection.badge}</Text>
            <Text style={[styles.featuredHeading, isKn && { fontFamily: Theme.fonts.kannada, fontSize: isTablet ? 21 : 17.5, lineHeight: isTablet ? 31 : 26 }]}>
              {t.home.destinationsSection.title}
            </Text>
          </View>
          <Pressable onPress={() => router.push("/(tabs)/explore")} style={styles.viewAllLink}>
            <Text style={styles.viewAllLinkText}>View All</Text>
            <ArrowRight size={14} color={Theme.colors.forestDeep} />
          </Pressable>
        </View>

        {isDesktop ? (
          <View style={styles.destGridDesktop}>
            {regionalDestCards.map((item) => {
              return (
                <AnimatedHoverCard
                  key={item.slug}
                  onPress={() =>
                    router.push({ pathname: "/destination/[slug]", params: { slug: item.slug } })
                  }
                  style={styles.destCardDesktop}
                  hoveredStyle={styles.destCardHovered}
                  hoverTranslateY={-5}
                  hoverScale={1.02}
                >
                  <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} />
                  <LinearGradient
                    colors={["rgba(0,0,0,0.12)", "rgba(0,0,0,0.28)", "rgba(10,27,20,0.92)"]}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.destTopRow}>
                    <View style={styles.destBadge}>
                      <Text style={styles.destBadgeText}>{isKn ? item.badgeKn : item.badge}</Text>
                    </View>
                    {typeof item.count === "number" && (
                      <View style={styles.destCount}>
                        <Text style={styles.destCountText}>
                          {formatNumber(item.count)} {isKn ? "ತಾಣಗಳು" : "stays"}
                        </Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.destBottom}>
                    <MapPin size={13} color={Theme.colors.mintFresh} />
                    <Text style={styles.destName} numberOfLines={1}>
                      {isKn ? item.nameKn : item.name}
                    </Text>
                  </View>
                </AnimatedHoverCard>
              );
            })}
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.destTrack}
          >
            {regionalDestCards.map((item) => {
              return (
                <AnimatedHoverCard
                  key={item.slug}
                  onPress={() =>
                    router.push({ pathname: "/destination/[slug]", params: { slug: item.slug } })
                  }
                  style={styles.destCard}
                  hoveredStyle={styles.destCardHovered}
                  hoverTranslateY={-4}
                  hoverScale={1.02}
                >
                  <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} />
                  <LinearGradient
                    colors={["rgba(0,0,0,0.12)", "rgba(0,0,0,0.28)", "rgba(10,27,20,0.92)"]}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.destTopRow}>
                    <View style={styles.destBadge}>
                      <Text style={styles.destBadgeText}>{isKn ? item.badgeKn : item.badge}</Text>
                    </View>
                    {typeof item.count === "number" && (
                      <View style={styles.destCount}>
                        <Text style={styles.destCountText}>
                          {formatNumber(item.count)} {isKn ? "ತಾಣಗಳು" : "stays"}
                        </Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.destBottom}>
                    <MapPin size={13} color={Theme.colors.mintFresh} />
                    <Text style={styles.destName} numberOfLines={1}>
                      {isKn ? item.nameKn : item.name}
                    </Text>
                  </View>
                </AnimatedHoverCard>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* 6. UNIQUE LOCAL EXPERIENCES (Dark Emerald Card) */}
      <View style={[containerStyle, styles.sectionPad]}>
        <View style={styles.expCardShell}>
          <Text style={styles.expEyebrow}>{t.home.experiencesSection.badge}</Text>
          <Text
            style={[
              styles.expHeading,
              isKn && { fontFamily: Theme.fonts.kannada, fontSize: 22, lineHeight: 32 },
            ]}
          >
            {t.home.experiencesSection.title}
          </Text>
          <Text style={styles.expSub}>{t.home.experiencesSection.subtitle}</Text>

          {isDesktop ? (
            <View style={styles.expGridDesktop}>
              {t.home.experiencesSection.items.map((exp, idx) => (
                <AnimatedHoverCard
                  key={exp.title}
                  onPress={() => router.push("/experiences")}
                  style={styles.expItemCardDesktop}
                  hoveredStyle={styles.expItemCardHovered}
                  hoverTranslateY={-5}
                  hoverScale={1.015}
                >
                  <View style={styles.expImgBox}>
                    <Image
                      source={{ uri: EXPERIENCE_IMAGES[idx % EXPERIENCE_IMAGES.length] }}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.expBadge}>
                      <Text style={styles.expBadgeText}>{exp.badge}</Text>
                    </View>
                  </View>
                  <View style={styles.expBody}>
                    <Text style={styles.expMeta}>
                      {exp.location} · {exp.duration}
                    </Text>
                    <Text
                      style={[
                        styles.expItemTitle,
                        isKn && { fontFamily: Theme.fonts.kannada, fontSize: 15, lineHeight: 22 },
                      ]}
                      numberOfLines={2}
                    >
                      {exp.title}
                    </Text>
                    <Text style={styles.expItemDesc} numberOfLines={2}>
                      {exp.description}
                    </Text>
                  </View>
                </AnimatedHoverCard>
              ))}
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.expTrack}
            >
              {t.home.experiencesSection.items.map((exp, idx) => (
                <AnimatedHoverCard
                  key={exp.title}
                  onPress={() => router.push("/experiences")}
                  style={styles.expItemCard}
                  hoveredStyle={styles.expItemCardHovered}
                  hoverTranslateY={-4}
                  hoverScale={1.015}
                >
                  <View style={styles.expImgBox}>
                    <Image
                      source={{ uri: EXPERIENCE_IMAGES[idx % EXPERIENCE_IMAGES.length] }}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.expBadge}>
                      <Text style={styles.expBadgeText}>{exp.badge}</Text>
                    </View>
                  </View>
                  <View style={styles.expBody}>
                    <Text style={styles.expMeta}>
                      {exp.location} · {exp.duration}
                    </Text>
                    <Text
                      style={[
                        styles.expItemTitle,
                        isKn && { fontFamily: Theme.fonts.kannada, fontSize: 15, lineHeight: 22 },
                      ]}
                      numberOfLines={2}
                    >
                      {exp.title}
                    </Text>
                    <Text style={styles.expItemDesc} numberOfLines={2}>
                      {exp.description}
                    </Text>
                  </View>
                </AnimatedHoverCard>
              ))}
            </ScrollView>
          )}
        </View>
      </View>

      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
  },
  mobileHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
    backgroundColor: Theme.colors.warmIvory,
  },
  mobileBrandRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  mobileLogoBox: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: Theme.colors.forestDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  mobileBrandName: {
    fontFamily: Theme.fonts.serif,
    fontSize: 16,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
    letterSpacing: 1.4,
  },
  mobileBrandSub: {
    fontSize: 8,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
    letterSpacing: 0.7,
  },
  mobileHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
    gap: 8,
  },
  mobileLangPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  mobileLangText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  mobileBellBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  heroOuter: {
    paddingHorizontal: 14,
  },
  videoHeroCard: {
    minHeight: 330,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: Theme.colors.forestMidnight,
    padding: 14,
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    shadowColor: "#0E241A",
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 6,
  },
  videoHeroCardDesktop: {
    minHeight: 560,
    borderRadius: 36,
    padding: 28,
  },
  heroTopBar: {
    flexDirection: "row",
    justifyContent: "flex-start",
    zIndex: 10,
  },
  scenePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(10, 27, 20, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Theme.colors.mintFresh,
  },
  scenePillText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: Theme.colors.white,
  },
  heroCenter: {
    alignItems: "center",
    paddingVertical: 10,
    zIndex: 10,
  },
  storyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(10, 27, 20, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  storyBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
    color: Theme.colors.white,
  },
  heroLine1: {
    fontSize: 22,
    fontWeight: "800",
    color: Theme.colors.white,
    textAlign: "center",
    lineHeight: 26,
  },
  heroLine1Desktop: {
    fontSize: 52,
    lineHeight: 58,
    letterSpacing: -0.6,
  },
  heroLine1KnDesktop: {
    fontFamily: Theme.fonts.kannada,
    fontSize: 32,
    lineHeight: 46,
    letterSpacing: 0,
  },
  heroLine1KnMobile: {
    fontFamily: Theme.fonts.kannada,
    fontSize: 17,
    lineHeight: 26,
  },
  heroLine2: {
    fontFamily: Theme.fonts.serif,
    fontStyle: "italic",
    fontSize: 22,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
    textAlign: "center",
    lineHeight: 27,
    marginBottom: 6,
  },
  heroLine2Desktop: {
    fontSize: 50,
    lineHeight: 56,
    marginBottom: 14,
  },
  heroLine2KnDesktop: {
    fontFamily: Theme.fonts.kannada,
    fontStyle: "normal",
    fontSize: 30,
    lineHeight: 44,
    marginBottom: 12,
  },
  heroLine2KnMobile: {
    fontFamily: Theme.fonts.kannada,
    fontStyle: "normal",
    fontSize: 17,
    lineHeight: 25,
    marginBottom: 6,
  },
  heroSub: {
    fontSize: 13,
    lineHeight: 19,
    color: "rgba(248, 246, 240, 0.92)",
    textAlign: "center",
    maxWidth: 620,
    marginBottom: 18,
  },
  heroSubMobile: {
    fontSize: 11.5,
    lineHeight: 16,
    marginBottom: 12,
  },
  heroSubKnDesktop: {
    fontSize: 12,
    lineHeight: 20,
  },
  heroSubKnMobile: {
    fontSize: 10.5,
    lineHeight: 16,
  },
  heroCtas: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginBottom: 12,
  },
  ctaPrimary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
  },
  ctaCompact: {
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  ctaPrimaryText: {
    fontSize: 12.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  ctaSecondary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(10, 27, 20, 0.58)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
  },
  ctaSecondaryText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  trendingRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    marginBottom: 18,
  },
  trendingLabel: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "rgba(255,255,255,0.8)",
  },
  trendingChip: {
    backgroundColor: "rgba(10, 27, 20, 0.65)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  trendingChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.white,
  },
  searchCapsule: {
    width: "100%",
    maxWidth: 920,
    backgroundColor: Theme.colors.white,
    borderRadius: 999,
    paddingVertical: 5,
    paddingLeft: 14,
    paddingRight: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 8,
  },
  discoverIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Theme.colors.forestDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  searchCapsuleWide: {
    borderRadius: 999,
    paddingVertical: 8,
    paddingRight: 8,
  },
  searchField: {
    flex: 1.6,
  },
  searchMetaField: {
    flex: 1,
    paddingHorizontal: 6,
  },
  searchFieldLabel: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
    color: Theme.colors.slateMuted,
    marginBottom: 3,
  },
  checkOutLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  nightsPill: {
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    marginBottom: 3,
  },
  nightsPillText: {
    fontSize: 8.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  searchInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.charcoal,
    paddingVertical: 2,
  },
  searchMetaVal: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  searchDivider: {
    width: 1,
    height: 30,
    backgroundColor: Theme.colors.sageBorder,
  },
  discoverBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 999,
  },
  discoverBtnText: {
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 0.5,
    color: Theme.colors.white,
  },
  videoControls: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
    zIndex: 10,
  },
  videoDots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  vDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  vDotActive: {
    width: 22,
    backgroundColor: Theme.colors.mintFresh,
  },
  vControlBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(10, 27, 20, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionPad: {
    paddingHorizontal: 14,
    marginTop: 28,
  },
  pillarsCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
    gap: 12,
    shadowColor: "#0E241A",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  pillarsCardRow: {
    flexDirection: "row",
    padding: 18,
  },
  pillarsCardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    padding: 10,
    gap: 8,
  },
  pillarCol: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 10,
    borderRadius: 16,
  },
  pillarColMobile: {
    width: "48%",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 6,
    padding: 10,
    backgroundColor: Theme.colors.warmIvory,
    borderRadius: 14,
  },
  pillarTitleMobile: {
    fontSize: 13,
    marginBottom: 2,
  },
  pillarDescMobile: {
    fontSize: 10.5,
    lineHeight: 14,
  },
  pillarHighlight: {
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.warmSand,
  },
  pillarIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Theme.colors.mutedSage,
    alignItems: "center",
    justifyContent: "center",
  },
  pillarIconDark: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Theme.colors.forestDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  pillarTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 15,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    marginBottom: 3,
  },
  pillarDesc: {
    fontSize: 11.5,
    lineHeight: 16,
    color: Theme.colors.slateMuted,
  },
  tourSection: {
    marginTop: 40,
    alignItems: "center",
  },
  tourEyebrow: {
    fontFamily: Theme.fonts.serif,
    fontStyle: "italic",
    fontSize: 17,
    color: Theme.colors.forestEvergreen,
    marginBottom: 2,
  },
  tourEyebrowLeft: {
    fontFamily: Theme.fonts.serif,
    fontStyle: "italic",
    fontSize: 15,
    color: Theme.colors.forestEvergreen,
    marginBottom: 2,
  },
  tourTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 34,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  titleRule: {
    width: 52,
    height: 2,
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: 2,
    marginTop: 8,
    marginBottom: 24,
  },
  tourTrack: {
    paddingHorizontal: 18,
    paddingVertical: 18,
    gap: 16,
  },
  tourCard: {
    width: 215,
    height: 278,
    borderRadius: 26,
    overflow: "hidden",
    backgroundColor: Theme.colors.forestDark,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    shadowColor: "#0E241A",
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 5,
  },
  tourCardInner: {
    flex: 1,
    padding: 16,
    justifyContent: "space-between",
  },
  tourCardHovered: {
    borderColor: Theme.colors.mintFresh,
    shadowOpacity: 0.32,
    shadowRadius: 22,
    elevation: 10,
  },
  tourCardMobile: {
    width: 170,
    height: 222,
    borderRadius: 20,
    padding: 12,
  },
  tourTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tourBadge: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tourBadgeText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: Theme.colors.white,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  tourIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  tourCardTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 20,
    fontWeight: "700",
    color: Theme.colors.white,
    marginBottom: 4,
  },
  tourCardSub: {
    fontSize: 11.5,
    lineHeight: 16,
    color: "rgba(255,255,255,0.85)",
    marginBottom: 8,
  },
  readMoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  readMoreText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
  },
  tourDots: {
    flexDirection: "row",
    gap: 6,
    marginTop: 8,
  },
  tourDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Theme.colors.sageBorder,
  },
  tourDotActive: {
    width: 24,
    backgroundColor: Theme.colors.forestDeep,
  },
  handpickedPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 10,
  },
  smallGreenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Theme.colors.forestDeep,
  },
  handpickedText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: Theme.colors.forestDeep,
    textTransform: "uppercase",
  },
  featuredHeaderRow: {
    gap: 12,
    marginBottom: 18,
  },
  featuredHeaderRowWide: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  featuredHeading: {
    fontFamily: Theme.fonts.serif,
    fontSize: 28,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    flexShrink: 1,
  },
  filterTabsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  filterTabActive: {
    backgroundColor: Theme.colors.forestDeep,
    borderColor: Theme.colors.forestDeep,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: "600",
    color: Theme.colors.slateMuted,
  },
  filterTabTextActive: {
    color: Theme.colors.white,
    fontWeight: "700",
  },
  cardsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  gridItem2: {
    width: "48.5%",
  },
  gridItem3: {
    width: "32%",
  },
  gridItem4: {
    width: "23.8%",
  },
  exploreAllPill: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
    marginTop: 10,
  },
  exploreAllText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  destHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 16,
  },
  viewAllLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  viewAllLinkText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  destTrack: {
    gap: 14,
  },
  destGridDesktop: {
    flexDirection: "row",
    gap: 14,
  },
  destCard: {
    width: 230,
    height: 168,
    borderRadius: 22,
    overflow: "hidden",
    padding: 12,
    justifyContent: "space-between",
    backgroundColor: Theme.colors.forestDark,
  },
  destCardDesktop: {
    flex: 1,
    height: 184,
    borderRadius: 22,
    overflow: "hidden",
    padding: 13,
    justifyContent: "space-between",
    backgroundColor: Theme.colors.forestDark,
  },
  destCardHovered: {
    shadowColor: "#0E241A",
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 6,
  },
  destTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  destBadge: {
    backgroundColor: "rgba(255,255,255,0.94)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  destBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  destCount: {
    backgroundColor: "rgba(10,27,20,0.65)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  destCountText: {
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
  },
  destBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  destName: {
    fontSize: 14,
    fontWeight: "800",
    color: Theme.colors.white,
  },
  expCardShell: {
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: 28,
    padding: 22,
  },
  expEyebrow: {
    fontSize: 10.5,
    fontWeight: "800",
    color: Theme.colors.mintFresh,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  expHeading: {
    fontFamily: Theme.fonts.serif,
    fontSize: 28,
    fontWeight: "700",
    color: Theme.colors.white,
    marginBottom: 4,
  },
  expSub: {
    fontSize: 12.5,
    color: Theme.colors.mutedSage,
    marginBottom: 16,
  },
  expTrack: {
    gap: 14,
  },
  expGridDesktop: {
    flexDirection: "row",
    gap: 14,
  },
  expItemCard: {
    width: 260,
    backgroundColor: Theme.colors.forestMidnight,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  expItemCardDesktop: {
    flex: 1,
    backgroundColor: Theme.colors.forestMidnight,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  expItemCardHovered: {
    borderColor: Theme.colors.mintFresh,
  },
  expImgBox: {
    height: 150,
    position: "relative",
    backgroundColor: Theme.colors.forestDark,
  },
  expBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(10,27,20,0.72)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  expBadgeText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: Theme.colors.mintFresh,
  },
  expBody: {
    padding: 13,
  },
  expMeta: {
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
    marginBottom: 4,
  },
  expItemTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 17,
    fontWeight: "700",
    color: Theme.colors.white,
    marginBottom: 4,
  },
  expItemDesc: {
    fontSize: 11.5,
    lineHeight: 16,
    color: Theme.colors.mutedSage,
  },
});
