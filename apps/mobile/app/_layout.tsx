import { useFonts } from "expo-font";
import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Theme } from "../src/constants/theme";
import { AuthProvider } from "../src/context/AuthContext";
import { LanguageProvider } from "../src/context/LanguageContext";
import { SavedProvider } from "../src/context/SavedContext";
import { AppDownloadBanner } from "../src/components/AppDownloadBanner";
import { ForcePasswordChangeModal } from "../src/components/ForcePasswordChangeModal";
import { LaunchSplashOverlay } from "../src/components/LaunchSplashOverlay";

export { ErrorBoundary } from "expo-router";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const pathname = usePathname();
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.title = "Karavali Go — Closer to Nature. Feel at Home.";
    }
  }, [pathname]);

  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AuthProvider>
          <SavedProvider>
            <StatusBar style="light" />
            <View style={{ flex: 1, backgroundColor: "#023D2B" }}>
              {loaded && Platform.OS === "web" && <AppDownloadBanner />}
              {loaded && (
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
                    options={{ presentation: "modal", title: "Sign In · KaravaliGo" }}
                  />
                  <Stack.Screen name="auth-callback" options={{ headerShown: false }} />
                  <Stack.Screen name="stay/[slug]" options={{ title: "Stay Details" }} />
                  <Stack.Screen name="destination/[slug]" options={{ title: "Destination" }} />
                  <Stack.Screen name="activities" options={{ title: "Activities · KaravaliGo" }} />
                  <Stack.Screen name="experiences" options={{ title: "Experiences · KaravaliGo" }} />
                  <Stack.Screen name="booking/[reference]" options={{ title: "Travel Voucher" }} />
                  <Stack.Screen name="enquiries" options={{ title: "My Enquiries" }} />
                  <Stack.Screen name="enquiry/[id]" options={{ title: "Host Conversation" }} />
                  <Stack.Screen name="notifications" options={{ title: "Notifications" }} />
                  <Stack.Screen name="wallet" options={{ title: "Travel Wallet" }} />
                  <Stack.Screen name="admin" options={{ headerShown: false }} />
                  <Stack.Screen name="owner" options={{ headerShown: false }} />
                </Stack>
              )}
              <ForcePasswordChangeModal />
              <LaunchSplashOverlay />
            </View>
          </SavedProvider>
        </AuthProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
