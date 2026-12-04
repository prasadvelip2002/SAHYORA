import React, { useEffect, useMemo, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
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
  const validProps = useMemo(
    () => properties.filter((p) => p.latitude && p.longitude),
    [properties]
  );
  const [active, setActive] = useState<PropertySummary | null>(validProps[0] || null);

  useEffect(() => {
    setActive(validProps[0] || null);
  }, [validProps]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = (event: MessageEvent) => {
      if (event.data && event.data.type === "SAHYORA_SELECT_PIN" && event.data.slug) {
        const found = validProps.find((p) => p.slug === event.data.slug);
        if (found) setActive(found);
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [validProps]);

  const mapHtml = useMemo(() => {
    const centerLat = active?.latitude || 15.05;
    const centerLng = active?.longitude || 74.55;
    const markersJson = JSON.stringify(
      validProps.map((p) => ({
        slug: p.slug,
        name: p.name,
        lat: p.latitude,
        lng: p.longitude,
        price: formatPrice(p.startingPrice),
      }))
    );

    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; font-family: system-ui, sans-serif; }
    .price-pin {
      background: #173D32;
      color: #65E6B5;
      font-weight: 800;
      font-size: 11px;
      padding: 4px 8px;
      border-radius: 999px;
      border: 2px solid #fff;
      box-shadow: 0 3px 8px rgba(0,0,0,0.25);
      white-space: nowrap;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const map = L.map('map').setView([${centerLat}, ${centerLng}], 9);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);
    const items = ${markersJson};
    items.forEach(item => {
      const icon = L.divIcon({
        className: '',
        html: '<div class="price-pin">' + item.price + '</div>',
        iconSize: [64, 26],
        iconAnchor: [32, 13]
      });
      const marker = L.marker([item.lat, item.lng], { icon }).addTo(map);
      marker.on('click', () => {
        window.parent.postMessage({ type: 'SAHYORA_SELECT_PIN', slug: item.slug }, '*');
      });
    });
  </script>
</body>
</html>`;
  }, [validProps, active?.latitude, active?.longitude, formatPrice]);

  return (
    <View style={[styles.container, { height }]}>
      <iframe
        title="SAHYORA Karnataka Sanctuaries Map"
        srcDoc={mapHtml}
        style={{ width: "100%", height: "100%", border: "none" }}
      />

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
    backgroundColor: Theme.colors.mutedSage,
  },
  previewCard: {
    position: "absolute",
    bottom: 12,
    left: 12,
    right: 12,
    maxWidth: 420,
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
