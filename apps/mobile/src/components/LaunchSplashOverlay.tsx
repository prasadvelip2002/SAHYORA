import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { usePathname } from "expo-router";
import { useAuth } from "../context/AuthContext";

const SPLASH_IMAGE = require("../../assets/images/splash-screen.jpg");

export function LaunchSplashOverlay() {
  const pathname = usePathname();
  const { isLoading: authLoading } = useAuth();
  const { width, height } = useWindowDimensions();

  const [done, setDone] = useState(false);
  const [fading, setFading] = useState(false);
  const [minDelayDone, setMinDelayDone] = useState(false);
  const [forceReady, setForceReady] = useState(false);
  const opacity = useRef(new Animated.Value(1)).current;
  const fadingRef = useRef(false);

  const isPortrait = height >= width;

  useEffect(() => {
    const minTimer = setTimeout(() => setMinDelayDone(true), 1700);
    const maxTimer = setTimeout(() => setForceReady(true), 2800);
    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
    };
  }, []);

  const dismiss = () => {
    if (fadingRef.current) return;
    fadingRef.current = true;
    setFading(true);
    Animated.timing(opacity, {
      toValue: 0,
      duration: 380,
      useNativeDriver: Platform.OS !== "web",
    }).start(() => {
      setDone(true);
    });
  };

  useEffect(() => {
    if ((minDelayDone && !authLoading) || forceReady) {
      dismiss();
    }
  }, [minDelayDone, authLoading, forceReady]);

  if (done || pathname === "/auth-callback") {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.overlay,
        { opacity },
      ]}
      pointerEvents={fading ? "none" : "auto"}
    >
      <Pressable onPress={dismiss} style={styles.touchFill}>
        {!isPortrait && (
          <>
            <Image
              source={SPLASH_IMAGE}
              style={[
                styles.backdropFull,
                Platform.OS === "web"
                  ? ({ filter: "blur(28px)", transform: "scale(1.08)" } as any)
                  : { transform: [{ scale: 1.08 }] },
              ]}
              resizeMode="cover"
              blurRadius={Platform.OS === "web" ? 0 : 18}
            />
            <View style={styles.backdropShade} pointerEvents="none" />
          </>
        )}

        {isPortrait ? (
          <Image
            source={SPLASH_IMAGE}
            style={styles.portraitFull}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.cardShadowFrame}>
            <Image
              source={SPLASH_IMAGE}
              style={styles.centeredPortrait}
              resizeMode="cover"
            />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 9999,
    backgroundColor: "#023D2B",
    overflow: "hidden",
  },
  touchFill: {
    flex: 1,
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  backdropFull: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    opacity: 0.24,
  },
  backdropShade: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(2, 42, 29, 0.56)",
  },
  portraitFull: {
    width: "100%",
    height: "100%",
  },
  cardShadowFrame: {
    height: "100%",
    aspectRatio: 9 / 16,
    maxWidth: "92%",
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.52,
    shadowRadius: 34,
    elevation: 18,
  },
  centeredPortrait: {
    width: "100%",
    height: "100%",
  },
});
