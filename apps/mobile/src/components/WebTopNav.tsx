import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { usePathname, useRouter } from "expo-router";
import { Bell, Building2, Heart, Leaf, ShieldCheck, User as UserIcon } from "lucide-react-native";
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
  const isAdminPath = pathname.startsWith("/admin");
  const isOwnerPath = pathname.startsWith("/owner");
  const isAdmin = Boolean(
    user && (user.role === "PlatformAdmin" || (user.role as string) === "Admin")
  );
  const isOwner = Boolean(
    user &&
      !isAdmin &&
      (user.role === "OrgMember" || (user.memberships && user.memberships.length > 0))
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.inner}>
        {/* Left: Brand */}
        <Pressable onPress={() => router.push("/(tabs)")} style={styles.brandRow}>
          <View style={styles.logoBox}>
            <Leaf size={17} color={Theme.colors.mintFresh} />
          </View>
          <View>
            <Text style={styles.brandName}>K A R A V A L I G O</Text>
            <Text style={styles.brandTag}>SANCTUARIES OF THE WESTERN GHATS</Text>
          </View>
        </Pressable>

        {/* Center: Floating White Pill Nav */}
        <View style={styles.navPill}>
          <Pressable
            onPress={() => router.push("/(tabs)/explore")}
            style={[styles.navLink, isExplore && styles.navLinkActive]}
          >
            <Text style={[styles.navLinkText, isKn && styles.navLinkTextKn, isExplore && styles.navLinkTextActive]}>
              {isKn ? "ವಾಸ್ತವ್ಯಗಳು" : "Explore Stays"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/activities")}
            style={[styles.navLink, isActivities && styles.navLinkActive]}
          >
            <Text style={[styles.navLinkText, isKn && styles.navLinkTextKn, isActivities && styles.navLinkTextActive]}>
              {isKn ? "ಚಟುವಟಿಕೆಗಳು" : "Activities"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/experiences")}
            style={[styles.navLink, isExperiences && styles.navLinkActive]}
          >
            <Text style={[styles.navLinkText, isKn && styles.navLinkTextKn, isExperiences && styles.navLinkTextActive]}>
              {isKn ? "ಅನುಭವಗಳು" : "Experiences"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() =>
              router.push({ pathname: "/destination/[slug]", params: { slug: "joida" } })
            }
            style={[styles.navLink, isDestination && styles.navLinkActive]}
          >
            <Text style={[styles.navLinkText, isKn && styles.navLinkTextKn, isDestination && styles.navLinkTextActive]}>
              {isKn ? "ತಾಣಗಳು" : "Destinations"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/(tabs)/trips")}
            style={[styles.navLink, isTrips && styles.navLinkActive]}
          >
            <Text style={[styles.navLinkText, isKn && styles.navLinkTextKn, isTrips && styles.navLinkTextActive]}>
              {isKn ? "ಪ್ರವಾಸಗಳು" : "My Trips"}
            </Text>
          </Pressable>
          {isAdmin && (
            <Pressable
              onPress={() => router.push("/admin")}
              style={[styles.navLink, isAdminPath && styles.navLinkActive]}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <ShieldCheck
                  size={13}
                  color={isAdminPath ? Theme.colors.mintFresh : Theme.colors.forestDeep}
                />
                <Text style={[styles.navLinkText, isAdminPath && styles.navLinkTextActive]}>
                  Super Admin
                </Text>
              </View>
            </Pressable>
          )}
          {isOwner && (
            <Pressable
              onPress={() => router.push("/owner")}
              style={[styles.navLink, isOwnerPath && styles.navLinkActive]}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Building2
                  size={13}
                  color={isOwnerPath ? Theme.colors.mintFresh : Theme.colors.forestDeep}
                />
                <Text style={[styles.navLinkText, isOwnerPath && styles.navLinkTextActive]}>
                  Resort Portal
                </Text>
              </View>
            </Pressable>
          )}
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
              <Text style={[styles.langText, styles.langTextKn, isKn && styles.langTextActive]}>ಕನ್ನಡ</Text>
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
              <Text style={[styles.ctaText, isKn && styles.ctaTextKn]}>{isKn ? "ಸೈನ್ ಇನ್" : "Sign In"}</Text>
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
    paddingVertical: 7,
    borderRadius: 999,
    justifyContent: "center",
  },
  navLinkActive: {
    backgroundColor: Theme.colors.forestDeep,
  },
  navLinkText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  navLinkTextKn: {
    fontFamily: Theme.fonts.kannada,
    fontSize: 12,
    lineHeight: 20,
    paddingTop: 1,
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
    paddingVertical: 5,
    borderRadius: 999,
    justifyContent: "center",
  },
  langBtnActive: {
    backgroundColor: Theme.colors.forestDeep,
  },
  langText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  langTextKn: {
    fontFamily: Theme.fonts.kannada,
    fontSize: 11,
    lineHeight: 18,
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
    lineHeight: 18,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  ctaTextKn: {
    fontFamily: Theme.fonts.kannada,
    fontSize: 12,
    lineHeight: 20,
  },
});
