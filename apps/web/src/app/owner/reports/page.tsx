"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getOwnerReports } from "@/lib/api";
import {
  TrendingUp,
  DollarSign,
  CalendarCheck,
  Percent,
  Bed,
  MessageSquare,
  XCircle,
  ArrowLeft,
  Building2,
  Download,
  BarChart3
} from "lucide-react";

export const dynamic = "force-dynamic";

export default function OwnerReportsPage() {
  const router = useRouter();
  const { user, isHost, isAdmin, isLoading: authLoading } = useAuth();
  const { formatPrice } = useLanguage();

  const [timeframe, setTimeframe] = useState<string>("90days");
  const [reports, setReports] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!authLoading && !isHost && !isAdmin) {
      router.push("/");
    }
  }, [user, isHost, isAdmin, authLoading, router]);

  const fetchReports = async (tf: string) => {
    try {
      setLoading(true);
      const data = await getOwnerReports(tf);
      setReports(data);
    } catch (err: any) {
      console.error("Failed to load reports", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && (isHost || isAdmin)) {
      fetchReports(timeframe);
    }
  }, [user, isHost, isAdmin, timeframe]);

  return (
    <div className="min-h-screen bg-warm-ivory py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Link
              href="/owner"
              className="inline-flex items-center text-xs font-semibold text-slate-muted hover:text-forest-green mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Dashboard
            </Link>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-forest-green">
              Operational & Financial Analytics
            </h1>
            <p className="text-sm text-slate-muted">
              Live calculated business metrics, revenue performance, and occupancy rates across your stays.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="border border-black/10 rounded-lg px-3 py-2 text-sm font-semibold bg-white text-charcoal shadow-sm focus:outline-none focus:ring-2 focus:ring-forest-green/20"
            >
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
              <option value="year">Past 12 Months</option>
            </select>
            <button
              onClick={() => window.print()}
              className="p-2 border border-black/10 rounded-lg bg-white hover:bg-black/5 text-charcoal shadow-sm transition"
              title="Print / Export Report"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center bg-white rounded-2xl border border-black/5">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-forest-green border-t-transparent"></div>
            <p className="mt-3 text-sm text-slate-muted">Calculating business metrics...</p>
          </div>
        ) : !reports ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-black/5">
            <p className="text-sm text-slate-muted">Failed to generate reports. Please try again later.</p>
          </div>
        ) : (
          <>
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-black/5">
                <div className="flex items-center justify-between text-slate-muted mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Total Revenue</span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-forest-green">
                  {formatPrice(reports.totalRevenue)}
                </div>
                <p className="text-[11px] text-slate-muted mt-1">Confirmed stays</p>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-sm border border-black/5">
                <div className="flex items-center justify-between text-slate-muted mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Bookings</span>
                  <CalendarCheck className="w-4 h-4 text-forest-green" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-charcoal">
                  {reports.totalBookings}
                </div>
                <p className="text-[11px] text-slate-muted mt-1">{reports.totalNightsSold} nights sold</p>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-sm border border-black/5">
                <div className="flex items-center justify-between text-slate-muted mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Occupancy</span>
                  <Percent className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-charcoal">
                  {reports.occupancyPercentage}%
                </div>
                <p className="text-[11px] text-slate-muted mt-1">Average capacity utilized</p>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-sm border border-black/5">
                <div className="flex items-center justify-between text-slate-muted mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">ADR (Avg Rate)</span>
                  <TrendingUp className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-charcoal">
                  {formatPrice(reports.averageDailyRate)}
                </div>
                <p className="text-[11px] text-slate-muted mt-1">Per night realized</p>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-sm border border-black/5">
                <div className="flex items-center justify-between text-slate-muted mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">RevPAR</span>
                  <Bed className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-charcoal">
                  {formatPrice(reports.revenuePerAvailableRoom)}
                </div>
                <p className="text-[11px] text-slate-muted mt-1">Per available unit</p>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-sm border border-black/5">
                <div className="flex items-center justify-between text-slate-muted mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Conversion</span>
                  <MessageSquare className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-charcoal">
                  {reports.enquiryConversionRate}%
                </div>
                <p className="text-[11px] text-slate-muted mt-1">{reports.totalEnquiries} enquiries</p>
              </div>
            </div>

            {/* Monthly Trend Visualizer */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5">
              <h2 className="text-lg font-serif font-bold text-forest-green mb-4 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-forest-green" /> Revenue Trend by Month
              </h2>

              <div className="space-y-4">
                {reports.monthlyTrend.map((m: any, idx: number) => {
                  const maxRevenue = Math.max(...reports.monthlyTrend.map((t: any) => t.revenue), 1);
                  const barWidth = Math.min(100, Math.max(8, (m.revenue / maxRevenue) * 100));

                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-charcoal">
                        <span>{m.month}</span>
                        <span>{formatPrice(m.revenue)} ({m.bookings} bookings)</span>
                      </div>
                      <div className="w-full bg-black/5 h-3 rounded-full overflow-hidden">
                        <div
                          className="bg-forest-green h-full rounded-full transition-all duration-500"
                          style={{ width: `${barWidth}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Property Performance Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden">
              <div className="p-5 border-b border-black/5 flex items-center justify-between">
                <h2 className="text-lg font-serif font-bold text-forest-green flex items-center">
                  <Building2 className="w-5 h-5 mr-2 text-forest-green" /> Property Performance Breakdown
                </h2>
                <span className="text-xs font-semibold text-slate-muted">
                  {reports.propertyBreakdown.length} Stays
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted-sage/30 text-xs font-bold text-slate-muted uppercase border-b border-black/5">
                    <tr>
                      <th className="py-3 px-5">Property Name</th>
                      <th className="py-3 px-5 text-center">Bookings</th>
                      <th className="py-3 px-5 text-center">Occupancy</th>
                      <th className="py-3 px-5 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 text-charcoal">
                    {reports.propertyBreakdown.map((p: any) => (
                      <tr key={p.propertyId} className="hover:bg-warm-ivory/50 transition">
                        <td className="py-3.5 px-5 font-bold text-forest-green">{p.propertyName}</td>
                        <td className="py-3.5 px-5 text-center font-medium">{p.bookings}</td>
                        <td className="py-3.5 px-5 text-center font-medium">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-forest-green/10 text-forest-green">
                            {p.occupancyRate}%
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right font-bold text-forest-green">
                          {formatPrice(p.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
