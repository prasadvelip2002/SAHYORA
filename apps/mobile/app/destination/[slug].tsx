import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { MapPin } from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { getDestinations, searchProperties } from "../../src/lib/api";
import { Destination, PropertySummary } from "../../src/types";
import { PropertyCard } from "../../src/components/PropertyCard";
import { useResponsiveLayout } from "../../src/components/ResponsiveWrap";
import { WebTopNav } from "../../src/components/WebTopNav";

export default function DestinationDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { columns, containerStyle, isWideWeb } = useResponsiveLayout();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [allDestinations, setAllDestinations] = useState<Destination[]>([]);
  const [stays, setStays] = useState<PropertySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    Promise.all([getDestinations(), searchProperties({ destination: slug, pageSize: 60 })])
      .then(([dests, staysRes]) => {
        setAllDestinations(dests);
        const matched = dests.find((d) => d.slug === slug) || null;
        setDestination(matched);
        setStays(staysRes.items);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: destination?.name || "Destination",
          headerShown: !isWideWeb,
        }}
      />
      {isWideWeb && <WebTopNav />}

      <ScrollView contentContainerStyle={{ paddingBottom: 36 }}>
        {allDestinations.length > 0 && (
          <View style={[containerStyle, { paddingHorizontal: 16, paddingTop: 14 }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hubRow}>
              {allDestinations.map((d) => {
                const active = d.slug === slug;
                return (
                  <Pressable
                    key={d.id}
                    onPress={() =>
                      router.replace({ pathname: "/destination/[slug]", params: { slug: d.slug } })
                    }
                    style={[styles.hubPill, active && styles.hubPillActive]}
                  >
                    <Text style={[styles.hubPillText, active && styles.hubPillTextActive]}>
                      {d.name} ({d.propertiesCount})
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {destination && (
          <View style={[containerStyle, isWideWeb && styles.heroOuterWeb]}>
            <View style={[styles.hero, isWideWeb && styles.heroWeb]}>
              <Image source={{ uri: destination.imageUrl }} style={StyleSheet.absoluteFill} />
              <LinearGradient
                colors={["rgba(10,27,20,0.2)", "rgba(10,27,20,0.88)"]}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.heroOverlay}>
                <View style={styles.locRow}>
                  <MapPin size={13} color={Theme.colors.mintFresh} />
                  <Text style={styles.locText}>
                    {destination.district}, {destination.state}
                  </Text>
                </View>
                <Text style={styles.title}>{destination.name}</Text>
                <Text style={styles.desc}>{destination.description}</Text>
              </View>
            </View>
          </View>
        )}

        <View style={[styles.list, containerStyle]}>
          <Text style={styles.sectionTitle}>
            Verified Stays in {destination?.name || slug} ({stays.length})
          </Text>
          <View style={columns > 1 ? styles.cardsGrid : undefined}>
            {stays.map((prop) => (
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
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.colors.warmIvory },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: Theme.colors.warmIvory },
  heroOuterWeb: { paddingHorizontal: 16, marginTop: 18 },
  hero: { position: "relative", height: 230, backgroundColor: Theme.colors.forestDark, justifyContent: "flex-end" },
  heroWeb: { height: 300, borderRadius: 28, overflow: "hidden" },
  heroOverlay: {
    padding: 20,
  },
  locRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 4 },
  locText: { fontSize: 12, fontWeight: "700", color: Theme.colors.mintFresh },
  title: { fontFamily: Theme.fonts.serif, fontSize: 30, fontWeight: "700", color: Theme.colors.white, marginBottom: 4 },
  desc: { fontSize: 13, lineHeight: 19, color: Theme.colors.warmSand, maxWidth: 680 },
  list: { padding: 16 },
  sectionTitle: { fontFamily: Theme.fonts.serif, fontSize: 22, fontWeight: "700", color: Theme.colors.charcoal, marginBottom: 14 },
  cardsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  gridItem2: { width: "48.5%" },
  gridItem3: { width: "32%" },
  gridItem4: { width: "23.8%" },
  hubRow: { gap: 8, paddingVertical: 4 },
  hubPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  hubPillActive: {
    backgroundColor: Theme.colors.forestDeep,
    borderColor: Theme.colors.forestDeep,
  },
  hubPillText: { fontSize: 13, fontWeight: "700", color: Theme.colors.forestDeep },
  hubPillTextActive: { color: Theme.colors.white },
});
