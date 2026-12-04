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
        pressed && { opacity: 0.96, transform: [{ scale: 0.992 }] },
      ]}
    >
      <View style={[styles.imageWrap, compact && styles.imageWrapCompact]}>
        <Image
          source={{
            uri:
              property.primaryImageUrl ||
              "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80",
          }}
          style={styles.image}
          resizeMode="cover"
        />

        <View style={styles.topOverlay}>
          {property.isInstantBookable ? (
            <View style={styles.instantBadge}>
              <Zap size={11} color={Theme.colors.forestDeep} fill={Theme.colors.mintFresh} />
              <Text style={styles.instantText}>INSTANT BOOK</Text>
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
            style={[styles.heartBtn, isSaved && styles.heartBtnSaved]}
          >
            <Heart
              size={17}
              color={isSaved ? Theme.colors.danger : Theme.colors.white}
              fill={isSaved ? Theme.colors.danger : "transparent"}
            />
          </Pressable>
        </View>

        <View style={styles.bottomOverlay}>
          {property.distanceKm !== undefined ? (
            <View style={styles.distanceBadge}>
              <Text style={styles.distanceText}>{formatNumber(property.distanceKm)} km away</Text>
            </View>
          ) : (
            <View />
          )}

          <View style={styles.floatingRating}>
            <Star size={12} color={Theme.colors.amberGold} fill={Theme.colors.amberGold} />
            <Text style={styles.floatingRatingText}>
              {formatNumber(property.averageRating.toFixed(1))}
            </Text>
            <Text style={styles.floatingReviewCount}>
              ({formatNumber(property.reviewCount)})
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.locationRow}>
          <MapPin size={12} color={Theme.colors.forestEvergreen} />
          <Text style={styles.locationText} numberOfLines={1}>
            {property.destinationName.toUpperCase()} · {property.categoryName.toUpperCase()}
          </Text>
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

          <View style={styles.viewPill}>
            <Text style={styles.viewCta}>View Stay</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#0E241A",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  cardCompact: {
    width: 268,
    marginRight: 14,
    marginBottom: 4,
  },
  imageWrap: {
    height: 204,
    backgroundColor: Theme.colors.mutedSage,
    position: "relative",
  },
  imageWrapCompact: {
    height: 164,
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
    backgroundColor: "rgba(101, 230, 181, 0.95)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Theme.radius.full,
  },
  instantText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.4,
    color: Theme.colors.forestDeep,
  },
  categoryPill: {
    backgroundColor: "rgba(14, 36, 26, 0.78)",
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
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(14, 36, 26, 0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  heartBtnSaved: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
  },
  bottomOverlay: {
    position: "absolute",
    bottom: 10,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  distanceBadge: {
    backgroundColor: "rgba(14, 36, 26, 0.85)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Theme.radius.full,
  },
  distanceText: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.mintMuted,
  },
  floatingRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Theme.radius.full,
  },
  floatingRatingText: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.charcoal,
  },
  floatingReviewCount: {
    fontSize: 11,
    fontWeight: "500",
    color: Theme.colors.slateMuted,
  },
  body: {
    padding: 15,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 5,
  },
  locationText: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.6,
    color: Theme.colors.forestEvergreen,
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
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
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.warmSand,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Theme.radius.sm,
  },
  amenityText: {
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.forestDeep,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sandLight,
    paddingTop: 11,
  },
  priceGroup: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  price: {
    fontSize: 19,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  perNight: {
    fontSize: 12,
    fontWeight: "500",
    color: Theme.colors.slateMuted,
  },
  viewPill: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Theme.radius.md,
  },
  viewCta: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.mintFresh,
  },
});
