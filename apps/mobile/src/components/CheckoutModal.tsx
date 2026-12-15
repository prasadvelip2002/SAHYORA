import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  CheckCircle2,
  CreditCard,
  Landmark,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from "lucide-react-native";
import { Theme } from "../constants/theme";
import { useLanguage } from "../context/LanguageContext";
import { createRazorpayOrder, payBooking, verifyRazorpayPayment } from "../lib/api";
import {
  buildRazorpayCheckoutHtml,
  openWebRazorpayCheckout,
  RAZORPAY_PUBLIC_KEY,
  resolveAndroidUpiUrl,
  type UpiAppPreference,
} from "../lib/razorpay";
import { Booking } from "../types";

export interface RazorpayVerifiedResult {
  orderId: string;
  paymentId: string;
  signature: string;
  method: string;
  booking?: Booking;
}

interface CheckoutModalProps {
  visible: boolean;
  amount: number;
  propertyName: string;
  bookingId?: string;
  receipt?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  prepareBooking?: () => Promise<{ id: string; bookingReference?: string; totalAmount?: number }>;
  onClose: () => void;
  onConfirmPayment: (method: string) => Promise<void>;
  onRazorpaySuccess?: (result: RazorpayVerifiedResult) => Promise<void> | void;
}

const PAYMENT_METHODS: {
  id: string;
  label: string;
  icon: typeof Smartphone;
  prefillMethod?: "upi" | "card" | "netbanking" | "wallet";
  upiApp?: UpiAppPreference;
}[] = [
  { id: "GPAY", label: "Google Pay (GPay)", icon: Smartphone, prefillMethod: "upi", upiApp: "google_pay" },
  { id: "PHONEPE", label: "PhonePe", icon: Smartphone, prefillMethod: "upi", upiApp: "phonepe" },
  { id: "UPI", label: "Paytm / BHIM / Any UPI App", icon: Smartphone, prefillMethod: "upi" },
  { id: "Card", label: "Debit / Credit Card", icon: CreditCard, prefillMethod: "card" },
  { id: "NetBanking", label: "NetBanking", icon: Landmark, prefillMethod: "netbanking" },
  { id: "Wallet", label: "Karavali Go Travel Wallet", icon: Wallet },
];

const RAZORPAY_SITE_URL =
  process.env.EXPO_PUBLIC_RAZORPAY_SITE_URL || "https://aavora.onrender.com";

function formatRazorpayError(rawMsg?: string): string {
  const msg = String(rawMsg || "").trim();
  if (/registered website/i.test(msg)) {
    const activeOrigin =
      Platform.OS === "web" && typeof window !== "undefined"
        ? window.location.origin
        : RAZORPAY_SITE_URL;
    return `Razorpay Live blocked checkout because "${activeOrigin}" is not whitelisted in your Razorpay Dashboard (Account & Settings → Website and App Details). Add this URL there (or use a Razorpay Test key for localhost).`;
  }
  return msg || "Unable to complete Razorpay checkout. Please try again.";
}

const NativeWebView: React.ComponentType<any> | null =
  Platform.OS !== "web"
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require("react-native-webview").WebView || require("react-native-webview").default
    : null;

export function CheckoutModal({
  visible,
  amount,
  propertyName,
  bookingId,
  receipt,
  customerName,
  customerEmail,
  customerPhone,
  prepareBooking,
  onClose,
  onConfirmPayment,
  onRazorpaySuccess,
}: CheckoutModalProps) {
  const { formatPrice } = useLanguage();
  const [selected, setSelected] = useState("GPAY");
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [webviewHtml, setWebviewHtml] = useState<string | null>(null);
  const [activeOrderMeta, setActiveOrderMeta] = useState<{
    bookingId?: string;
    method: string;
  } | null>(null);

  useEffect(() => {
    if (!visible) {
      setProcessing(false);
      setErrorMsg(null);
      setWebviewHtml(null);
      setActiveOrderMeta(null);
    }
  }, [visible]);

  const handlePay = async () => {
    setErrorMsg(null);
    setProcessing(true);
    const methodLabel = `Razorpay (${selected})`;

    try {
      if (selected === "Wallet") {
        await onConfirmPayment(methodLabel);
        return;
      }

      let activeBookingId = bookingId;
      let activeReceipt = receipt;
      let activeAmount = amount;

      if (!activeBookingId && prepareBooking) {
        const prepared = await prepareBooking();
        activeBookingId = prepared.id;
        activeReceipt = prepared.bookingReference || activeReceipt;
        if (prepared.totalAmount && prepared.totalAmount > 0) {
          activeAmount = prepared.totalAmount;
        }
      }

      let order: { orderId?: string; amount: number; currency: string; keyId: string };
      try {
        order = await createRazorpayOrder({
          bookingId: activeBookingId,
          amount: activeAmount,
          receipt: activeReceipt,
          description: propertyName,
        });
      } catch (orderErr: any) {
        const msg = String(orderErr?.message || "");
        if (!msg.includes("404") || !RAZORPAY_PUBLIC_KEY) {
          throw orderErr;
        }
        order = {
          amount: Math.max(100, Math.round(activeAmount * 100)),
          currency: "INR",
          keyId: RAZORPAY_PUBLIC_KEY,
        };
      }

      const selectedMethod = PAYMENT_METHODS.find((m) => m.id === selected);
      const checkoutOptions = {
        keyId: order.keyId || RAZORPAY_PUBLIC_KEY,
        orderId: order.orderId,
        amountPaise: order.amount,
        currency: order.currency || "INR",
        name: "Karavali Go",
        description: propertyName,
        prefillName: customerName,
        prefillEmail: customerEmail,
        prefillPhone: customerPhone,
        prefillMethod: selectedMethod?.prefillMethod,
        upiApp: selectedMethod?.upiApp,
        notes: {
          method: selected,
          ...(activeReceipt ? { bookingReference: activeReceipt } : {}),
        },
      };

      const completePayment = async (resp: {
        razorpay_order_id?: string;
        razorpay_payment_id: string;
        razorpay_signature?: string;
      }, targetBookingId?: string) => {
        let verifiedBooking: Booking | undefined;
        if (resp.razorpay_order_id && resp.razorpay_signature) {
          const verified = await verifyRazorpayPayment({
            bookingId: targetBookingId,
            razorpayOrderId: resp.razorpay_order_id,
            razorpayPaymentId: resp.razorpay_payment_id,
            razorpaySignature: resp.razorpay_signature,
            paymentMethod: methodLabel,
          });
          verifiedBooking = verified.booking;
        } else if (targetBookingId) {
          verifiedBooking = await payBooking(
            targetBookingId,
            `${methodLabel} (${resp.razorpay_payment_id})`
          );
        }

        if (onRazorpaySuccess) {
          await onRazorpaySuccess({
            orderId: resp.razorpay_order_id || activeReceipt || "",
            paymentId: resp.razorpay_payment_id,
            signature: resp.razorpay_signature || "",
            method: methodLabel,
            booking: verifiedBooking,
          });
        } else {
          await onConfirmPayment(methodLabel);
        }
      };

      if (Platform.OS === "web") {
        const resp = await openWebRazorpayCheckout(checkoutOptions);
        await completePayment(resp, activeBookingId);
        return;
      }

      setActiveOrderMeta({ bookingId: activeBookingId, method: methodLabel });
      setWebviewHtml(buildRazorpayCheckoutHtml(checkoutOptions));
      setProcessing(false);
    } catch (err: any) {
      setProcessing(false);
      setErrorMsg(formatRazorpayError(err?.message));
    }
  };

  const handleWebViewMessage = async (event: { nativeEvent: { data: string } }) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data);
      if (payload.type === "dismiss") {
        setWebviewHtml(null);
        setErrorMsg("Payment cancelled. You can retry whenever ready.");
        return;
      }
      if (payload.type === "failed") {
        setWebviewHtml(null);
        setErrorMsg(formatRazorpayError(payload.message || "Payment declined by Razorpay."));
        return;
      }
      if (payload.type === "success") {
        setWebviewHtml(null);
        setProcessing(true);
        const meta = activeOrderMeta || { bookingId, method: `Razorpay (${selected})` };
        let verifiedBooking: Booking | undefined;
        if (payload.razorpay_order_id && payload.razorpay_signature) {
          const verified = await verifyRazorpayPayment({
            bookingId: meta.bookingId,
            razorpayOrderId: payload.razorpay_order_id,
            razorpayPaymentId: payload.razorpay_payment_id,
            razorpaySignature: payload.razorpay_signature,
            paymentMethod: meta.method,
          });
          verifiedBooking = verified.booking;
        } else if (meta.bookingId) {
          verifiedBooking = await payBooking(
            meta.bookingId,
            `${meta.method} (${payload.razorpay_payment_id})`
          );
        }

        if (onRazorpaySuccess) {
          await onRazorpaySuccess({
            orderId: payload.razorpay_order_id || receipt || "",
            paymentId: payload.razorpay_payment_id,
            signature: payload.razorpay_signature || "",
            method: meta.method,
            booking: verifiedBooking,
          });
        } else {
          await onConfirmPayment(meta.method);
        }
      }
    } catch (err: any) {
      setProcessing(false);
      setWebviewHtml(null);
      setErrorMsg(err?.message || "Payment verification failed.");
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        {webviewHtml && NativeWebView ? (
          <View style={styles.webviewContainer}>
            <View style={styles.header}>
              <View>
                <Text style={styles.brandBadge}>RAZORPAY LIVE CHECKOUT</Text>
                <Text style={styles.title} numberOfLines={1}>
                  {propertyName}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  setWebviewHtml(null);
                  setErrorMsg("Payment cancelled.");
                }}
                hitSlop={10}
              >
                <X size={22} color={Theme.colors.white} />
              </Pressable>
            </View>
            <NativeWebView
              originWhitelist={["*"]}
              source={{ html: webviewHtml, baseUrl: RAZORPAY_SITE_URL }}
              onMessage={handleWebViewMessage}
              javaScriptEnabled
              domStorageEnabled
              userAgent="Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36"
              setSupportMultipleWindows={false}
              onShouldStartLoadWithRequest={(req: { url?: string }) => {
                const url = req?.url || "";
                const upiTarget = resolveAndroidUpiUrl(url);
                if (upiTarget) {
                  Linking.openURL(upiTarget).catch(() => {
                    if (url.toLowerCase().startsWith("intent://")) {
                      Linking.openURL(url).catch(() => {});
                    }
                  });
                  return false;
                }
                return true;
              }}
              style={{ flex: 1 }}
            />
          </View>
        ) : (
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

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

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
                256-bit SSL encrypted · Verified via Razorpay live gateway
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
                <Text style={styles.payBtnText}>Pay {formatPrice(amount)} & Confirm</Text>
              )}
            </Pressable>
          </View>
        )}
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
  webviewContainer: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
    marginTop: 42,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
  },
  sheet: {
    backgroundColor: Theme.colors.warmIvory,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 30,
    overflow: "hidden",
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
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
  errorText: {
    marginHorizontal: 20,
    marginTop: 12,
    backgroundColor: Theme.colors.dangerBg,
    color: Theme.colors.danger,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    fontSize: 12.5,
    fontWeight: "600",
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
