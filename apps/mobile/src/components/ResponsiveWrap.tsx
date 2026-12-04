import React from "react";
import { StyleProp, useWindowDimensions, View, ViewStyle } from "react-native";

export const MAX_WEB_WIDTH = 1140;

export function useResponsiveLayout() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 720;
  const isDesktop = width >= 1024;
  const columns = isDesktop ? 3 : isTablet ? 2 : 1;

  const containerStyle: ViewStyle = {
    width: "100%",
    maxWidth: MAX_WEB_WIDTH,
    alignSelf: "center",
  };

  return { width, isTablet, isDesktop, columns, containerStyle };
}

export function ResponsiveContainer({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { containerStyle } = useResponsiveLayout();
  return <View style={[containerStyle, style]}>{children}</View>;
}
