import React, { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { ArrowDownLeft, ArrowUpRight, Plus, Wallet } from "lucide-react-native";
import { Theme } from "../src/constants/theme";
import { useLanguage } from "../src/context/LanguageContext";
import { addWalletMoney, getWalletState, WalletTransaction } from "../src/lib/api";

export default function WalletScreen() {
  const { formatPrice } = useLanguage();
  const [balance, setBalance] = useState(1500);
  const [txns, setTxns] = useState<WalletTransaction[]>([]);

  useEffect(() => {
    getWalletState().then((s) => {
      setBalance(s.balance);
      setTxns(s.transactions);
    });
  }, []);

  const handleTopUp = async (amount: number) => {
    const next = await addWalletMoney(amount);
    setBalance(next.balance);
    setTxns(next.transactions);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.heroCard}>
        <View style={styles.labelRow}>
          <Wallet size={18} color={Theme.colors.mintFresh} />
          <Text style={styles.heroLabel}>SAHYORA Travel Balance</Text>
        </View>
        <Text style={styles.balance}>{formatPrice(balance)}</Text>

        <View style={styles.topUpRow}>
          {[500, 1000, 2500].map((amt) => (
            <Pressable key={amt} onPress={() => handleTopUp(amt)} style={styles.topUpBtn}>
              <Plus size={13} color={Theme.colors.forestDeep} />
              <Text style={styles.topUpText}>{formatPrice(amt)}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Recent Activity</Text>
      <FlatList
        data={txns}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.txnRow}>
            <View style={styles.txnIcon}>
              {item.type === "credit" ? (
                <ArrowDownLeft size={16} color={Theme.colors.success} />
              ) : (
                <ArrowUpRight size={16} color={Theme.colors.danger} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.txnTitle}>{item.title}</Text>
              <Text style={styles.txnDate}>{item.date.split("T")[0]}</Text>
            </View>
            <Text
              style={[
                styles.txnAmt,
                { color: item.type === "credit" ? Theme.colors.success : Theme.colors.danger },
              ]}
            >
              {item.type === "credit" ? "+" : "-"}
              {formatPrice(item.amount)}
            </Text>
          </View>
        )}
      />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.colors.warmIvory },
  container: { flex: 1, width: "100%", maxWidth: 760, alignSelf: "center" },
  heroCard: {
    margin: 16,
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: Theme.radius.lg,
    padding: 20,
  },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  heroLabel: { fontSize: 13, fontWeight: "700", color: Theme.colors.mintMuted },
  balance: { fontSize: 32, fontWeight: "800", color: Theme.colors.white, marginVertical: 10 },
  topUpRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  topUpBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Theme.radius.full,
  },
  topUpText: { fontSize: 12, fontWeight: "800", color: Theme.colors.forestDeep },
  sectionTitle: { fontSize: 15, fontWeight: "800", color: Theme.colors.charcoal, marginHorizontal: 16, marginBottom: 8 },
  list: { paddingHorizontal: 16, gap: 10 },
  txnRow: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  txnIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Theme.colors.mutedSage,
    alignItems: "center",
    justifyContent: "center",
  },
  txnTitle: { fontSize: 14, fontWeight: "700", color: Theme.colors.charcoal },
  txnDate: { fontSize: 11, color: Theme.colors.slateMuted, marginTop: 2 },
  txnAmt: { fontSize: 15, fontWeight: "800" },
});
