import React, { useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleProp,
  ViewStyle,
} from "react-native";

interface AnimatedHoverCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  hoveredStyle?: StyleProp<ViewStyle>;
  baseRotateDeg?: number;
  hoverRotateDeg?: number;
  baseTranslateY?: number;
  hoverTranslateY?: number;
  baseScale?: number;
  hoverScale?: number;
  baseZIndex?: number;
  hoverZIndex?: number;
}

export function AnimatedHoverCard({
  children,
  onPress,
  style,
  hoveredStyle,
  baseRotateDeg = 0,
  hoverRotateDeg = 0,
  baseTranslateY = 0,
  hoverTranslateY = -8,
  baseScale = 1,
  hoverScale = 1.035,
  baseZIndex = 1,
  hoverZIndex = 30,
}: AnimatedHoverCardProps) {
  const hoverAnim = useRef(new Animated.Value(0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;
  const [hovered, setHovered] = useState(false);

  const animateHover = (toValue: number) => {
    setHovered(toValue === 1);
    Animated.spring(hoverAnim, {
      toValue,
      friction: 7,
      tension: 80,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  };

  const animatePress = (toValue: number) => {
    Animated.spring(pressAnim, {
      toValue,
      friction: 8,
      tension: 120,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  };

  const translateY = hoverAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [baseTranslateY, hoverTranslateY],
  });

  const scale = Animated.multiply(
    hoverAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [baseScale, hoverScale],
    }),
    pressAnim
  );

  const rotate = hoverAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [`${baseRotateDeg}deg`, `${hoverRotateDeg}deg`],
  });

  return (
    <Animated.View
      style={[
        style,
        hovered && hoveredStyle,
        {
          zIndex: hovered ? hoverZIndex : baseZIndex,
          transform: [
            { translateY },
            { scale },
            { rotate },
          ],
        },
        Platform.OS === "web" &&
          ({
            transitionProperty: "box-shadow, border-color",
            transitionDuration: "220ms",
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            willChange: "transform",
          } as object),
      ]}
    >
      <Pressable
        onPress={onPress}
        onHoverIn={() => animateHover(1)}
        onHoverOut={() => animateHover(0)}
        onPressIn={() => animatePress(0.975)}
        onPressOut={() => animatePress(1)}
        style={{ flex: 1 }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
