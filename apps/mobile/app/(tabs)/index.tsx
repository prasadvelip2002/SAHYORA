import React, { useCallback, useEffect, useState } from "react";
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
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bell, Compass, Globe, Leaf, MapPin, Search, ShieldCheck, Sparkles } from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useAuth } from "../../src/context/AuthContext";
import { useLanguage } from "../../src/context/LanguageContext";
import { getCategories, getDestinations, searchProperties } from "../../src/lib/api";
import { Category, Destination, PropertySummary } from "../../src/types";
import { PropertyCard } from "../../src/components/PropertyCard";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { language, setLanguage, t, formatNumber } = useLanguage();

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<PropertySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [dests, cats, staysRes] = await Promise.all([
        getDestinations(),
        getCategories(),
        searchProperties({ pageSize: 8, sortBy: "rating" }),
      ]);
      setDestinations(dests);
      setCategories(cats);
      setFeatured(staysRes.items);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleLang = () => {
    setLanguage(language === "en" ? "kn" : "en");
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: 28 }}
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
      {/* Top Forest Header */}
      <View style={[styles.hero, { paddingTop: insets.top + 14 }]}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.logoIcon}>
              <Leaf size={18} color={Theme.colors.mintFresh} />
            </View>
            <View>
              <Text style={styles.brandName}>SAHYORA</Text>
              <Text style={styles.brandSub}>WESTERN GHATS SANCTUARIES</Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable onPress={toggleLang} style={styles.langPill}>
              <Globe size={14} color={Theme.colors.mintFresh} />
              <Text style={styles.langText}>{language === "en" ? "EN" : "ಕನ್ನಡ"}</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/notifications")}
              style={styles.iconCircle}
              hitSlop={8}
            >
              <Bell size={18} color={Theme.colors.white} />
            </Pressable>
          </View>
        </View>

        <View style={styles.heroCopy}>
          <View style={styles.heroBadge}>
            <Sparkles size={12} color={Theme.colors.forestDeep} />
            <Text style={styles.heroBadgeText}>
              {t.home.heroBadge.replace(/^✦\s*/, "")}
            </Text>
          </View>

          <Text style={styles.heroTitle}>
            {user ? `Namaste, ${user.fullName.split(" ")[0]}. ` : ""}
            {t.home.heroHeadline1} {t.home.heroHeadline2}
          </Text>
          <Text style={styles.heroSubtitle}>{t.home.heroSubtitle}</Text>
        </View>

        {/* Search Launcher */}
        <Pressable
          onPress={() => router.push("/(tabs)/explore")}
          style={styles.searchBar}
        >
          <Search size={18} color={Theme.colors.forestDeep} />
          <View style={{ flex: 1 }}>
            <Text style={styles.searchTitle}>{t.searchWidget.destinationPlaceholder}</Text>
            <Text style={styles.searchHint}>Joida · Dandeli · Sirsi · Gokarna · Karwar</Text>
          </View>
          <View style={styles.searchGo}>
            <Compass size={16} color={Theme.colors.forestDeep} />
          </View>
        </Pressable>
      </View>

      {/* Quick Category Pills */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, styles.sectionTitlePadded]}>Browse by Stay Style</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {categories.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() =>
                router.push({ pathname: "/(tabs)/explore", params: { category: cat.slug } })
              }
              style={styles.catChip}
            >
              <Text style={styles.catChipTitle}>{cat.name}</Text>
              <Text style={styles.catChipCount}>{formatNumber(cat.propertiesCount)} stays</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Destinations Carousel */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Karnataka Nature Hubs</Text>
          <Pressable onPress={() => router.push("/(tabs)/explore")}>
            <Text style={styles.seeAll}>Explore all →</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {destinations.map((dest) => (
            <Pressable
              key={dest.id}
              onPress={() =>
                router.push({ pathname: "/destination/[slug]", params: { slug: dest.slug } })
              }
              style={styles.destCard}
            >
              <Image source={{ uri: dest.imageUrl }} style={styles.destImg} />
              <View style={styles.destOverlay}>
                <View style={styles.destLocRow}>
                  <MapPin size={12} color={Theme.colors.mintFresh} />
                  <Text style={styles.destDistrict}>{dest.district}</Text>
                </View>
                <Text style={styles.destName}>{dest.name}</Text>
                <Text style={styles.destCount}>
                  {formatNumber(dest.propertiesCount)} verified stays
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Featured Sanctuaries */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Handpicked Sanctuaries</Text>
          <Pressable onPress={() => router.push("/(tabs)/explore")}>
            <Text style={styles.seeAll}>View map →</Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={Theme.colors.forestDeep} style={{ marginTop: 24 }} />
        ) : (
          <View style={styles.cardsColumn}>
            {featured.slice(0, 6).map((prop) => (
              <PropertyCard
                key={prop.id}
                property={prop}
                onPress={() =>
                  router.push({ pathname: "/stay/[slug]", params: { slug: prop.slug } })
                }
              />
            ))}
          </View>
        )}
      </View>

      {/* Eco Promise Banner */}
      <View style={styles.promiseBox}>
        <ShieldCheck size={22} color={Theme.colors.mintFresh} />
        <View style={{ flex: 1 }}>
          <Text style={styles.promiseTitle}>{t.home.pillars.vettedTitle}</Text>
          <Text style={styles.promiseDesc}>{t.home.pillars.vettedDesc}</Text>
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
  hero: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingBottom: 24,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Theme.colors.forestEvergreen,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    color: Theme.colors.white,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 1,
  },
  brandSub: {
    color: Theme.colors.mintMuted,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  langPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.forestEvergreen,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Theme.radius.full,
  },
  langText: {
    color: Theme.colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Theme.colors.forestEvergreen,
    alignItems: "center",
    justifyContent: "center",
  },
  heroCopy: {
    marginBottom: 18,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 10,
  },
  heroBadgeText: {
    fontSize: 10.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
    flexShrink: 1,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Theme.colors.white,
    lineHeight: 30,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: Theme.colors.mutedSage,
  },
  searchBar: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  searchTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  searchHint: {
    fontSize: 11,
    color: Theme.colors.slateMuted,
    marginTop: 2,
  },
  searchGo: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Theme.colors.mintFresh,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    marginTop: 22,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Theme.colors.charcoal,
  },
  sectionTitlePadded: {
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.forestEvergreen,
  },
  horizontalList: {
    paddingHorizontal: 18,
    gap: 12,
  },
  catChip: {
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  catChipTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  catChipCount: {
    fontSize: 11,
    color: Theme.colors.slateMuted,
    marginTop: 2,
  },
  destCard: {
    width: 170,
    height: 210,
    borderRadius: Theme.radius.lg,
    overflow: "hidden",
    backgroundColor: Theme.colors.forestDark,
    position: "relative",
  },
  destImg: {
    width: "100%",
    height: "100%",
    opacity: 0.85,
  },
  destOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    backgroundColor: "rgba(14, 36, 26, 0.72)",
  },
  destLocRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 2,
  },
  destDistrict: {
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.mintMuted,
    textTransform: "uppercase",
  },
  destName: {
    fontSize: 17,
    fontWeight: "800",
    color: Theme.colors.white,
  },
  destCount: {
    fontSize: 11,
    color: Theme.colors.warmSand,
    marginTop: 2,
  },
  cardsColumn: {
    paddingHorizontal: 18,
  },
  promiseBox: {
    marginHorizontal: 18,
    marginTop: 8,
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: Theme.radius.lg,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  promiseTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.white,
    marginBottom: 4,
  },
  promiseDesc: {
    fontSize: 12,
    lineHeight: 18,
    color: Theme.colors.mutedSage,
  },
});
