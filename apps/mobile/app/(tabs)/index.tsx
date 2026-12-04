import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowRight,
  BedDouble,
  Bell,
  Coffee,
  Compass,
  Globe,
  Heart,
  Leaf,
  MapPin,
  Pause,
  Play,
  Search,
  ShieldCheck,
  Trees,
  Waves,
  Zap,
} from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useAuth } from "../../src/context/AuthContext";
import { useLanguage } from "../../src/context/LanguageContext";
import { getDestinations, searchProperties } from "../../src/lib/api";
import { Destination, PropertySummary } from "../../src/types";
import { PropertyCard } from "../../src/components/PropertyCard";
import { HeroVideoBackground } from "../../src/components/HeroVideoBackground";
import { useResponsiveLayout } from "../../src/components/ResponsiveWrap";

const HERO_VIDEOS = [
  {
    src: "https://assets.mixkit.co/videos/1087/1087-720.mp4",
    poster: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    label: "Coastal Sea Waves",
    labelKn: "ಕರಾವಳಿ ಸಮುದ್ರ ಅಲೆಗಳು",
  },
  {
    src: "https://assets.mixkit.co/videos/10993/10993-720.mp4",
    poster: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
    label: "Forest Waterfall",
    labelKn: "ಕಾಡಿನ ಜಲಪಾತ",
  },
  {
    src: "https://assets.mixkit.co/videos/18162/18162-720.mp4",
    poster: "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80",
    label: "River in Woods",
    labelKn: "ಅರಣ್ಯ ನದಿ",
  },
  {
    src: "https://assets.mixkit.co/videos/50847/50847-720.mp4",
    poster: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    label: "Tranquil Forest",
    labelKn: "ಶಾಂತ ಕಾಡು",
  },
  {
    src: "https://assets.mixkit.co/videos/41401/41401-720.mp4",
    poster: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80",
    label: "Jungle Vista",
    labelKn: "ದಟ್ಟಾರಣ್ಯದ ದೃಶ್ಯ",
  },
];

const CURATED_STYLE_IMAGES = [
  "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=700&q=80",
];

const CURATED_STYLE_ICONS = [Waves, Coffee, Compass, Trees, Zap];

const POPULAR_DEST_VISUALS = [
  {
    slug: "karwar",
    name: "Karwar, Karnataka",
    badge: "Resorts",
    image: "https://images.unsplash.com/photo-1518467166778-b88f373ffec7?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "gokarna",
    name: "Gokarna, Karnataka",
    badge: "Coastal Stays",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "dandeli",
    name: "Dandeli, Karnataka",
    badge: "River Rapids",
    image: "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "joida",
    name: "Joida, Karnataka",
    badge: "Launch Hub",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "sirsi",
    name: "Sirsi, Karnataka",
    badge: "Waterfalls",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=700&q=80",
  },
];

const EXPERIENCE_IMAGES = [
  "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80",
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { columns, containerStyle } = useResponsiveLayout();
  const isKn = language === "kn";

  const [videoIdx, setVideoIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [allStays, setAllStays] = useState<PropertySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const currentVideo = HERO_VIDEOS[videoIdx];

  // Auto-cycle nature video scenes every 14 seconds when playing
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
        searchProperties({ pageSize: 12, sortBy: "rating" }),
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
    if (activeCategory === "all") return allStays;
    return allStays.filter(
      (s) =>
        s.categorySlug === activeCategory ||
        s.categoryName.toLowerCase().includes(activeCategory.toLowerCase())
    );
  }, [allStays, activeCategory]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: 34 }}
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
      {/* 1. CINEMATIC VIDEO HERO (Sea Waves, Forest Waterfall, River) */}
      <View style={[styles.videoHero, { paddingTop: insets.top + 10 }]}>
        <HeroVideoBackground
          key={currentVideo.src}
          videoUrl={currentVideo.src}
          posterUrl={currentVideo.poster}
          isPlaying={isPlaying}
        />

        <View style={containerStyle}>
          {/* Top Navigation Row */}
          <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.logoIcon}>
              <Leaf size={17} color={Theme.colors.mintFresh} />
            </View>
            <View>
              <Text style={styles.brandName}>SAHYORA</Text>
              <Text style={styles.brandSub}>WESTERN GHATS SANCTUARIES</Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setLanguage(isKn ? "en" : "kn")}
              style={styles.glassPill}
            >
              <Globe size={13} color={Theme.colors.mintFresh} />
              <Text style={styles.glassPillText}>{isKn ? "ಕನ್ನಡ" : "EN"}</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/notifications")}
              style={styles.glassCircle}
              hitSlop={8}
            >
              <Bell size={16} color={Theme.colors.white} />
            </Pressable>
          </View>
        </View>

        {/* Live Scene Indicator & Play/Pause */}
        <View style={styles.sceneBar}>
          <View style={styles.sceneBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.sceneLabel}>
              {isKn ? currentVideo.labelKn : currentVideo.label}
            </Text>
          </View>

          <Pressable
            onPress={() => setIsPlaying((p) => !p)}
            style={styles.playBtn}
            hitSlop={8}
          >
            {isPlaying ? (
              <Pause size={13} color={Theme.colors.white} />
            ) : (
              <Play size={13} color={Theme.colors.white} />
            )}
          </Pressable>
        </View>

        {/* Editorial Hero Typography */}
        <View style={styles.heroContent}>
          <Text style={styles.heroItalic}>
            {user
              ? `Namaste, ${user.fullName.split(" ")[0]}`
              : isKn
              ? "ಅನ್ವೇಷಿಸಿ"
              : "Explore the"}
          </Text>
          <Text style={styles.heroHeadline}>
            {t.home.heroHeadline1}{"\n"}
            {t.home.heroHeadline2}
          </Text>
          <Text style={styles.heroSub} numberOfLines={2}>
            {t.home.heroSubtitle}
          </Text>

          {/* Video Scene Switcher Dots */}
          <View style={styles.sceneDotsRow}>
            {HERO_VIDEOS.map((v, idx) => (
              <Pressable
                key={v.src}
                onPress={() => setVideoIdx(idx)}
                style={[
                  styles.sceneChip,
                  idx === videoIdx && styles.sceneChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.sceneChipText,
                    idx === videoIdx && styles.sceneChipTextActive,
                  ]}
                >
                  {isKn ? v.labelKn : v.label.split(" ")[0]}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Floating Deep Emerald Search Capsule */}
          <Pressable
            onPress={() => router.push("/(tabs)/explore")}
            style={({ pressed }) => [
              styles.searchCapsule,
              pressed && { opacity: 0.94, transform: [{ scale: 0.99 }] },
            ]}
          >
            <Search size={17} color="rgba(255,255,255,0.8)" />
            <Text style={styles.searchCapsuleText} numberOfLines={1}>
              {isKn
                ? "ನಿಸರ್ಗಧಾಮಗಳು, ವಾಸ್ತವ್ಯಗಳನ್ನು ಹುಡುಕಿ..."
                : "Search sanctuaries, waterfalls, stays..."}
            </Text>
            <View style={styles.searchCapsuleArrow}>
              <ArrowRight size={15} color={Theme.colors.forestDeep} />
            </View>
          </Pressable>
        </View>
        </View>
      </View>

      <View style={containerStyle}>
      {/* 2. FOUR SOFT SAGE QUICK-NAV TILES (Matching Mobile Web UX) */}
      <View style={styles.quickNavGrid}>
        <Pressable
          onPress={() => router.push("/(tabs)/explore")}
          style={styles.quickTile}
        >
          <Leaf size={20} color={Theme.colors.forestDeep} />
          <Text style={styles.quickTileLabel}>{isKn ? "ಧಾಮಗಳು" : "Sanctuaries"}</Text>
        </Pressable>

        <Pressable
          onPress={() =>
            router.push({ pathname: "/(tabs)/explore", params: { category: "homestays" } })
          }
          style={styles.quickTile}
        >
          <BedDouble size={20} color={Theme.colors.forestDeep} />
          <Text style={styles.quickTileLabel}>{isKn ? "ವಾಸ್ತವ್ಯ" : "Stays"}</Text>
        </Pressable>

        <Pressable
          onPress={() =>
            router.push({ pathname: "/(tabs)/explore", params: { destination: "sirsi" } })
          }
          style={styles.quickTile}
        >
          <Waves size={20} color={Theme.colors.forestDeep} />
          <Text style={styles.quickTileLabel}>{isKn ? "ಜಲಪಾತಗಳು" : "Waterfalls"}</Text>
        </Pressable>

        <Pressable
          onPress={() =>
            router.push({ pathname: "/destination/[slug]", params: { slug: "joida" } })
          }
          style={styles.quickTile}
        >
          <Compass size={20} color={Theme.colors.forestDeep} />
          <Text style={styles.quickTileLabel}>{isKn ? "ಜೋಯಿಡಾ" : "Joida Hub"}</Text>
        </Pressable>
      </View>

      {/* 3. POPULAR DESTINATIONS SWIPE CARDS */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>
              {isKn ? "— ಜನಪ್ರಿಯ ತಾಣಗಳು" : "— Popular Destinations"}
            </Text>
            <Text style={styles.sectionTitle}>
              {isKn ? "ಕರ್ನಾಟಕದ ಪ್ರಕೃತಿ ತಾಣಗಳು" : "Karnataka Nature Hubs"}
            </Text>
          </View>
          <Pressable onPress={() => router.push("/(tabs)/explore")} style={styles.viewAllBtn}>
            <Text style={styles.viewAllText}>{isKn ? "ಎಲ್ಲವೂ" : "View All"}</Text>
            <ArrowRight size={13} color={Theme.colors.forestDeep} />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {POPULAR_DEST_VISUALS.map((item) => {
            const matched = destinations.find((d) => d.slug === item.slug);
            return (
              <Pressable
                key={item.slug}
                onPress={() =>
                  router.push({ pathname: "/destination/[slug]", params: { slug: item.slug } })
                }
                style={({ pressed }) => [styles.popularCard, pressed && { opacity: 0.94 }]}
              >
                <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} />
                <LinearGradient
                  colors={["rgba(0,0,0,0.12)", "rgba(0,0,0,0.22)", "rgba(10,27,20,0.88)"]}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.popularTopRow}>
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularBadgeText}>{item.badge}</Text>
                  </View>
                  {matched && (
                    <View style={styles.popularCount}>
                      <Text style={styles.popularCountText}>
                        {matched.propertiesCount} stays
                      </Text>
                    </View>
                  )}
                </View>
                <View style={styles.popularBottom}>
                  <MapPin size={13} color={Theme.colors.mintFresh} />
                  <Text style={styles.popularName}>{item.name}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* 4. CURATED STAY STYLES (4:5 Full-Bleed Photo Cards matching Web) */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>{t.home.curatedCategories.badge}</Text>
            <Text style={styles.sectionTitle}>{t.home.curatedCategories.title}</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {t.home.curatedCategories.items.map((cat, idx) => {
            const Icon = CURATED_STYLE_ICONS[idx % CURATED_STYLE_ICONS.length];
            const img = CURATED_STYLE_IMAGES[idx % CURATED_STYLE_IMAGES.length];
            return (
              <Pressable
                key={cat.title}
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/explore",
                    params: { category: cat.slug || "all" },
                  })
                }
                style={({ pressed }) => [styles.styleCard, pressed && { opacity: 0.94 }]}
              >
                <Image source={{ uri: img }} style={StyleSheet.absoluteFill} />
                <LinearGradient
                  colors={["rgba(0,0,0,0.22)", "rgba(10,27,20,0.35)", "rgba(10,27,20,0.95)"]}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.styleTopRow}>
                  <View style={styles.styleBadge}>
                    <Text style={styles.styleBadgeText}>{cat.badge}</Text>
                  </View>
                  <View style={styles.styleIconCircle}>
                    <Icon size={15} color={Theme.colors.white} />
                  </View>
                </View>

                <View>
                  <Text style={styles.styleTitle} numberOfLines={2}>
                    {cat.title}
                  </Text>
                  <Text style={styles.styleSubtitle} numberOfLines={2}>
                    {cat.subtitle}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* 5. FEATURED SANCTUARIES WITH FILTER PILLS */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionEyebrow}>{t.home.featuredSection.badge}</Text>
            <Text style={styles.sectionTitle}>{t.home.featuredSection.title}</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTabsRow}
        >
          {t.home.featuredSection.tabs.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setActiveCategory(tab.id)}
                style={[styles.filterTab, active && styles.filterTabActive]}
              >
                <Text style={[styles.filterTabText, active && styles.filterTabTextActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {loading ? (
          <ActivityIndicator size="large" color={Theme.colors.forestDeep} style={{ marginTop: 24 }} />
        ) : (
          <View style={[styles.cardsColumn, columns > 1 && styles.cardsGrid]}>
            {filteredStays.slice(0, columns > 1 ? 6 : 5).map((prop) => (
              <View
                key={prop.id}
                style={columns === 3 ? styles.gridItem3 : columns === 2 ? styles.gridItem2 : undefined}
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
      </View>

      {/* 6. UNIQUE LOCAL EXPERIENCES (Dark Rainforest Section matching Web) */}
      <View style={styles.expSection}>
        <Text style={styles.expEyebrow}>{t.home.experiencesSection.badge}</Text>
        <Text style={styles.expHeading}>{t.home.experiencesSection.title}</Text>
        <Text style={styles.expSubtitle}>{t.home.experiencesSection.subtitle}</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.expTrack}
        >
          {t.home.experiencesSection.items.map((exp, idx) => (
            <Pressable
              key={exp.title}
              onPress={() =>
                router.push({ pathname: "/(tabs)/explore", params: { destination: "dandeli" } })
              }
              style={styles.expCard}
            >
              <View style={styles.expImgWrap}>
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
                <Text style={styles.expTitle} numberOfLines={2}>
                  {exp.title}
                </Text>
                <Text style={styles.expDesc} numberOfLines={2}>
                  {exp.description}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* 7. PLAN YOUR NEXT GETAWAY BANNER */}
      <Pressable
        onPress={() => router.push("/(tabs)/explore")}
        style={styles.getawayBanner}
      >
        <View style={styles.getawayIcon}>
          <Leaf size={18} color={Theme.colors.forestDeep} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.getawayTitle}>
            {isKn ? "ನಿಮ್ಮ ಮುಂದಿನ ರಜೆಯನ್ನು ಯೋಜಿಸಿ" : "Plan Your Next Getaway"}
          </Text>
          <Text style={styles.getawaySub}>
            {isKn
              ? "ಶಾಂತ ಪರಿಸರ. ಅವಿಸ್ಮರಣೀಯ ಅನುಭವಗಳು."
              : "Serene places. Unforgettable Western Ghats escapes."}
          </Text>
        </View>
        <View style={styles.getawayArrow}>
          <ArrowRight size={15} color={Theme.colors.white} />
        </View>
      </Pressable>

      {/* Trust Guarantee Footer */}
      <View style={styles.trustRow}>
        <ShieldCheck size={16} color={Theme.colors.forestEvergreen} />
        <Text style={styles.trustFooterText}>
          SAHYORA Verified · 100% Direct Host Pricing · Zero Hidden Markups
        </Text>
      </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
  },
  videoHero: {
    minHeight: 470,
    backgroundColor: Theme.colors.forestMidnight,
    paddingHorizontal: 16,
    paddingBottom: 20,
    justifyContent: "space-between",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 10,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "rgba(23, 61, 50, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    color: Theme.colors.white,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  brandSub: {
    color: Theme.colors.mintMuted,
    fontSize: 8.5,
    fontWeight: "700",
    letterSpacing: 0.9,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  glassPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(10, 27, 20, 0.55)",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  glassPillText: {
    color: Theme.colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
  glassCircle: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: "rgba(10, 27, 20, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  sceneBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
    zIndex: 10,
  },
  sceneBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(10, 27, 20, 0.48)",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Theme.colors.mintFresh,
  },
  sceneLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(10, 27, 20, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroContent: {
    marginTop: 22,
    zIndex: 10,
  },
  heroItalic: {
    fontSize: 17,
    fontStyle: "italic",
    color: Theme.colors.mintFresh,
    fontWeight: "600",
    marginBottom: 4,
  },
  heroHeadline: {
    fontSize: 30,
    fontWeight: "800",
    color: Theme.colors.white,
    lineHeight: 36,
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  heroSub: {
    fontSize: 13,
    lineHeight: 19,
    color: "rgba(248, 246, 240, 0.9)",
    marginBottom: 14,
  },
  sceneDotsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 16,
  },
  sceneChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(10, 27, 20, 0.5)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  sceneChipActive: {
    backgroundColor: Theme.colors.mintFresh,
    borderColor: Theme.colors.mintFresh,
  },
  sceneChipText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  sceneChipTextActive: {
    color: Theme.colors.forestDeep,
  },
  searchCapsule: {
    backgroundColor: "rgba(23, 61, 50, 0.92)",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.35)",
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  searchCapsuleText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.white,
  },
  searchCapsuleArrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Theme.colors.mintFresh,
    alignItems: "center",
    justifyContent: "center",
  },
  quickNavGrid: {
    flexDirection: "row",
    gap: 9,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  quickTile: {
    flex: 1,
    backgroundColor: Theme.colors.mutedSage,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingVertical: 13,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  quickTileLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: "800",
    color: Theme.colors.forestEvergreen,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: Theme.colors.charcoal,
  },
  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
  },
  viewAllText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  horizontalList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  popularCard: {
    width: 242,
    height: 164,
    borderRadius: 22,
    overflow: "hidden",
    padding: 12,
    justifyContent: "space-between",
    backgroundColor: Theme.colors.forestDark,
    shadowColor: "#0E241A",
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 3,
  },
  popularTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  popularBadge: {
    backgroundColor: "rgba(255,255,255,0.94)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  popularBadgeText: {
    fontSize: 10.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  popularCount: {
    backgroundColor: "rgba(10,27,20,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  popularCountText: {
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
  },
  popularBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  popularName: {
    fontSize: 14,
    fontWeight: "800",
    color: Theme.colors.white,
  },
  styleCard: {
    width: 190,
    height: 240,
    borderRadius: 24,
    overflow: "hidden",
    padding: 14,
    justifyContent: "space-between",
    backgroundColor: Theme.colors.forestDark,
    shadowColor: "#0E241A",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  styleTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  styleBadge: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  styleBadgeText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: Theme.colors.white,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  styleIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  styleTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: Theme.colors.white,
    marginBottom: 4,
  },
  styleSubtitle: {
    fontSize: 11,
    lineHeight: 15,
    color: "rgba(255,255,255,0.85)",
  },
  filterTabsRow: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 14,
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
  cardsColumn: {
    paddingHorizontal: 16,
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
  expSection: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: 26,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  expEyebrow: {
    fontSize: 10.5,
    fontWeight: "800",
    color: Theme.colors.mintFresh,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  expHeading: {
    fontSize: 21,
    fontWeight: "800",
    color: Theme.colors.white,
    marginBottom: 4,
  },
  expSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: Theme.colors.mutedSage,
    marginBottom: 14,
  },
  expTrack: {
    gap: 12,
  },
  expCard: {
    width: 232,
    backgroundColor: Theme.colors.forestMidnight,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  expImgWrap: {
    height: 132,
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
    padding: 12,
  },
  expMeta: {
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
    marginBottom: 4,
  },
  expTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: Theme.colors.white,
    marginBottom: 4,
  },
  expDesc: {
    fontSize: 11.5,
    lineHeight: 16,
    color: Theme.colors.mutedSage,
  },
  getawayBanner: {
    marginHorizontal: 16,
    marginTop: 18,
    backgroundColor: Theme.colors.mutedSage,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  getawayIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Theme.colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  getawayTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  getawaySub: {
    fontSize: 11.5,
    color: Theme.colors.slateMuted,
    marginTop: 1,
  },
  getawayArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Theme.colors.forestDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  trustRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 16,
    paddingHorizontal: 16,
  },
  trustFooterText: {
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.slateMuted,
  },
});
