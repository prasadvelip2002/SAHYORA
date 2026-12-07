import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Theme } from "../src/constants/theme";
import { useAuth } from "../src/context/AuthContext";

WebBrowser.maybeCompleteAuthSession();

export default function AuthCallbackScreen() {
  const router = useRouter();
  const { token, error } = useLocalSearchParams<{ token?: string; error?: string }>();
  const { completeGoogleLogin } = useAuth();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    let active = true;
    (async () => {
      if (typeof error === "string" && error.length > 0) {
        handledRef.current = true;
        if (active) setErrorMsg(error);
        return;
      }
      if (typeof token === "string" && token.length > 0) {
        handledRef.current = true;
        try {
          await completeGoogleLogin(token);
          if (active) {
            router.replace("/(tabs)");
          }
        } catch (err: any) {
          if (active) {
            setErrorMsg(err?.message || "Could not complete Google sign-in.");
          }
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [token, error, completeGoogleLogin, router]);

  return (
    <View style={styles.container}>
      {errorMsg ? (
        <View style={styles.card}>
          <Text style={styles.title}>Sign-In Incomplete</Text>
          <Text style={styles.error}>{errorMsg}</Text>
          <Pressable onPress={() => router.replace("/auth")} style={styles.btn}>
            <Text style={styles.btnText}>Back to Google Sign-In</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
          <Text style={styles.loadingText}>Completing Google sign-in...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingBox: {
    alignItems: "center",
    gap: 14,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: Theme.colors.white,
    padding: 22,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
    marginBottom: 8,
  },
  error: {
    fontSize: 13.5,
    color: Theme.colors.danger,
    textAlign: "center",
    marginBottom: 18,
    lineHeight: 20,
  },
  btn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: Theme.radius.md,
  },
  btnText: {
    color: Theme.colors.white,
    fontSize: 14,
    fontWeight: "700",
  },
});
