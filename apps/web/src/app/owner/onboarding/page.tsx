"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { registerUser } from "@/lib/api";
import {
  Building2,
  CheckCircle2,
  Trees,
  ShieldCheck,
  ArrowRight,
  Loader2
} from "lucide-react";

export default function HostOnboardingPage() {
  const router = useRouter();
  const { user, login } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [propertyName, setPropertyName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <Building2 className="w-12 h-12 text-[#1B3B2B] mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-[#1A201C] mb-2">You are already registered!</h2>
        <p className="text-sm text-[#596A60] mb-6">
          You can immediately access your host portal to list properties and manage bookings.
        </p>
        <Link
          href="/owner"
          className="px-8 py-3 rounded-full bg-[#1B3B2B] text-white text-xs font-bold shadow-md"
        >
          Open Host Dashboard →
        </Link>
      </div>
    );
  }

  const handleRegisterHost = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await registerUser({
        fullName,
        email,
        password,
        phoneNumber,
        role: "OrgMember",
        preferredLanguage: "en",
      });

      router.push("/owner");
    } catch (err: any) {
      setError(err.message || "Failed to create host account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-[#1B3B2B] bg-[#EBF1ED] px-3 py-1 rounded-full inline-block mb-2">
          Host Onboarding
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1A201C] tracking-tight">
          Partner with AAVORA
        </h1>
        <p className="text-sm text-[#596A60] mt-2 leading-relaxed">
          Showcase your homestay, plantation cottage, or nature retreat to mindful travelers seeking authentic escapes across Joida and Karnataka.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Value Proposition */}
        <div className="space-y-6 p-8 rounded-3xl bg-[#1B3B2B] text-white">
          <h3 className="text-xl font-bold text-white">What You Gain as a Host</h3>

          <div className="space-y-4 text-xs text-[#C2CEC6]">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold text-sm">Multi-Unit Room Management</strong>
                <span>Configure distinct cottages, tents, and suites with custom capacities.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold text-sm">Flexible Pricing & Block Dates</strong>
                <span>Set weekend rates, seasonal pricing, and close dates for maintenance.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold text-sm">Direct Guest Enquiries</strong>
                <span>Communicate directly with guests before confirming reservations.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold text-sm">Data Isolation</strong>
                <span>Your private occupancy and revenue records remain strictly isolated to your team.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Registration Form */}
        <div className="bg-white p-8 rounded-3xl border border-[#D5E0D8] shadow-md">
          <h3 className="text-xl font-bold text-[#1B3B2B] mb-2">Create Host Account</h3>
          <p className="text-xs text-[#596A60] mb-6">
            Register your accommodation business to access your host workspace.
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleRegisterHost} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1A201C] mb-1">Your Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Hegde"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-xs text-[#1A201C] focus:outline-none focus:border-[#1B3B2B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A201C] mb-1">Contact Email</label>
              <input
                type="email"
                required
                placeholder="e.g. ramesh@joidastays.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-xs text-[#1A201C] focus:outline-none focus:border-[#1B3B2B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A201C] mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                placeholder="+91 94812 34567"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-xs text-[#1A201C] focus:outline-none focus:border-[#1B3B2B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A201C] mb-1">Secure Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-xs text-[#1A201C] focus:outline-none focus:border-[#1B3B2B]"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-[#1B3B2B] hover:bg-[#12261C] text-white font-bold rounded-2xl text-xs shadow-md transition-all flex items-center justify-center gap-2 mt-4"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registering Organization...</span>
                </>
              ) : (
                <span>Launch Host Portal →</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
