import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { usePathname, useRouter } from "expo-router";
import { Bell, Heart, Leaf, User as UserIcon } from "lucide-react-native";
import { Theme } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

export function WebTopNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const { language, setLanguage } = useLanguage();
  const isKn = language === "kn";

  const isExplore = pathname.startsWith("/explore");
  const isActivities = pathname.startsWith("/activities");
  const isExperiences = pathname.startsWith("/experiences");
  const isDestination = pathname.startsWith("/destination");
  const isTrips = pathname.startsWith("/trips");

  return (
    <View style={styles.wrapper}>
      <View style={styles.inner}>
        {/* Left: Brand */}
        <Pressable onPress={() => router.push("/(tabs)")} style={styles.brandRow}>
          <View style={styles.logoBox}>
            <Leaf size={17} color={Theme.colors.mintFresh} />
          </View>
          <View>
            <Text style={styles.brandName}>S A H Y O R A</Text>
            <Text style={styles.brandTag}>SANCTUARIES OF THE WESTERN GHATS</Text>
          </View>
        </Pressable>

        {/* Center: Floating White Pill Nav */}
        <View style={styles.navPill}>
          <Pressable
            onPress={() => router.push("/(tabs)/explore")}
            style={[styles.navLink, isExplore && styles.navLinkActive]}
          >
            <Text style={[styles.navLinkText, isExplore && styles.navLinkTextActive]}>
              {isKn ? "ವಾಸ್ತವ್ಯಗಳು" : "Explore Stays"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/activities")}
            style={[styles.navLink, isActivities && styles.navLinkActive]}
          >
            <Text style={[styles.navLinkText, isActivities && styles.navLinkTextActive]}>
              {isKn ? "ಚಟುವಟಿಕೆಗಳು" : "Activities"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/experiences")}
            style={[styles.navLink, isExperiences && styles.navLinkActive]}
          >
            <Text style={[styles.navLinkText, isExperiences && styles.navLinkTextActive]}>
              {isKn ? "ಅನುಭವಗಳು" : "Experiences"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() =>
              router.push({ pathname: "/destination/[slug]", params: { slug: "joida" } })
            }
            style={[styles.navLink, isDestination && styles.navLinkActive]}
          >
            <Text style={[styles.navLinkText, isDestination && styles.navLinkTextActive]}>
              {isKn ? "ತಾಣಗಳು" : "Destinations"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/(tabs)/trips")}
            style={[styles.navLink, isTrips && styles.navLinkActive]}
          >
            <Text style={[styles.navLinkText, isTrips && styles.navLinkTextActive]}>
              {isKn ? "ಪ್ರವಾಸಗಳು" : "My Trips"}
            </Text>
          </Pressable>
        </View>

        {/* Right: Language Toggle, Wishlist, Notifications, Sign In / Account */}
        <View style={styles.rightRow}>
          <View style={styles.langSwitch}>
            <Pressable
              onPress={() => setLanguage("en")}
              style={[styles.langBtn, !isKn && styles.langBtnActive]}
            >
              <Text style={[styles.langText, !isKn && styles.langTextActive]}>EN</Text>
            </Pressable>
            <Pressable
              onPress={() => setLanguage("kn")}
              style={[styles.langBtn, isKn && styles.langBtnActive]}
            >
              <Text style={[styles.langText, isKn && styles.langTextActive]}>ಕನ್ನಡ</Text>
            </Pressable>
          </View>

          <Pressable onPress={() => router.push("/(tabs)/saved")} style={styles.iconBtn}>
            <Heart size={17} color={Theme.colors.charcoal} />
          </Pressable>

          <Pressable onPress={() => router.push("/notifications")} style={styles.iconBtn}>
            <Bell size={17} color={Theme.colors.charcoal} />
          </Pressable>

          {user ? (
            <Pressable
              onPress={() => router.push("/(tabs)/profile")}
              style={styles.ctaPill}
            >
              <UserIcon size={14} color={Theme.colors.white} />
              <Text style={styles.ctaText}>{user.fullName.split(" ")[0]}</Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => router.push("/auth")} style={styles.ctaPill}>
              <Text style={styles.ctaText}>{isKn ? "ಸೈನ್ ಇನ್" : "Sign In"}</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Theme.colors.warmIvory,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.sageBorder,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  inner: {
    width: "100%",
    maxWidth: 1260,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Theme.colors.forestDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontFamily: Theme.fonts.serif,
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
    letterSpacing: 1.5,
  },
  brandTag: {
    fontSize: 8.5,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
    letterSpacing: 1,
  },
  navPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.white,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
    shadowColor: "#0E241A",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  navLink: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  navLinkActive: {
    backgroundColor: Theme.colors.forestDeep,
  },
  navLinkText: {
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  navLinkTextActive: {
    color: Theme.colors.white,
    fontWeight: "700",
  },
  rightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  langSwitch: {
    flexDirection: "row",
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 999,
    padding: 3,
  },
  langBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  langBtnActive: {
    backgroundColor: Theme.colors.forestDeep,
  },
  langText: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  langTextActive: {
    color: Theme.colors.white,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
  },
  ctaText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.white,
  },
});
