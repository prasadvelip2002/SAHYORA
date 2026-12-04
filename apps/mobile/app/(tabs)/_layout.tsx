import React from "react";
import { Tabs } from "expo-router";
import { Briefcase, Compass, Heart, Search, User } from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useLanguage } from "../../src/context/LanguageContext";

export default function TabLayout() {
  const { language } = useLanguage();
  const isKn = language === "kn";

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Theme.colors.forestDeep,
        tabBarInactiveTintColor: Theme.colors.slateMuted,
        tabBarStyle: {
          backgroundColor: Theme.colors.white,
          borderTopColor: Theme.colors.sageBorder,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: isKn ? "ಮುಖಪುಟ" : "Home",
          tabBarIcon: ({ color, size }) => <Compass size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: isKn ? "ಹುಡುಕಿ" : "Explore",
          tabBarIcon: ({ color, size }) => <Search size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="trips"
        options={{
          title: isKn ? "ಬುಕಿಂಗ್" : "Trips",
          tabBarIcon: ({ color, size }) => <Briefcase size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: isKn ? "ಉಳಿಸಿದ" : "Saved",
          tabBarIcon: ({ color, size }) => <Heart size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: isKn ? "ಪ್ರೊಫೈಲ್" : "Profile",
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
