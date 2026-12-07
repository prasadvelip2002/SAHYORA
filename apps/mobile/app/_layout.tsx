import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Theme } from "../src/constants/theme";
import { AuthProvider } from "../src/context/AuthContext";
import { LanguageProvider } from "../src/context/LanguageContext";
import { SavedProvider } from "../src/context/SavedContext";

export { ErrorBoundary } from "expo-router";

export const unstable_settings = {
  anchor: "(tabs)",
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AuthProvider>
          <SavedProvider>
            <StatusBar style="light" />
            <Stack
              screenOptions={{
                headerStyle: { backgroundColor: Theme.colors.forestDeep },
                headerTintColor: Theme.colors.white,
                headerTitleStyle: { fontWeight: "700" },
                contentStyle: { backgroundColor: Theme.colors.warmIvory },
              }}
            >
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen
                name="auth"
                options={{ presentation: "modal", title: "Sign In · SAHYORA" }}
              />
              <Stack.Screen name="auth-callback" options={{ headerShown: false }} />
              <Stack.Screen name="stay/[slug]" options={{ title: "Stay Details" }} />
              <Stack.Screen name="destination/[slug]" options={{ title: "Destination" }} />
              <Stack.Screen name="activities" options={{ title: "Activities · SAHYORA" }} />
              <Stack.Screen name="experiences" options={{ title: "Experiences · SAHYORA" }} />
              <Stack.Screen name="booking/[reference]" options={{ title: "Travel Voucher" }} />
              <Stack.Screen name="enquiries" options={{ title: "My Enquiries" }} />
              <Stack.Screen name="enquiry/[id]" options={{ title: "Host Conversation" }} />
              <Stack.Screen name="notifications" options={{ title: "Notifications" }} />
              <Stack.Screen name="wallet" options={{ title: "Travel Wallet" }} />
            </Stack>
          </SavedProvider>
        </AuthProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
