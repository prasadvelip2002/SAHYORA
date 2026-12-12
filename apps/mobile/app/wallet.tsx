import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react-native";
import { Theme } from "../src/constants/theme";
import { useLanguage } from "../src/context/LanguageContext";
import { getWalletState, WalletTransaction } from "../src/lib/api";

export default function WalletScreen() {
  const { language, formatPrice } = useLanguage();
  const isKn = language === "kn";
  const [balance, setBalance] = useState(0);
  const [txns, setTxns] = useState<WalletTransaction[]>([]);

  useEffect(() => {
    getWalletState().then((s) => {
      setBalance(s.balance);
      setTxns(s.transactions);
    });
  }, []);

  return (
    <View style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.heroCard}>
          <View style={styles.labelRow}>
            <Wallet size={18} color={Theme.colors.mintFresh} />
            <Text style={styles.heroLabel}>
              {isKn ? "ಕರಾವಳಿಗೋ ಟ್ರಾವೆಲ್ ಬ್ಯಾಲೆನ್ಸ್" : "KaravaliGo Travel Balance"}
            </Text>
          </View>
          <Text style={styles.balance}>{formatPrice(balance)}</Text>
          <Text style={styles.heroHint}>
            {isKn
              ? "ಮರುಪಾವತಿಗಳು ಮತ್ತು ಪ್ರವಾಸಿ ಕ್ರೆಡಿಟ್‌ಗಳು ಇಲ್ಲಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತವೆ."
              : "Booking refunds and verified travel credits appear here automatically."}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          {isKn ? "ಇತ್ತೀಚಿನ ವಹಿವಾಟುಗಳು" : "Recent Activity"}
        </Text>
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
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Wallet size={28} color={Theme.colors.slateMuted} />
              <Text style={styles.emptyTitle}>
                {isKn ? "ಇನ್ನೂ ಯಾವುದೇ ವಹಿವಾಟುಗಳಿಲ್ಲ" : "No transactions yet"}
              </Text>
              <Text style={styles.emptySub}>
                {isKn
                  ? "ನಿಮ್ಮ ವಾಲೆಟ್ ಬ್ಯಾಲೆನ್ಸ್ ₹0 ಆಗಿದೆ."
                  : "Your wallet balance is ₹0. Credits or refunds from bookings will show here."}
              </Text>
            </View>
          }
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
  balance: { fontSize: 34, fontWeight: "800", color: Theme.colors.white, marginTop: 10, marginBottom: 4 },
  heroHint: { fontSize: 12, color: Theme.colors.mutedSage, lineHeight: 17 },
  sectionTitle: { fontSize: 15, fontWeight: "800", color: Theme.colors.charcoal, marginHorizontal: 16, marginBottom: 10 },
  list: { paddingHorizontal: 16, paddingBottom: 28, gap: 10 },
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
  emptyCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 28,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: "800", color: Theme.colors.charcoal, marginTop: 4 },
  emptySub: { fontSize: 12.5, color: Theme.colors.slateMuted, textAlign: "center", lineHeight: 18 },
});
