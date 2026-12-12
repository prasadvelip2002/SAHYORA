import React, { useEffect, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  CheckCircle2,
  Compass,
  Copy,
  Download,
  Leaf,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  X,
} from "lucide-react-native";
import { Theme } from "../constants/theme";
import { useLanguage } from "../context/LanguageContext";

type BrowserPlatform = "ios" | "android" | "desktop";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function triggerAppDownloadModal() {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.dispatchEvent(new Event("open-sahyora-app-modal"));
  }
}

export function AppDownloadBanner() {
  const { language } = useLanguage();
  const isKn = language === "kn";

  const [showBanner, setShowBanner] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [browserPlatform, setBrowserPlatform] =
    useState<BrowserPlatform>("desktop");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;

    const ua = window.navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) {
      setBrowserPlatform("ios");
    } else if (/android/.test(ua)) {
      setBrowserPlatform("android");
    } else {
      setBrowserPlatform("desktop");
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleOpenModal = () => {
      setShowModal(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("open-sahyora-app-modal", handleOpenModal);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("open-sahyora-app-modal", handleOpenModal);
    };
  }, []);

  if (Platform.OS !== "web") {
    return null;
  }

  const handleInstallPress = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setShowBanner(false);
        }
        setDeferredPrompt(null);
        return;
      } catch {
        setShowModal(true);
        return;
      }
    }
    setShowModal(true);
  };

  const handleCopyUrl = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.origin;
    try {
      await navigator.clipboard?.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <>
      {showBanner && (
        <View style={styles.banner}>
          <View style={styles.bannerInner}>
            <View style={styles.bannerLeft}>
              <View style={styles.appBadge}>
                <Leaf size={17} color={Theme.colors.mintFresh} />
              </View>
              <View style={styles.bannerTextWrap}>
                <View style={styles.bannerTitleRow}>
                  <Text
                    style={[
                      styles.bannerTitle,
                      isKn && { fontFamily: Theme.fonts.kannada, lineHeight: 20 },
                    ]}
                    numberOfLines={1}
                  >
                    {isKn ? "ಕರಾವಳಿಗೋ (KaravaliGo) ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ" : "Download KaravaliGo App"}
                  </Text>
                  <View style={styles.officialTag}>
                    <Text style={styles.officialTagText}>OFFICIAL APP</Text>
                  </View>
                  <Text style={styles.ratingTag}>★ 4.9 · Free</Text>
                </View>
                <Text
                  style={[
                    styles.bannerSub,
                    isKn && { fontFamily: Theme.fonts.kannada, lineHeight: 18 },
                  ]}
                  numberOfLines={1}
                >
                  {isKn
                    ? "ತ್ವರಿತ ಬುಕಿಂಗ್, ಆಫ್‌ಲೈನ್ ಪಶ್ಚಿಮ ಘಟ್ಟದ ನಕ್ಷೆಗಳು ಮತ್ತು ಮೊಬೈಲ್ ಅನುಭವಕ್ಕಾಗಿ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ."
                    : "Install for 1-tap sanctuary booking, offline Western Ghats trail maps & faster mobile access."}
                </Text>
              </View>
            </View>

            <View style={styles.bannerRight}>
              <Pressable onPress={handleInstallPress} style={styles.downloadBtn}>
                <Download size={14} color={Theme.colors.forestMidnight} />
                <Text
                  style={[
                    styles.downloadBtnText,
                    isKn && { fontFamily: Theme.fonts.kannada, lineHeight: 18 },
                  ]}
                >
                  {isKn ? "ಆ್ಯಪ್ ಪಡೆಯಿರಿ" : "Download App"}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setShowBanner(false)}
                style={styles.dismissBtn}
                accessibilityLabel="Dismiss app download banner"
              >
                <X size={16} color="rgba(255,255,255,0.75)" />
              </Pressable>
            </View>
          </View>
        </View>
      )}

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Pressable
              onPress={() => setShowModal(false)}
              style={styles.modalCloseBtn}
            >
              <X size={18} color={Theme.colors.charcoal} />
            </Pressable>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalBody}
            >
              <View style={styles.modalHeader}>
                <View style={styles.modalLogo}>
                  <Leaf size={24} color={Theme.colors.mintFresh} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.modalHeadingRow}>
                    <Text
                      style={[
                        styles.modalTitle,
                        isKn && { fontFamily: Theme.fonts.kannada, fontSize: 18, lineHeight: 26 },
                      ]}
                    >
                      {isKn ? "ಕರಾವಳಿಗೋ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ" : "Install KaravaliGo App"}
                    </Text>
                    <View style={styles.freePill}>
                      <Text style={styles.freePillText}>100% Free</Text>
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.modalSubtitle,
                      isKn && { fontFamily: Theme.fonts.kannada, lineHeight: 19 },
                    ]}
                  >
                    {isKn
                      ? "ನಿಮ್ಮ ಫೋನ್ ಅಥವಾ ಡೆಸ್ಕ್‌ಟಾಪ್ ಮುಖಪುಟಕ್ಕೆ ಸೇರಿಸಿ ತಕ್ಷಣ ಬಳಸಿ."
                      : "Add KaravaliGo to your phone or desktop home screen for instant app-like speed."}
                  </Text>
                </View>
              </View>

              <View style={styles.featureGrid}>
                <View style={styles.featureBox}>
                  <Sparkles size={14} color={Theme.colors.amberGold} />
                  <Text style={styles.featureText}>1-Tap Instant Lock</Text>
                </View>
                <View style={styles.featureBox}>
                  <Compass size={14} color={Theme.colors.forestEvergreen} />
                  <Text style={styles.featureText}>Offline Ghats Maps</Text>
                </View>
                <View style={styles.featureBox}>
                  <ShieldCheck size={14} color={Theme.colors.forestDeep} />
                  <Text style={styles.featureText}>Zero Storage PWA</Text>
                </View>
                <View style={styles.featureBox}>
                  <Star size={14} color={Theme.colors.amberGold} fill={Theme.colors.amberGold} />
                  <Text style={styles.featureText}>Live Expo Go Ready</Text>
                </View>
              </View>

              <View style={styles.platformTabs}>
                {(
                  [
                    { id: "android", label: "Android" },
                    { id: "ios", label: "iPhone / iPad" },
                    { id: "desktop", label: "Desktop Chrome / Edge" },
                  ] as const
                ).map((tab) => {
                  const active = browserPlatform === tab.id;
                  return (
                    <Pressable
                      key={tab.id}
                      onPress={() => setBrowserPlatform(tab.id)}
                      style={[
                        styles.platformTab,
                        active && styles.platformTabActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.platformTabText,
                          active && styles.platformTabTextActive,
                        ]}
                      >
                        {tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {deferredPrompt ? (
                <Pressable onPress={handleInstallPress} style={styles.installPrimaryBtn}>
                  <Download size={16} color={Theme.colors.mintFresh} />
                  <Text style={styles.installPrimaryText}>
                    {isKn ? "ಈಗಲೇ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ" : "Install KaravaliGo App Now (1-Tap)"}
                  </Text>
                </Pressable>
              ) : browserPlatform === "ios" ? (
                <View style={styles.stepsWrap}>
                  <View style={styles.stepRow}>
                    <View style={styles.stepNum}>
                      <Text style={styles.stepNumText}>1</Text>
                    </View>
                    <View style={styles.stepContent}>
                      <Text style={styles.stepTitle}>Tap Share in Safari</Text>
                      <Text style={styles.stepDesc}>
                        Tap the square icon with an upward arrow at the bottom bar of Safari.
                      </Text>
                    </View>
                  </View>
                  <View style={styles.stepRow}>
                    <View style={styles.stepNum}>
                      <Text style={styles.stepNumText}>2</Text>
                    </View>
                    <View style={styles.stepContent}>
                      <Text style={styles.stepTitle}>Select &quot;Add to Home Screen&quot;</Text>
                      <Text style={styles.stepDesc}>
                        Scroll down the share sheet, tap Add to Home Screen, then tap Add.
                      </Text>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.stepsWrap}>
                  <View style={styles.stepRow}>
                    <View style={styles.stepNum}>
                      <Text style={styles.stepNumText}>1</Text>
                    </View>
                    <View style={styles.stepContent}>
                      <Text style={styles.stepTitle}>
                        Open browser menu (⋮) or address bar Install icon
                      </Text>
                      <Text style={styles.stepDesc}>
                        In Chrome or Edge, look at the top-right address bar or open the browser menu.
                      </Text>
                    </View>
                  </View>
                  <View style={styles.stepRow}>
                    <View style={styles.stepNum}>
                      <Text style={styles.stepNumText}>2</Text>
                    </View>
                    <View style={styles.stepContent}>
                      <Text style={styles.stepTitle}>
                        Click &quot;Install KaravaliGo&quot; / &quot;Add to Home screen&quot;
                      </Text>
                      <Text style={styles.stepDesc}>
                        Launches directly as a standalone app with instant offline access.
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              <View style={styles.expoNoteBox}>
                <Smartphone size={15} color={Theme.colors.forestDeep} />
                <Text style={styles.expoNoteText} numberOfLines={2}>
                  Prefer Expo Go on Android/iOS? Open this URL on your phone or scan the Metro QR.
                </Text>
                <Pressable onPress={handleCopyUrl} style={styles.copyLinkBtn}>
                  <Copy size={12} color={Theme.colors.forestDeep} />
                  <Text style={styles.copyLinkText}>
                    {copied ? "Copied" : "Copy URL"}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.modalFooter}>
                <View style={styles.certifiedRow}>
                  <CheckCircle2 size={14} color={Theme.colors.forestEvergreen} />
                  <Text style={styles.certifiedText}>PWA Verified &amp; Secure</Text>
                </View>
                <Pressable
                  onPress={() => setShowModal(false)}
                  style={styles.gotItBtn}
                >
                  <Text style={styles.gotItText}>
                    {isKn ? "ಮುಚ್ಚಿ" : "Got It"}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: Theme.colors.forestMidnight,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(101, 230, 181, 0.35)",
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  bannerInner: {
    maxWidth: 1240,
    width: "100%",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  bannerLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  appBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Theme.colors.forestDeep,
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  bannerTextWrap: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  bannerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
  },
  bannerTitle: {
    fontSize: 13.5,
    fontWeight: "800",
    color: Theme.colors.white,
  },
  officialTag: {
    backgroundColor: "rgba(101, 230, 181, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(101, 230, 181, 0.4)",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 5,
  },
  officialTagText: {
    fontSize: 9,
    fontWeight: "800",
    color: Theme.colors.mintFresh,
    letterSpacing: 0.5,
  },
  ratingTag: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.goldWarm,
  },
  bannerSub: {
    fontSize: 11.5,
    color: "rgba(220, 239, 229, 0.88)",
  },
  bannerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  downloadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
  },
  downloadBtnText: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.forestMidnight,
  },
  dismissBtn: {
    padding: 5,
    borderRadius: 999,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(8, 22, 16, 0.72)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxWidth: 460,
    maxHeight: "88%",
    backgroundColor: Theme.colors.warmIvory,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Theme.colors.white,
    padding: 22,
    position: "relative",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
  modalCloseBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    zIndex: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(23, 61, 50, 0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalBody: {
    gap: 16,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingRight: 28,
  },
  modalLogo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Theme.colors.forestDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  modalHeadingRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  modalTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 21,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  freePill: {
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  freePillText: {
    fontSize: 10,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  modalSubtitle: {
    fontSize: 12.5,
    color: Theme.colors.slateMuted,
    marginTop: 2,
  },
  featureGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    backgroundColor: Theme.colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 12,
  },
  featureBox: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  featureText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  platformTabs: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  platformTab: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  platformTabActive: {
    backgroundColor: Theme.colors.forestDeep,
    borderColor: Theme.colors.forestDeep,
  },
  platformTabText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
  },
  platformTabTextActive: {
    color: Theme.colors.white,
  },
  installPrimaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  installPrimaryText: {
    color: Theme.colors.white,
    fontSize: 13,
    fontWeight: "800",
  },
  stepsWrap: {
    gap: 10,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: Theme.colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 12,
  },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: Theme.colors.mutedSage,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumText: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  stepContent: {
    flex: 1,
    gap: 2,
  },
  stepTitle: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  stepDesc: {
    fontSize: 11.5,
    lineHeight: 16,
    color: Theme.colors.slateMuted,
  },
  expoNoteBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Theme.colors.mutedSage,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 10,
  },
  expoNoteText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 15,
    color: Theme.colors.forestDeep,
    fontWeight: "600",
  },
  copyLinkBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.white,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  copyLinkText: {
    fontSize: 11,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  modalFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sageBorder,
    paddingTop: 12,
  },
  certifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  certifiedText: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  gotItBtn: {
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  gotItText: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
});
