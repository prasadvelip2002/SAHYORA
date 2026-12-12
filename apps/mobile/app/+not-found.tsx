import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Theme } from "../src/constants/theme";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Page Not Found" }} />
      <View style={styles.container}>
        <Text style={styles.title}>This sanctuary screen doesn&apos;t exist.</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Return to KaravaliGo Home</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: Theme.colors.warmIvory,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  link: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 18,
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: Theme.radius.md,
  },
  linkText: {
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.mintFresh,
  },
});
