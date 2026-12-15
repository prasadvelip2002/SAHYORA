import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Check, Eye, EyeOff, X } from "lucide-react-native";
import Svg, { Path } from "react-native-svg";
import { Theme } from "../src/constants/theme";
import { useAuth } from "../src/context/AuthContext";
import { useLanguage } from "../src/context/LanguageContext";
import {
  forgotPasswordApi,
  registerUser,
  resetPasswordApi,
  sendSignupOtpApi,
  warmUpBackend,
} from "../src/lib/api";
import {
  clearFirebasePhoneSession,
  confirmFirebasePhoneOtp,
  isWebFirebasePhoneSupported,
  sendFirebasePhoneOtp,
} from "../src/lib/firebase";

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
  const { user, login, loginWithGoogle } = useAuth();
  const { language, t } = useLanguage();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Forgot Password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resetNewPass, setResetNewPass] = useState("");
  const [showResetPass, setShowResetPass] = useState(false);
  const [resetCodeSent, setResetCodeSent] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetStatus, setResetStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [signupOtpStep, setSignupOtpStep] = useState(false);
  const [signupOtpChannel, setSignupOtpChannel] = useState<"firebase" | "email">("firebase");
  const [signupOtpCode, setSignupOtpCode] = useState("");
  const [signupOtpInfo, setSignupOtpInfo] = useState<string | null>(null);
  const [firebaseFallbackOffered, setFirebaseFallbackOffered] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const hasNavigatedRef = useRef(false);

  const isKn = language === "kn";

  useEffect(() => {
    warmUpBackend();
    return () => {
      clearFirebasePhoneSession();
    };
  }, []);

  const passwordChecks = [
    {
      key: "len",
      label: isKn ? "ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು" : "8+ characters",
      passed: password.length >= 8,
    },
    {
      key: "upper",
      label: isKn ? "ದೊಡ್ಡ ಅಕ್ಷರ (A-Z)" : "Uppercase (A-Z)",
      passed: /[A-Z]/.test(password),
    },
    {
      key: "lower",
      label: isKn ? "ಸಣ್ಣ ಅಕ್ಷರ (a-z)" : "Lowercase (a-z)",
      passed: /[a-z]/.test(password),
    },
    {
      key: "num",
      label: isKn ? "ಸಂಖ್ಯೆ (0-9)" : "Number (0-9)",
      passed: /[0-9]/.test(password),
    },
    {
      key: "sym",
      label: isKn ? "ವಿಶೇಷ ಚಿಹ್ನೆ (!@#...)" : "Special (!@#$...)",
      passed: /[^A-Za-z0-9]/.test(password),
    },
  ];
  const passedCount = passwordChecks.filter((c) => c.passed).length;
  const isStrongPassword = passedCount === passwordChecks.length;

  useEffect(() => {
    if (user && !hasNavigatedRef.current) {
      hasNavigatedRef.current = true;
      const isAdmin =
        user.role === "PlatformAdmin" || (user.role as string) === "Admin";
      const isOwner =
        user.role === "OrgMember" || (user.memberships && user.memberships.length > 0);
      router.replace(isAdmin ? "/admin" : isOwner ? "/owner" : "/(tabs)");
    }
  }, [user, router]);

  const sendSignupViaEmailFallback = async () => {
    setErrorMessage(null);
    setFirebaseFallbackOffered(false);
    setSubmitting(true);
    try {
      const otpRes = await sendSignupOtpApi({
        email: email.trim(),
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
      });
      setSignupOtpChannel("email");
      setSignupOtpStep(true);
      setSignupOtpCode("");
      setSignupOtpInfo(otpRes.message);
    } catch (err: any) {
      setErrorMessage(err?.message || "Could not send verification OTP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setFirebaseFallbackOffered(false);

    if (!email.trim() || !password.trim()) {
      setErrorMessage(
        isKn ? "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ." : "Please enter your email and password."
      );
      return;
    }

    if (mode === "register") {
      if (!fullName.trim()) {
        setErrorMessage(
          isKn ? "ಖಾತೆ ತೆರೆಯಲು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ." : "Please enter your full name to sign up."
        );
        return;
      }

      const phoneDigits = phoneNumber.replace(/\D/g, "");
      if (phoneDigits.length < 10 || phoneDigits.length > 15) {
        setErrorMessage(
          isKn
            ? "ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 10 ಅಂಕಿಯ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ."
            : "Please enter a valid 10-digit phone number."
        );
        return;
      }

      if (!isStrongPassword) {
        setErrorMessage(
          isKn
            ? "ದಯವಿಟ್ಟು ಬಲವಾದ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ (ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು, ದೊಡ್ಡ ಅಕ್ಷರ, ಸಣ್ಣ ಅಕ್ಷರ, ಸಂಖ್ಯೆ ಮತ್ತು ವಿಶೇಷ ಚಿಹ್ನೆ)."
            : "Please use a strong password (8+ chars with uppercase, lowercase, number, and special character)."
        );
        return;
      }

      if (!signupOtpStep) {
        setSubmitting(true);
        try {
          if (isWebFirebasePhoneSupported()) {
            const fbRes = await sendFirebasePhoneOtp(phoneNumber.trim());
            setSignupOtpChannel("firebase");
            setSignupOtpStep(true);
            setSignupOtpCode("");
            setSignupOtpInfo(
              isKn
                ? `${fbRes.maskedPhone} ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ 6-ಅಂಕಿಯ SMS OTP ಕಳುಹಿಸಲಾಗಿದೆ.`
                : `A 6-digit SMS OTP has been sent to ${fbRes.maskedPhone} via Firebase.`
            );
            return;
          }

          const otpRes = await sendSignupOtpApi({
            email: email.trim(),
            fullName: fullName.trim(),
            phoneNumber: phoneNumber.trim(),
          });
          setSignupOtpChannel("email");
          setSignupOtpStep(true);
          setSignupOtpCode("");
          setSignupOtpInfo(otpRes.message);
          return;
        } catch (err: any) {
          const msg = String(err?.message || "");
          setErrorMessage(msg || "Could not send SMS verification OTP.");
          if (isWebFirebasePhoneSupported()) {
            setFirebaseFallbackOffered(true);
          }
          return;
        } finally {
          setSubmitting(false);
        }
      } else if (signupOtpCode.trim().length < 6) {
        setErrorMessage(
          isKn
            ? "ನಿಮ್ಮ ಮೊಬೈಲ್‌ಗೆ ಬಂದ 6-ಅಂಕಿಯ OTP ಅನ್ನು ನಮೂದಿಸಿ."
            : "Please enter the 6-digit verification OTP."
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email.trim(), password);
      } else {
        let firebaseIdToken: string | undefined;
        let otpCode: string | undefined;

        if (signupOtpChannel === "firebase") {
          firebaseIdToken = await confirmFirebasePhoneOtp(signupOtpCode.trim());
        } else {
          otpCode = signupOtpCode.trim();
        }

        await registerUser(
          {
            email: email.trim(),
            password,
            fullName: fullName.trim(),
            phoneNumber: phoneNumber.trim(),
            role: "Customer",
            preferredLanguage: language,
            otpCode,
            firebaseIdToken,
          },
          false
        );
        setSignupOtpStep(false);
        setSignupOtpCode("");
        setSignupOtpInfo(null);
        setFirebaseFallbackOffered(false);
        setPassword("");
        setMode("login");
        setSuccessMessage(
          isKn
            ? "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಪರಿಶೀಲಿಸಲಾಗಿದೆ ಮತ್ತು ಖಾತೆ ರಚಿಸಲಾಗಿದೆ! ದಯವಿಟ್ಟು ಕೆಳಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ."
            : "Mobile verified & account created! You can now sign in with your email and password."
        );
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Could not sign in. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendSignupOtp = async () => {
    setErrorMessage(null);
    setSubmitting(true);
    try {
      if (signupOtpChannel === "firebase" && isWebFirebasePhoneSupported()) {
        const fbRes = await sendFirebasePhoneOtp(phoneNumber.trim());
        setSignupOtpInfo(
          isKn
            ? `${fbRes.maskedPhone} ಸಂಖ್ಯೆಗೆ ಹೊಸ SMS OTP ಕಳುಹಿಸಲಾಗಿದೆ.`
            : `A new 6-digit SMS OTP has been sent to ${fbRes.maskedPhone}.`
        );
      } else {
        const otpRes = await sendSignupOtpApi({
          email: email.trim(),
          fullName: fullName.trim(),
          phoneNumber: phoneNumber.trim(),
        });
        setSignupOtpInfo(otpRes.message);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Could not resend OTP right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setGoogleLoading(true);
    try {
      await loginWithGoogle(language);
    } catch (err: any) {
      setErrorMessage(err?.message || "Could not sign in with Google. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const toggleMode = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setFirebaseFallbackOffered(false);
    clearFirebasePhoneSession();
    setSignupOtpStep(false);
    setSignupOtpCode("");
    setSignupOtpInfo(null);
    setMode((prev) => (prev === "login" ? "register" : "login"));
  };

  const busy = submitting || googleLoading;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.brandHeader}>
          <Image
            source={require("../assets/images/karavaligo-logo.png")}
            style={styles.logoBadgeImg}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.brandTitle}>KaravaliGo</Text>
            <Text style={styles.brandTag}>WESTERN GHATS SANCTUARIES</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>
            {mode === "login"
              ? isKn
                ? "ಈಗಾಗಲೇ ನೋಂದಾಯಿತ ಬಳಕೆದಾರರ ಸೈನ್ ಇನ್"
                : "Sign In Already Registered User"
              : isKn
                ? "ಹೊಸ KaravaliGo ಖಾತೆ ರಚಿಸಿ"
                : "Create KaravaliGo Account"}
          </Text>
          {mode === "register" && signupOtpStep && (
            <View style={styles.otpVerifyBox}>
              <Text style={styles.otpVerifyTitle}>
                {isKn ? "6-ಅಂಕಿಯ ಮೊಬೈಲ್ / ಇಮೇಲ್ OTP ಪರಿಶೀಲಿಸಿ *" : "Verify 6-Digit Mobile / Email OTP *"}
              </Text>
              {signupOtpInfo ? (
                <Text style={styles.otpVerifyInfo}>{signupOtpInfo}</Text>
              ) : null}
              <TextInput
                value={signupOtpCode}
                onChangeText={setSignupOtpCode}
                placeholder={isKn ? "6-ಅಂಕಿಯ OTP ನಮೂದಿಸಿ" : "Enter 6-digit OTP"}
                keyboardType="number-pad"
                maxLength={6}
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
                editable={!busy}
              />
              <View style={styles.otpActionsRow}>
                <Pressable onPress={() => void handleResendSignupOtp()} disabled={busy}>
                  <Text style={styles.otpActionLink}>
                    {isKn ? "OTP ಮರುಕಳುಹಿಸಿ" : "Resend OTP"}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    clearFirebasePhoneSession();
                    setSignupOtpStep(false);
                    setSignupOtpCode("");
                    setErrorMessage(null);
                  }}
                  disabled={busy}
                >
                  <Text style={styles.otpActionLink}>
                    {isKn ? "ವಿವರಗಳನ್ನು ಬದಲಿಸಿ" : "Edit Details"}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          {mode === "login" && (
            <Text style={{ fontSize: 12, color: Theme.colors.slateMuted, marginBottom: 12, lineHeight: 17 }}>
              {isKn
                ? "ಪ್ರವಾಸಿಗರು, ರೆಸಾರ್ಟ್ ಮಾಲೀಕರು ಮತ್ತು ಸೂಪರ್ ಅಡ್ಮಿನ್‌ಗಾಗಿ ಒಂದೇ ಲಾಗಿನ್ — ನಿಮ್ಮ ಪೋರ್ಟಲ್ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ತೆರೆಯುತ್ತದೆ."
                : "Unified login for Travelers, Resort Owners, and Super Admin — your portal opens automatically."}
            </Text>
          )}

          {mode === "register" && (
            <>
              <Text style={styles.label}>{isKn ? "ಪೂರ್ಣ ಹೆಸರು *" : "Full Name *"}</Text>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder={isKn ? "ಉದಾ: ಅದಿತಿ ರಾವ್" : "e.g., Aditi Rao"}
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
                editable={!busy}
              />

              <Text style={styles.label}>
                {isKn ? "ಫೋನ್ ಸಂಖ್ಯೆ *" : "Phone Number *"}
              </Text>
              <TextInput
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="+91 98765 43210"
                keyboardType="phone-pad"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
                editable={!busy && !signupOtpStep}
              />
            </>
          )}

          <Text style={styles.label}>{isKn ? "ಇಮೇಲ್ ನಮೂದಿಸಿ *" : "Enter Email *"}</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            placeholderTextColor={Theme.colors.slateMuted}
            style={styles.input}
            editable={!busy}
          />

          <Text style={styles.label}>{isKn ? "ಪಾಸ್‌ವರ್ಡ್ *" : "Password *"}</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder={isKn ? "ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ" : "Enter password"}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.passwordInput}
              editable={!busy}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showPassword ? "Hide password" : "Show password"}
              onPress={() => setShowPassword((prev) => !prev)}
              style={styles.eyeBtn}
              hitSlop={8}
            >
              {showPassword ? (
                <Eye size={19} color={Theme.colors.slateMuted} />
              ) : (
                <EyeOff size={19} color={Theme.colors.slateMuted} />
              )}
            </Pressable>
          </View>

          {mode === "register" && (
            <View style={styles.strengthWrap}>
              <View style={styles.strengthHeader}>
                <Text style={styles.strengthTitle}>
                  {isKn ? "ಪಾಸ್‌ವರ್ಡ್ ಬಲ:" : "Password Strength:"}
                </Text>
                <Text
                  style={[
                    styles.strengthLabel,
                    {
                      color:
                        passedCount <= 2
                          ? Theme.colors.danger
                          : passedCount < 5
                            ? Theme.colors.warning
                            : Theme.colors.success,
                    },
                  ]}
                >
                  {isStrongPassword
                    ? isKn
                      ? "ಬಲವಾಗಿದೆ"
                      : "Strong"
                    : passedCount >= 3
                      ? isKn
                        ? "ಮಧ್ಯಮ"
                        : "Medium"
                      : isKn
                        ? "ದುರ್ಬಲ"
                        : "Weak"}
                </Text>
              </View>
              <View style={styles.strengthBars}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <View
                    key={n}
                    style={[
                      styles.strengthBar,
                      passedCount >= n && {
                        backgroundColor: isStrongPassword
                          ? Theme.colors.success
                          : passedCount >= 3
                            ? Theme.colors.amberGold
                            : Theme.colors.danger,
                      },
                    ]}
                  />
                ))}
              </View>
              <View style={styles.checksGrid}>
                {passwordChecks.map((rule) => (
                  <View key={rule.key} style={styles.checkItem}>
                    <View
                      style={[
                        styles.checkDot,
                        rule.passed && styles.checkDotPassed,
                      ]}
                    >
                      {rule.passed ? <Check size={10} color={Theme.colors.white} /> : null}
                    </View>
                    <Text
                      style={[
                        styles.checkText,
                        rule.passed && styles.checkTextPassed,
                      ]}
                    >
                      {rule.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {mode === "register" && signupOtpStep && (
            <View style={styles.otpVerifyBox}>
              <Text style={styles.otpVerifyTitle}>
                {isKn ? "6-ಅಂಕಿಯ ಮೊಬೈಲ್ / ಇಮೇಲ್ OTP ಪರಿಶೀಲಿಸಿ *" : "Verify 6-Digit Mobile / Email OTP *"}
              </Text>
              {signupOtpInfo ? (
                <Text style={styles.otpVerifyInfo}>{signupOtpInfo}</Text>
              ) : null}
              <TextInput
                value={signupOtpCode}
                onChangeText={setSignupOtpCode}
                placeholder={isKn ? "6-ಅಂಕಿಯ OTP ನಮೂದಿಸಿ" : "Enter 6-digit OTP"}
                keyboardType="number-pad"
                maxLength={6}
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
                editable={!busy}
              />
              <View style={styles.otpActionsRow}>
                <Pressable onPress={() => void handleResendSignupOtp()} disabled={busy}>
                  <Text style={styles.otpActionLink}>
                    {isKn ? "OTP ಮರುಕಳುಹಿಸಿ" : "Resend OTP"}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    clearFirebasePhoneSession();
                    setSignupOtpStep(false);
                    setSignupOtpCode("");
                    setErrorMessage(null);
                  }}
                  disabled={busy}
                >
                  <Text style={styles.otpActionLink}>
                    {isKn ? "ವಿವರಗಳನ್ನು ಬದಲಿಸಿ" : "Edit Details"}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          {mode === "login" && (
            <Pressable
              onPress={() => {
                setResetEmail(email.trim());
                setResetCode("");
                setResetNewPass("");
                setResetCodeSent(false);
                setResetStatus(null);
                setForgotOpen(true);
              }}
              style={styles.forgotRow}
            >
              <Text style={styles.forgotLink}>
                {isKn ? "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿದ್ದೀರಾ?" : "Forgot Password?"}
              </Text>
            </Pressable>
          )}

          <Text style={styles.termsText}>
            {isKn
              ? "ಮುಂದುವರಿಯುವ ಮೂಲಕ, ನೀವು KaravaliGo ನಿಯಮಗಳು ಮತ್ತು ಗೌಪ್ಯತಾ ನೀತಿಯನ್ನು ಒಪ್ಪುತ್ತೀರಿ."
              : "By continuing, you agree to the KaravaliGo Terms & Conditions and Privacy Policy."}
          </Text>

          {successMessage && (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: "#E5F4EC", borderColor: "#A7DFC1" },
              ]}
            >
              <Text style={[styles.errorText, { color: Theme.colors.forestDeep }]}>
                {successMessage}
              </Text>
            </View>
          )}

          {errorMessage && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
              {firebaseFallbackOffered && mode === "register" && (
                <Pressable
                  onPress={() => void sendSignupViaEmailFallback()}
                  disabled={busy}
                  style={{ marginTop: 8 }}
                >
                  <Text style={styles.otpActionLink}>
                    {isKn ? "ಬದಲಿಗೆ ಇಮೇಲ್‌ಗೆ OTP ಕಳುಹಿಸಿ →" : "Send OTP via Email instead →"}
                  </Text>
                </Pressable>
              )}
            </View>
          )}

          <Pressable
            accessibilityRole="button"
            onPress={handleSubmit}
            disabled={busy}
            style={({ pressed }) => [
              styles.loginBtn,
              pressed && !busy && styles.loginBtnPressed,
              busy && { opacity: 0.75 },
            ]}
          >
            {submitting ? (
              <ActivityIndicator color={Theme.colors.white} />
            ) : (
              <Text style={styles.loginBtnText}>
                {mode === "login"
                  ? isKn
                    ? "ಲಾಗಿನ್"
                    : "Login"
                  : signupOtpStep
                    ? isKn
                      ? "OTP ಪರಿಶೀಲಿಸಿ & ಖಾತೆ ರಚಿಸಿ"
                      : "Verify OTP & Create Account"
                    : isKn
                      ? "OTP ಕಳುಹಿಸಿ & ಸೈನ್ ಅಪ್"
                      : "Send OTP & Sign Up"}
              </Text>
            )}
          </Pressable>

          <View style={styles.switchRow}>
            <Text style={styles.switchPrompt}>
              {mode === "login"
                ? isKn
                  ? "ಸದಸ್ಯರಲ್ಲವೇ? "
                  : "Not a Member? "
                : isKn
                  ? "ಈಗಾಗಲೇ ಸದಸ್ಯರೇ? "
                  : "Already a Member? "}
            </Text>
            <Pressable onPress={toggleMode} disabled={busy}>
              <Text style={styles.switchLink}>
                {mode === "login"
                  ? isKn
                    ? "ಸೈನ್ ಅಪ್"
                    : "Sign Up"
                  : isKn
                    ? "ಲಾಗಿನ್"
                    : "Sign In"}
              </Text>
            </Pressable>
          </View>

          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>{isKn ? "ಅಥವಾ" : "OR"}</Text>
            <View style={styles.orLine} />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleGoogleSignIn}
            disabled={busy}
            style={({ pressed }) => [
              styles.googleBtn,
              pressed && !busy && styles.googleBtnPressed,
              busy && { opacity: 0.75 },
            ]}
          >
            {googleLoading ? (
              <View style={styles.googleInner}>
                <ActivityIndicator color={Theme.colors.forestDeep} />
                <Text style={styles.googleBtnText}>{t.auth.signingInWithGoogle}</Text>
              </View>
            ) : (
              <View style={styles.googleInner}>
                <GoogleLogo size={20} />
                <Text style={styles.googleBtnText}>
                  {isKn ? "Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ" : "Sign in with Google"}
                </Text>
              </View>
            )}
          </Pressable>

          <Text style={styles.partnerNote}>
            {isKn
              ? "ರೆಸಾರ್ಟ್ ಮಾಲೀಕರೇ? ವಂಚನೆ ತಡೆಯಲು ಮಾಲೀಕರ ಖಾತೆಗಳನ್ನು ಪರಿಶೀಲನೆಯ ನಂತರ KaravaliGo ಅಡ್ಮಿನ್ ನೀಡುತ್ತಾರೆ."
              : "Resort Owner? To prevent fake listings, owner logins are issued by KaravaliGo Admin after property verification."}
          </Text>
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

      {/* Forgot Password Modal */}
      <Modal
        visible={forgotOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setForgotOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isKn ? "ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ" : "Reset Your Password"}
              </Text>
              <Pressable onPress={() => setForgotOpen(false)} style={styles.modalCloseBtn}>
                <X size={18} color={Theme.colors.forestDeep} />
              </Pressable>
            </View>
            <Text style={styles.modalSub}>
              {isKn
                ? "ನಿಮ್ಮ ನೋಂದಾಯಿತ ಇಮೇಲ್ ನಮೂದಿಸಿ, 6-ಅಂಕಿಯ ಪರಿಶೀಲನಾ ಕೋಡ್ ಪಡೆಯಿರಿ."
                : "Enter your registered email to request a 6-digit verification code (also logged in Super Admin if email SMTP is not set up)."}
            </Text>

            <Text style={styles.label}>{isKn ? "ಇಮೇಲ್ *" : "Registered Email *"}</Text>
            <TextInput
              value={resetEmail}
              onChangeText={setResetEmail}
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.input}
            />

            {!resetCodeSent ? (
              <Pressable
                disabled={resetBusy}
                onPress={async () => {
                  if (!resetEmail.trim()) {
                    setResetStatus({ ok: false, text: "Please enter your email address." });
                    return;
                  }
                  setResetBusy(true);
                  setResetStatus(null);
                  try {
                    const res = await forgotPasswordApi(resetEmail);
                    setResetCodeSent(true);
                    setResetStatus({ ok: true, text: res.message });
                  } catch (err: any) {
                    setResetStatus({ ok: false, text: err?.message || "Could not send reset code." });
                  } finally {
                    setResetBusy(false);
                  }
                }}
                style={[styles.loginBtn, { marginTop: 14 }, resetBusy && { opacity: 0.7 }]}
              >
                <Text style={styles.loginBtnText}>
                  {resetBusy ? "Sending..." : "Send Verification Code"}
                </Text>
              </Pressable>
            ) : (
              <>
                <Text style={styles.label}>
                  {isKn ? "6-ಅಂಕಿಯ ಪರಿಶೀಲನಾ ಕೋಡ್ *" : "6-Digit Verification Code *"}
                </Text>
                <TextInput
                  value={resetCode}
                  onChangeText={setResetCode}
                  placeholder={isKn ? "6-ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ" : "Enter 6-digit code"}
                  keyboardType="number-pad"
                  maxLength={6}
                  placeholderTextColor={Theme.colors.slateMuted}
                  style={styles.input}
                />

                <Pressable
                  disabled={resetBusy}
                  onPress={async () => {
                    if (!resetEmail.trim()) return;
                    setResetBusy(true);
                    setResetStatus(null);
                    try {
                      const res = await forgotPasswordApi(resetEmail);
                      setResetStatus({ ok: true, text: res.message });
                    } catch (err: any) {
                      setResetStatus({ ok: false, text: err?.message || "Could not resend code." });
                    } finally {
                      setResetBusy(false);
                    }
                  }}
                  style={{ alignSelf: "flex-end", marginTop: 6 }}
                >
                  <Text style={styles.otpActionLink}>
                    {isKn ? "ಕೋಡ್ ಮರುಕಳುಹಿಸಿ" : "Resend Code"}
                  </Text>
                </Pressable>

                <Text style={styles.label}>
                  {isKn ? "ಹೊಸ ಬಲವಾದ ಪಾಸ್‌ವರ್ಡ್ *" : "New Strong Password *"}
                </Text>
                <View style={styles.passwordWrap}>
                  <TextInput
                    value={resetNewPass}
                    onChangeText={setResetNewPass}
                    placeholder="8+ chars (A-z, 0-9, !@#)"
                    secureTextEntry={!showResetPass}
                    autoCapitalize="none"
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={styles.passwordInput}
                  />
                  <Pressable onPress={() => setShowResetPass((v) => !v)} style={styles.eyeBtn}>
                    {showResetPass ? (
                      <Eye size={18} color={Theme.colors.slateMuted} />
                    ) : (
                      <EyeOff size={18} color={Theme.colors.slateMuted} />
                    )}
                  </Pressable>
                </View>

                <Pressable
                  disabled={resetBusy}
                  onPress={async () => {
                    if (!resetCode.trim() || !resetNewPass) {
                      setResetStatus({ ok: false, text: "Enter the verification code and a new strong password." });
                      return;
                    }
                    setResetBusy(true);
                    setResetStatus(null);
                    try {
                      const res = await resetPasswordApi({
                        email: resetEmail,
                        code: resetCode,
                        newPassword: resetNewPass,
                      });
                      setEmail(resetEmail.trim());
                      setPassword("");
                      setResetStatus({ ok: true, text: res.message });
                      setTimeout(() => setForgotOpen(false), 1200);
                    } catch (err: any) {
                      setResetStatus({ ok: false, text: err?.message || "Could not reset password." });
                    } finally {
                      setResetBusy(false);
                    }
                  }}
                  style={[styles.loginBtn, { marginTop: 14 }, resetBusy && { opacity: 0.7 }]}
                >
                  <Text style={styles.loginBtnText}>
                    {resetBusy ? "Updating..." : "Update Password"}
                  </Text>
                </Pressable>
              </>
            )}

            {resetStatus && (
              <View
                style={[
                  styles.errorBox,
                  resetStatus.ok && { backgroundColor: "#E5F4EC", borderColor: "#A7DFC1" },
                ]}
              >
                <Text
                  style={[
                    styles.errorText,
                    resetStatus.ok && { color: Theme.colors.forestDeep },
                  ]}
                >
                  {resetStatus.text}
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginBottom: 20,
  },
  logoBadgeImg: {
    width: 50,
    height: 50,
    borderRadius: 13,
  },
  brandTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 22,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
    letterSpacing: 1.8,
  },
  otpVerifyBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  otpVerifyTitle: {
    fontSize: 12.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
    marginBottom: 4,
  },
  otpVerifyInfo: {
    fontSize: 11.5,
    lineHeight: 16,
    color: Theme.colors.forestEvergreen,
    marginBottom: 8,
  },
  otpActionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  otpActionLink: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  brandTag: {
    fontSize: 9,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
    letterSpacing: 1.1,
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
  heading: {
    fontFamily: Theme.fonts.serif,
    fontSize: 22,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
    marginBottom: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.charcoal,
    marginTop: 14,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Theme.colors.charcoal,
  },
  passwordWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.sm,
    paddingRight: 10,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Theme.colors.charcoal,
  },
  eyeBtn: {
    padding: 6,
  },
  strengthWrap: {
    marginTop: 10,
    backgroundColor: Theme.colors.sandLight,
    borderRadius: Theme.radius.sm,
    padding: 10,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    gap: 8,
  },
  strengthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  strengthTitle: {
    fontSize: 11.5,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  strengthLabel: {
    fontSize: 11.5,
    fontWeight: "800",
  },
  strengthBars: {
    flexDirection: "row",
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: Theme.colors.sageBorder,
  },
  checksGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  checkItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minWidth: "46%",
  },
  checkDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: Theme.colors.slateMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  checkDotPassed: {
    backgroundColor: Theme.colors.success,
    borderColor: Theme.colors.success,
  },
  checkText: {
    fontSize: 11,
    color: Theme.colors.slateMuted,
    fontWeight: "600",
  },
  checkTextPassed: {
    color: Theme.colors.forestDeep,
    fontWeight: "700",
  },
  termsText: {
    fontSize: 12,
    color: Theme.colors.slateMuted,
    lineHeight: 17,
    marginTop: 12,
  },
  errorBox: {
    marginTop: 14,
    padding: 12,
    borderRadius: Theme.radius.sm,
    backgroundColor: Theme.colors.dangerBg,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: Theme.colors.danger,
    lineHeight: 18,
  },
  loginBtn: {
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: Theme.radius.sm,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
  },
  loginBtnPressed: {
    backgroundColor: Theme.colors.forestEvergreen,
  },
  loginBtnText: {
    fontSize: 15.5,
    fontWeight: "800",
    color: Theme.colors.white,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  switchPrompt: {
    fontSize: 13.5,
    color: Theme.colors.charcoal,
  },
  switchLink: {
    fontSize: 13.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
    textDecorationLine: "underline",
  },
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 18,
    gap: 10,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: Theme.colors.sageBorder,
  },
  orText: {
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.forestEvergreen,
    letterSpacing: 0.8,
  },
  googleBtn: {
    alignSelf: "center",
    width: "100%",
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.sm,
    paddingVertical: 13,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Theme.colors.forestDark,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  googleBtnPressed: {
    backgroundColor: Theme.colors.sandLight,
  },
  googleInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  googleBtnText: {
    fontSize: 14.5,
    fontWeight: "700",
    color: Theme.colors.charcoal,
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
  forgotRow: {
    alignSelf: "flex-end",
    marginTop: 8,
    paddingVertical: 2,
  },
  forgotLink: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
    textDecorationLine: "underline",
  },
  partnerNote: {
    marginTop: 14,
    fontSize: 11.5,
    lineHeight: 16,
    color: Theme.colors.slateMuted,
    textAlign: "center",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(10, 27, 20, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  modalTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: 999,
    backgroundColor: Theme.colors.mutedSage,
  },
  modalSub: {
    fontSize: 12,
    lineHeight: 17,
    color: Theme.colors.slateMuted,
  },
});
