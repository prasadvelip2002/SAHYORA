"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { X, Sparkles, AlertCircle, Loader2, ShieldCheck } from "lucide-react";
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
        const loggedInUser = await login(email, password);
        onClose();
        if (loggedInUser && (loggedInUser.role === "PlatformAdmin" || (loggedInUser as any).role === "Admin")) {
          router.push("/admin");
        }
      } else {
        const loggedInUser = await register({
          email,
          password,
          fullName,
          phoneNumber,
          role,
          preferredLanguage: language,
        });
        onClose();
        if (loggedInUser && (loggedInUser.role === "PlatformAdmin" || (loggedInUser as any).role === "Admin")) {
          router.push("/admin");
        }
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed. Please verify your details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoAccount = (demoEmail: string, demoPass: string) => {
    setTab("login");
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#D8DFD9] overflow-hidden p-6 sm:p-8">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-[#596A61] hover:text-[#202722] hover:bg-[#E8EFEA] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <AavoraMark size={44} />
          </div>
          <h2 className="text-2xl font-serif font-bold text-[#173D32] tracking-tight">
            {tab === "login" ? t.auth.welcomeBack : t.auth.joinAavora}
          </h2>
          <p className="text-xs text-[#596A61] mt-1">
            {tab === "login" ? t.auth.signInSubtitle : t.auth.joinSubtitle}
          </p>
        </div>

        {/* Demo Fast-Fill Selector */}
        <div className="mb-6 p-3.5 bg-[#EBF1ED]/80 rounded-2xl border border-[#D5E0D8]">
          <div className="flex items-center justify-between text-xs font-bold text-[#1B3B2B] mb-2">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600" />
              {t.auth.quickDemo}
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#173D32] bg-emerald-100/80 px-2 py-0.5 rounded-full">
              Instant Access
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => fillDemoAccount("superadmin@aavora.in", "Admin@123456")}
              className="col-span-2 px-3 py-2 bg-gradient-to-r from-[#0F2921] to-[#173D32] text-white hover:from-[#173D32] hover:to-[#235344] rounded-xl font-bold text-left border border-emerald-800 shadow-sm transition-all flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#65E6B5]" />
                🛡️ Super Admin (Full Control)
              </span>
              <span className="text-[10px] text-emerald-300 font-mono font-medium">PlatformAdmin</span>
            </button>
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
              🌿 Host (Pooja - Kali)
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount("admin@aavora.in", "Admin@123456")}
              className="px-2.5 py-1.5 bg-white hover:bg-[#D5E0D8] rounded-xl font-medium text-left text-[#1A201C] border border-[#D5E0D8]/80 transition-colors"
            >
              ⚙️ Platform Admin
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
            {t.auth.signInTab}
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
            {t.auth.createAccountTab}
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

              <div>
                <label className="block text-xs font-bold text-[#1A201C] mb-1">{t.auth.accountRole}</label>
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
                    {t.auth.roleGuest}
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
                    {t.auth.roleHost}
                  </button>
                </div>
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
                <span>{tab === "login" ? t.auth.signingIn : t.auth.creatingAccount}</span>
              </>
            ) : tab === "login" ? (
              t.auth.signInButton
            ) : (
              t.auth.createAccountButton
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export { AuthModal };
