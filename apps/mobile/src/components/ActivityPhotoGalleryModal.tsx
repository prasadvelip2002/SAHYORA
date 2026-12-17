import React, { useEffect, useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ChevronLeft, ChevronRight, X } from "lucide-react-native";
import { Theme } from "../constants/theme";

interface ActivityPhotoGalleryModalProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  images: string[];
  initialIndex?: number;
  ctaLabel?: string;
  onCtaPress?: () => void;
  onClose: () => void;
}

/**
 * Fullscreen dark lightbox modal for inspecting activity photos with Prev/Next navigation and thumbnails.
 */
export function ActivityPhotoGalleryModal({
  visible,
  title,
  subtitle,
  images,
  initialIndex = 0,
  ctaLabel,
  onCtaPress,
  onClose,
}: ActivityPhotoGalleryModalProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  useEffect(() => {
    if (visible) {
      setActiveIndex(Math.min(initialIndex, Math.max(0, images.length - 1)));
    }
  }, [visible, initialIndex, images.length]);

  if (!images || images.length === 0) return null;
  const safeIdx = Math.min(activeIndex, images.length - 1);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.shell}>
          <View style={styles.header}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
              <Text style={styles.subtitle}>
                {subtitle ? `${subtitle} · ` : ""}
                {safeIdx + 1} / {images.length} Photos
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={Theme.colors.white} />
            </Pressable>
          </View>

          <View style={styles.stage}>
            <Image
              source={{ uri: images[safeIdx] || images[0] }}
              style={styles.mainImg}
              resizeMode="contain"
            />
            {images.length > 1 && (
              <>
                <Pressable
                  onPress={() => setActiveIndex((prev) => (prev - 1 + images.length) % images.length)}
                  style={[styles.arrowBtn, { left: 8 }]}
                >
                  <ChevronLeft size={20} color={Theme.colors.white} />
                </Pressable>
                <Pressable
                  onPress={() => setActiveIndex((prev) => (prev + 1) % images.length)}
                  style={[styles.arrowBtn, { right: 8 }]}
                >
                  <ChevronRight size={20} color={Theme.colors.white} />
                </Pressable>
              </>
            )}
          </View>

          {images.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbRow}
            >
              {images.map((img, i) => {
                const active = i === safeIdx;
                return (
                  <Pressable
                    key={`${img}-${i}`}
                    onPress={() => setActiveIndex(i)}
                    style={[styles.thumbWrap, active && styles.thumbWrapActive]}
                  >
                    <Image source={{ uri: img }} style={styles.thumbImg} />
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          {ctaLabel && onCtaPress && (
            <View style={styles.footerRow}>
              <Pressable onPress={onCtaPress} style={styles.ctaBtn}>
                <Text style={styles.ctaBtnText}>{ctaLabel}</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(7, 17, 13, 0.94)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  shell: {
    width: "100%",
    maxWidth: 740,
    maxHeight: "94%",
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: {
    fontFamily: Theme.fonts.serif,
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  subtitle: {
    fontSize: 12,
    color: Theme.colors.mintFresh,
    fontWeight: "600",
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  stage: {
    position: "relative",
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.42)",
    borderRadius: 14,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  mainImg: {
    width: "100%",
    height: 320,
  },
  arrowBtn: {
    position: "absolute",
    top: "50%",
    marginTop: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(10, 27, 20, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    alignItems: "center",
    justifyContent: "center",
  },
  thumbRow: {
    gap: 10,
    paddingVertical: 2,
  },
  thumbWrap: {
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
    overflow: "hidden",
    opacity: 0.72,
  },
  thumbWrapActive: {
    borderColor: Theme.colors.mintFresh,
    opacity: 1,
  },
  thumbImg: {
    width: 74,
    height: 54,
  },
  footerRow: {
    alignItems: "flex-end",
  },
  ctaBtn: {
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  ctaBtnText: {
    color: Theme.colors.forestDeep,
    fontSize: 13,
    fontWeight: "800",
  },
});
