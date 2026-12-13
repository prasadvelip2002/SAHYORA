"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { X, AlertCircle, Loader2 } from "lucide-react";
import { AavoraMark } from "@/components/AavoraLogo";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "login" | "register";
}

export default function AuthModal({ isOpen, onClose, initialMode = "login" }: AuthModalProps) {
  const router = useRouter();
  const { login, register } = useAuth();
  const { language, t } = useLanguage();
  const [tab, setTab] = useState<"login" | "register">(initialMode);
  const [accountRole, setAccountRole] = useState<"Customer" | "OrgMember">("Customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (tab === "login") {
        const loggedInUser = await login(email, password);
        onClose();
        if (loggedInUser && (loggedInUser.role === "PlatformAdmin" || (loggedInUser as any).role === "Admin")) {
          router.push("/admin");
        } else if (loggedInUser && (loggedInUser.role === "OrgMember" || (loggedInUser.memberships?.length ?? 0) > 0)) {
          router.push("/owner");
        }
      } else {
        const loggedInUser = await register({
          email,
          password,
          fullName,
          phoneNumber,
          role: accountRole,
          preferredLanguage: language,
        });
        onClose();
        if (loggedInUser && (loggedInUser.role === "PlatformAdmin" || (loggedInUser as any).role === "Admin")) {
          router.push("/admin");
        } else if (loggedInUser && (loggedInUser.role === "OrgMember" || (loggedInUser.memberships?.length ?? 0) > 0)) {
          router.push("/owner");
        }
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed. Please verify your details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#D8DFD9] max-h-[90vh] flex flex-col p-6 sm:p-8">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-[#596A61] hover:text-[#202722] hover:bg-[#E8EFEA] transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-5 shrink-0">
          <div className="flex justify-center mb-2.5">
            <AavoraMark size={44} />
          </div>
          <h2 className="text-2xl font-serif font-bold text-[#173D32] tracking-tight">
            {tab === "login" ? t.auth.welcomeBack : "Sign Up for AAVORA"}
          </h2>
          <p className="text-xs text-[#596A61] mt-1">
            {tab === "login" ? t.auth.signInSubtitle : "Create your free account to book and manage stays across Karnataka."}
          </p>
        </div>

        {/* Tab switcher: Sign In vs Sign Up */}
        <div className="flex bg-[#EBF1ED] p-1 rounded-2xl mb-4 shrink-0">
          <button
            type="button"
            onClick={() => { setTab("login"); setError(null); }}
            className={`flex-1 py-2 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              tab === "login"
                ? "bg-white text-[#1B3B2B] shadow-xs"
                : "text-[#596A60] hover:text-[#1B3B2B]"
            }`}
          >
            {t.auth.signInTab}
          </button>
          <button
            type="button"
            onClick={() => { setTab("register"); setError(null); }}
            className={`flex-1 py-2 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              tab === "register"
                ? "bg-white text-[#1B3B2B] shadow-xs"
                : "text-[#596A60] hover:text-[#1B3B2B]"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Error notification */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2.5 text-xs text-red-700 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Scrollable Form Body */}
        <div className="overflow-y-auto pr-1 pb-1 flex-1 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === "register" && (
              <>
                <div>
                  <label className="block text-xs font-bold text-[#1A201C] mb-1">Account Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAccountRole("Customer")}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                        accountRole === "Customer"
                          ? "bg-[#1B3B2B] text-white border-[#1B3B2B]"
                          : "bg-white text-[#1A201C] border-[#D5E0D8]"
                      }`}
                    >
                      Traveler
                    </button>
                    <button
                      type="button"
                      onClick={() => setAccountRole("OrgMember")}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                        accountRole === "OrgMember"
                          ? "bg-[#1B3B2B] text-white border-[#1B3B2B]"
                          : "bg-white text-[#1A201C] border-[#D5E0D8]"
                      }`}
                    >
                      Resort Owner
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1A201C] mb-1">{t.auth.fullName}</label>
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
                  <label className="block text-xs font-bold text-[#1A201C] mb-1">{t.auth.phone}</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#1B3B2B] text-sm text-[#1A201C]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-[#1A201C] mb-1">{t.auth.email}</label>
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
              <label className="block text-xs font-bold text-[#1A201C] mb-1">{t.auth.password}</label>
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
              className="w-full mt-2 py-3 px-4 bg-[#1B3B2B] hover:bg-[#12261C] text-white font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{tab === "login" ? t.auth.signingIn : "Signing Up..."}</span>
                </>
              ) : tab === "login" ? (
                t.auth.signInButton
              ) : (
                "Sign Up"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export { AuthModal };
