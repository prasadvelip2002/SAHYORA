import React from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Bell,
  Building2,
  ChevronRight,
  Globe,
  LogIn,
  LogOut,
  MessageSquare,
  Shield,
  ShieldCheck,
  User as UserIcon,
  Wallet,
} from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useAuth } from "../../src/context/AuthContext";
import { useLanguage } from "../../src/context/LanguageContext";
import { useResponsiveLayout } from "../../src/components/ResponsiveWrap";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { containerStyle } = useResponsiveLayout();

  const handleLogout = async () => {
    if (Platform.OS === "web") {
      const confirmed =
        typeof window !== "undefined" && typeof window.confirm === "function"
          ? window.confirm("Are you sure you want to sign out of Karavali Go?")
          : true;
      if (confirmed) {
        await logout();
      }
      return;
    }

    Alert.alert("Sign Out", "Are you sure you want to sign out of Karavali Go?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: () => void logout() },
    ]);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: 36 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
        <View style={styles.avatar}>
          <UserIcon size={28} color={Theme.colors.forestDeep} />
        </View>
        {user ? (
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user.fullName}</Text>
            <Text style={styles.email}>{user.email}</Text>
            <View style={styles.rolePill}>
              <Text style={styles.roleText}>Karavali Go {user.role}</Text>
            </View>
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>Guest Explorer</Text>
            <Text style={styles.email}>Sign in to sync bookings, enquiries & wishlist</Text>
            <Pressable onPress={() => router.push("/auth")} style={styles.signInBtn}>
              <LogIn size={14} color={Theme.colors.forestDeep} />
              <Text style={styles.signInBtnText}>{t.nav.signIn}</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Language Switcher */}
      <View style={containerStyle}>
      <View style={styles.card}>
        <View style={styles.cardRow}>
          <View style={styles.rowLeft}>
            <Globe size={18} color={Theme.colors.forestDeep} style={{ flexShrink: 0 }} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.rowTitle}>App Language / ಭಾಷೆ</Text>
              <Text style={styles.rowSub}>Switch between English & Kannada</Text>
            </View>
          </View>
          <View style={styles.langToggle}>
            <Pressable
              onPress={() => setLanguage("en")}
              style={[styles.langBtn, language === "en" && styles.langBtnActive]}
            >
              <Text style={[styles.langBtnText, language === "en" && styles.langBtnTextActive]}>
                EN
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setLanguage("kn")}
              style={[styles.langBtn, language === "kn" && styles.langBtnActive]}
            >
              <Text style={[styles.langBtnText, language === "kn" && styles.langBtnTextActive]}>
                ಕನ್ನಡ
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Super Admin Portal Shortcut */}
      {user && (user.role === "PlatformAdmin" || (user.role as string) === "Admin") && (
        <>
          <Text style={styles.sectionLabel}>Administration</Text>
          <View style={styles.card}>
            <Pressable onPress={() => router.push("/admin")} style={styles.menuItem}>
              <View style={styles.rowLeft}>
                <ShieldCheck size={18} color={Theme.colors.forestDeep} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>Open Super Admin Portal</Text>
                  <Text style={styles.rowSub}>
                    Moderate properties, manage bookings, verify hosts & inspect audit logs
                  </Text>
                </View>
              </View>
              <ChevronRight size={18} color={Theme.colors.forestDeep} />
            </Pressable>
          </View>
        </>
      )}

      {/* Resort Owner Portal Shortcut (ONLY visible to Resort Owners) */}
      {user &&
        user.role !== "PlatformAdmin" &&
        (user.role as string) !== "Admin" &&
        (user.role === "OrgMember" || (user.memberships && user.memberships.length > 0)) && (
          <>
            <Text style={styles.sectionLabel}>Resort Host Portal</Text>
            <View style={styles.card}>
              <Pressable onPress={() => router.push("/owner")} style={styles.menuItem}>
                <View style={styles.rowLeft}>
                  <Building2 size={18} color={Theme.colors.forestDeep} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>Open Resort Owner Portal</Text>
                    <Text style={styles.rowSub}>
                      Manage your resorts, photos, guest bookings &amp; private revenue
                    </Text>
                  </View>
                </View>
                <ChevronRight size={18} color={Theme.colors.forestDeep} />
              </Pressable>
            </View>
          </>
        )}

      {/* Traveler Tools */}
      <Text style={styles.sectionLabel}>Traveler Services</Text>
      <View style={styles.card}>
        <Pressable onPress={() => router.push("/wallet")} style={styles.menuItem}>
          <View style={styles.rowLeft}>
            <Wallet size={18} color={Theme.colors.forestEvergreen} />
            <Text style={styles.rowTitle}>KaravaliGo Travel Wallet</Text>
          </View>
          <ChevronRight size={18} color={Theme.colors.slateMuted} />
        </Pressable>

        <View style={styles.divider} />

        <Pressable onPress={() => router.push("/enquiries")} style={styles.menuItem}>
          <View style={styles.rowLeft}>
            <MessageSquare size={18} color={Theme.colors.forestEvergreen} />
            <Text style={styles.rowTitle}>{t.nav.enquiries}</Text>
          </View>
          <ChevronRight size={18} color={Theme.colors.slateMuted} />
        </Pressable>

        <View style={styles.divider} />

        <Pressable onPress={() => router.push("/notifications")} style={styles.menuItem}>
          <View style={styles.rowLeft}>
            <Bell size={18} color={Theme.colors.forestEvergreen} />
            <Text style={styles.rowTitle}>{t.nav.notifications}</Text>
          </View>
          <ChevronRight size={18} color={Theme.colors.slateMuted} />
        </Pressable>
      </View>

      {/* About & Policies */}
      <Text style={styles.sectionLabel}>Platform Info</Text>
      <View style={styles.card}>
        <View style={styles.menuItem}>
          <View style={styles.rowLeft}>
            <Shield size={18} color={Theme.colors.forestEvergreen} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>KaravaliGo Direct Host Guarantee</Text>
              <Text style={styles.rowSub}>
                100% verified eco-stays in Joida, Dandeli, Sirsi, Gokarna & Karwar · Helpline: +91 (08283) 244 890
              </Text>
            </View>
          </View>
        </View>
      </View>

      {user && (
        <Pressable onPress={handleLogout} style={styles.logoutBtn}>
          <LogOut size={16} color={Theme.colors.danger} />
          <Text style={styles.logoutText}>{t.nav.signOut}</Text>
        </Pressable>
      )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
  },
  header: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 20,
    paddingBottom: 22,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Theme.colors.mintFresh,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontSize: 19,
    fontWeight: "800",
    color: Theme.colors.white,
  },
  email: {
    fontSize: 12,
    color: Theme.colors.mutedSage,
    marginTop: 2,
  },
  rolePill: {
    alignSelf: "flex-start",
    marginTop: 6,
    backgroundColor: Theme.colors.forestEvergreen,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Theme.radius.full,
  },
  roleText: {
    color: Theme.colors.mintFresh,
    fontSize: 10,
    fontWeight: "800",
  },
  signInBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Theme.radius.full,
  },
  signInBtnText: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.slateMuted,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginHorizontal: 18,
    marginTop: 18,
    marginBottom: 8,
  },
  card: {
    backgroundColor: Theme.colors.white,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    gap: 10,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  rowSub: {
    fontSize: 12,
    color: Theme.colors.slateMuted,
    marginTop: 2,
    lineHeight: 17,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.sandLight,
  },
  langToggle: {
    flexDirection: "row",
    flexShrink: 0,
    backgroundColor: Theme.colors.mutedSage,
    borderRadius: Theme.radius.sm,
    padding: 3,
  },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  langBtnActive: {
    backgroundColor: Theme.colors.forestDeep,
  },
  langBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  langBtnTextActive: {
    color: Theme.colors.white,
  },
  logoutBtn: {
    marginHorizontal: 16,
    marginTop: 22,
    backgroundColor: Theme.colors.dangerBg,
    borderRadius: Theme.radius.md,
    paddingVertical: 13,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: "800",
    color: Theme.colors.danger,
  },
});
