import React, { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useVideoPlayer, VideoView } from "expo-video";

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
  const player = useVideoPlayer(videoUrl, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  useEffect(() => {
    if (isPlaying) {
      player.play();
    } else {
      player.pause();
    }
  }, [isPlaying, player]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Image
        source={{ uri: posterUrl }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        surfaceType="textureView"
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
