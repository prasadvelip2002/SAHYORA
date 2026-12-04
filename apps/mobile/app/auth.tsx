import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Leaf, Sparkles } from "lucide-react-native";
import { Theme } from "../src/constants/theme";
import { useAuth } from "../src/context/AuthContext";
import { useLanguage } from "../src/context/LanguageContext";

export default function AuthScreen() {
  const router = useRouter();
  const { login, register } = useAuth();
  const { language } = useLanguage();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing Fields", "Please enter your email and password.");
      return;
    }
    if (mode === "register" && !fullName.trim()) {
      Alert.alert("Missing Name", "Please enter your full name to register.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email.trim(), password);
      } else {
        await register({
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          phoneNumber: phoneNumber.trim() || undefined,
          preferredLanguage: language,
        });
      }
      router.back();
    } catch (err: any) {
      Alert.alert("Authentication Error", err?.message || "Could not sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoTraveler = () => {
    setMode("login");
    setEmail("customer@aavora.in");
    setPassword("Customer@123456");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.brandHeader}>
          <View style={styles.logoBadge}>
            <Leaf size={24} color={Theme.colors.mintFresh} />
          </View>
          <Text style={styles.brandTitle}>SAHYORA</Text>
          <Text style={styles.brandSub}>
            {mode === "login"
              ? "Welcome back to Karnataka's eco-stay sanctuary"
              : "Create your traveler account to reserve stays"}
          </Text>
        </View>

        <View style={styles.tabs}>
          <Pressable
            onPress={() => setMode("login")}
            style={[styles.tabBtn, mode === "login" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, mode === "login" && styles.tabTextActive]}>
              Sign In
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode("register")}
            style={[styles.tabBtn, mode === "register" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, mode === "register" && styles.tabTextActive]}>
              Create Account
            </Text>
          </Pressable>
        </View>

        <View style={styles.form}>
          {mode === "register" && (
            <>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder="e.g., Aditi Rao"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />

              <Text style={styles.label}>Phone Number (Optional)</Text>
              <TextInput
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="+91 98765 43210"
                keyboardType="phone-pad"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />
            </>
          )}

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            placeholderTextColor={Theme.colors.slateMuted}
            style={styles.input}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            secureTextEntry
            placeholderTextColor={Theme.colors.slateMuted}
            style={styles.input}
          />

          <Pressable
            onPress={handleSubmit}
            disabled={submitting}
            style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
          >
            {submitting ? (
              <ActivityIndicator color={Theme.colors.forestDeep} />
            ) : (
              <Text style={styles.submitBtnText}>
                {mode === "login" ? "Sign In to SAHYORA" : "Create Traveler Account"}
              </Text>
            )}
          </Pressable>

          <Pressable onPress={fillDemoTraveler} style={styles.demoBtn}>
            <Sparkles size={16} color={Theme.colors.forestDeep} />
            <Text style={styles.demoBtnText}>1-Tap Demo Traveler Fill</Text>
          </Pressable>
        </View>
      </ScrollView>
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
  },
  brandHeader: {
    alignItems: "center",
    marginBottom: 24,
    marginTop: 8,
  },
  logoBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: Theme.colors.forestDeep,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
    letterSpacing: 1.2,
  },
  brandSub: {
    fontSize: 13,
    color: Theme.colors.slateMuted,
    textAlign: "center",
    marginTop: 4,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: Theme.colors.mutedSage,
    borderRadius: Theme.radius.md,
    padding: 4,
    marginBottom: 20,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Theme.radius.sm,
    alignItems: "center",
  },
  tabBtnActive: {
    backgroundColor: Theme.colors.forestDeep,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: Theme.colors.slateMuted,
  },
  tabTextActive: {
    color: Theme.colors.white,
  },
  form: {
    backgroundColor: Theme.colors.white,
    padding: 18,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Theme.colors.charcoal,
  },
  submitBtn: {
    backgroundColor: Theme.colors.mintFresh,
    borderRadius: Theme.radius.md,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 22,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  demoBtn: {
    marginTop: 12,
    borderRadius: Theme.radius.md,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Theme.colors.forestEvergreen,
    backgroundColor: Theme.colors.mutedSage,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  demoBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
});
