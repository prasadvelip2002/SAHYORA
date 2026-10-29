"use client";

import React, { useState } from "react";
import { useWallet, WalletTransaction } from "@/context/WalletContext";
import { useLanguage } from "@/context/LanguageContext";
import { toKannadaDigits } from "@/lib/translations";
import {
  Wallet,
  X,
  PlusCircle,
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  QrCode,
  Gift,
  HelpCircle,
  Copy,
  Check,
  Zap,
} from "lucide-react";

export default function WalletModal() {
  const {
    balance,
    rewardCredits,
    totalBalance,
    tier,
    tierKn,
    cashbackRate,
    transactions,
    isWalletOpen,
    closeWallet,
    addFunds,
  } = useWallet();

  const { language } = useLanguage();
  const isKn = language === "kn";

  const [activeTab, setActiveTab] = useState<"passbook" | "topup" | "gift">("passbook");
  const [topUpAmount, setTopUpAmount] = useState<number>(1000);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [selectedMethod, setSelectedMethod] = useState<string>("UPI (Google Pay / PhonePe)");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showSuccessNotice, setShowSuccessNotice] = useState<boolean>(false);
  const [txFilter, setTxFilter] = useState<"all" | "credit" | "debit" | "cashback">("all");
  const [copiedPassId, setCopiedPassId] = useState(false);

  // Gift Form
  const [giftRecipient, setGiftRecipient] = useState("");
  const [giftAmount, setGiftAmount] = useState(500);
  const [giftSentNotice, setGiftSentNotice] = useState(false);

  if (!isWalletOpen) return null;

  const formatPrice = (val: number) => {
    const formatted = `₹${val.toLocaleString("en-IN")}`;
    return isKn ? toKannadaDigits(formatted) : formatted;
  };

  const handleTopUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmt = customAmount ? parseFloat(customAmount) : topUpAmount;
    if (!finalAmt || isNaN(finalAmt) || finalAmt <= 0) return;

    setIsProcessing(true);
    const success = await addFunds(finalAmt, selectedMethod);
    setIsProcessing(false);

    if (success) {
      setShowSuccessNotice(true);
      setCustomAmount("");
      setTimeout(() => {
        setShowSuccessNotice(false);
        setActiveTab("passbook");
      }, 1600);
    }
  };

  const handleCopyPassId = () => {
    navigator.clipboard.writeText("AAV-7029-4109-8812");
    setCopiedPassId(true);
    setTimeout(() => setCopiedPassId(false), 2000);
  };

  const filteredTransactions = transactions.filter((tx) => {
    if (txFilter === "all") return true;
    if (txFilter === "credit") return tx.type === "credit";
    if (txFilter === "debit") return tx.type === "debit";
    if (txFilter === "cashback") return tx.category === "cashback";
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col bg-[#F8F6F0] rounded-[32px] sm:rounded-[36px] shadow-2xl border border-[#D8DFD9] overflow-hidden">
        
        {/* HEADER BAR */}
        <div className="flex items-center justify-between px-6 py-4.5 bg-white border-b border-[#D8DFD9]/80 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#173D32] text-[#65E6B5] flex items-center justify-center shadow-xs">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#173D32] leading-tight">
                  {isKn ? "ಆವೋರ ನಿಸರ್ಗ ವಾಲೆಟ್" : "Aavora Sanctuary Wallet"}
                </h3>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>{isKn ? "ಸುರಕ್ಷಿತ ವಾಲೆಟ್" : "100% Vetted & Insured"}</span>
                </span>
              </div>
              <p className="text-[11px] text-[#596A61]">
                {isKn ? "ತ್ವರಿತ ಬುಕಿಂಗ್, ಶೂನ್ಯ ಶುಲ್ಕ ಮತ್ತು ನಗದು ಹಿಂಪಡೆಯುವಿಕೆ" : "1-Click instant bookings & exclusive Western Ghats perks"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeWallet}
            className="w-8 h-8 rounded-full bg-[#E8EFEA] hover:bg-[#173D32] hover:text-white text-[#173D32] flex items-center justify-center transition-all cursor-pointer"
            aria-label="Close Wallet"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-6 scrollbar-none flex-1">
          
          {/* 1. EMERALD LUXURY DIGITAL PASS CARD */}
          <div className="relative rounded-[28px] overflow-hidden p-6 text-white shadow-xl bg-gradient-to-br from-[#0A1B14] via-[#173D32] to-[#0D2E24] border border-[#244D3E] select-none group">
            {/* Ambient Background Radial Glow */}
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-[#65E6B5]/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

            {/* Card Header */}
            <div className="relative z-10 flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="font-serif font-black tracking-widest text-xs uppercase text-[#65E6B5]">
                  A A V O R A
                </span>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-white/10 backdrop-blur-md text-stone-200 border border-white/15">
                  Sanctuary Pass
                </span>
              </div>

              {/* Tier Pill */}
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500/30 to-[#65E6B5]/20 border border-[#65E6B5]/40 text-[#65E6B5] text-[11px] font-bold shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isKn ? tierKn : tier}</span>
                <span className="text-white/60">•</span>
                <span className="text-amber-300 font-mono">{cashbackRate}% CB</span>
              </div>
            </div>

            {/* Card Balance Display */}
            <div className="relative z-10 space-y-1 mb-6">
              <span className="text-[11px] uppercase tracking-wider text-emerald-200/80 font-medium">
                {isKn ? "ಒಟ್ಟು ಲಭ್ಯವಿರುವ ಖರೀದಿ ಮೊತ್ತ" : "Total Available Balance"}
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-white drop-shadow">
                  {formatPrice(totalBalance)}
                </span>
                <span className="text-xs font-mono text-[#65E6B5] font-semibold">
                  INR
                </span>
              </div>

              {/* Breakdown Pill */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                <span className="px-2.5 py-0.5 rounded-md bg-black/40 border border-white/10 text-stone-300 font-mono">
                  {isKn ? "ನಗದು ಖಾತೆ:" : "Cash Wallet:"} <strong className="text-white">{formatPrice(balance)}</strong>
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-[#65E6B5]/20 border border-[#65E6B5]/30 text-[#65E6B5] font-mono">
                  {isKn ? "ಪ್ರಯಾಣ ಬೋನಸ್:" : "Travel Bonus:"} <strong className="text-white">{formatPrice(rewardCredits)}</strong>
                </span>
              </div>
            </div>

            {/* Card Footer: Chip + Pass ID */}
            <div className="relative z-10 flex items-center justify-between pt-2 border-t border-white/10 text-[11px] text-stone-300 font-mono">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyPassId}
                  className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                  title="Copy Pass Number"
                >
                  <span>AAV-7029-4109-8812</span>
                  {copiedPassId ? (
                    <Check className="w-3 h-3 text-[#65E6B5]" />
                  ) : (
                    <Copy className="w-3 h-3 text-stone-400" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1 text-[10px] text-emerald-200/70">
                <Zap className="w-3 h-3 text-[#65E6B5]" />
                <span>{isKn ? "ಶೂನ್ಯ ಗೇಟ್‌ವೇ ಶುಲ್ಕ" : "Zero Gateway Fee"}</span>
              </div>
            </div>
          </div>

          {/* 2. TABBED ACTION NAVIGATION */}
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-[#D8DFD9] shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab("passbook")}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === "passbook"
                  ? "bg-[#173D32] text-white shadow-xs"
                  : "text-[#596A61] hover:text-[#173D32] hover:bg-[#F8F6F0]"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{isKn ? "ಪಾಸ್‌ಬುಕ್ & ಇತಿಹಾಸ" : "Passbook & Logs"}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("topup")}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === "topup"
                  ? "bg-[#173D32] text-white shadow-xs"
                  : "text-[#596A61] hover:text-[#173D32] hover:bg-[#F8F6F0]"
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{isKn ? "ಹಣ ಸೇರಿಸಿ (ಟಾಪ್-ಅಪ್)" : "Add Funds (Top-Up)"}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("gift")}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === "gift"
                  ? "bg-[#173D32] text-white shadow-xs"
                  : "text-[#596A61] hover:text-[#173D32] hover:bg-[#F8F6F0]"
              }`}
            >
              <Gift className="w-3.5 h-3.5" />
              <span>{isKn ? "ಉಡುಗೊರೆ ಕಾರ್ಡ್" : "Gift Credits"}</span>
            </button>
          </div>

          {/* 3. TAB CONTENT */}

          {/* TAB: PASSBOOK / TRANSACTIONS */}
          {activeTab === "passbook" && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#173D32] uppercase tracking-wider">
                  {isKn ? "ಇತ್ತೀಚಿನ ವಹಿವಾಟುಗಳು" : "Recent Sanctuary Transactions"}
                </span>

                {/* Filter Pills */}
                <div className="flex items-center gap-1 text-[11px]">
                  {(
                    [
                      { id: "all", label: isKn ? "ಎಲ್ಲಾ" : "All" },
                      { id: "credit", label: isKn ? "ಜಮಾ" : "Added" },
                      { id: "debit", label: isKn ? "ವೆಚ್ಚ" : "Spent" },
                      { id: "cashback", label: isKn ? "ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್" : "Cashback" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setTxFilter(f.id)}
                      className={`px-2.5 py-1 rounded-full font-semibold transition-all cursor-pointer ${
                        txFilter === f.id
                          ? "bg-[#173D32] text-white font-bold"
                          : "text-[#596A61] hover:bg-white"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#D8DFD9] divide-y divide-[#E8EFEA] overflow-hidden shadow-2xs">
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((tx) => {
                    const isCredit = tx.type === "credit";
                    return (
                      <div
                        key={tx.id}
                        className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-[#F8F6F0]/60 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isCredit
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-rose-50 text-rose-700 border border-rose-200"
                            }`}
                          >
                            {isCredit ? (
                              <ArrowDownLeft className="w-4 h-4 stroke-[2.5]" />
                            ) : (
                              <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-[#202722] truncate">
                              {isKn ? tx.titleKn : tx.title}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] sm:text-[11px] text-[#596A61] mt-0.5">
                              <span>{tx.date}</span>
                              <span>•</span>
                              <span className="font-mono">{tx.referenceId}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`text-xs sm:text-sm font-mono font-bold block ${
                              isCredit ? "text-emerald-700" : "text-stone-800"
                            }`}
                          >
                            {isCredit ? "+" : "-"}
                            {formatPrice(tx.amount)}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-800">
                            {tx.status}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-8 text-center text-xs text-[#596A61]">
                    {isKn ? "ಯಾವುದೇ ವಹಿವಾಟುಗಳು ಕಂಡುಬಂದಿಲ್ಲ" : "No transactions found in this filter."}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: TOP UP / ADD FUNDS */}
          {activeTab === "topup" && (
            <form onSubmit={handleTopUpSubmit} className="space-y-4">
              {showSuccessNotice && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in zoom-in-95">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {isKn
                      ? "ಹಣವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನಿಮ್ಮ ಆವೋರ ವಾಲೆಟ್‌ಗೆ ಜಮಾ ಮಾಡಲಾಗಿದೆ!"
                      : "Funds successfully added to your Sanctuary Wallet!"}
                  </span>
                </div>
              )}

              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#D8DFD9] shadow-2xs space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#173D32] block mb-2">
                    {isKn ? "ಮೊತ್ತವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ನಮೂದಿಸಿ (₹)" : "Select Quick Amount or Enter Custom (₹)"}
                  </label>

                  {/* Quick Preset Buttons */}
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {[500, 1000, 2500, 5000].map((amt) => {
                      const isSelected = !customAmount && topUpAmount === amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            setCustomAmount("");
                            setTopUpAmount(amt);
                          }}
                          className={`py-2 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer border ${
                            isSelected
                              ? "bg-[#173D32] text-[#65E6B5] border-[#173D32] shadow-xs"
                              : "bg-[#F8F6F0] text-[#173D32] border-[#D8DFD9] hover:bg-[#E8EFEA]"
                          }`}
                        >
                          +{formatPrice(amt)}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Amount Input */}
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#596A61]">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="100"
                      max="100000"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder={isKn ? "ಕಸ್ಟಮ್ ಮೊತ್ತ ನಮೂದಿಸಿ (ಉದಾ. 3000)" : "Enter custom amount (e.g. 3000)"}
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-[#D8DFD9] text-xs sm:text-sm font-semibold focus:outline-none focus:border-[#173D32] bg-[#F8F6F0]/50"
                    />
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div>
                  <label className="text-xs font-bold text-[#173D32] block mb-2">
                    {isKn ? "ಪಾವತಿ ವಿಧಾನ" : "Payment Provider"}
                  </label>
                  <div className="space-y-2">
                    {[
                      { id: "UPI (Google Pay / PhonePe)", desc: "Instant 0% fee credit" },
                      { id: "NetBanking (HDFC / SBI / ICICI)", desc: "Direct bank transfer" },
                      { id: "Debit / Credit Card (Visa / Mastercard)", desc: "Instant load" },
                    ].map((m) => (
                      <label
                        key={m.id}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                          selectedMethod === m.id
                            ? "bg-[#E8EFEA]/60 border-[#173D32] ring-1 ring-[#173D32]"
                            : "bg-white border-[#D8DFD9] hover:bg-[#F8F6F0]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name="wallet-topup-method"
                            checked={selectedMethod === m.id}
                            onChange={() => setSelectedMethod(m.id)}
                            className="text-[#173D32] focus:ring-[#173D32]"
                          />
                          <span className="text-xs font-bold text-[#202722]">{m.id}</span>
                        </div>
                        <span className="text-[10px] text-emerald-800 font-semibold">{m.desc}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Submit CTA */}
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3 rounded-full bg-[#173D32] hover:bg-[#204E40] text-[#65E6B5] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>{isKn ? "ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗುತ್ತಿದೆ..." : "Securing Payment Gateway..."}</span>
                  ) : (
                    <>
                      <PlusCircle className="w-4 h-4" />
                      <span>
                        {isKn
                          ? `${formatPrice(customAmount ? parseFloat(customAmount) : topUpAmount)} ಹಣವನ್ನು ಸೇರಿಸಿ`
                          : `Add ${formatPrice(customAmount ? parseFloat(customAmount) : topUpAmount)} Instantly`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB: GIFT / SEND CREDITS */}
          {activeTab === "gift" && (
            <div className="bg-white rounded-2xl p-5 border border-[#D8DFD9] shadow-2xs space-y-4">
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#173D32] flex items-center gap-2">
                  <Gift className="w-4 h-4 text-emerald-700" />
                  <span>{isKn ? "ಪ್ರಯಾಣ ಪಾಲುದಾರರಿಗೆ ಕ್ರೆಡಿಟ್ಸ್ ಕಳುಹಿಸಿ" : "Gift Sanctuary Pass to a Friend"}</span>
                </h4>
                <p className="text-[11px] text-[#596A61] mt-0.5">
                  {isKn
                    ? "ನಿಮ್ಮ ಸ್ನೇಹಿತರಿಗೆ ದಾಂಡೇಲಿ, ಗೋಕರ್ಣ ಅಥವಾ ಜೋಯಿಡಾ ಪ್ರವಾಸಕ್ಕೆ ಉಡುಗೊರೆ ನೀಡಿ."
                    : "Transfer travel credits instantly with 0 deduction fee to any phone number or email."}
                </p>
              </div>

              {giftSentNotice && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{isKn ? "ಉಡುಗೊರೆ ವೋಚರ್ ಯಶಸ್ವಿಯಾಗಿ ಕಳುಹಿಸಲಾಗಿದೆ!" : "Gift voucher sent successfully via SMS & Email!"}</span>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-[#202722] block mb-1">
                    {isKn ? "ಸ್ವೀಕರಿಸುವವರ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಅಥವಾ ಇಮೇಲ್" : "Recipient's Mobile Number or Email"}
                  </label>
                  <input
                    type="text"
                    value={giftRecipient}
                    onChange={(e) => setGiftRecipient(e.target.value)}
                    placeholder="+91 98765 43210 / explorer@aavora.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8DFD9] text-xs font-semibold focus:outline-none focus:border-[#173D32] bg-[#F8F6F0]/50"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#202722] block mb-1">
                    {isKn ? "ಉಡುಗೊರೆ ಮೊತ್ತ" : "Gift Amount"}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[500, 1000, 2000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setGiftAmount(amt)}
                        className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          giftAmount === amt
                            ? "bg-[#173D32] text-[#65E6B5] border-[#173D32]"
                            : "bg-[#F8F6F0] text-[#173D32] border-[#D8DFD9]"
                        }`}
                      >
                        {formatPrice(amt)}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!giftRecipient) return;
                    setGiftSentNotice(true);
                    setTimeout(() => setGiftSentNotice(false), 3000);
                  }}
                  className="w-full py-2.5 rounded-full bg-[#173D32] text-white hover:bg-[#204E40] text-xs font-bold transition-all mt-2 cursor-pointer"
                >
                  {isKn ? "ಉಡುಗೊರೆ ವೋಚರ್ ಕಳುಹಿಸಿ" : "Generate & Send Sanctuary Gift Card"}
                </button>
              </div>
            </div>
          )}

          {/* 4. SANCTUARY PERKS BANNER */}
          <div className="p-4 rounded-2xl bg-[#E8EFEA] border border-[#D8DFD9] space-y-2">
            <span className="text-[11px] font-bold text-[#173D32] uppercase tracking-wider block">
              {isKn ? "ಆವೋರ ವಾಲೆಟ್‌ನ ವಿಶೇಷ ಸೌಲಭ್ಯಗಳು" : "Why Travelers Love Sanctuary Wallet"}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs text-[#202722]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-[11px]">{isKn ? "1-ಕ್ಲಿಕ್ ಪಾವತಿ" : "1-Click Checkout"}</strong>
                  <span className="text-[10px] text-[#596A61] leading-tight block">
                    {isKn ? "ಯಾವುದೇ ಒಟಿಪಿ ಕಾಯುವಿಕೆ ಇಲ್ಲ" : "Instant booking lock without waiting for bank OTP"}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-[11px]">{isKn ? "60-ಸೆಕೆಂಡು ಮರುಪಾವತಿ" : "60-Sec Refunds"}</strong>
                  <span className="text-[10px] text-[#596A61] leading-tight block">
                    {isKn ? "ನೇರವಾಗಿ ತಕ್ಷಣವೇ ವಾಲೆಟ್‌ಗೆ ಜಮಾ" : "Zero delays on cancellations directly back to wallet"}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-[11px]">{isKn ? "2% ಗ್ಯಾರಂಟಿ ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್" : "2% Instant Cashback"}</strong>
                  <span className="text-[10px] text-[#596A61] leading-tight block">
                    {isKn ? "ಪ್ರತಿ ಹೋಮ್‌ಸ್ಟೇ ಬುಕಿಂಗ್‌ಗೆ ಕ್ರೆಡಿಟ್ಸ್" : "Auto-credited on every river stay and tour"}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* MODAL FOOTER */}
        <div className="px-6 py-3.5 bg-white border-t border-[#D8DFD9] flex items-center justify-between text-[11px] text-[#596A61] shrink-0">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>{isKn ? "ಆರ್‌.ಬಿ‌.ಐ ಮಾರ್ಗಸೂಚಿಗಳ ಅಡಿಯಲ್ಲಿ ಸುರಕ್ಷಿತ" : "Protected by RBI-regulated banking infrastructure"}</span>
          </div>

          <button
            type="button"
            onClick={closeWallet}
            className="px-4 py-1.5 rounded-full bg-[#F8F6F0] hover:bg-[#E8EFEA] text-[#173D32] font-bold text-xs transition-colors cursor-pointer"
          >
            {isKn ? "ಮುಚ್ಚಿ" : "Done"}
          </button>
        </div>

      </div>
    </div>
  );
}

