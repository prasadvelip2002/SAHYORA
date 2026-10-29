"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useWallet } from "@/context/WalletContext";
import { useLanguage } from "@/context/LanguageContext";
import { toKannadaDigits } from "@/lib/translations";
import {
  Wallet,
  ArrowLeft,
  PlusCircle,
  Clock,
  Gift,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft,
  Copy,
  Check,
  Zap,
} from "lucide-react";

export default function WalletPage() {
  const {
    balance,
    rewardCredits,
    totalBalance,
    tier,
    tierKn,
    cashbackRate,
    transactions,
    addFunds,
  } = useWallet();

  const { language } = useLanguage();
  const isKn = language === "kn";

  const [topUpAmount, setTopUpAmount] = useState<number>(1000);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);
  const [copiedPassId, setCopiedPassId] = useState<boolean>(false);

  const formatPrice = (val: number) => {
    const formatted = `₹${val.toLocaleString("en-IN")}`;
    return isKn ? toKannadaDigits(formatted) : formatted;
  };

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmt = customAmount ? parseFloat(customAmount) : topUpAmount;
    if (!finalAmt || isNaN(finalAmt) || finalAmt <= 0) return;

    setIsProcessing(true);
    const success = await addFunds(finalAmt, "UPI Top-Up");
    setIsProcessing(false);

    if (success) {
      setShowSuccess(true);
      setCustomAmount("");
      setTimeout(() => setShowSuccess(false), 2500);
    }
  };

  const handleCopyPassId = () => {
    navigator.clipboard.writeText("AAV-7029-4109-8812");
    setCopiedPassId(true);
    setTimeout(() => setCopiedPassId(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#F8F6F0] py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        
        {/* Back Link & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#596A61] hover:text-[#173D32] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isKn ? "ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ" : "Back to Home"}</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>{isKn ? "ಆರ್‌.ಬಿ‌.ಐ ಪರಿಶೀಲಿತ" : "RBI Regulated • 100% Escrow Insured"}</span>
            </span>
          </div>
        </div>

        <div>
          <h1 className="text-2xl sm:text-4xl font-serif font-black text-[#173D32]">
            {isKn ? "ಆವೋರ ನಿಸರ್ಗ ವಾಲೆಟ್" : "Aavora Sanctuary Wallet"}
          </h1>
          <p className="text-xs sm:text-sm text-[#596A61] mt-1">
            {isKn
              ? "ನಿಮ್ಮ ಎಲ್ಲಾ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ವಾಸ್ತವ್ಯಗಳು, ನದಿ ಸಾಹಸಗಳು ಮತ್ತು ಬುಕಿಂಗ್‌ಗಳಿಗೆ 1-ಕ್ಲಿಕ್ ವೇಗದ ಪಾವತಿ."
              : "Manage your travel credits, instant cashbacks, and 1-click booking passes for Western Ghats sanctuaries."}
          </p>
        </div>

        {/* 1. EMERALD LUXURY DIGITAL PASS CARD */}
        <div className="relative rounded-[32px] overflow-hidden p-6 sm:p-8 text-white shadow-2xl bg-gradient-to-br from-[#0A1B14] via-[#173D32] to-[#0D2E24] border border-[#244D3E]">
          <div className="absolute -top-16 -right-16 w-80 h-80 bg-[#65E6B5]/15 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <span className="font-serif font-black tracking-widest text-sm uppercase text-[#65E6B5]">
                A A V O R A
              </span>
              <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-white/10 text-stone-200 border border-white/20">
                Official Sanctuary Pass
              </span>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-1 rounded-full bg-gradient-to-r from-emerald-500/30 to-[#65E6B5]/20 border border-[#65E6B5]/40 text-[#65E6B5] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isKn ? tierKn : tier}</span>
              <span className="text-white/60">•</span>
              <span className="text-amber-300 font-mono">{cashbackRate}% CB</span>
            </div>
          </div>

          <div className="relative z-10 space-y-2 mb-8">
            <span className="text-xs uppercase tracking-wider text-emerald-200/80 font-medium">
              {isKn ? "ಒಟ್ಟು ಲಭ್ಯವಿರುವ ಖರೀದಿ ಮೊತ್ತ" : "Total Available Balance"}
            </span>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl sm:text-5xl font-serif font-black tracking-tight text-white drop-shadow">
                {formatPrice(totalBalance)}
              </span>
              <span className="text-sm font-mono text-[#65E6B5] font-bold">INR</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
              <span className="px-3 py-1 rounded-lg bg-black/40 border border-white/10 text-stone-300 font-mono">
                {isKn ? "ನಗದು ಖಾತೆ:" : "Cash Wallet:"} <strong className="text-white">{formatPrice(balance)}</strong>
              </span>
              <span className="px-3 py-1 rounded-lg bg-[#65E6B5]/20 border border-[#65E6B5]/30 text-[#65E6B5] font-mono">
                {isKn ? "ಪ್ರಯಾಣ ಬೋನಸ್:" : "Travel Bonus:"} <strong className="text-white">{formatPrice(rewardCredits)}</strong>
              </span>
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10 text-xs text-stone-300 font-mono">
            <button
              type="button"
              onClick={handleCopyPassId}
              className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
            >
              <span>AAV-7029-4109-8812</span>
              {copiedPassId ? (
                <Check className="w-3.5 h-3.5 text-[#65E6B5]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-stone-400" />
              )}
            </button>

            <span className="text-xs text-emerald-200/80 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#65E6B5]" />
              <span>{isKn ? "1-ಕ್ಲಿಕ್ ಪಾವತಿ • ಶೂನ್ಯ ಶುಲ್ಕ" : "1-Click Checkout • Zero Gateway Fees"}</span>
            </span>
          </div>
        </div>

        {/* 2. TOP UP SECTION */}
        <div className="bg-white rounded-[32px] p-6 sm:p-8 border border-[#D8DFD9] shadow-sm space-y-5">
          <div>
            <h2 className="text-lg font-serif font-bold text-[#173D32]">
              {isKn ? "ವಾಲೆಟ್‌ಗೆ ಹಣ ಸೇರಿಸಿ (ತ್ವರಿತ ಟಾಪ್-ಅಪ್)" : "Top Up Sanctuary Wallet"}
            </h2>
            <p className="text-xs text-[#596A61] mt-0.5">
              {isKn
                ? "ಯುಪಿಐ, ನೆಟ್‌ಬ್ಯಾಂಕಿಂಗ್ ಅಥವಾ ಕಾರ್ಡ್ ಮೂಲಕ ತಕ್ಷಣವೇ ಹಣ ಸೇರಿಸಿ."
                : "Add funds via UPI (Google Pay, PhonePe), NetBanking, or Credit/Debit Card instantly."}
            </p>
          </div>

          {showSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in zoom-in-95">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                {isKn
                  ? "ಹಣವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನಿಮ್ಮ ಆವೋರ ವಾಲೆಟ್‌ಗೆ ಜಮಾ ಮಾಡಲಾಗಿದೆ!"
                  : "Funds successfully added to your Sanctuary Wallet!"}
              </span>
            </div>
          )}

          <form onSubmit={handleTopUp} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                    className={`py-3 rounded-2xl font-mono text-sm font-bold transition-all border cursor-pointer ${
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

            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold text-[#596A61]">
                ₹
              </span>
              <input
                type="number"
                min="100"
                max="100000"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder={isKn ? "ಕಸ್ಟಮ್ ಮೊತ್ತ ನಮೂದಿಸಿ (ಉದಾ. 3,500)" : "Enter custom amount (e.g. 3500)"}
                className="w-full pl-9 pr-4 py-3 rounded-2xl border border-[#D8DFD9] text-sm font-semibold focus:outline-none focus:border-[#173D32] bg-[#F8F6F0]/50"
              />
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3.5 rounded-full bg-[#173D32] hover:bg-[#204E40] text-[#65E6B5] font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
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
          </form>
        </div>

        {/* 3. TRANSACTION HISTORY */}
        <div className="bg-white rounded-[32px] p-6 sm:p-8 border border-[#D8DFD9] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-serif font-bold text-[#173D32]">
              {isKn ? "ವಹಿವಾಟಿನ ಇತಿಹಾಸ" : "Sanctuary Passbook & History"}
            </h2>
            <span className="text-xs text-[#596A61] font-mono">
              {transactions.length} {isKn ? "ದಾಖಲೆಗಳು" : "Records"}
            </span>
          </div>

          <div className="divide-y divide-[#E8EFEA] border border-[#D8DFD9] rounded-2xl overflow-hidden">
            {transactions.map((tx) => {
              const isCredit = tx.type === "credit";
              return (
                <div
                  key={tx.id}
                  className="p-4 flex items-center justify-between gap-4 hover:bg-[#F8F6F0]/60 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isCredit
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="w-5 h-5 stroke-[2.5]" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#202722] truncate">
                        {isKn ? tx.titleKn : tx.title}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-[#596A61] mt-0.5">
                        <span>{tx.date}</span>
                        <span>•</span>
                        <span className="font-mono">{tx.referenceId}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-sm sm:text-base font-mono font-bold block ${
                        isCredit ? "text-emerald-700" : "text-stone-800"
                      }`}
                    >
                      {isCredit ? "+" : "-"}
                      {formatPrice(tx.amount)}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-800">
                      {tx.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}

