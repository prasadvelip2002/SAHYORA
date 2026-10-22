"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { X, Sparkles, AlertCircle, Loader2 } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "login" | "register";
}

export default function AuthModal({ isOpen, onClose, initialMode = "login" }: AuthModalProps) {
  const { login, register } = useAuth();
  const { language } = useLanguage();
  const [tab, setTab] = useState<"login" | "register">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [role, setRole] = useState("Customer");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (tab === "login") {
        await login(email, password);
      } else {
        await register({
          email,
          password,
          fullName,
          phoneNumber,
          role,
          preferredLanguage: language,
        });
      }
      onClose();
    } catch (err: any) {
      setError(err.message || "Authentication failed. Please verify your details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoAccount = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#D5E0D8] overflow-hidden p-6 sm:p-8">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-[#596A60] hover:text-[#1A201C] hover:bg-[#EBF1ED] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#1B3B2B] text-white font-extrabold text-2xl mb-3 shadow-sm">
            A
          </div>
          <h2 className="text-2xl font-bold text-[#1B3B2B] tracking-tight">
            {tab === "login" ? "Welcome back to AAVORA" : "Join AAVORA"}
          </h2>
          <p className="text-sm text-[#596A60] mt-1">
            {tab === "login"
              ? "Sign in to track your stays, enquiries, and host portal."
              : "Create an account to book and manage stays across Karnataka."}
          </p>
        </div>

        {/* Demo Fast-Fill Selector (For Quick Pair Testing) */}
        <div className="mb-6 p-3.5 bg-[#EBF1ED]/80 rounded-2xl border border-[#D5E0D8]">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B3B2B] mb-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            Quick Demo Login (One-Click)
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => fillDemoAccount("customer@aavora.in", "Customer@123456")}
              className="px-2.5 py-1.5 bg-white hover:bg-[#D5E0D8] rounded-xl font-medium text-left text-[#1A201C] border border-[#D5E0D8]/80 transition-colors"
            >
              👤 Customer (Aditi)
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount("joidastays@aavora.in", "Owner@123456")}
              className="px-2.5 py-1.5 bg-white hover:bg-[#D5E0D8] rounded-xl font-medium text-left text-[#1A201C] border border-[#D5E0D8]/80 transition-colors"
            >
              🏡 Host (Ramesh - Joida)
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount("kaliwilderness@aavora.in", "Owner@123456")}
              className="px-2.5 py-1.5 bg-white hover:bg-[#D5E0D8] rounded-xl font-medium text-left text-[#1A201C] border border-[#D5E0D8]/80 transition-colors"
            >
              🌿 Host (Pooja - Retreat)
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount("admin@aavora.in", "Admin@123456")}
              className="px-2.5 py-1.5 bg-white hover:bg-[#D5E0D8] rounded-xl font-medium text-left text-[#1A201C] border border-[#D5E0D8]/80 transition-colors"
            >
              🛡️ Platform Admin
            </button>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-[#EBF1ED] p-1 rounded-2xl mb-5">
          <button
            type="button"
            onClick={() => { setTab("login"); setError(null); }}
            className={`flex-1 py-2 text-sm font-semibold rounded-xl transition-all ${
              tab === "login"
                ? "bg-white text-[#1B3B2B] shadow-xs"
                : "text-[#596A60] hover:text-[#1B3B2B]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setTab("register"); setError(null); }}
            className={`flex-1 py-2 text-sm font-semibold rounded-xl transition-all ${
              tab === "register"
                ? "bg-white text-[#1B3B2B] shadow-xs"
                : "text-[#596A60] hover:text-[#1B3B2B]"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error notification */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2.5 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === "register" && (
            <>
              <div>
                <label className="block text-xs font-bold text-[#1A201C] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ramesh Hegde"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#1B3B2B] text-sm text-[#1A201C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A201C] mb-1">Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#1B3B2B] text-sm text-[#1A201C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A201C] mb-1">I want to:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("Customer")}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all text-center ${
                      role === "Customer"
                        ? "border-[#1B3B2B] bg-[#EBF1ED] text-[#1B3B2B]"
                        : "border-[#D5E0D8] text-[#596A60]"
                    }`}
                  >
                    Travel & Book
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("OrgMember")}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all text-center ${
                      role === "OrgMember"
                        ? "border-[#1B3B2B] bg-[#EBF1ED] text-[#1B3B2B]"
                        : "border-[#D5E0D8] text-[#596A60]"
                    }`}
                  >
                    List My Accommodation
                  </button>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-[#1A201C] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#1B3B2B] text-sm text-[#1A201C]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1A201C] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#1B3B2B] text-sm text-[#1A201C]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 px-4 bg-[#1B3B2B] hover:bg-[#12261C] text-white font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : tab === "login" ? (
              "Sign In"
            ) : (
              "Complete Registration"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export { AuthModal };

