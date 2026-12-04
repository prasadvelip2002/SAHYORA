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
import { List, Map as MapIcon, Navigation, Search, X } from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { searchProperties } from "../../src/lib/api";
import { PropertySummary } from "../../src/types";
import { PropertyCard } from "../../src/components/PropertyCard";
import { SanctuaryNativeMap } from "../../src/components/SanctuaryNativeMap";
import { useLanguage } from "../../src/context/LanguageContext";

const DESTINATIONS = [
  { slug: "all", label: "All Hubs" },
  { slug: "joida", label: "Joida" },
  { slug: "dandeli", label: "Dandeli" },
  { slug: "sirsi", label: "Sirsi" },
  { slug: "gokarna", label: "Gokarna" },
  { slug: "karwar", label: "Karwar" },
];

const CATEGORIES = [
  { slug: "all", label: "All Stays" },
  { slug: "cottages", label: "Cottages" },
  { slug: "homestays", label: "Homestays" },
  { slug: "glamping", label: "Glamping" },
  { slug: "nature-stays", label: "Treehouses" },
];

const SORTS = [
  { key: "rating", label: "Top Rated" },
  { key: "price_asc", label: "Price: Low-High" },
  { key: "price_desc", label: "Price: High-Low" },
  { key: "distance", label: "Nearest" },
];

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ destination?: string; category?: string }>();
  const { formatNumber } = useLanguage();

  const [queryText, setQueryText] = useState("");
  const [destination, setDestination] = useState(params.destination || "all");
  const [category, setCategory] = useState(params.category || "all");
  const [sortBy, setSortBy] = useState("rating");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.destination) setDestination(params.destination);
    if (params.category) setCategory(params.category);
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

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Search & Controls Header */}
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <View style={styles.searchInputWrap}>
            <Search size={17} color={Theme.colors.slateMuted} />
            <TextInput
              value={queryText}
              onChangeText={setQueryText}
              placeholder="Search Joida, Sirsi, pincode (e.g. 581186)..."
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.searchInput}
              returnKeyType="search"
            />
            {queryText.length > 0 && (
              <Pressable onPress={() => setQueryText("")}>
                <X size={16} color={Theme.colors.slateMuted} />
              </Pressable>
            )}
          </View>

          <Pressable onPress={handleLocateMe} style={styles.gpsBtn} disabled={locating}>
            {locating ? (
              <ActivityIndicator size="small" color={Theme.colors.forestDeep} />
            ) : (
              <Navigation
                size={18}
                color={coords ? Theme.colors.forestDeep : Theme.colors.white}
              />
            )}
          </Pressable>
        </View>

        {/* Destinations Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {DESTINATIONS.map((d) => {
            const active = destination === d.slug;
            return (
              <Pressable
                key={d.slug}
                onPress={() => setDestination(d.slug)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{d.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Categories Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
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
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Results Count + Sort + View Mode Toggle */}
        <View style={styles.metaBar}>
          <Text style={styles.countText}>
            {formatNumber(properties.length)} sanctuaries found
          </Text>

          <View style={styles.viewToggle}>
            <Pressable
              onPress={() => setViewMode("list")}
              style={[styles.toggleBtn, viewMode === "list" && styles.toggleBtnActive]}
            >
              <List
                size={15}
                color={viewMode === "list" ? Theme.colors.white : Theme.colors.forestDeep}
              />
              <Text
                style={[styles.toggleText, viewMode === "list" && styles.toggleTextActive]}
              >
                List
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setViewMode("map")}
              style={[styles.toggleBtn, viewMode === "map" && styles.toggleBtnActive]}
            >
              <MapIcon
                size={15}
                color={viewMode === "map" ? Theme.colors.white : Theme.colors.forestDeep}
              />
              <Text style={[styles.toggleText, viewMode === "map" && styles.toggleTextActive]}>
                Map
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortRow}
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
                <Text style={[styles.sortText, active && styles.sortTextActive]}>{s.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Content */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
          <Text style={styles.loadingText}>Discovering Western Ghats stays...</Text>
        </View>
      ) : viewMode === "map" ? (
        <View style={{ flex: 1, padding: 16 }}>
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
          data={properties}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <PropertyCard
              property={item}
              onPress={() =>
                router.push({ pathname: "/stay/[slug]", params: { slug: item.slug } })
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No stays match those filters</Text>
              <Text style={styles.emptySub}>
                Try clearing your destination or category filter to view all sanctuaries.
              </Text>
              <Pressable
                onPress={() => {
                  setQueryText("");
                  setDestination("all");
                  setCategory("all");
                }}
                style={styles.resetBtn}
              >
                <Text style={styles.resetBtnText}>Reset Filters</Text>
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
    backgroundColor: Theme.colors.white,
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.sageBorder,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Theme.colors.charcoal,
  },
  gpsBtn: {
    width: 42,
    height: 42,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.forestDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  chipRow: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Theme.radius.full,
    backgroundColor: Theme.colors.mutedSage,
  },
  chipActive: {
    backgroundColor: Theme.colors.forestDeep,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.forestDeep,
  },
  chipTextActive: {
    color: Theme.colors.white,
  },
  subChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.white,
  },
  subChipActive: {
    borderColor: Theme.colors.forestDeep,
    backgroundColor: Theme.colors.warmSand,
  },
  subChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: Theme.colors.slateMuted,
  },
  subChipTextActive: {
    color: Theme.colors.forestDeep,
  },
  metaBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 2,
    marginBottom: 8,
  },
  countText: {
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  viewToggle: {
    flexDirection: "row",
    backgroundColor: Theme.colors.mutedSage,
    borderRadius: Theme.radius.sm,
    padding: 3,
  },
  toggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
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
  sortRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  sortPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Theme.radius.sm,
    backgroundColor: Theme.colors.warmIvory,
  },
  sortPillActive: {
    backgroundColor: Theme.colors.mintFresh,
  },
  sortText: {
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.slateMuted,
  },
  sortTextActive: {
    color: Theme.colors.forestDeep,
    fontWeight: "800",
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
