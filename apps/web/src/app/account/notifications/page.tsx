"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getNotifications, markNotificationRead } from "@/lib/api";
import { NotificationItem } from "@/types";
import { Bell, Check, Clock, ExternalLink, Loader2 } from "lucide-react";

export default function NotificationsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadNotifications();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  async function loadNotifications() {
    setLoading(true);
    try {
      const data = await getNotifications();
      setNotifications(data);
    } catch (err) {
      console.error("Failed to load notifications", err);
    } finally {
      setLoading(false);
    }
  }

  const handleMarkRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      // Revert if error
    }
  };

  if (!user) {
    return <div className="p-16 text-center text-sm text-[#596A60]">Please sign in to view notifications.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#1A201C] tracking-tight">Notifications Center</h1>
        <p className="text-sm text-[#596A60] mt-1">
          Stay updates, booking confirmations, host messages, and verified review alerts.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-[#EBF1ED] animate-pulse" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#D5E0D8] p-12 text-center max-w-md mx-auto">
          <Bell className="w-12 h-12 text-[#596A60] mx-auto mb-3 opacity-40" />
          <h3 className="text-lg font-bold text-[#1A201C] mb-1">No notifications yet</h3>
          <p className="text-xs text-[#596A60]">You will receive updates here whenever there is activity on your stays or bookings.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                n.isRead
                  ? "bg-white border-[#D5E0D8]"
                  : "bg-emerald-50/60 border-emerald-200 shadow-2xs"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#1B3B2B]">{n.title}</span>
                  {!n.isRead && (
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  )}
                  <span className="text-[10px] text-[#596A60]">
                    {new Date(n.createdAtUtc).toLocaleDateString("en-IN", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-xs text-[#596A60] leading-relaxed">{n.message}</p>
                {n.linkUrl && (
                  <Link
                    href={n.linkUrl}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#1B3B2B] hover:underline pt-1"
                  >
                    <span>View details</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>

              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => handleMarkRead(n.id)}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#1B3B2B] hover:bg-[#EBF1ED] shrink-0 border border-[#D5E0D8]"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
