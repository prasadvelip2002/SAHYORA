import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { CheckCircle2, CreditCard, Landmark, ShieldCheck, Smartphone, Wallet, X } from "lucide-react-native";
import { Theme } from "../constants/theme";
import { useLanguage } from "../context/LanguageContext";

interface CheckoutModalProps {
  visible: boolean;
  amount: number;
  propertyName: string;
  onClose: () => void;
  onConfirmPayment: (method: string) => Promise<void>;
}

const PAYMENT_METHODS = [
  { id: "UPI", label: "UPI (GPay / PhonePe / BHIM)", icon: Smartphone },
  { id: "Card", label: "Debit / Credit Card", icon: CreditCard },
  { id: "NetBanking", label: "NetBanking", icon: Landmark },
  { id: "Wallet", label: "SAHYORA Travel Wallet", icon: Wallet },
];

export function CheckoutModal({
  visible,
  amount,
  propertyName,
  onClose,
  onConfirmPayment,
}: CheckoutModalProps) {
  const { formatPrice } = useLanguage();
  const [selected, setSelected] = useState("UPI");
  const [processing, setProcessing] = useState(false);

  const handlePay = async () => {
    setProcessing(true);
    try {
      await onConfirmPayment(`Razorpay (${selected})`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.brandBadge}>RAZORPAY SECURE CHECKOUT</Text>
              <Text style={styles.title} numberOfLines={1}>
                {propertyName}
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10} disabled={processing}>
              <X size={22} color={Theme.colors.white} />
            </Pressable>
          </View>

          <View style={styles.amountBar}>
            <Text style={styles.amountLabel}>Total Payable (incl. GST)</Text>
            <Text style={styles.amountValue}>{formatPrice(amount)}</Text>
          </View>

          <Text style={styles.sectionLabel}>Choose Payment Method</Text>
          <View style={styles.methodsWrap}>
            {PAYMENT_METHODS.map((m) => {
              const Icon = m.icon;
              const isSelected = selected === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => setSelected(m.id)}
                  style={[styles.methodCard, isSelected && styles.methodCardActive]}
                >
                  <View style={styles.methodLeft}>
                    <Icon
                      size={20}
                      color={isSelected ? Theme.colors.forestDeep : Theme.colors.slateMuted}
                    />
                    <Text
                      style={[
                        styles.methodText,
                        isSelected && { color: Theme.colors.forestDeep, fontWeight: "700" },
                      ]}
                    >
                      {m.label}
                    </Text>
                  </View>
                  {isSelected && <CheckCircle2 size={18} color={Theme.colors.forestDeep} />}
                </Pressable>
              );
            })}
          </View>

          <View style={styles.trustRow}>
            <ShieldCheck size={16} color={Theme.colors.success} />
            <Text style={styles.trustText}>
              256-bit encrypted sandbox gateway · Instant voucher generation
            </Text>
          </View>

          <Pressable
            onPress={handlePay}
            disabled={processing}
            style={[styles.payBtn, processing && { opacity: 0.7 }]}
          >
            {processing ? (
              <ActivityIndicator color={Theme.colors.forestDeep} />
            ) : (
              <Text style={styles.payBtnText}>Pay {formatPrice(amount)} & Confirm Stay</Text>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(10, 27, 20, 0.65)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Theme.colors.warmIvory,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 30,
    overflow: "hidden",
  },
  header: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandBadge: {
    color: Theme.colors.mintFresh,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    color: Theme.colors.white,
    fontSize: 17,
    fontWeight: "700",
    maxWidth: 260,
  },
  amountBar: {
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.sageBorder,
  },
  amountLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.slateMuted,
  },
  amountValue: {
    fontSize: 22,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    marginTop: 18,
    marginHorizontal: 20,
    marginBottom: 10,
  },
  methodsWrap: {
    paddingHorizontal: 20,
    gap: 10,
  },
  methodCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  methodCardActive: {
    borderColor: Theme.colors.forestDeep,
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1.5,
  },
  methodLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  methodText: {
    fontSize: 14,
    color: Theme.colors.charcoal,
    fontWeight: "500",
  },
  trustRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginHorizontal: 20,
    marginTop: 16,
  },
  trustText: {
    fontSize: 12,
    color: Theme.colors.slateMuted,
  },
  payBtn: {
    backgroundColor: Theme.colors.mintFresh,
    marginHorizontal: 20,
    marginTop: 18,
    borderRadius: Theme.radius.md,
    paddingVertical: 15,
    alignItems: "center",
  },
  payBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
});
