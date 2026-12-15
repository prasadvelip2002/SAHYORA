import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { List, Map as MapIcon, Navigation, Search, SlidersHorizontal, X } from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { getDestinations, searchProperties } from "../../src/lib/api";
import { Destination, PropertySummary } from "../../src/types";
import { PropertyCard } from "../../src/components/PropertyCard";
import { SanctuaryNativeMap } from "../../src/components/SanctuaryNativeMap";
import { useLanguage } from "../../src/context/LanguageContext";
import { useResponsiveLayout } from "../../src/components/ResponsiveWrap";

const DEFAULT_DESTINATIONS = [
  { slug: "all", label: "All Hubs", labelKn: "ಎಲ್ಲಾ ತಾಣಗಳು" },
  { slug: "joida", label: "Joida", labelKn: "ಜೋಯಿಡಾ" },
  { slug: "dandeli", label: "Dandeli", labelKn: "ದಾಂಡೇಲಿ" },
  { slug: "sirsi", label: "Sirsi", labelKn: "ಶಿರಸಿ" },
  { slug: "gokarna", label: "Gokarna", labelKn: "ಗೋಕರ್ಣ" },
  { slug: "karwar", label: "Karwar", labelKn: "ಕಾರವಾರ" },
];

const CATEGORIES = [
  { slug: "all", label: "All Styles", labelKn: "ಎಲ್ಲಾ ವಿಧಗಳು" },
  { slug: "cottages", label: "Cottages", labelKn: "ಕಾಟೇಜ್‌ಗಳು" },
  { slug: "homestays", label: "Homestays", labelKn: "ಹೋಂಸ್ಟೇಗಳು" },
  { slug: "glamping", label: "Glamping", labelKn: "ಗ್ಲಾಂಪಿಂಗ್" },
  { slug: "nature-stays", label: "Treehouses", labelKn: "ಟ್ರೀಹೌಸ್‌ಗಳು" },
];

const SORTS = [
  { key: "rating", label: "Top Rated", labelKn: "ಅತ್ಯುತ್ತಮ ರೇಟಿಂಗ್" },
  { key: "newest", label: "Newest", labelKn: "ಹೊಸದು" },
  { key: "price_asc", label: "Price ↑", labelKn: "ಬೆಲೆ ↑" },
  { key: "price_desc", label: "Price ↓", labelKn: "ಬೆಲೆ ↓" },
  { key: "distance", label: "Nearest", labelKn: "ಹತ್ತಿರದ" },
];

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ destination?: string; category?: string }>();
  const { language, formatNumber } = useLanguage();
  const isKn = language === "kn";
  const { columns, containerStyle, isWideWeb } = useResponsiveLayout();

  const [queryText, setQueryText] = useState("");
  const [destination, setDestination] = useState(params.destination || "all");
  const [category, setCategory] = useState(params.category || "all");
  const [sortBy, setSortBy] = useState("rating");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [hubOptions, setHubOptions] = useState<{ slug: string; label: string; labelKn?: string }[]>(
    DEFAULT_DESTINATIONS
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDestinations()
      .then((list: Destination[]) => {
        if (!list || list.length === 0) return;
        const knMap = new Map(DEFAULT_DESTINATIONS.map((d) => [d.slug, d.labelKn]));
        const dynamic = list.map((d) => ({
          slug: d.slug,
          label: d.name,
          labelKn: knMap.get(d.slug.toLowerCase()) || d.name,
        }));
        setHubOptions([DEFAULT_DESTINATIONS[0], ...dynamic]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setDestination(params.destination || "all");
    setCategory(params.category || "all");
  }, [params.destination, params.category]);

  const fetchStays = useCallback(async () => {
    setLoading(true);
    try {
      const res = await searchProperties({
        queryText: queryText.trim() || undefined,
        destination: destination === "all" ? undefined : destination,
        category: category === "all" ? undefined : category,
        sortBy,
        userLat: coords?.lat,
        userLng: coords?.lng,
        pageSize: 60,
      });
      setProperties(res.items);
    } finally {
      setLoading(false);
    }
  }, [queryText, destination, category, sortBy, coords]);

  useEffect(() => {
    fetchStays();
  }, [fetchStays]);

  const handleLocateMe = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Location Permission",
          "Enable location access in Settings to sort sanctuaries by distance from you."
        );
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      setSortBy("distance");
    } catch {
      Alert.alert("Location Unavailable", "Could not fetch your current GPS coordinates.");
    } finally {
      setLocating(false);
    }
  };

  const activeFiltersCount = (category !== "all" ? 1 : 0) + (sortBy !== "rating" ? 1 : 0);

  return (
    <View style={styles.screen}>
      {/* Compact Forest Header */}
      <View style={[styles.header, { paddingTop: isWideWeb ? 14 : insets.top + 10 }]}>
        <View style={containerStyle}>
        <View style={styles.searchRow}>
          <View style={styles.searchInputWrap}>
            <Search size={16} color={Theme.colors.slateMuted} />
            <TextInput
              value={queryText}
              onChangeText={setQueryText}
              placeholder={isKn ? "ಜೋಯಿಡಾ, ಶಿರಸಿ, ಪಿನ್ ಹುಡುಕಿ..." : "Search Joida, Sirsi, PIN..."}
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.searchInput}
              returnKeyType="search"
            />
            {queryText.length > 0 && (
              <Pressable onPress={() => setQueryText("")} hitSlop={8}>
                <X size={15} color={Theme.colors.slateMuted} />
              </Pressable>
            )}
          </View>

          <Pressable onPress={handleLocateMe} style={styles.iconBtn} disabled={locating}>
            {locating ? (
              <ActivityIndicator size="small" color={Theme.colors.mintFresh} />
            ) : (
              <Navigation
                size={17}
                color={coords ? Theme.colors.mintFresh : Theme.colors.white}
              />
            )}
          </Pressable>

          <Pressable
            onPress={() => setShowFilters((v) => !v)}
            style={[styles.iconBtn, (showFilters || activeFiltersCount > 0) && styles.iconBtnActive]}
          >
            <SlidersHorizontal
              size={17}
              color={
                showFilters || activeFiltersCount > 0
                  ? Theme.colors.forestDeep
                  : Theme.colors.white
              }
            />
          </Pressable>
        </View>

        {/* Destination Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {hubOptions.map((d) => {
            const active = destination === d.slug;
            return (
              <Pressable
                key={d.slug}
                onPress={() => setDestination(d.slug)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {isKn ? d.labelKn || d.label : d.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
        </View>
      </View>

      {/* Expandable Category & Sort Panel */}
      {showFilters && (
        <View style={styles.filterDrawer}>
          <View style={[containerStyle, { gap: 8 }]}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.drawerRow}
            >
              {CATEGORIES.map((c) => {
                const active = category === c.slug;
                return (
                  <Pressable
                    key={c.slug}
                    onPress={() => setCategory(c.slug)}
                    style={[styles.subChip, active && styles.subChipActive]}
                  >
                    <Text style={[styles.subChipText, active && styles.subChipTextActive]}>
                      {isKn ? c.labelKn : c.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.drawerRow}
            >
              {SORTS.map((s) => {
                const active = sortBy === s.key;
                return (
                  <Pressable
                    key={s.key}
                    onPress={() => {
                      if (s.key === "distance" && !coords) {
                        handleLocateMe();
                      } else {
                        setSortBy(s.key);
                      }
                    }}
                    style={[styles.sortPill, active && styles.sortPillActive]}
                  >
                    <Text style={[styles.sortText, active && styles.sortTextActive]}>
                      {isKn ? s.labelKn : s.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      )}

      {/* Slim Results + List/Map Bar */}
      <View style={[styles.metaBar, containerStyle]}>
        <Text style={[styles.countText, isKn && styles.countTextKn]}>
          {isKn
            ? `${formatNumber(properties.length)} ತಾಣಗಳು ಲಭ್ಯವಿವೆ`
            : `${formatNumber(properties.length)} sanctuaries available`}
        </Text>

        <View style={styles.viewToggle}>
          <Pressable
            onPress={() => setViewMode("list")}
            style={[styles.toggleBtn, viewMode === "list" && styles.toggleBtnActive]}
          >
            <List
              size={14}
              color={viewMode === "list" ? Theme.colors.white : Theme.colors.forestDeep}
            />
            <Text style={[styles.toggleText, viewMode === "list" && styles.toggleTextActive]}>
              {isKn ? "ಪಟ್ಟಿ" : "List"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setViewMode("map")}
            style={[styles.toggleBtn, viewMode === "map" && styles.toggleBtnActive]}
          >
            <MapIcon
              size={14}
              color={viewMode === "map" ? Theme.colors.white : Theme.colors.forestDeep}
            />
            <Text style={[styles.toggleText, viewMode === "map" && styles.toggleTextActive]}>
              {isKn ? "ನಕ್ಷೆ" : "Map"}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Main Content */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
          <Text style={styles.loadingText}>
            {isKn ? "ಪಶ್ಚಿಮ ಘಟ್ಟದ ತಾಣಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ..." : "Discovering Western Ghats stays..."}
          </Text>
        </View>
      ) : viewMode === "map" ? (
        <View style={[{ flex: 1, padding: 14 }, containerStyle]}>
          <SanctuaryNativeMap
            properties={properties}
            height={520}
            onSelectStay={(slug) =>
              router.push({ pathname: "/stay/[slug]", params: { slug } })
            }
          />
        </View>
      ) : (
        <FlatList
          key={`explore-cols-${columns}`}
          numColumns={columns}
          columnWrapperStyle={columns > 1 ? { gap: 16 } : undefined}
          data={properties}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.listContent, containerStyle]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={columns > 1 ? { flex: 1 } : undefined}>
              <PropertyCard
                property={item}
                onPress={() =>
                  router.push({ pathname: "/stay/[slug]", params: { slug: item.slug } })
                }
              />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>
                {isKn ? "ಈ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಯಾವುದೇ ತಾಣಗಳಿಲ್ಲ" : "No stays match those filters"}
              </Text>
              <Text style={styles.emptySub}>
                {isKn
                  ? "ಎಲ್ಲಾ ತಾಣಗಳನ್ನು ನೋಡಲು ದಯವಿಟ್ಟು ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ."
                  : "Try clearing your destination or category filter to view all sanctuaries."}
              </Text>
              <Pressable
                onPress={() => {
                  setQueryText("");
                  setDestination("all");
                  setCategory("all");
                }}
                style={styles.resetBtn}
              >
                <Text style={styles.resetBtnText}>
                  {isKn ? "ಫಿಲ್ಟರ್ ಮರುಹೊಂದಿಸಿ" : "Reset Filters"}
                </Text>
              </Pressable>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
  },
  header: {
    backgroundColor: Theme.colors.forestDeep,
    paddingBottom: 12,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Theme.colors.white,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: Theme.colors.charcoal,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Theme.colors.forestEvergreen,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnActive: {
    backgroundColor: Theme.colors.mintFresh,
  },
  chipRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: Theme.radius.full,
    backgroundColor: Theme.colors.forestEvergreen,
  },
  chipActive: {
    backgroundColor: Theme.colors.mintFresh,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  chipTextActive: {
    color: Theme.colors.forestDeep,
  },
  filterDrawer: {
    backgroundColor: Theme.colors.white,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.sageBorder,
    gap: 8,
  },
  drawerRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  subChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.warmIvory,
  },
  subChipActive: {
    borderColor: Theme.colors.forestDeep,
    backgroundColor: Theme.colors.mutedSage,
  },
  subChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: Theme.colors.slateMuted,
  },
  subChipTextActive: {
    color: Theme.colors.forestDeep,
    fontWeight: "700",
  },
  sortPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: Theme.radius.sm,
    backgroundColor: Theme.colors.warmIvory,
  },
  sortPillActive: {
    backgroundColor: Theme.colors.forestDeep,
  },
  sortText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: Theme.colors.slateMuted,
  },
  sortTextActive: {
    color: Theme.colors.mintFresh,
    fontWeight: "700",
  },
  metaBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  countText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  countTextKn: {
    fontFamily: Theme.fonts.kannada,
    lineHeight: 23,
  },
  viewToggle: {
    flexDirection: "row",
    backgroundColor: Theme.colors.white,
    borderRadius: 10,
    padding: 3,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  toggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  toggleBtnActive: {
    backgroundColor: Theme.colors.forestDeep,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  toggleTextActive: {
    color: Theme.colors.white,
  },
  listContent: {
    padding: 16,
    paddingBottom: 28,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  loadingText: {
    fontSize: 13,
    color: Theme.colors.slateMuted,
  },
  emptyBox: {
    backgroundColor: Theme.colors.white,
    padding: 24,
    borderRadius: Theme.radius.lg,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    marginTop: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 13,
    color: Theme.colors.slateMuted,
    textAlign: "center",
    marginBottom: 16,
  },
  resetBtn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: Theme.radius.md,
  },
  resetBtnText: {
    color: Theme.colors.white,
    fontWeight: "700",
    fontSize: 13,
  },
});
