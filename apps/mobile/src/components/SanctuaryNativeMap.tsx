import React, { useEffect, useMemo, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { ShieldCheck, Star, TreePine } from "lucide-react-native";
import { PropertySummary } from "../types";
import { Theme } from "../constants/theme";
import { useLanguage } from "../context/LanguageContext";
import { buildLeafletMapHtml } from "../lib/mapHtml";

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
  const { language, formatPrice, formatNumber } = useLanguage();
  const isKn = language === "kn";
  const validProps = useMemo(
    () =>
      properties.filter(
        (p) =>
          typeof p.latitude === "number" &&
          typeof p.longitude === "number" &&
          p.latitude !== 0 &&
          p.longitude !== 0
      ),
    [properties]
  );

  const [active, setActive] = useState<PropertySummary | null>(validProps[0] || null);

  useEffect(() => {
    setActive((prev) => {
      if (prev && validProps.some((p) => p.slug === prev.slug)) {
        return validProps.find((p) => p.slug === prev.slug) || validProps[0] || null;
      }
      return validProps[0] || null;
    });
  }, [validProps]);

  const markerSignature = useMemo(
    () =>
      validProps.map((p) => ({
        slug: p.slug,
        name: p.name,
        destination: p.destinationName,
        lat: p.latitude!,
        lng: p.longitude!,
        price: formatPrice(p.startingPrice),
      })),
    [validProps, formatPrice]
  );

  const mapHtml = useMemo(
    () => buildLeafletMapHtml(markerSignature, validProps[0]?.slug),
    [markerSignature]
  );

  return (
    <View style={[styles.container, { height }]}>
      <WebView
        originWhitelist={["*"]}
        source={{ html: mapHtml }}
        style={styles.map}
        javaScriptEnabled
        domStorageEnabled
        nestedScrollEnabled
        onMessage={(event) => {
          try {
            const payload = JSON.parse(event.nativeEvent.data);
            if (payload?.type === "KARAVALIGO_OPEN_STAY" && payload.slug) {
              onSelectStay(payload.slug);
              return;
            }
            if (payload?.type === "SAHYORA_SELECT_PIN" && payload.slug) {
              const found = validProps.find((p) => p.slug === payload.slug);
              if (found) setActive(found);
            }
          } catch {
            // Ignore malformed messages
          }
        }}
      />

      {active && (
        <Pressable style={styles.previewCard} onPress={() => onSelectStay(active.slug)}>
          {active.primaryImageUrl ? (
            <Image
              source={{ uri: active.primaryImageUrl }}
              style={styles.previewImg}
            />
          ) : (
            <View style={[styles.previewImg, { alignItems: "center", justifyContent: "center" }]}>
              <TreePine size={24} color={Theme.colors.forestDeep} />
            </View>
          )}
          <View style={styles.previewBody}>
            <Text style={styles.previewDest} numberOfLines={1}>
              {active.destinationName}
              {active.pincode ? ` (${active.pincode})` : ""} · {active.categoryName}
            </Text>
            <Text style={styles.previewTitle} numberOfLines={1}>
              {active.name}
            </Text>
            <View style={styles.previewBottom}>
              <Text style={styles.previewPrice}>
                {formatPrice(active.startingPrice)}
                <Text style={{ fontWeight: "400", fontSize: 11 }}> / night</Text>
              </Text>
              {active.averageRating > 0 ? (
                <View style={styles.ratingBadge}>
                  <Star size={12} color={Theme.colors.amberGold} fill={Theme.colors.amberGold} />
                  <Text style={styles.ratingVal}>
                    {formatNumber(active.averageRating.toFixed(1))}
                  </Text>
                </View>
              ) : (
                <View style={styles.ratingBadge}>
                  <ShieldCheck size={12} color={Theme.colors.forestEvergreen} />
                  <Text style={styles.vettedVal}>
                    {isKn ? "ಪರಿಶೀಲಿಸಿದ ತಾಣ" : "Vetted"}
                  </Text>
                </View>
              )}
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
    backgroundColor: Theme.colors.mutedSage,
  },
  map: {
    width: "100%",
    height: "100%",
    backgroundColor: Theme.colors.mutedSage,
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
    width: 72,
    height: 72,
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
  vettedVal: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
});
