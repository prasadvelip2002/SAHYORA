"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { updateProfile } from "@/lib/api";
import { User, Mail, Phone, Globe, Shield, Check, Loader2 } from "lucide-react";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { language, setLanguage } = useLanguage();

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || "");
  const [preferredLang, setPreferredLang] = useState<"en" | "kn">(user?.preferredLanguage || language);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile({
        fullName,
        phoneNumber,
        preferredLanguage: preferredLang,
      });
      setLanguage(preferredLang);
      await refreshUser();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return <div className="p-16 text-center text-sm text-[#596A60]">Please sign in to view your profile settings.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#1A201C] tracking-tight">Account Profile</h1>
        <p className="text-sm text-[#596A60] mt-1">
          Manage your personal details, preferred language, and security preferences.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5E0D8] p-6 sm:p-8 shadow-sm">
        {savedSuccess && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-2 border border-emerald-200">
            <Check className="w-4 h-4" />
            <span>Profile successfully updated!</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#596A60] mb-1">
              Full Name
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#D5E0D8] text-sm text-[#1A201C] focus:outline-none focus:border-[#1B3B2B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#596A60] mb-1">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full px-4 py-2.5 rounded-xl border border-[#D5E0D8] bg-[#FBF9F4] text-sm text-[#596A60] cursor-not-allowed"
            />
            <span className="text-[11px] text-[#596A60] mt-0.5 block">Email cannot be changed once verified.</span>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#596A60] mb-1">
              Mobile Number
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-4 py-2.5 rounded-xl border border-[#D5E0D8] text-sm text-[#1A201C] focus:outline-none focus:border-[#1B3B2B]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#596A60] mb-1">
              Preferred Language
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPreferredLang("en")}
                className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all text-center ${
                  preferredLang === "en"
                    ? "border-[#1B3B2B] bg-[#EBF1ED] text-[#1B3B2B]"
                    : "border-[#D5E0D8] text-[#596A60]"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setPreferredLang("kn")}
                className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all text-center ${
                  preferredLang === "kn"
                    ? "border-[#1B3B2B] bg-[#EBF1ED] text-[#1B3B2B]"
                    : "border-[#D5E0D8] text-[#596A60]"
                }`}
              >
                ಕನ್ನಡ (Kannada)
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EBF1ED] flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-full bg-[#1B3B2B] text-white text-xs font-bold shadow-md hover:bg-[#12261C] transition-colors flex items-center gap-2"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
