import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { MapPin } from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { getDestinations, searchProperties } from "../../src/lib/api";
import { Destination, PropertySummary } from "../../src/types";
import { PropertyCard } from "../../src/components/PropertyCard";

export default function DestinationDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [stays, setStays] = useState<PropertySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    Promise.all([getDestinations(), searchProperties({ destination: slug, pageSize: 40 })])
      .then(([dests, staysRes]) => {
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
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 30 }}>
      <Stack.Screen options={{ title: destination?.name || "Destination" }} />

      {destination && (
        <View style={styles.hero}>
          <Image source={{ uri: destination.imageUrl }} style={styles.heroImg} />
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
      )}

      <View style={styles.list}>
        <Text style={styles.sectionTitle}>
          Verified Stays in {destination?.name || slug} ({stays.length})
        </Text>
        {stays.map((prop) => (
          <PropertyCard
            key={prop.id}
            property={prop}
            onPress={() =>
              router.push({ pathname: "/stay/[slug]", params: { slug: prop.slug } })
            }
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.colors.warmIvory },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  hero: { position: "relative", height: 250, backgroundColor: Theme.colors.forestDark },
  heroImg: { width: "100%", height: "100%", opacity: 0.78 },
  heroOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 18,
    backgroundColor: "rgba(10, 27, 20, 0.72)",
  },
  locRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 4 },
  locText: { fontSize: 12, fontWeight: "700", color: Theme.colors.mintFresh },
  title: { fontSize: 24, fontWeight: "800", color: Theme.colors.white, marginBottom: 4 },
  desc: { fontSize: 12, lineHeight: 17, color: Theme.colors.warmSand },
  list: { padding: 16 },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: Theme.colors.charcoal, marginBottom: 12 },
});
