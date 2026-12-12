import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Download, Leaf, Mail, Phone, ShieldCheck, Trees } from "lucide-react-native";
import { Theme } from "../constants/theme";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useResponsiveLayout } from "./ResponsiveWrap";
import { triggerAppDownloadModal } from "./AppDownloadBanner";

export function Footer() {
  const router = useRouter();
  const { user } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { isTablet, isDesktop, containerStyle } = useResponsiveLayout();
  const isKn = language === "kn";

  if (user) {
    return null;
  }

  return (
    <View style={styles.footerShell}>
      <View style={[containerStyle, styles.inner]}>
        <View style={[styles.grid, isDesktop && styles.gridDesktop]}>
          {/* Brand & Mission */}
          <View style={[styles.brandCol, isDesktop && { flex: 1.5 }]}>
            <View style={styles.brandRow}>
              <View style={styles.logoBox}>
                <Leaf size={17} color={Theme.colors.mintFresh} />
              </View>
              <View>
                <Text style={styles.brandName}>K A R A V A L I G O</Text>
                <Text style={styles.brandTag}>SANCTUARIES OF THE WESTERN GHATS</Text>
              </View>
            </View>

            <Text style={styles.aboutText}>
              {isKn
                ? "ಜೋಯಿಡಾ, ದಾಂಡೇಲಿ, ಶಿರಸಿ, ಗೋಕರ್ಣ ಮತ್ತು ಕಾರವಾರದ ದಟ್ಟಾರಣ್ಯ ಹಾಗೂ ನದಿ ತೀರದ ಪರಿಶೀಲಿಸಿದ ಹೋಮ್‌ಸ್ಟೇಗಳು ಮತ್ತು ನಿಸರ್ಗ ವಾಸ್ತವ್ಯಗಳು."
                : "Handpicked rainforest homestays, riverside cottages, and coastal eco-sanctuaries across Joida, Dandeli, Sirsi, Gokarna & Karwar."}
            </Text>

            <View style={styles.badgeRow}>
              <View style={styles.badgePill}>
                <Trees size={12} color={Theme.colors.mintFresh} />
                <Text style={styles.badgeText}>
                  {isKn ? "ಅರಣ್ಯ & ಪರಿಸರ ಸ್ನೇಹಿ" : "87% Forest Cover Hub"}
                </Text>
              </View>
              <View style={styles.badgePill}>
                <ShieldCheck size={12} color={Theme.colors.goldWarm} />
                <Text style={[styles.badgeText, { color: Theme.colors.goldWarm }]}>
                  {isKn ? "ಪರಿಶೀಲಿತ ಆತಿಥೇಯರು" : "100% Vetted Stays"}
                </Text>
              </View>
            </View>

            {Platform.OS === "web" && (
              <Pressable onPress={triggerAppDownloadModal} style={styles.downloadAppBtn}>
                <Download size={14} color={Theme.colors.forestMidnight} />
                <Text style={[styles.downloadAppText, isKn && { fontFamily: Theme.fonts.kannada }]}>
                  {isKn ? "ಕರಾವಳಿಗೋ ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ" : "Download KaravaliGo App"}
                </Text>
              </Pressable>
            )}
          </View>

          {/* Links Columns */}
          <View style={[styles.linksWrap, isTablet && styles.linksWrapWide]}>
            <View style={styles.linkCol}>
              <Text style={styles.colTitle}>{isKn ? "ತಾಣಗಳು" : "DESTINATIONS"}</Text>
              {[
                { label: isKn ? "ಜೋಯಿಡಾ" : "Joida", slug: "joida", tag: "Hub" },
                { label: isKn ? "ದಾಂಡೇಲಿ" : "Dandeli", slug: "dandeli" },
                { label: isKn ? "ಗೋಕರ್ಣ" : "Gokarna", slug: "gokarna" },
                { label: isKn ? "ಕಾರವಾರ" : "Karwar", slug: "karwar" },
                { label: isKn ? "ಶಿರಸಿ" : "Sirsi", slug: "sirsi" },
              ].map((d) => (
                <Pressable
                  key={d.slug}
                  onPress={() =>
                    router.push({ pathname: "/destination/[slug]", params: { slug: d.slug } })
                  }
                  style={styles.linkBtn}
                >
                  <Text style={styles.linkText}>{d.label}</Text>
                  {d.tag ? (
                    <View style={styles.hubChip}>
                      <Text style={styles.hubChipText}>{d.tag}</Text>
                    </View>
                  ) : null}
                </Pressable>
              ))}
            </View>

            <View style={styles.linkCol}>
              <Text style={styles.colTitle}>{isKn ? "ಅನ್ವೇಷಿಸಿ" : "EXPLORE"}</Text>
              <Pressable onPress={() => router.push("/(tabs)/explore")} style={styles.linkBtn}>
                <Text style={styles.linkText}>
                  {isKn ? "ಎಲ್ಲಾ ವಾಸ್ತವ್ಯಗಳು" : "All Sanctuaries"}
                </Text>
              </Pressable>
              <Pressable onPress={() => router.push("/activities")} style={styles.linkBtn}>
                <Text style={styles.linkTextHighlight}>
                  {isKn ? "ಚಟುವಟಿಕೆಗಳು" : "Sanctuary Activities"}
                </Text>
              </Pressable>
              <Pressable onPress={() => router.push("/experiences")} style={styles.linkBtn}>
                <Text style={styles.linkText}>
                  {isKn ? "ಪ್ರವಾಸಿ ಅನುಭವಗಳು" : "Field Experiences"}
                </Text>
              </Pressable>
              <Pressable onPress={() => router.push("/(tabs)/saved")} style={styles.linkBtn}>
                <Text style={styles.linkText}>{isKn ? "ಉಳಿಸಿದವು" : "Saved Wishlist"}</Text>
              </Pressable>
            </View>

            <View style={styles.linkCol}>
              <Text style={styles.colTitle}>{isKn ? "ಸಹಾಯ" : "TRAVELER CARE"}</Text>
              <Pressable onPress={() => router.push("/(tabs)/trips")} style={styles.linkBtn}>
                <Text style={styles.linkText}>{isKn ? "ನನ್ನ ಪ್ರವಾಸಗಳು" : "My Trips"}</Text>
              </Pressable>
              <Pressable onPress={() => router.push("/wallet")} style={styles.linkBtn}>
                <Text style={styles.linkText}>{isKn ? "ಟ್ರಾವೆಲ್ ವಾಲೆಟ್" : "Travel Wallet"}</Text>
              </Pressable>
              <Pressable onPress={() => router.push("/enquiries")} style={styles.linkBtn}>
                <Text style={styles.linkText}>{isKn ? "ವಿಚಾರಣೆಗಳು" : "Host Enquiries"}</Text>
              </Pressable>
              <View style={styles.contactRow}>
                <Phone size={12} color={Theme.colors.mintFresh} />
                <Text style={styles.contactText}>+91 (08283) 244 890</Text>
              </View>
              <View style={styles.contactRow}>
                <Mail size={12} color={Theme.colors.mintFresh} />
                <Text style={styles.contactText}>care@karavaligo.in</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Bottom Bar */}
        <View style={[styles.bottomBar, isTablet && styles.bottomBarWide]}>
          <Text style={styles.copyText}>
            © 2026 KaravaliGo · {isKn ? "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಇಕೋ-ವಾಸ್ತವ್ಯ ಜಾಲ" : "Western Ghats Eco-Stay Network"}
          </Text>

          <View style={styles.langRow}>
            <Pressable
              onPress={() => setLanguage("en")}
              style={[styles.langBtn, !isKn && styles.langBtnActive]}
            >
              <Text style={[styles.langText, !isKn && styles.langTextActive]}>English</Text>
            </Pressable>
            <Pressable
              onPress={() => setLanguage("kn")}
              style={[styles.langBtn, isKn && styles.langBtnActive]}
            >
              <Text style={[styles.langText, isKn && styles.langTextActive]}>ಕನ್ನಡ</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footerShell: {
    backgroundColor: Theme.colors.forestMidnight,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.forestDeep,
    marginTop: 32,
    paddingTop: 34,
    paddingBottom: 28,
  },
  inner: {
    paddingHorizontal: 18,
  },
  grid: {
    gap: 26,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(101, 230, 181, 0.14)",
  },
  gridDesktop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 40,
  },
  brandCol: {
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
    borderWidth: 1,
    borderColor: Theme.colors.forestEvergreen,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontFamily: Theme.fonts.serif,
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.white,
    letterSpacing: 1.6,
  },
  brandTag: {
    fontSize: 8.5,
    fontWeight: "700",
    color: Theme.colors.mintMuted,
    letterSpacing: 1,
  },
  aboutText: {
    fontSize: 12.5,
    lineHeight: 19,
    color: "#B5C4BC",
    maxWidth: 360,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
  },
  badgePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.forestDeep,
    borderWidth: 1,
    borderColor: Theme.colors.forestEvergreen,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
  },
  downloadAppBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    marginTop: 6,
  },
  downloadAppText: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.forestMidnight,
  },
  linksWrap: {
    flex: 2,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 24,
  },
  linksWrapWide: {
    justifyContent: "space-between",
  },
  linkCol: {
    minWidth: 135,
    gap: 8,
  },
  colTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: Theme.colors.white,
    letterSpacing: 1,
    marginBottom: 4,
  },
  linkBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 2,
  },
  linkText: {
    fontSize: 12.5,
    color: "#B5C4BC",
    fontWeight: "500",
  },
  linkTextHighlight: {
    fontSize: 12.5,
    color: Theme.colors.mintFresh,
    fontWeight: "700",
  },
  hubChip: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  hubChipText: {
    fontSize: 9.5,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  contactText: {
    fontSize: 11.5,
    color: "#B5C4BC",
  },
  bottomBar: {
    paddingTop: 18,
    gap: 12,
    alignItems: "center",
  },
  bottomBarWide: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  copyText: {
    fontSize: 11.5,
    color: "#8A9C92",
    textAlign: "center",
  },
  langRow: {
    flexDirection: "row",
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: 999,
    padding: 3,
    gap: 4,
  },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  langBtnActive: {
    backgroundColor: Theme.colors.mintFresh,
  },
  langText: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.mintMuted,
  },
  langTextActive: {
    color: Theme.colors.forestDeep,
  },
});
