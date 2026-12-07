import React, { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { MessageSquare } from "lucide-react-native";
import { Theme } from "../src/constants/theme";
import { getMyEnquiries } from "../src/lib/api";
import { Enquiry } from "../src/types";

export default function EnquiriesScreen() {
  const router = useRouter();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      getMyEnquiries()
        .then(setEnquiries)
        .finally(() => setLoading(false));
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.list}
      data={enquiries}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => {
        const lastMsg = item.messages[item.messages.length - 1];
        return (
          <Pressable
            onPress={() => router.push({ pathname: "/enquiry/[id]", params: { id: item.id } })}
            style={styles.card}
          >
            <View style={styles.topRow}>
              <Text style={styles.propName} numberOfLines={1}>
                {item.propertyName}
              </Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.status}</Text>
              </View>
            </View>
            <Text style={styles.dates}>
              {item.requestedCheckIn} → {item.requestedCheckOut} · {item.guestsCount} guests
            </Text>
            {lastMsg && (
              <Text style={styles.preview} numberOfLines={2}>
                {lastMsg.senderName}: {lastMsg.message}
              </Text>
            )}
          </Pressable>
        );
      }}
      ListEmptyComponent={
        <View style={styles.emptyCard}>
          <MessageSquare size={38} color={Theme.colors.forestEvergreen} />
          <Text style={styles.emptyTitle}>No Enquiries Yet</Text>
          <Text style={styles.emptySub}>
            Have a question for a homestay host? Open any sanctuary and tap the message icon.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.colors.warmIvory },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { padding: 16, width: "100%", maxWidth: 760, alignSelf: "center" },
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
    marginBottom: 12,
  },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  propName: { fontSize: 16, fontWeight: "700", color: Theme.colors.charcoal, flex: 1 },
  badge: { backgroundColor: Theme.colors.mutedSage, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: "700", color: Theme.colors.forestDeep },
  dates: { fontSize: 12, color: Theme.colors.forestEvergreen, marginTop: 4, fontWeight: "600" },
  preview: { fontSize: 13, color: Theme.colors.slateMuted, marginTop: 8, lineHeight: 18 },
  emptyCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 28,
    alignItems: "center",
    marginTop: 20,
  },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: Theme.colors.charcoal, marginTop: 12 },
  emptySub: { fontSize: 13, color: Theme.colors.slateMuted, textAlign: "center", marginTop: 6 },
});
