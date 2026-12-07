import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Bell } from "lucide-react-native";
import { Theme } from "../src/constants/theme";
import { getNotifications, markNotificationRead } from "../src/lib/api";
import { NotificationItem } from "../src/types";

export default function NotificationsScreen() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getNotifications()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  const handleMarkRead = async (id: string) => {
    await markNotificationRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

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
      data={items}
      keyExtractor={(n) => n.id}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => handleMarkRead(item.id)}
          style={[styles.card, !item.isRead && styles.cardUnread]}
        >
          <View style={styles.row}>
            <Bell size={16} color={Theme.colors.forestDeep} />
            <Text style={styles.title}>{item.title}</Text>
            {!item.isRead && <View style={styles.dot} />}
          </View>
          <Text style={styles.msg}>{item.message}</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.colors.warmIvory },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { padding: 16, gap: 10, width: "100%", maxWidth: 760, alignSelf: "center" },
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
  },
  cardUnread: { borderColor: Theme.colors.forestDeep, backgroundColor: Theme.colors.mutedSage },
  row: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  title: { fontSize: 15, fontWeight: "700", color: Theme.colors.charcoal, flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Theme.colors.forestDeep },
  msg: { fontSize: 13, color: Theme.colors.slateMuted, lineHeight: 19 },
});
