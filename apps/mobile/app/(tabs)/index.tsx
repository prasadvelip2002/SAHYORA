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
import {
  Bell,
  Compass,
  Globe,
  Home as HomeIcon,
  Leaf,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Tent,
  TreePine,
  Waves,
  Zap,
} from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useAuth } from "../../src/context/AuthContext";
import { useLanguage } from "../../src/context/LanguageContext";
import { getCategories, getDestinations, searchProperties } from "../../src/lib/api";
import { Category, Destination, PropertySummary } from "../../src/types";
import { PropertyCard } from "../../src/components/PropertyCard";

function renderCategoryIcon(iconName: string) {
  const color = Theme.colors.forestDeep;
  switch (iconName) {
    case "Waves":
      return <Waves size={18} color={color} />;
    case "TreePine":
      return <TreePine size={18} color={color} />;
    case "Tent":
      return <Tent size={18} color={color} />;
    default:
      return <HomeIcon size={18} color={color} />;
  }
}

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
      contentContainerStyle={{ paddingBottom: 32 }}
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
      {/* Hero Banner */}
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
              <Globe size={13} color={Theme.colors.mintFresh} />
              <Text style={styles.langText}>{language === "en" ? "EN" : "ಕನ್ನಡ"}</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/notifications")}
              style={styles.iconCircle}
              hitSlop={8}
            >
              <Bell size={17} color={Theme.colors.white} />
            </Pressable>
          </View>
        </View>

        <View style={styles.heroCopy}>
          <View style={styles.heroBadge}>
            <Sparkles size={11} color={Theme.colors.mintFresh} />
            <Text style={styles.heroBadgeText}>JOIDA & THE WESTERN GHATS</Text>
          </View>

          <Text style={styles.heroTitle}>
            {user ? `Namaste, ${user.fullName.split(" ")[0]}.\n` : ""}
            {t.home.heroHeadline1} {t.home.heroHeadline2}
          </Text>
          <Text style={styles.heroSubtitle}>{t.home.heroSubtitle}</Text>
        </View>

        {/* Search Launcher */}
        <Pressable
          onPress={() => router.push("/(tabs)/explore")}
          style={({ pressed }) => [styles.searchBar, pressed && { opacity: 0.95 }]}
        >
          <View style={styles.searchIconBox}>
            <Search size={17} color={Theme.colors.forestDeep} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.searchTitle}>{t.searchWidget.destinationPlaceholder}</Text>
            <Text style={styles.searchHint}>Joida · Dandeli · Sirsi · Gokarna · Karwar</Text>
          </View>
          <View style={styles.searchGo}>
            <Compass size={16} color={Theme.colors.forestDeep} />
          </View>
        </Pressable>
      </View>

      {/* Highlights Strip */}
      <View style={styles.trustStrip}>
        <View style={styles.trustItem}>
          <ShieldCheck size={15} color={Theme.colors.forestDeep} />
          <Text style={styles.trustLabel}>Vetted Stays</Text>
        </View>
        <View style={styles.trustDivider} />
        <View style={styles.trustItem}>
          <Zap size={15} color={Theme.colors.forestDeep} />
          <Text style={styles.trustLabel}>Instant Lock</Text>
        </View>
        <View style={styles.trustDivider} />
        <View style={styles.trustItem}>
          <Leaf size={15} color={Theme.colors.forestDeep} />
          <Text style={styles.trustLabel}>Direct Host Price</Text>
        </View>
      </View>

      {/* Stay Styles */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Browse by Stay Style</Text>
            <Text style={styles.sectionSubtitle}>Curated architectural retreats in nature</Text>
          </View>
        </View>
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
              style={({ pressed }) => [styles.catCard, pressed && { opacity: 0.9 }]}
            >
              <View style={styles.catIconWrap}>{renderCategoryIcon(cat.iconName)}</View>
              <View>
                <Text style={styles.catChipTitle}>{cat.name}</Text>
                <Text style={styles.catChipCount}>{formatNumber(cat.propertiesCount)} stays</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Destinations Carousel */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Karnataka Nature Hubs</Text>
            <Text style={styles.sectionSubtitle}>Rainforests, rivers & coastal cliffs</Text>
          </View>
          <Pressable onPress={() => router.push("/(tabs)/explore")} style={styles.seeAllPill}>
            <Text style={styles.seeAll}>Explore all</Text>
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
              style={({ pressed }) => [styles.destCard, pressed && { opacity: 0.94 }]}
            >
              <Image source={{ uri: dest.imageUrl }} style={styles.destImg} />
              <View style={styles.destCountPill}>
                <Text style={styles.destCountPillText}>
                  {formatNumber(dest.propertiesCount)} stays
                </Text>
              </View>
              <View style={styles.destFloatingCard}>
                <View style={styles.destLocRow}>
                  <MapPin size={11} color={Theme.colors.mintFresh} />
                  <Text style={styles.destDistrict}>{dest.district}</Text>
                </View>
                <Text style={styles.destName}>{dest.name}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Featured Sanctuaries */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Handpicked Sanctuaries</Text>
            <Text style={styles.sectionSubtitle}>Top-rated eco-stays ready to book</Text>
          </View>
          <Pressable onPress={() => router.push("/(tabs)/explore")} style={styles.seeAllPill}>
            <Text style={styles.seeAll}>View map</Text>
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
        <View style={styles.promiseIconWrap}>
          <ShieldCheck size={20} color={Theme.colors.forestDeep} />
        </View>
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
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Theme.colors.forestEvergreen,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.28)",
  },
  brandName: {
    color: Theme.colors.white,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  brandSub: {
    color: Theme.colors.mintMuted,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.9,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  langPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.forestEvergreen,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  langText: {
    color: Theme.colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Theme.colors.forestEvergreen,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  heroCopy: {
    marginBottom: 18,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: "rgba(101, 230, 181, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.35)",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: Theme.radius.full,
    marginBottom: 12,
  },
  heroBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.9,
    color: Theme.colors.mintFresh,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: Theme.colors.white,
    lineHeight: 33,
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    color: Theme.colors.warmSand,
  },
  searchBar: {
    backgroundColor: Theme.colors.white,
    borderRadius: 16,
    padding: 10,
    paddingLeft: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  searchIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Theme.colors.mutedSage,
    alignItems: "center",
    justifyContent: "center",
  },
  searchTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  searchHint: {
    fontSize: 11,
    color: Theme.colors.slateMuted,
    marginTop: 1,
  },
  searchGo: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Theme.colors.mintFresh,
    alignItems: "center",
    justifyContent: "center",
  },
  trustStrip: {
    marginHorizontal: 18,
    marginTop: 14,
    backgroundColor: Theme.colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingVertical: 11,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  trustItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  trustLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  trustDivider: {
    width: 1,
    height: 16,
    backgroundColor: Theme.colors.sageBorder,
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: Theme.colors.charcoal,
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: Theme.colors.slateMuted,
    marginTop: 2,
  },
  seeAllPill: {
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Theme.radius.full,
  },
  seeAll: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  horizontalList: {
    paddingHorizontal: 18,
    gap: 12,
  },
  catCard: {
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 16,
    padding: 12,
    paddingRight: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    shadowColor: "#0E241A",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  catIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Theme.colors.mutedSage,
    alignItems: "center",
    justifyContent: "center",
  },
  catChipTitle: {
    fontSize: 13.5,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  catChipCount: {
    fontSize: 11.5,
    color: Theme.colors.slateMuted,
    marginTop: 2,
  },
  destCard: {
    width: 174,
    height: 222,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: Theme.colors.forestDark,
    position: "relative",
    shadowColor: "#0E241A",
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  destImg: {
    width: "100%",
    height: "100%",
  },
  destCountPill: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Theme.radius.full,
  },
  destCountPillText: {
    fontSize: 10.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  destFloatingCard: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 13,
    backgroundColor: "rgba(14, 36, 26, 0.84)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  destLocRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 2,
  },
  destDistrict: {
    fontSize: 9.5,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  destName: {
    fontSize: 17,
    fontWeight: "800",
    color: Theme.colors.white,
  },
  cardsColumn: {
    paddingHorizontal: 18,
  },
  promiseBox: {
    marginHorizontal: 18,
    marginTop: 8,
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  promiseIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Theme.colors.mintFresh,
    alignItems: "center",
    justifyContent: "center",
  },
  promiseTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: Theme.colors.white,
    marginBottom: 4,
  },
  promiseDesc: {
    fontSize: 12,
    lineHeight: 18,
    color: Theme.colors.warmSand,
  },
});
