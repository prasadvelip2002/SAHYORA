import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Heart, MapPin, Star, Zap } from "lucide-react-native";
import { PropertySummary } from "../types";
import { Theme } from "../constants/theme";
import { useLanguage } from "../context/LanguageContext";
import { useSaved } from "../context/SavedContext";

interface PropertyCardProps {
  property: PropertySummary;
  onPress: () => void;
  compact?: boolean;
}

export function PropertyCard({ property, onPress, compact = false }: PropertyCardProps) {
  const { formatPrice, formatNumber } = useLanguage();
  const { savedIds, toggleSaved } = useSaved();
  const isSaved = savedIds.has(property.id);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        pressed && { opacity: 0.94, transform: [{ scale: 0.99 }] },
      ]}
    >
      <View style={[styles.imageWrap, compact && styles.imageWrapCompact]}>
        <Image
          source={{
            uri:
              property.primaryImageUrl ||
              "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1000&q=80",
          }}
          style={styles.image}
          resizeMode="cover"
        />

        <View style={styles.topOverlay}>
          {property.isInstantBookable ? (
            <View style={styles.instantBadge}>
              <Zap size={12} color={Theme.colors.forestDeep} fill={Theme.colors.mintFresh} />
              <Text style={styles.instantText}>Instant</Text>
            </View>
          ) : (
            <View style={styles.categoryPill}>
              <Text style={styles.categoryPillText}>{property.categoryName}</Text>
            </View>
          )}

          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              toggleSaved(property);
            }}
            hitSlop={10}
            style={styles.heartBtn}
          >
            <Heart
              size={18}
              color={isSaved ? Theme.colors.danger : Theme.colors.white}
              fill={isSaved ? Theme.colors.danger : "rgba(14,36,26,0.45)"}
            />
          </Pressable>
        </View>

        {property.distanceKm !== undefined && (
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>{formatNumber(property.distanceKm)} km away</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.headerRow}>
          <View style={styles.locationRow}>
            <MapPin size={13} color={Theme.colors.forestEvergreen} />
            <Text style={styles.locationText} numberOfLines={1}>
              {property.destinationName} · {property.categoryName}
            </Text>
          </View>
          <View style={styles.ratingRow}>
            <Star size={13} color={Theme.colors.amberGold} fill={Theme.colors.amberGold} />
            <Text style={styles.ratingText}>
              {formatNumber(property.averageRating.toFixed(1))} ({formatNumber(property.reviewCount)})
            </Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {property.name}
        </Text>

        {!compact && property.tagline ? (
          <Text style={styles.tagline} numberOfLines={2}>
            {property.tagline}
          </Text>
        ) : null}

        {!compact && property.amenities.length > 0 ? (
          <View style={styles.amenitiesRow}>
            {property.amenities.slice(0, 3).map((amenity) => (
              <View key={amenity} style={styles.amenityChip}>
                <Text style={styles.amenityText}>{amenity}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.footerRow}>
          <View style={styles.priceGroup}>
            <Text style={styles.price}>{formatPrice(property.startingPrice)}</Text>
            <Text style={styles.perNight}> / night</Text>
          </View>
          <Text style={styles.viewCta}>Explore →</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#0E241A",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardCompact: {
    width: 268,
    marginRight: 14,
    marginBottom: 4,
  },
  imageWrap: {
    height: 196,
    backgroundColor: Theme.colors.mutedSage,
    position: "relative",
  },
  imageWrapCompact: {
    height: 160,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  topOverlay: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  instantBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Theme.radius.full,
  },
  instantText: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  categoryPill: {
    backgroundColor: "rgba(23,61,50,0.82)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Theme.radius.full,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.white,
  },
  heartBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(14,36,26,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  distanceBadge: {
    position: "absolute",
    bottom: 10,
    left: 12,
    backgroundColor: "rgba(23,61,50,0.88)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Theme.radius.full,
  },
  distanceText: {
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.mintMuted,
  },
  body: {
    padding: 14,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
    gap: 8,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  locationText: {
    fontSize: 12,
    fontWeight: "600",
    color: Theme.colors.forestEvergreen,
    flex: 1,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 13,
    lineHeight: 18,
    color: Theme.colors.slateMuted,
    marginBottom: 10,
  },
  amenitiesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  amenityChip: {
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Theme.radius.sm,
  },
  amenityText: {
    fontSize: 11,
    fontWeight: "500",
    color: Theme.colors.forestDeep,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sandLight,
    paddingTop: 10,
  },
  priceGroup: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  price: {
    fontSize: 18,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  perNight: {
    fontSize: 12,
    color: Theme.colors.slateMuted,
  },
  viewCta: {
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.forestEvergreen,
  },
});
