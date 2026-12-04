import React from "react";
import { View } from "react-native";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Briefcase, Compass, Heart, Search, User } from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useLanguage } from "../../src/context/LanguageContext";
import { useResponsiveLayout } from "../../src/components/ResponsiveWrap";
import { WebTopNav } from "../../src/components/WebTopNav";

export default function TabLayout() {
  const { language } = useLanguage();
  const insets = useSafeAreaInsets();
  const { isWideWeb } = useResponsiveLayout();
  const isKn = language === "kn";
  const bottomPad = Math.max(insets.bottom, 10);

  return (
    <View style={{ flex: 1, backgroundColor: Theme.colors.warmIvory }}>
      {isWideWeb && <WebTopNav />}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Theme.colors.forestDeep,
          tabBarInactiveTintColor: Theme.colors.slateMuted,
          tabBarStyle: isWideWeb
            ? { display: "none" }
            : {
                backgroundColor: Theme.colors.white,
                borderTopColor: Theme.colors.sageBorder,
                borderTopWidth: 1,
                height: 60 + bottomPad,
                paddingBottom: bottomPad,
                paddingTop: 6,
                elevation: 8,
              },
          tabBarItemStyle: {
            paddingVertical: 2,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: "700",
            lineHeight: 14,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: isKn ? "ಮುಖಪುಟ" : "Home",
            tabBarIcon: ({ color, size }) => <Compass size={size - 1} color={color} />,
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: isKn ? "ಹುಡುಕಿ" : "Explore",
            tabBarIcon: ({ color, size }) => <Search size={size - 1} color={color} />,
          }}
        />
        <Tabs.Screen
          name="trips"
          options={{
            title: isKn ? "ಬುಕಿಂಗ್" : "Trips",
            tabBarIcon: ({ color, size }) => <Briefcase size={size - 1} color={color} />,
          }}
        />
        <Tabs.Screen
          name="saved"
          options={{
            title: isKn ? "ಉಳಿಸಿದ" : "Saved",
            tabBarIcon: ({ color, size }) => <Heart size={size - 1} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: isKn ? "ಪ್ರೊಫೈಲ್" : "Profile",
            tabBarIcon: ({ color, size }) => <User size={size - 1} color={color} />,
          }}
        />
      </Tabs>
    </View>
  );
}
