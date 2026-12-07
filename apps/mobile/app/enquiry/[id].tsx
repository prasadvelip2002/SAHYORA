import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { Send } from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { getEnquiryById, sendEnquiryMessage } from "../../src/lib/api";
import { Enquiry } from "../../src/types";

export default function EnquiryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getEnquiryById(id)
      .then(setEnquiry)
      .finally(() => setLoading(false));
  }, [id]);

  const handleSend = async () => {
    if (!id || !reply.trim()) return;
    const text = reply.trim();
    setReply("");
    const updated = await sendEnquiryMessage(id, text);
    setEnquiry(updated);
  };

  if (loading || !enquiry) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <Stack.Screen options={{ title: enquiry.propertyName }} />

      <FlatList
        data={enquiry.messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isMe = item.senderRole === "Customer";
          return (
            <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleHost]}>
              <Text style={[styles.sender, isMe && { color: Theme.colors.mintMuted }]}>
                {item.senderName}
              </Text>
              <Text style={[styles.msgText, isMe && { color: Theme.colors.white }]}>
                {item.message}
              </Text>
            </View>
          );
        }}
      />

      <View style={styles.inputBar}>
        <TextInput
          value={reply}
          onChangeText={setReply}
          placeholder="Reply to host..."
          placeholderTextColor={Theme.colors.slateMuted}
          style={styles.input}
        />
        <Pressable onPress={handleSend} style={styles.sendBtn}>
          <Send size={18} color={Theme.colors.forestDeep} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.colors.warmIvory },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { padding: 16, gap: 10, width: "100%", maxWidth: 760, alignSelf: "center" },
  bubble: {
    maxWidth: "82%",
    borderRadius: Theme.radius.md,
    padding: 12,
  },
  bubbleMe: {
    alignSelf: "flex-end",
    backgroundColor: Theme.colors.forestDeep,
  },
  bubbleHost: {
    alignSelf: "flex-start",
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  sender: { fontSize: 11, fontWeight: "700", color: Theme.colors.forestEvergreen, marginBottom: 4 },
  msgText: { fontSize: 14, color: Theme.colors.charcoal, lineHeight: 19 },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    backgroundColor: Theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sageBorder,
  },
  input: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
    borderRadius: Theme.radius.full,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: Theme.colors.charcoal,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Theme.colors.mintFresh,
    alignItems: "center",
    justifyContent: "center",
  },
});
