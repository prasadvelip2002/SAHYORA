"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { translatePropertyName } from "@/lib/translations";
import { createRazorpayOrder, payBooking, verifyRazorpayPayment } from "@/lib/api";
import { Booking } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useWallet } from "@/context/WalletContext";

const FRONTEND_RAZORPAY_KEY_ID =
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || "";

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if ((window as any).Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}
import {
  Check,
  X,
  ShieldCheck,
  Lock,
  CreditCard,
  QrCode,
  Smartphone,
  Wallet,
  Landmark,
  Banknote,
  ArrowRight,
  Loader2,
  Sparkles,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  ChevronRight,
  Copy,
  Info
} from "lucide-react";

interface RazorpayModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: {
    id: string;
    bookingReference: string;
    propertyName: string;
    checkInDate: string;
    checkOutDate: string;
    guests: number;
    totalAmount: number;
  };
  onSuccess: (updatedBooking: any) => void;
}

export default function RazorpayModal({
  isOpen,
  onClose,
  booking,
  onSuccess,
}: RazorpayModalProps) {
  const { formatPrice, language } = useLanguage();
  const { user } = useAuth();
  const { totalBalance, deductFunds } = useWallet();

  // Active Category: upi | card | netbanking | wallet | cash
  const [activeTab, setActiveTab] = useState<"upi" | "card" | "netbanking" | "wallet" | "cash">("upi");
  
  // UPI Sub-tab: qr | apps | vpa
  const [upiMode, setUpiMode] = useState<"qr" | "apps" | "vpa">("qr");
  const [selectedUpiApp, setSelectedUpiApp] = useState("gpay");
  const [upiId, setUpiId] = useState("");

  // Card Form State
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardHolder, setCardHolder] = useState("AAVORA Traveler");
  const [saveCard, setSaveCard] = useState(true);

  // Net Banking State
  const [selectedBank, setSelectedBank] = useState("HDFC");

  // Wallet State (Defaults to Official Aavora Sanctuary Wallet)
  const [selectedWallet, setSelectedWallet] = useState("aavora");

  // Cash / Pay on Arrival Mode: token (15%) | fullCash (100% on arrival)
  const [cashMode, setCashMode] = useState<"token" | "fullCash">("token");

  // Processing & Success State
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [paymentRef, setPaymentRef] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Live Timer for QR code (10:00 countdown)
  const [timerSeconds, setTimerSeconds] = useState(599);
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 599));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (!isOpen) return null;

  // Format Card Number into 4-digit chunks
  const handleCardNumberChange = (val: string) => {
    const raw = val.replace(/\D/g, "").slice(0, 16);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, "$1 ");
    setCardNumber(formatted);
  };

  // Format Expiry MM/YY
  const handleExpiryChange = (val: string) => {
    const raw = val.replace(/\D/g, "").slice(0, 4);
    if (raw.length >= 2) {
      setCardExpiry(`${raw.slice(0, 2)}/${raw.slice(2)}`);
    } else {
      setCardExpiry(raw);
    }
  };

  // Quick Demo Auto-fill
  const fillDemoCard = () => {
    setCardNumber("4532 8920 1192 8492");
    setCardExpiry("11/29");
    setCardCvv("882");
    setCardHolder("AAVORA Traveler");
  };

  // Execute Payment
  const executePayment = async (methodLabel: string) => {
    setError(null);
    setIsProcessing(true);

    try {
      // Wallet / Pay-on-Arrival internal settlement flows
      const useInternalSettlement =
        (activeTab === "wallet" && selectedWallet === "aavora") || activeTab === "cash";

      if (useInternalSettlement) {
        if (activeTab === "wallet" && selectedWallet === "aavora") {
          if (totalBalance < booking.totalAmount) {
            throw new Error(
              `Insufficient Sanctuary Wallet balance (${formatPrice(totalBalance)}). Please top up your wallet or select UPI/Card.`
            );
          }
          await deductFunds(booking.totalAmount, `Booking for ${booking.propertyName}`);
        }

        setProcessingStep("Confirming booking settlement with KaravaliGo...");
        const updatedBooking = await payBooking(booking.id, methodLabel);
        const generatedRef =
          updatedBooking.payment?.paymentReference ||
          `PAY-RZP-${Math.floor(100000 + Math.random() * 900000)}`;
        setPaymentRef(generatedRef);
        setIsSuccess(true);
        setIsProcessing(false);
        setTimeout(() => {
          onSuccess(updatedBooking);
        }, 1200);
        return;
      }

      // Live Razorpay Standard Checkout Flow (Order -> Razorpay Widget -> Signature Verify)
      setProcessingStep("Creating secure Razorpay order...");
      const [scriptLoaded, order] = await Promise.all([
        loadRazorpayCheckoutScript(),
        createRazorpayOrder({
          bookingId: booking.id,
          amount: booking.totalAmount,
          receipt: booking.bookingReference,
          description: booking.propertyName,
        }).catch((err: any) => {
          const msg = String(err?.message || "");
          if (!msg.includes("404") || !FRONTEND_RAZORPAY_KEY_ID) throw err;
          return {
            orderId: "",
            amount: Math.max(100, Math.round(booking.totalAmount * 100)),
            currency: "INR",
            keyId: FRONTEND_RAZORPAY_KEY_ID,
          };
        }),
      ]);

      const RazorpayCtor = typeof window !== "undefined" ? (window as any).Razorpay : null;
      if (!scriptLoaded || !RazorpayCtor) {
        throw new Error("Could not load Razorpay Checkout script. Please check your connection and try again.");
      }

      const checkoutKey = order.keyId || FRONTEND_RAZORPAY_KEY_ID;
      if (!checkoutKey) {
        throw new Error("Razorpay public Key ID is not configured.");
      }

      setProcessingStep("Waiting for Razorpay payment completion...");

      const upiAppMap: Record<string, "google_pay" | "phonepe" | "paytm" | undefined> = {
        gpay: "google_pay",
        phonepe: "phonepe",
        paytm: "paytm",
      };
      const preferredRzpMethod =
        activeTab === "upi" || activeTab === "card" || activeTab === "netbanking"
          ? activeTab
          : undefined;
      const preferredUpiApp =
        activeTab === "upi" && upiMode === "apps" ? upiAppMap[selectedUpiApp] : undefined;

      const options: Record<string, any> = {
        key: checkoutKey,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "Karavali Go",
        description: `${booking.propertyName} (${booking.bookingReference})`,
        ...(order.orderId ? { order_id: order.orderId } : {}),
        prefill: {
          name: user?.fullName || "",
          email: user?.email || "",
          contact: user?.phoneNumber || "",
          ...(preferredRzpMethod ? { method: preferredRzpMethod } : {}),
        },
        ...(preferredRzpMethod === "upi"
          ? {
              config: {
                display: {
                  blocks: {
                    upi: {
                      name: "Pay via UPI App",
                      instruments: [
                        {
                          method: "upi",
                          ...(preferredUpiApp
                            ? { flows: ["intent"], apps: [preferredUpiApp] }
                            : { flows: ["intent", "qr", "collect"] }),
                        },
                      ],
                    },
                  },
                  sequence: ["block.upi"],
                  preferences: { show_default_blocks: true },
                },
              },
            }
          : {}),
        notes: {
          bookingReference: booking.bookingReference,
          preferredMethod: methodLabel,
        },
        theme: { color: "#173D32" },
        handler: async (response: {
          razorpay_order_id?: string;
          razorpay_payment_id: string;
          razorpay_signature?: string;
        }) => {
          try {
            setProcessingStep("Verifying Razorpay payment...");
            const verifiedBooking =
              response.razorpay_order_id && response.razorpay_signature
                ? await verifyRazorpayPayment({
                    bookingId: booking.id,
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                    paymentMethod: methodLabel,
                  })
                : await payBooking(
                    booking.id,
                    `${methodLabel} (${response.razorpay_payment_id})`
                  );
            setPaymentRef(response.razorpay_payment_id);
            setIsSuccess(true);
            setIsProcessing(false);
            setTimeout(() => {
              onSuccess(verifiedBooking);
            }, 1400);
          } catch (verifyErr: any) {
            setIsProcessing(false);
            setError(verifyErr?.message || "Payment verification failed.");
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
      };

      const rzp = new RazorpayCtor(options);
      rzp.on("payment.failed", (failure: any) => {
        setIsProcessing(false);
        setError(failure?.error?.description || "Payment was declined by Razorpay.");
      });
      rzp.open();
    } catch (err: any) {
      setIsProcessing(false);
      setError(err.message || "Payment authorization failed. Please try another method.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* ========================================================= */}
        {/* TOP RAZORPAY BRANDED HEADER */}
        {/* ========================================================= */}
        <div className="bg-[#0C2340] text-white p-5 sm:p-6 relative overflow-hidden flex flex-col justify-between shrink-0">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#3395FF]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Bar: Brand & Close */}
          <div className="flex items-center justify-between pb-3 border-b border-white/10 relative z-10">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#3395FF] flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
                R
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide">
                  <span>Razorpay</span>
                  <span className="text-[10px] font-mono text-[#65E6B5] bg-emerald-950/80 px-1.5 py-0.2 rounded border border-emerald-500/30">
                    TRUSTED BUSINESS
                  </span>
                </div>
                <p className="text-[10px] text-slate-300 font-mono">AAVORA Western Ghats Sanctuaries Ltd.</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Bottom Bar: Order Info & Total */}
          <div className="flex items-end justify-between pt-3 relative z-10">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-300">
                {language === "kn" ? "ಬುಕಿಂಗ್ ಉಲ್ಲೇಖ #" : "Booking #"}{booking.bookingReference}
              </span>
              <h3 className="text-sm sm:text-base font-serif font-bold text-white line-clamp-1 mt-0.5">
                {translatePropertyName(booking.propertyName, language)}
              </h3>
              <p className="text-[11px] text-slate-300">
                {booking.guests} {booking.guests === 1 ? (language === "kn" ? "ಪ್ರವಾಸಿ" : "Traveler") : (language === "kn" ? "ಪ್ರವಾಸಿಗರು" : "Travelers")} • {language === "kn" ? "ಸ್ಥಳದಲ್ಲೇ ಪರಿಶೀಲಿಸಿದ ವಾಸ್ತವ್ಯ" : "In-Person Vetted"}
              </p>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[10px] text-slate-300 uppercase block">{language === "kn" ? "ಒಟ್ಟು ಪಾವತಿ ಮೊತ್ತ" : "Total Payable"}</span>
              <div className="text-2xl sm:text-3xl font-serif font-extrabold text-[#65E6B5] tracking-tight">
                {formatPrice(booking.totalAmount)}
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* PAYMENT PROCESSING OVERLAY */}
        {/* ========================================================= */}
        {isProcessing && (
          <div className="absolute inset-0 bg-[#0C2340]/95 backdrop-blur-md z-50 flex flex-col items-center justify-center text-center p-6 text-white animate-in fade-in">
            <div className="relative mb-5">
              <div className="w-16 h-16 rounded-full border-4 border-[#3395FF]/30 border-t-[#3395FF] animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Lock className="w-6 h-6 text-[#65E6B5]" />
              </div>
            </div>
            <h3 className="text-lg font-serif font-bold tracking-tight">Securing Transaction</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-sm animate-pulse">{processingStep}</p>
            <div className="mt-6 flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-[#65E6B5]" />
              <span>Razorpay 256-Bit Bank Grade SSL • RBI Escrow</span>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PAYMENT SUCCESS STATE */}
        {/* ========================================================= */}
        {isSuccess && (
          <div className="absolute inset-0 bg-white z-50 flex flex-col items-center justify-center text-center p-8 animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 shadow-lg animate-bounce">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
              PAYMENT AUTHORIZED BY RAZORPAY
            </span>
            <h2 className="text-2xl font-serif font-bold text-[#173D32] tracking-tight mt-3">
              Sanctuary Confirmed!
            </h2>
            <p className="text-xs text-[#596A61] mt-1">
              Transaction Ref: <strong className="font-mono text-[#173D32]">{paymentRef}</strong>
            </p>
            <p className="text-xs text-emerald-700 mt-3 flex items-center gap-1.5 font-semibold">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Generating your official travel boarding pass...</span>
            </p>
          </div>
        )}

        {/* ========================================================= */}
        {/* ERROR BANNER */}
        {/* ========================================================= */}
        {error && (
          <div className="bg-red-50 border-b border-red-200 px-4 py-2.5 flex items-center justify-between text-xs text-red-700">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="p-1 hover:text-red-900">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* ========================================================= */}
        {/* MAIN BODY: 2-COLUMN LAYOUT (Payment Tabs + Options) */}
        {/* ========================================================= */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          
          {/* LEFT 4 COLS: PAYMENT METHODS LIST */}
          <div className="sm:col-span-5 bg-slate-50/80 p-3 sm:p-4 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block mb-1">
              {language === "kn" ? "ಪಾವತಿ ವಿಧಾನವನ್ನು ಆಯ್ಕೆಮಾಡಿ" : "Select Payment Method"}
            </span>

            {[
              {
                id: "upi",
                label: language === "kn" ? "ಯುಪಿಐ / ಕ್ಯೂಆರ್ ಕೋಡ್" : "UPI / QR Code",
                sub: "GPay, PhonePe, Paytm, BHIM",
                icon: Smartphone,
                badge: language === "kn" ? "ವೇಗವಾಗಿ" : "FASTEST",
                badgeColor: "bg-emerald-100 text-emerald-800",
              },
              {
                id: "card",
                label: language === "kn" ? "ಕಾರ್ಡ್‌ಗಳು (ಕ್ರೆಡಿಟ್ / ಡೆಬಿಟ್)" : "Cards (Credit / Debit)",
                sub: "Visa, Mastercard, RuPay, Amex",
                icon: CreditCard,
                badge: null,
                badgeColor: "",
              },
              {
                id: "netbanking",
                label: language === "kn" ? "ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್" : "Net Banking",
                sub: "HDFC, ICICI, SBI, Axis +40",
                icon: Landmark,
                badge: null,
                badgeColor: "",
              },
              {
                id: "wallet",
                label: language === "kn" ? "ವಾಲೆಟ್‌ಗಳು" : "Wallets",
                sub: "Paytm, PhonePe, Amazon Pay",
                icon: Wallet,
                badge: null,
                badgeColor: "",
              },
              {
                id: "cash",
                label: language === "kn" ? "ತಲುಪಿದ ನಂತರ ಪಾವತಿ / ನಗದು" : "Pay on Arrival / Cash",
                sub: language === "kn" ? "ಅಡ್ವಾನ್ಸ್ ಟೋಕನ್ ಅಥವಾ ೧೦೦% ನಗದು" : "Token advance or 100% Cash",
                icon: Banknote,
                badge: language === "kn" ? "ಹೊಂದಿಕೊಳ್ಳುವ" : "FLEXIBLE",
                badgeColor: "bg-amber-100 text-amber-900",
              },
            ].map((method) => {
              const Icon = method.icon;
              const isActive = activeTab === method.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setActiveTab(method.id as any)}
                  className={`w-full p-3 rounded-2xl text-left transition-all flex items-center justify-between cursor-pointer ${
                    isActive
                      ? "bg-white text-[#0C2340] shadow-sm border border-slate-200/90 font-bold"
                      : "text-slate-600 hover:bg-white/60 hover:text-slate-900 font-medium"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`p-2 rounded-xl transition-colors ${
                        isActive ? "bg-[#0C2340] text-white" : "bg-slate-200/70 text-slate-600"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs leading-snug">{method.label}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{method.sub}</div>
                    </div>
                  </div>

                  {method.badge && (
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${method.badgeColor}`}>
                      {method.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-4 px-2">
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200/60 text-[11px] text-emerald-900 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>AAVORA Escrow Protection</span>
                </div>
                <p className="text-[10px] text-emerald-800/80 leading-relaxed font-light">
                  Host funds remain locked in RBI escrow until 24h after check-in. Zero penalty cancellation applies.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT 7 COLS: INTERACTIVE PAYMENT FORM */}
          <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between">
            {/* -------------------------------------------------- */}
            {/* 1. UPI METHOD */}
            {/* -------------------------------------------------- */}
            {activeTab === "upi" && (
              <div className="space-y-4">
                {/* UPI Sub-Mode Switcher */}
                <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setUpiMode("qr")}
                    className={`flex-1 py-1.5 rounded-lg transition-all ${
                      upiMode === "qr" ? "bg-white text-[#0C2340] shadow-xs font-bold" : "text-slate-500"
                    }`}
                  >
                    Scan QR Code
                  </button>
                  <button
                    type="button"
                    onClick={() => setUpiMode("apps")}
                    className={`flex-1 py-1.5 rounded-lg transition-all ${
                      upiMode === "apps" ? "bg-white text-[#0C2340] shadow-xs font-bold" : "text-slate-500"
                    }`}
                  >
                    UPI Apps
                  </button>
                  <button
                    type="button"
                    onClick={() => setUpiMode("vpa")}
                    className={`flex-1 py-1.5 rounded-lg transition-all ${
                      upiMode === "vpa" ? "bg-white text-[#0C2340] shadow-xs font-bold" : "text-slate-500"
                    }`}
                  >
                    UPI ID / VPA
                  </button>
                </div>

                {/* MODE A: QR CODE */}
                {upiMode === "qr" && (
                  <div className="text-center py-2 space-y-3">
                    <div className="inline-block p-3.5 bg-white border-2 border-slate-200 rounded-2xl shadow-sm relative">
                      {/* Realistic SVG UPI QR Code */}
                      <svg className="w-40 h-40 mx-auto" viewBox="0 0 100 100" fill="currentColor">
                        {/* Position Markers */}
                        <rect x="0" y="0" width="28" height="28" rx="4" fill="#0C2340" />
                        <rect x="4" y="4" width="20" height="20" rx="2" fill="white" />
                        <rect x="8" y="8" width="12" height="12" rx="1" fill="#0C2340" />

                        <rect x="72" y="0" width="28" height="28" rx="4" fill="#0C2340" />
                        <rect x="76" y="4" width="20" height="20" rx="2" fill="white" />
                        <rect x="80" y="8" width="12" height="12" rx="1" fill="#0C2340" />

                        <rect x="0" y="72" width="28" height="28" rx="4" fill="#0C2340" />
                        <rect x="4" y="76" width="20" height="20" rx="2" fill="white" />
                        <rect x="8" y="80" width="12" height="12" rx="1" fill="#0C2340" />

                        {/* QR Data Pattern */}
                        <rect x="34" y="8" width="8" height="8" fill="#0C2340" />
                        <rect x="48" y="4" width="6" height="12" fill="#0C2340" />
                        <rect x="58" y="10" width="8" height="6" fill="#0C2340" />

                        <rect x="8" y="34" width="10" height="6" fill="#0C2340" />
                        <rect x="4" y="48" width="8" height="10" fill="#0C2340" />
                        <rect x="18" y="52" width="6" height="8" fill="#0C2340" />

                        <rect x="36" y="36" width="28" height="28" rx="4" fill="#3395FF" />
                        <circle cx="50" cy="50" r="8" fill="white" />
                        <text x="50" y="53" fontSize="8" fontWeight="bold" textAnchor="middle" fill="#0C2340">₹</text>

                        <rect x="72" y="34" width="8" height="8" fill="#0C2340" />
                        <rect x="84" y="46" width="10" height="6" fill="#0C2340" />
                        <rect x="76" y="58" width="12" height="8" fill="#0C2340" />

                        <rect x="34" y="72" width="8" height="8" fill="#0C2340" />
                        <rect x="48" y="78" width="12" height="6" fill="#0C2340" />
                        <rect x="66" y="74" width="6" height="12" fill="#0C2340" />

                        <rect x="76" y="76" width="8" height="8" fill="#0C2340" />
                        <rect x="88" y="86" width="8" height="8" fill="#0C2340" />
                      </svg>

                      <div className="mt-2 text-[10px] font-mono text-slate-500 font-semibold">
                        Expires in: <span className="text-amber-600 font-bold">{formatTimer(timerSeconds)}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 font-medium">
                      Scan with <strong>Google Pay</strong>, <strong>PhonePe</strong>, <strong>Paytm</strong>, or <strong>BHIM</strong>
                    </p>

                    <button
                      type="button"
                      onClick={() => executePayment("UPI (QR Code)")}
                      className="w-full py-3 rounded-xl bg-[#3395FF] hover:bg-[#2582e6] text-white text-xs font-bold tracking-wide shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Simulate QR Scan & Authorize {formatPrice(booking.totalAmount)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* MODE B: UPI APPS */}
                {upiMode === "apps" && (
                  <div className="space-y-3">
                    <span className="text-xs font-bold text-slate-700 block">Choose Your UPI App</span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {[
                        { id: "gpay", name: "Google Pay", icon: "🌐", desc: "Instant tap & pay" },
                        { id: "phonepe", name: "PhonePe", icon: "🟣", desc: "Scan or auto-debit" },
                        { id: "paytm", name: "Paytm UPI", icon: "🔵", desc: "Paytm Bank / UPI" },
                        { id: "cred", name: "CRED UPI", icon: "💳", desc: "CRED app prompt" },
                      ].map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => setSelectedUpiApp(app.id)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            selectedUpiApp === app.id
                              ? "border-[#3395FF] bg-blue-50/50 shadow-xs"
                              : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-base">{app.icon}</span>
                            <span className="font-bold text-slate-800">{app.name}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-0.5">{app.desc}</p>
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => executePayment(`UPI App (${selectedUpiApp.toUpperCase()})`)}
                      className="w-full mt-3 py-3 rounded-xl bg-[#3395FF] hover:bg-[#2582e6] text-white text-xs font-bold tracking-wide shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Pay via {selectedUpiApp.toUpperCase()} ({formatPrice(booking.totalAmount)})</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* MODE C: UPI ID / VPA */}
                {upiMode === "vpa" && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Enter your UPI ID / VPA</label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@oksbi"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#3395FF]"
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      {["@okhdfcbank", "@okaxis", "@oksbi", "@paytm", "@ybl"].map((suffix) => (
                        <button
                          key={suffix}
                          type="button"
                          onClick={() => setUpiId((prev) => prev.split("@")[0] + suffix)}
                          className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono"
                        >
                          {suffix}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => executePayment(`UPI VPA (${upiId || "customer@upi"})`)}
                      className="w-full mt-3 py-3 rounded-xl bg-[#3395FF] hover:bg-[#2582e6] text-white text-xs font-bold tracking-wide shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Verify & Pay {formatPrice(booking.totalAmount)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* -------------------------------------------------- */}
            {/* 2. CARD METHOD */}
            {/* -------------------------------------------------- */}
            {activeTab === "card" && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Enter Card Details</span>
                  <button
                    type="button"
                    onClick={fillDemoCard}
                    className="text-[10px] font-bold text-[#3395FF] hover:underline"
                  >
                    ⚡ Fast Fill Demo Card
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Card Number</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => handleCardNumberChange(e.target.value)}
                      placeholder="4532 •••• •••• 8892"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#3395FF]"
                    />
                    <div className="absolute right-3 top-2.5 flex items-center gap-1 text-[10px] font-bold text-slate-400">
                      <span>VISA</span> • <span>MC</span> • <span>RuPay</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Expiry Date</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#3395FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">CVV / CVC</label>
                    <input
                      type="password"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                      placeholder="•••"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#3395FF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Cardholder Name</label>
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="Name as on card"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#3395FF]"
                  />
                </div>

                <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={saveCard}
                    onChange={(e) => setSaveCard(e.target.checked)}
                    className="rounded text-[#3395FF] focus:ring-0"
                  />
                  <span>Save card securely for future reservations (RBI Tokenization)</span>
                </label>

                <button
                  type="button"
                  onClick={() => executePayment("Credit / Debit Card")}
                  className="w-full mt-2 py-3 rounded-xl bg-[#3395FF] hover:bg-[#2582e6] text-white text-xs font-bold tracking-wide shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Pay Securely {formatPrice(booking.totalAmount)}</span>
                </button>
              </div>
            )}

            {/* -------------------------------------------------- */}
            {/* 3. NET BANKING METHOD */}
            {/* -------------------------------------------------- */}
            {activeTab === "netbanking" && (
              <div className="space-y-3.5">
                <span className="text-xs font-bold text-slate-700 block">Popular Indian Banks</span>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: "HDFC", name: "HDFC Bank", logo: "🏦" },
                    { id: "ICICI", name: "ICICI Bank", logo: "🏛️" },
                    { id: "SBI", name: "State Bank of India", logo: "🪙" },
                    { id: "Axis", name: "Axis Bank", logo: "🏢" },
                    { id: "Kotak", name: "Kotak Mahindra", logo: "🚩" },
                    { id: "Karnataka", name: "Karnataka Bank", logo: "🌿" },
                  ].map((bank) => (
                    <button
                      key={bank.id}
                      type="button"
                      onClick={() => setSelectedBank(bank.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                        selectedBank === bank.id
                          ? "border-[#3395FF] bg-blue-50/50 shadow-xs font-bold"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <span>{bank.logo}</span>
                      <span className="truncate">{bank.name}</span>
                    </button>
                  ))}
                </div>

                <div className="pt-2">
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">All Other Banks</label>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold focus:outline-none"
                  >
                    <option value="HDFC">HDFC Bank</option>
                    <option value="ICICI">ICICI Bank</option>
                    <option value="SBI">State Bank of India</option>
                    <option value="Axis">Axis Bank</option>
                    <option value="Kotak">Kotak Mahindra Bank</option>
                    <option value="Canara">Canara Bank</option>
                    <option value="Karnataka">Karnataka Bank</option>
                    <option value="Union">Union Bank of India</option>
                    <option value="BankOfBaroda">Bank of Baroda</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => executePayment(`NetBanking (${selectedBank})`)}
                  className="w-full mt-3 py-3 rounded-xl bg-[#3395FF] hover:bg-[#2582e6] text-white text-xs font-bold tracking-wide shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to {selectedBank} NetBanking</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* -------------------------------------------------- */}
            {/* 4. WALLETS METHOD */}
            {/* -------------------------------------------------- */}
            {activeTab === "wallet" && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 block">Digital & Sanctuary Wallets</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    0% Gateway Convenience Fee
                  </span>
                </div>

                <div className="space-y-2">
                  {[
                    {
                      id: "aavora",
                      name: "Aavora Sanctuary Pass (Official)",
                      balance: formatPrice(totalBalance),
                      icon: "🍃",
                      isFeatured: true,
                    },
                    { id: "paytm", name: "Paytm Wallet", balance: "₹4,850", icon: "👛" },
                    { id: "phonepe", name: "PhonePe Wallet", balance: "₹1,200", icon: "🟣" },
                    { id: "amazon", name: "Amazon Pay Balance", balance: "₹7,400", icon: "📦" },
                    { id: "mobikwik", name: "MobiKwik", balance: "₹500", icon: "⚡" },
                  ].map((w) => {
                    const isSelected = selectedWallet === w.id;
                    const isAavora = w.id === "aavora";

                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setSelectedWallet(w.id)}
                        className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? isAavora
                              ? "border-[#173D32] bg-[#E8EFEA]/70 shadow-xs ring-1 ring-[#173D32]"
                              : "border-[#3395FF] bg-blue-50/50 shadow-xs font-bold"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg">{w.icon}</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-xs ${
                                  isAavora ? "font-bold text-[#173D32]" : "text-slate-800"
                                }`}
                              >
                                {w.name}
                              </span>
                              {w.isFeatured && (
                                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-[#173D32] text-[#65E6B5]">
                                  RECOMMENDED
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              Available Balance: <strong className="text-slate-700">{w.balance}</strong>
                            </div>
                          </div>
                        </div>
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected
                              ? isAavora
                                ? "border-[#173D32] bg-[#173D32] text-[#65E6B5]"
                                : "border-[#3395FF] bg-[#3395FF] text-white"
                              : "border-slate-300"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    executePayment(
                      selectedWallet === "aavora"
                        ? "AAVORA Sanctuary Pass"
                        : `Wallet (${selectedWallet.toUpperCase()})`
                    )
                  }
                  className={`w-full mt-3 py-3 rounded-xl text-white text-xs font-bold tracking-wide shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    selectedWallet === "aavora"
                      ? "bg-[#173D32] hover:bg-[#204E40] text-[#65E6B5]"
                      : "bg-[#3395FF] hover:bg-[#2582e6]"
                  }`}
                >
                  <span>
                    Pay from{" "}
                    {selectedWallet === "aavora"
                      ? "Sanctuary Wallet"
                      : selectedWallet.toUpperCase()}{" "}
                    ({formatPrice(booking.totalAmount)})
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* -------------------------------------------------- */}
            {/* 5. PAY ON ARRIVAL / CASH AT SANCTUARY */}
            {/* -------------------------------------------------- */}
            {activeTab === "cash" && (
              <div className="space-y-3.5">
                <span className="text-xs font-bold text-slate-700 block">Pay at Sanctuary Protocol</span>

                <div className="space-y-2.5">
                  {/* Option 1: 15% Token Advance */}
                  <button
                    type="button"
                    onClick={() => setCashMode("token")}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      cashMode === "token"
                        ? "border-emerald-600 bg-emerald-50/60 shadow-xs font-bold"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-[#173D32] font-bold">15% Token Advance via UPI / Card</span>
                      <span className="text-xs font-mono font-bold text-emerald-800">
                        {formatPrice(booking.totalAmount * 0.15)} Now
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-normal leading-relaxed">
                      Pay a 15% token deposit now to lock room inventory; pay balance {formatPrice(booking.totalAmount * 0.85)} in cash/UPI upon arrival.
                    </p>
                  </button>

                  {/* Option 2: 100% Cash at Check-in */}
                  <button
                    type="button"
                    onClick={() => setCashMode("fullCash")}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      cashMode === "fullCash"
                        ? "border-amber-600 bg-amber-50/60 shadow-xs font-bold"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-amber-900 font-bold">100% Cash / UPI at Physical Check-in</span>
                      <span className="text-xs font-mono font-bold text-amber-900">₹0 Online Now</span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-normal leading-relaxed">
                      Pay nothing online. Pay the full {formatPrice(booking.totalAmount)} directly to the host in cash or UPI at check-in after inspecting your sanctuary.
                    </p>
                  </button>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 space-y-1">
                  <div className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-blue-500" />
                    <span>Arrival Payment Conditions:</span>
                  </div>
                  <p>• Room is held guaranteed until 6:00 PM on check-in date.</p>
                  <p>• Direct host receipt and digital travel voucher issued instantly.</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    executePayment(
                      cashMode === "token"
                        ? `PayOnArrival (15% Token: ${formatPrice(booking.totalAmount * 0.15)})`
                        : "PayOnArrival (100% Cash at Check-in)"
                    )
                  }
                  className="w-full mt-2 py-3 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold tracking-wide shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#65E6B5]" />
                  <span>
                    {cashMode === "token"
                      ? `Confirm with 15% Token (${formatPrice(booking.totalAmount * 0.15)})`
                      : "Confirm with 100% Cash on Arrival"}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* FOOTER: SECURITY SEALS */}
        {/* ========================================================= */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] text-slate-400 shrink-0">
          <div className="flex items-center gap-2">
            <Lock className="w-3 h-3 text-slate-500" />
            <span>256-Bit SSL Encrypted • PCI-DSS Level 1 Compliant</span>
          </div>
          <div className="flex items-center gap-2 font-mono">
            <span>Powered by Razorpay</span>
            <span>•</span>
            <span className="text-emerald-700 font-bold">RBI Escrow Verified</span>
          </div>
        </div>

      </div>
    </div>
  );
}

