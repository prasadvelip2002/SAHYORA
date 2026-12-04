import React, { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { Star } from "lucide-react-native";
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
  height = 460,
}: SanctuaryNativeMapProps) {
  const { formatPrice } = useLanguage();
  const validProps = properties.filter((p) => p.latitude && p.longitude);
  const [active, setActive] = useState<PropertySummary | null>(validProps[0] || null);

  const initialRegion = {
    latitude: active?.latitude || 15.05,
    longitude: active?.longitude || 74.55,
    latitudeDelta: 1.1,
    longitudeDelta: 1.1,
  };

  return (
    <View style={[styles.container, { height }]}>
      <MapView style={styles.map} initialRegion={initialRegion}>
        {validProps.map((prop) => {
          const isSelected = active?.id === prop.id;
          return (
            <Marker
              key={prop.id}
              coordinate={{
                latitude: prop.latitude!,
                longitude: prop.longitude!,
              }}
              onPress={() => setActive(prop)}
            >
              <View style={[styles.pin, isSelected && styles.pinSelected]}>
                <Text style={[styles.pinText, isSelected && styles.pinTextSelected]}>
                  {formatPrice(prop.startingPrice)}
                </Text>
              </View>
            </Marker>
          );
        })}
      </MapView>

      {active && (
        <Pressable style={styles.previewCard} onPress={() => onSelectStay(active.slug)}>
          <Image
            source={{
              uri:
                active.primaryImageUrl ||
                "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
            }}
            style={styles.previewImg}
          />
          <View style={styles.previewBody}>
            <Text style={styles.previewDest}>
              {active.destinationName} · {active.categoryName}
            </Text>
            <Text style={styles.previewTitle} numberOfLines={1}>
              {active.name}
            </Text>
            <View style={styles.previewBottom}>
              <Text style={styles.previewPrice}>
                {formatPrice(active.startingPrice)}
                <Text style={{ fontWeight: "400", fontSize: 11 }}> / night</Text>
              </Text>
              <View style={styles.ratingBadge}>
                <Star size={12} color={Theme.colors.amberGold} fill={Theme.colors.amberGold} />
                <Text style={styles.ratingVal}>{active.averageRating.toFixed(1)}</Text>
              </View>
            </View>
          </View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Theme.radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    position: "relative",
  },
  map: {
    width: "100%",
    height: "100%",
  },
  pin: {
    backgroundColor: Theme.colors.white,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: Theme.colors.forestDeep,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  pinSelected: {
    backgroundColor: Theme.colors.forestDeep,
  },
  pinText: {
    fontSize: 11,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  pinTextSelected: {
    color: Theme.colors.mintFresh,
  },
  previewCard: {
    position: "absolute",
    bottom: 12,
    left: 12,
    right: 12,
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#0E241A",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  previewImg: {
    width: 74,
    height: 74,
    borderRadius: Theme.radius.sm,
    backgroundColor: Theme.colors.mutedSage,
  },
  previewBody: {
    flex: 1,
  },
  previewDest: {
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.forestEvergreen,
  },
  previewTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    marginVertical: 3,
  },
  previewBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  previewPrice: {
    fontSize: 15,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingVal: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
});
