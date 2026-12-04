import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MapPin } from "lucide-react-native";
import { PropertySummary } from "../types";
import { Theme } from "../constants/theme";
import { useLanguage } from "../context/LanguageContext";

interface SanctuaryNativeMapProps {
  properties: PropertySummary[];
  onSelectStay: (slug: string) => void;
  height?: number;
}

export function SanctuaryNativeMap({
  properties,
  onSelectStay,
  height = 420,
}: SanctuaryNativeMapProps) {
  const { formatPrice } = useLanguage();
  const validProps = properties.filter((p) => p.latitude && p.longitude);

  return (
    <View style={[styles.container, { height }]}>
      <View style={styles.banner}>
        <MapPin size={18} color={Theme.colors.forestDeep} />
        <Text style={styles.bannerText}>
          Interactive native map is active on iOS & Android builds ({validProps.length} geo-pinned stays).
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {validProps.map((p) => (
          <Pressable key={p.id} style={styles.row} onPress={() => onSelectStay(p.slug)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{p.name}</Text>
              <Text style={styles.coords}>
                {p.destinationName} · {p.latitude?.toFixed(4)}, {p.longitude?.toFixed(4)}
              </Text>
            </View>
            <Text style={styles.price}>{formatPrice(p.startingPrice)}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Theme.colors.mutedSage,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    overflow: "hidden",
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    backgroundColor: Theme.colors.warmSand,
  },
  bannerText: {
    fontSize: 12,
    fontWeight: "600",
    color: Theme.colors.forestDeep,
    flex: 1,
  },
  list: {
    padding: 12,
    gap: 8,
  },
  row: {
    backgroundColor: Theme.colors.white,
    padding: 12,
    borderRadius: Theme.radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  coords: {
    fontSize: 12,
    color: Theme.colors.slateMuted,
    marginTop: 2,
  },
  price: {
    fontSize: 14,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
});
