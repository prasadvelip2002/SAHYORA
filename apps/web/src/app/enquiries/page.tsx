"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getMyEnquiries, sendEnquiryMessage } from "@/lib/api";
import { Enquiry } from "@/types";
import { MessageSquare, Calendar, Users, Send, CheckCircle2, Clock, Loader2 } from "lucide-react";
import AuthModal from "@/components/AuthModal";

export default function CustomerEnquiriesPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(() => {
    if (user) {
      loadEnquiries();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  async function loadEnquiries() {
    setLoading(true);
    try {
      const data = await getMyEnquiries();
      setEnquiries(data);
      if (data.length > 0 && !selectedEnquiry) {
        setSelectedEnquiry(data[0]);
      }
    } catch (err) {
      console.error("Failed to load enquiries", err);
    } finally {
      setLoading(false);
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry || !replyMessage.trim()) return;

    setIsSending(true);
    try {
      const updated = await sendEnquiryMessage(selectedEnquiry.id, replyMessage.trim());
      setSelectedEnquiry(updated);
      setReplyMessage("");
      // Refresh list
      setEnquiries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    } catch (err: any) {
      alert(err.message || "Failed to send message.");
    } finally {
      setIsSending(false);
    }
  };

  if (authLoading) {
    return <div className="p-16 text-center text-sm text-[#596A60]">Loading enquiries...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <MessageSquare className="w-12 h-12 text-[#1B3B2B] mx-auto mb-3 opacity-60" />
        <h2 className="text-2xl font-bold text-[#1A201C] mb-2">Guest Enquiries</h2>
        <p className="text-sm text-[#596A60] mb-6">
          Sign in to view messages and direct replies from property hosts.
        </p>
        <button
          onClick={() => setIsAuthOpen(true)}
          className="px-8 py-3 rounded-full bg-[#1B3B2B] text-white text-xs font-bold shadow-md"
        >
          Sign In
        </button>
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#1A201C] tracking-tight">Host Enquiries & Messages</h1>
        <p className="text-sm text-[#596A60] mt-1">
          Direct conversation threads with homestay families and accommodation managers.
        </p>
      </div>

      {loading ? (
        <div className="h-64 rounded-3xl bg-[#EBF1ED] animate-pulse" />
      ) : enquiries.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#D5E0D8] p-12 text-center max-w-lg mx-auto">
          <MessageSquare className="w-12 h-12 text-[#596A60] mx-auto mb-3 opacity-40" />
          <h3 className="text-xl font-bold text-[#1A201C] mb-2">No active enquiries</h3>
          <p className="text-sm text-[#596A60] mb-6 leading-relaxed">
            Have questions for a host about food preferences or guided treks? Send an enquiry directly from any property page.
          </p>
          <Link
            href="/explore"
            className="px-6 py-2.5 rounded-full bg-[#1B3B2B] text-white text-xs font-bold shadow-sm"
          >
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Enquiries List */}
          <div className="space-y-3">
            {enquiries.map((enq) => {
              const isSelected = selectedEnquiry?.id === enq.id;
              return (
                <div
                  key={enq.id}
                  onClick={() => setSelectedEnquiry(enq)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#1B3B2B] bg-white shadow-md"
                      : "border-[#D5E0D8] bg-[#FBF9F4] hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-[#1B3B2B] truncate">{enq.propertyName}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EBF1ED] text-[#596A60]">
                      {enq.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#596A60]">
                    {new Date(enq.requestedCheckIn).toLocaleDateString("en-IN", { month: "short", day: "numeric" })} -{" "}
                    {new Date(enq.requestedCheckOut).toLocaleDateString("en-IN", { month: "short", day: "numeric" })} • {enq.guestsCount} Guests
                  </p>
                </div>
              );
            })}
          </div>

          {/* Active Enquiry Message Thread */}
          <div className="md:col-span-2 bg-white rounded-3xl border border-[#D5E0D8] p-6 shadow-sm flex flex-col justify-between min-h-[460px]">
            {selectedEnquiry && (
              <>
                <div className="border-b border-[#EBF1ED] pb-4 mb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#1A201C]">{selectedEnquiry.propertyName}</h3>
                      <p className="text-xs text-[#596A60]">
                        Requested: {selectedEnquiry.requestedCheckIn} to {selectedEnquiry.requestedCheckOut} ({selectedEnquiry.guestsCount} guests)
                      </p>
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                      Status: {selectedEnquiry.status}
                    </span>
                  </div>
                </div>

                {/* Messages List */}
                <div className="flex-1 space-y-3 overflow-y-auto pr-2 max-h-72 mb-4">
                  {selectedEnquiry.messages.map((m) => {
                    const isMe = m.senderUserId === user.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                            isMe
                              ? "bg-[#1B3B2B] text-white rounded-br-none"
                              : "bg-[#EBF1ED] text-[#1A201C] rounded-bl-none"
                          }`}
                        >
                          <span className="block font-bold text-[10px] mb-1 opacity-80">
                            {m.senderName} ({m.senderRole === "Customer" ? "Guest" : "Host"})
                          </span>
                          <p>{m.message}</p>
                        </div>
                        <span className="text-[10px] text-[#596A60] mt-1">
                          {new Date(m.sentAtUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Reply Form */}
                <form onSubmit={handleSendMessage} className="flex gap-2 pt-2 border-t border-[#EBF1ED]">
                  <input
                    type="text"
                    required
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Type your message to the host..."
                    className="flex-1 px-4 py-2.5 rounded-2xl border border-[#D5E0D8] text-xs text-[#1A201C] focus:outline-none focus:border-[#1B3B2B]"
                  />
                  <button
                    type="submit"
                    disabled={isSending}
                    className="px-5 py-2.5 bg-[#1B3B2B] text-white rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
                  >
                    {isSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>Reply</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
