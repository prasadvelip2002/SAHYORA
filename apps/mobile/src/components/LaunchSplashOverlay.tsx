import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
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
          <Image
            source={SPLASH_IMAGE}
            style={[StyleSheet.absoluteFill, styles.backdropBlur]}
            resizeMode="cover"
            blurRadius={Platform.OS === "web" ? 18 : 12}
          />
        )}

        <Image
          source={SPLASH_IMAGE}
          style={isPortrait ? StyleSheet.absoluteFill : styles.centeredPortrait}
          resizeMode={isPortrait ? "cover" : "contain"}
        />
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
  },
  touchFill: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  backdropBlur: {
    opacity: 0.38,
  },
  centeredPortrait: {
    width: "100%",
    height: "100%",
    maxWidth: 460,
  },
});
