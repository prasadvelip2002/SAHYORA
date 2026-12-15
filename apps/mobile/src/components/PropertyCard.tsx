import React, { useState } from "react";
import { Image, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowUpRight, Heart, MapPin, ShieldCheck, Star, Trees, Zap } from "lucide-react-native";
import { PropertySummary } from "../types";
import { Theme } from "../constants/theme";
import { useLanguage } from "../context/LanguageContext";
import { useSaved } from "../context/SavedContext";
import { AnimatedHoverCard } from "./AnimatedHoverCard";

interface PropertyCardProps {
  property: PropertySummary;
  onPress: () => void;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function PropertyCard({ property, onPress, compact = false, style }: PropertyCardProps) {
  const { language, formatPrice, formatNumber } = useLanguage();
  const { savedIds, toggleSaved } = useSaved();
  const [imgError, setImgError] = useState(false);
  const isKn = language === "kn";
  const isSaved = savedIds.has(property.id);
  const visibleAmenities = property.amenities.slice(0, 2);
  const extraCount = Math.max(0, property.amenities.length - visibleAmenities.length);
  const coverUrl = property.primaryImageUrl || property.imageUrls?.[0] || "";

  return (
    <AnimatedHoverCard
      onPress={onPress}
      style={[styles.card, compact && styles.cardCompact, style]}
      hoveredStyle={styles.cardHovered}
      hoverTranslateY={-6}
      hoverScale={1.015}
    >
      <View style={[styles.imageWrap, compact && styles.imageWrapCompact]}>
        {coverUrl && !imgError ? (
          <Image
            source={{ uri: coverUrl }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: Theme.colors.mutedSage,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 16,
              },
            ]}
          >
            <Trees size={28} color={Theme.colors.forestDeep} style={{ opacity: 0.55 }} />
            <Text
              style={{
                marginTop: 6,
                fontSize: 11,
                fontWeight: "700",
                color: Theme.colors.forestDeep,
                opacity: 0.75,
              }}
            >
              Photos pending host upload
            </Text>
          </View>
        )}
        <LinearGradient
          colors={["rgba(0,0,0,0.08)", "transparent", "rgba(10,27,20,0.78)"]}
          locations={[0, 0.5, 1]}
          style={StyleSheet.absoluteFill}
        />

        {/* Top Left Stacked Pills + Top Right Heart */}
        <View style={styles.topOverlay}>
          <View style={styles.topLeftStack}>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryPillText} numberOfLines={1}>
                {property.categoryName.toUpperCase()}
              </Text>
            </View>
            {property.isInstantBookable && (
              <View style={styles.instantBadge}>
                <Zap size={10} color={Theme.colors.mintFresh} fill={Theme.colors.mintFresh} />
                <Text style={styles.instantText}>Instant Lock</Text>
              </View>
            )}
          </View>

          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              toggleSaved(property);
            }}
            hitSlop={10}
            style={styles.heartBtn}
          >
            <Heart
              size={16}
              color={isSaved ? Theme.colors.danger : Theme.colors.charcoal}
              fill={isSaved ? Theme.colors.danger : "transparent"}
            />
          </Pressable>
        </View>

        {/* Bottom Location Overlay */}
        <View style={styles.bottomOverlay}>
          <View style={styles.photoLocRow}>
            <MapPin size={12} color={Theme.colors.mintFresh} />
            <Text style={styles.photoLocText} numberOfLines={1}>
              {property.destinationName}, Karnataka
              {property.pincode ? ` (${property.pincode})` : ""}
            </Text>
          </View>
          {property.distanceKm !== undefined && (
            <View style={styles.distanceBadge}>
              <Text style={styles.distanceText}>{formatNumber(property.distanceKm)} km</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.body}>
        <Text style={[styles.title, isKn && { fontFamily: Theme.fonts.kannada, fontSize: 15, lineHeight: 23 }]} numberOfLines={2}>
          {property.name}
        </Text>

        {!compact && property.tagline ? (
          <Text style={styles.tagline} numberOfLines={1}>
            {property.tagline}
          </Text>
        ) : null}

        {property.averageRating > 0 && property.reviewCount > 0 ? (
          <View style={styles.ratingRow}>
            <Star size={13} color={Theme.colors.amberGold} fill={Theme.colors.amberGold} />
            <Text style={styles.ratingVal}>
              {formatNumber(property.averageRating.toFixed(1))}
            </Text>
            <Text style={styles.ratingReviews}>
              · ({formatNumber(property.reviewCount)} verified reviews)
            </Text>
          </View>
        ) : (
          <View style={styles.vettedBadge}>
            <ShieldCheck size={12} color={Theme.colors.forestDeep} />
            <Text style={[styles.vettedBadgeText, isKn && { fontFamily: Theme.fonts.kannada }]}>
              {isKn ? "ನೇರವಾಗಿ ಪರಿಶೀಲಿಸಿದ ತಾಣ" : "In-Person Vetted Sanctuary"}
            </Text>
          </View>
        )}

        {!compact && visibleAmenities.length > 0 ? (
          <View style={styles.amenitiesRow}>
            {visibleAmenities.map((amenity) => (
              <View key={amenity} style={styles.amenityChip}>
                <Text style={styles.amenityText}>{amenity}</Text>
              </View>
            ))}
            {extraCount > 0 && (
              <View style={styles.amenityMoreChip}>
                <Text style={styles.amenityMoreText}>+{extraCount}</Text>
              </View>
            )}
          </View>
        ) : null}

        <View style={styles.footerRow}>
          <View>
            <Text style={styles.rateLabel}>STARTING RATE</Text>
            <View style={styles.priceGroup}>
              <Text style={[styles.price, isKn && styles.priceKn]}>{formatPrice(property.startingPrice)}</Text>
              <Text style={styles.perNight}> / night</Text>
            </View>
          </View>

          <View style={styles.viewPill}>
            <Text style={styles.viewCta}>Explore Stay</Text>
            <ArrowUpRight size={13} color={Theme.colors.white} />
          </View>
        </View>
      </View>
    </AnimatedHoverCard>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#0E241A",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardHovered: {
    borderColor: Theme.colors.forestEvergreen,
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 8,
  },
  cardCompact: {
    width: 268,
    marginRight: 14,
    marginBottom: 4,
  },
  imageWrap: {
    height: 190,
    backgroundColor: Theme.colors.mutedSage,
    position: "relative",
  },
  imageWrapCompact: {
    height: 160,
  },
  topOverlay: {
    position: "absolute",
    top: 11,
    left: 11,
    right: 11,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  topLeftStack: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 5,
    maxWidth: "82%",
  },
  categoryPill: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Theme.radius.full,
  },
  categoryPillText: {
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.4,
    color: Theme.colors.forestDeep,
  },
  instantBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(23, 61, 50, 0.9)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Theme.radius.full,
  },
  instantText: {
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  heartBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  bottomOverlay: {
    position: "absolute",
    bottom: 9,
    left: 11,
    right: 11,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  photoLocRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  photoLocText: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  distanceBadge: {
    backgroundColor: "rgba(14, 36, 26, 0.85)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Theme.radius.full,
  },
  distanceText: {
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
  },
  body: {
    padding: 14,
  },
  title: {
    fontFamily: Theme.fonts.serif,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    marginBottom: 4,
    minHeight: 44,
  },
  tagline: {
    fontSize: 12,
    lineHeight: 17,
    color: Theme.colors.slateMuted,
    marginBottom: 9,
    minHeight: 18,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 10,
    minHeight: 22,
  },
  vettedBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 999,
    marginBottom: 10,
  },
  vettedBadgeText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  ratingVal: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.charcoal,
  },
  ratingReviews: {
    fontSize: 11.5,
    color: Theme.colors.slateMuted,
  },
  amenitiesRow: {
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "center",
    gap: 5,
    marginBottom: 12,
    overflow: "hidden",
  },
  amenityChip: {
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.warmSand,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 6,
  },
  amenityMoreChip: {
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 7,
    paddingVertical: 3.5,
    borderRadius: 6,
  },
  amenityText: {
    fontSize: 10.5,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  amenityMoreText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sandLight,
    paddingTop: 10,
  },
  rateLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: Theme.colors.slateMuted,
    marginBottom: 2,
  },
  priceGroup: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  price: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  priceKn: {
    fontFamily: Theme.fonts.kannada,
    fontSize: 15.5,
    lineHeight: 24,
  },
  perNight: {
    fontSize: 11.5,
    lineHeight: 16,
    fontWeight: "500",
    color: Theme.colors.slateMuted,
  },
  viewPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
  },
  viewCta: {
    fontSize: 11.5,
    fontWeight: "700",
    color: Theme.colors.white,
  },
});
