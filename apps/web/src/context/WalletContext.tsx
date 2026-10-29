"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface WalletTransaction {
  id: string;
  type: "credit" | "debit";
  category: "topup" | "booking" | "cashback" | "refund" | "gift";
  title: string;
  titleKn: string;
  description: string;
  amount: number;
  date: string;
  status: "completed" | "processing" | "failed";
  referenceId: string;
}

interface WalletContextType {
  balance: number;
  rewardCredits: number;
  totalBalance: number;
  tier: string;
  tierKn: string;
  cashbackRate: number;
  transactions: WalletTransaction[];
  isWalletOpen: boolean;
  openWallet: () => void;
  closeWallet: () => void;
  toggleWallet: () => void;
  addFunds: (amount: number, method: string) => Promise<boolean>;
  deductFunds: (amount: number, description: string, descriptionKn?: string) => Promise<boolean>;
}

const INITIAL_TRANSACTIONS: WalletTransaction[] = [
  {
    id: "tx-1",
    type: "credit",
    category: "cashback",
    title: "Monsoon River Rafting Cashback",
    titleKn: "ಮಳೆಗಾಲದ ರಿವರ್ ರಾಫ್ಟಿಂಗ್ ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್",
    description: "2% Instant cashback credited for Dandeli Rapid booking",
    amount: 350,
    date: "Today, 02:40 PM",
    status: "completed",
    referenceId: "AAV-CB-90214",
  },
  {
    id: "tx-2",
    type: "credit",
    category: "topup",
    title: "UPI Fast Top-Up",
    titleKn: "ಯುಪಿಐ ತ್ವರಿತ ಟಾಪ್-ಅಪ್",
    description: "Loaded via Google Pay (HDFC Bank ••4821)",
    amount: 1500,
    date: "Yesterday, 06:15 PM",
    status: "completed",
    referenceId: "AAV-TX-88301",
  },
  {
    id: "tx-3",
    type: "debit",
    category: "booking",
    title: "Devbagh Island Eco-Cottage Booking",
    titleKn: "ದೇವಭಾಗ್ ಐಲ್ಯಾಂಡ್ ಇಕೋ-ಕಾಟೇಜ್ ಮುಂಗಡ",
    description: "Advance lock deposit for 2 Nights stay",
    amount: 2100,
    date: "24 Oct 2026, 11:30 AM",
    status: "completed",
    referenceId: "AAV-BK-77412",
  },
  {
    id: "tx-4",
    type: "credit",
    category: "refund",
    title: "Sanctuary Welcome Bonus",
    titleKn: "ಆವೋರ ಸ್ವಾಗತ ಬೋನಸ್",
    description: "Welcome travel credits for verified Western Ghats explorer",
    amount: 500,
    date: "20 Oct 2026, 09:00 AM",
    status: "completed",
    referenceId: "AAV-WB-10023",
  },
];

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [balance, setBalance] = useState<number>(2500);
  const [rewardCredits, setRewardCredits] = useState<number>(500);
  const [transactions, setTransactions] = useState<WalletTransaction[]>(INITIAL_TRANSACTIONS);
  const [isWalletOpen, setIsWalletOpen] = useState<boolean>(false);

  // Load persisted wallet data if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem("aavora_wallet_data");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.balance === "number") setBalance(parsed.balance);
        if (typeof parsed.rewardCredits === "number") setRewardCredits(parsed.rewardCredits);
        if (Array.isArray(parsed.transactions)) setTransactions(parsed.transactions);
      }
    } catch {
      // Fallback to initial values
    }
  }, []);

  // Sync back to localStorage
  const syncStorage = (newBal: number, newCredits: number, newTxs: WalletTransaction[]) => {
    try {
      localStorage.setItem(
        "aavora_wallet_data",
        JSON.stringify({
          balance: newBal,
          rewardCredits: newCredits,
          transactions: newTxs,
        })
      );
    } catch {
      // Ignore
    }
  };

  const openWallet = () => setIsWalletOpen(true);
  const closeWallet = () => setIsWalletOpen(false);
  const toggleWallet = () => setIsWalletOpen((prev) => !prev);

  const addFunds = async (amount: number, method: string): Promise<boolean> => {
    if (amount <= 0) return false;
    
    // Simulate gateway roundtrip
    await new Promise((res) => setTimeout(res, 800));

    const newBal = balance + amount;
    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      type: "credit",
      category: "topup",
      title: `Added via ${method}`,
      titleKn: `${method} ಮೂಲಕ ಸೇರಿಸಲಾಗಿದೆ`,
      description: `Instant wallet top-up via verified gateway`,
      amount,
      date: "Just now",
      status: "completed",
      referenceId: `AAV-TX-${Math.floor(10000 + Math.random() * 90000)}`,
    };

    const newTxs = [newTx, ...transactions];
    setBalance(newBal);
    setTransactions(newTxs);
    syncStorage(newBal, rewardCredits, newTxs);
    return true;
  };

  const deductFunds = async (amount: number, description: string, descriptionKn?: string): Promise<boolean> => {
    const total = balance + rewardCredits;
    if (amount <= 0 || total < amount) return false;

    // Use credits first, then cash balance
    let remaining = amount;
    let newCredits = rewardCredits;
    let newBal = balance;

    if (newCredits >= remaining) {
      newCredits -= remaining;
      remaining = 0;
    } else {
      remaining -= newCredits;
      newCredits = 0;
      newBal -= remaining;
    }

    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      type: "debit",
      category: "booking",
      title: description,
      titleKn: descriptionKn || description,
      description: "Payment deducted from Aavora Sanctuary Wallet",
      amount,
      date: "Just now",
      status: "completed",
      referenceId: `AAV-DEB-${Math.floor(10000 + Math.random() * 90000)}`,
    };

    const newTxs = [newTx, ...transactions];
    setBalance(newBal);
    setRewardCredits(newCredits);
    setTransactions(newTxs);
    syncStorage(newBal, newCredits, newTxs);
    return true;
  };

  return (
    <WalletContext.Provider
      value={{
        balance,
        rewardCredits,
        totalBalance: balance + rewardCredits,
        tier: "Emerald Explorer",
        tierKn: "ಮರಕತ ನಿಸರ್ಗಾನ್ವೇಷಿ",
        cashbackRate: 2,
        transactions,
        isWalletOpen,
        openWallet,
        closeWallet,
        toggleWallet,
        addFunds,
        deductFunds,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}

