import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

interface HeroVideoBackgroundProps {
  videoUrl: string;
  posterUrl: string;
  isPlaying: boolean;
}

export function HeroVideoBackground({
  videoUrl,
  posterUrl,
  isPlaying,
}: HeroVideoBackgroundProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  React.useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (isPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isPlaying, videoUrl]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Image
        source={{ uri: posterUrl }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      <video
        ref={videoRef}
        key={videoUrl}
        src={videoUrl}
        poster={posterUrl}
        autoPlay
        muted
        loop
        playsInline
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <LinearGradient
        colors={[
          "rgba(10, 27, 20, 0.65)",
          "rgba(10, 27, 20, 0.22)",
          "rgba(10, 27, 20, 0.88)",
        ]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
