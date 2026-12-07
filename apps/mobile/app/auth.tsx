import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { CheckCircle2, Leaf, ShieldCheck } from "lucide-react-native";
import Svg, { Path } from "react-native-svg";
import { Theme } from "../src/constants/theme";
import { useAuth } from "../src/context/AuthContext";
import { useLanguage } from "../src/context/LanguageContext";

WebBrowser.maybeCompleteAuthSession();

function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
      />
      <Path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <Path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <Path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </Svg>
  );
}

export default function AuthScreen() {
  const router = useRouter();
  const { user, loginWithGoogle } = useAuth();
  const { language, t } = useLanguage();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/(tabs)");
      }
    }
  }, [user, router]);

  const isKn = language === "kn";

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setSubmitting(true);
    try {
      await loginWithGoogle(language);
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/(tabs)");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Could not sign in with Google. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const highlights = isKn
    ? [
        "ನಿಮ್ಮ ಬುಕಿಂಗ್‌ಗಳು ಮತ್ತು ಟ್ರಾವೆಲ್ ವೋಚರ್‌ಗಳನ್ನು ತಕ್ಷಣ ಸಿಂಕ್ ಮಾಡಿ",
        "ನೆಚ್ಚಿನ ವಾಸ್ತವ್ಯಗಳನ್ನು ಸೇವ್ ಮಾಡಿ ಮತ್ತು ಹೋಸ್ಟ್‌ಗಳೊಂದಿಗೆ ಚಾಟ್ ಮಾಡಿ",
        "ಪಾಸ್‌ವರ್ಡ್ ಇಲ್ಲದೆ ಸುರಕ್ಷಿತ ಒಂದೇ-ಟ್ಯಾಪ್ Google ಲಾಗಿನ್",
      ]
    : [
        "Sync your bookings and digital travel vouchers",
        "Save favorite sanctuaries and message hosts directly",
        "One-tap Google verification with no password to remember",
      ];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.brandHeader}>
          <View style={styles.logoBadge}>
            <Leaf size={26} color={Theme.colors.mintFresh} />
          </View>
          <Text style={styles.brandTitle}>SAHYORA</Text>
          <Text style={styles.brandSub}>{t.auth.googleSubtitle}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.auth.welcomeBack}</Text>
          <Text style={styles.cardDesc}>{t.auth.googleHelper}</Text>

          <View style={styles.highlights}>
            {highlights.map((item, idx) => (
              <View key={idx} style={styles.highlightRow}>
                <CheckCircle2 size={16} color={Theme.colors.forestEvergreen} />
                <Text style={styles.highlightText}>{item}</Text>
              </View>
            ))}
          </View>

          {errorMessage && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          <Pressable
            accessibilityRole="button"
            onPress={handleGoogleSignIn}
            disabled={submitting}
            style={({ pressed }) => [
              styles.googleBtn,
              pressed && !submitting && styles.googleBtnPressed,
              submitting && { opacity: 0.75 },
            ]}
          >
            {submitting ? (
              <View style={styles.btnInner}>
                <ActivityIndicator color={Theme.colors.forestDeep} />
                <Text style={styles.googleBtnText}>{t.auth.signingInWithGoogle}</Text>
              </View>
            ) : (
              <View style={styles.btnInner}>
                <GoogleLogo size={20} />
                <Text style={styles.googleBtnText}>{t.auth.continueWithGoogle}</Text>
              </View>
            )}
          </Pressable>

          <View style={styles.securityNote}>
            <ShieldCheck size={14} color={Theme.colors.slateMuted} />
            <Text style={styles.securityText}>
              {isKn
                ? "Google OAuth 2.0 ಮೂಲಕ ಸುರಕ್ಷಿತವಾಗಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ"
                : "Secured via Google OAuth 2.0 verification"}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)"))}
          style={styles.guestBtn}
        >
          <Text style={styles.guestBtnText}>
            {isKn ? "ಅತಿಥಿಯಾಗಿ ಮುಂದುವರಿಸಿ" : "Continue browsing as guest"}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
  },
  scroll: {
    padding: 20,
    paddingBottom: 40,
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    flexGrow: 1,
    justifyContent: "center",
  },
  brandHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: Theme.colors.forestDeep,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
    letterSpacing: 1.4,
  },
  brandSub: {
    fontSize: 13.5,
    color: Theme.colors.slateMuted,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },
  card: {
    backgroundColor: Theme.colors.white,
    padding: 22,
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    shadowColor: Theme.colors.forestDark,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  cardDesc: {
    fontSize: 13,
    color: Theme.colors.slateMuted,
    marginTop: 6,
    lineHeight: 19,
  },
  highlights: {
    marginTop: 18,
    gap: 10,
    backgroundColor: Theme.colors.mutedSage,
    padding: 14,
    borderRadius: Theme.radius.md,
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  highlightText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: "600",
    color: Theme.colors.forestDeep,
    lineHeight: 18,
  },
  errorBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.dangerBg,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: Theme.colors.danger,
    lineHeight: 18,
  },
  googleBtn: {
    marginTop: 20,
    backgroundColor: Theme.colors.white,
    borderWidth: 1.5,
    borderColor: Theme.colors.forestDeep,
    borderRadius: Theme.radius.md,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Theme.colors.forestDark,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 1,
  },
  googleBtnPressed: {
    backgroundColor: Theme.colors.sandLight,
  },
  btnInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  googleBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  securityNote: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  securityText: {
    fontSize: 11.5,
    color: Theme.colors.slateMuted,
    fontWeight: "600",
  },
  guestBtn: {
    marginTop: 18,
    alignItems: "center",
    paddingVertical: 10,
  },
  guestBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
  },
});
