import React from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Heart } from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useLanguage } from "../../src/context/LanguageContext";
import { useSaved } from "../../src/context/SavedContext";
import { PropertyCard } from "../../src/components/PropertyCard";
import { useResponsiveLayout } from "../../src/components/ResponsiveWrap";

export default function SavedScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const { savedProperties, isLoading, refreshSaved } = useSaved();
  const { columns, containerStyle } = useResponsiveLayout();

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <View style={containerStyle}>
          <Text style={styles.title}>{t.savedPage.title}</Text>
          <Text style={styles.subtitle}>
            {t.savedPage.countSubtitle(savedProperties.length)}
          </Text>
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={Theme.colors.forestDeep} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          key={`saved-cols-${columns}`}
          numColumns={columns}
          columnWrapperStyle={columns > 1 ? { gap: 16 } : undefined}
          data={savedProperties}
          keyExtractor={(item) => item.id}
          onRefresh={refreshSaved}
          refreshing={isLoading}
          contentContainerStyle={[styles.list, containerStyle]}
          renderItem={({ item }) => (
            <View style={columns > 1 ? { flex: 1 } : undefined}>
              <PropertyCard
                property={item}
                onPress={() =>
                  router.push({ pathname: "/stay/[slug]", params: { slug: item.slug } })
                }
              />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Heart size={40} color={Theme.colors.forestEvergreen} />
              <Text style={styles.emptyTitle}>{t.savedPage.emptyTitle}</Text>
              <Text style={styles.emptyDesc}>{t.savedPage.emptyDesc}</Text>
              <Pressable
                onPress={() => router.push("/(tabs)/explore")}
                style={styles.exploreBtn}
              >
                <Text style={styles.exploreBtnText}>{t.savedPage.exploreBtn}</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
  },
  header: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingBottom: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: Theme.colors.white,
  },
  subtitle: {
    fontSize: 12,
    color: Theme.colors.mintMuted,
    marginTop: 2,
  },
  list: {
    padding: 16,
    paddingBottom: 28,
  },
  emptyCard: {
    margin: 8,
    marginTop: 20,
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 26,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: Theme.colors.charcoal,
    marginTop: 12,
  },
  emptyDesc: {
    fontSize: 13,
    color: Theme.colors.slateMuted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 18,
    lineHeight: 19,
  },
  exploreBtn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: Theme.radius.md,
  },
  exploreBtnText: {
    color: Theme.colors.white,
    fontSize: 14,
    fontWeight: "700",
  },
});
