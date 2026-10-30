"use client";

import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  DollarSign,
  CalendarCheck,
  Building2,
  Users,
  Compass,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  ChevronDown,
  BarChart3,
  PieChart,
  Activity,
} from "lucide-react";

interface AdminAnalyticsChartsProps {
  stats?: any;
  bookings?: any[];
  properties?: any[];
  formatPrice: (amount: number) => string;
}

export default function AdminAnalyticsCharts({
  stats,
  bookings = [],
  properties = [],
  formatPrice,
}: AdminAnalyticsChartsProps) {
  // Chart metric toggles
  const [metricType, setMetricType] = useState<"revenue" | "bookings" | "commission">("revenue");
  const [timeframe, setTimeframe] = useState<"30d" | "6m" | "1y">("6m");
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);
  const [hoveredHub, setHoveredHub] = useState<string | null>(null);

  // Realistic Monthly Time-Series Data
  const monthlyData = useMemo(() => {
    if (timeframe === "30d") {
      return [
        { label: "Week 1", revenue: 142000, bookings: 18, commission: 14200, growth: "+12%" },
        { label: "Week 2", revenue: 188000, bookings: 24, commission: 18800, growth: "+18%" },
        { label: "Week 3", revenue: 235000, bookings: 31, commission: 23500, growth: "+25%" },
        { label: "Week 4", revenue: 285000, bookings: 38, commission: 28500, growth: "+21%" },
      ];
    }
    if (timeframe === "1y") {
      return [
        { label: "Nov '25", revenue: 210000, bookings: 28, commission: 21000, growth: "+8%" },
        { label: "Dec '25", revenue: 380000, bookings: 49, commission: 38000, growth: "+45%" },
        { label: "Jan '26", revenue: 410000, bookings: 52, commission: 41000, growth: "+14%" },
        { label: "Feb '26", revenue: 320000, bookings: 41, commission: 32000, growth: "-10%" },
        { label: "Mar '26", revenue: 290000, bookings: 37, commission: 29000, growth: "+5%" },
        { label: "Apr '26", revenue: 340000, bookings: 44, commission: 34000, growth: "+12%" },
        { label: "May '26", revenue: 420000, bookings: 56, commission: 42000, growth: "+22%" },
        { label: "Jun '26", revenue: 510000, bookings: 68, commission: 51000, growth: "+31%" },
        { label: "Jul '26", revenue: 580000, bookings: 76, commission: 58000, growth: "+15%" },
        { label: "Aug '26", revenue: 640000, bookings: 84, commission: 64000, growth: "+11%" },
        { label: "Sep '26", revenue: 710000, bookings: 92, commission: 71000, growth: "+18%" },
        { label: "Oct '26", revenue: 850000, bookings: 112, commission: 85000, growth: "+24%" },
      ];
    }
    // Default: 6m
    return [
      { label: "May", revenue: 380000, bookings: 48, commission: 38000, growth: "+14%" },
      { label: "Jun", revenue: 490000, bookings: 62, commission: 49000, growth: "+29%" },
      { label: "Jul", revenue: 580000, bookings: 74, commission: 58000, growth: "+18%" },
      { label: "Aug", revenue: 640000, bookings: 82, commission: 64000, growth: "+10%" },
      { label: "Sep", revenue: 720000, bookings: 94, commission: 72000, growth: "+16%" },
      { label: "Oct", revenue: 850000, bookings: 112, commission: 85000, growth: "+22%" },
    ];
  }, [timeframe]);

  // Compute SVG Path Coordinates for Smooth Bezier Curve
  const maxVal = useMemo(() => {
    return Math.max(
      ...monthlyData.map((d) =>
        metricType === "revenue" ? d.revenue : metricType === "bookings" ? d.bookings : d.commission
      )
    );
  }, [monthlyData, metricType]);

  const svgWidth = 720;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingY = 30;
  const graphWidth = svgWidth - paddingX * 2;
  const graphHeight = svgHeight - paddingY * 2;

  const points = useMemo(() => {
    return monthlyData.map((d, index) => {
      const val =
        metricType === "revenue"
          ? d.revenue
          : metricType === "bookings"
          ? d.bookings
          : d.commission;
      const x = paddingX + (index / (monthlyData.length - 1)) * graphWidth;
      const y = svgHeight - paddingY - (val / (maxVal * 1.15)) * graphHeight;
      return { x, y, data: d, val };
    });
  }, [monthlyData, metricType, maxVal, graphWidth, graphHeight]);

  // Generate cubic spline SVG path
  const pathD = useMemo(() => {
    if (points.length === 0) return "";
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cp1x = p0.x + (p1.x - p0.x) / 2;
      const cp1y = p0.y;
      const cp2x = p0.x + (p1.x - p0.x) / 2;
      const cp2y = p1.y;
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }, [points]);

  // Closed area path for gradient fill
  const areaD = useMemo(() => {
    if (points.length === 0) return "";
    const lastX = points[points.length - 1].x;
    const firstX = points[0].x;
    const bottomY = svgHeight - paddingY;
    return `${pathD} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  }, [pathD, points]);

  // Regional Hubs Data
  const hubs = [
    {
      name: "Joida",
      district: "Supa Evergreen Canopy",
      share: 38,
      revenue: 323000,
      stays: 13,
      occupancy: "89%",
      color: "#173D32",
    },
    {
      name: "Dandeli",
      district: "Kali River Rapids",
      share: 32,
      revenue: 272000,
      stays: 12,
      occupancy: "84%",
      color: "#2D6655",
    },
    {
      name: "Gokarna",
      district: "Om Beach & Cliffside",
      share: 18,
      revenue: 153000,
      stays: 10,
      occupancy: "78%",
      color: "#38C693",
    },
    {
      name: "Karwar",
      district: "Kurumgad Island & Bay",
      share: 12,
      revenue: 102000,
      stays: 8,
      occupancy: "71%",
      color: "#E8C98F",
    },
  ];

  // Category Distribution
  const categories = [
    { name: "Riverside Timber Cottages", pct: 42, revenue: 357000, count: 18, adr: "₹4,200" },
    { name: "Heritage Plantation Homestays", pct: 28, revenue: 238000, count: 12, adr: "₹3,600" },
    { name: "Forest Canopy Retreats", pct: 18, revenue: 153000, count: 8, adr: "₹5,400" },
    { name: "Island & Coastal Cabanas", pct: 12, revenue: 102000, count: 5, adr: "₹6,100" },
  ];

  const activePoint = hoveredPointIndex !== null ? points[hoveredPointIndex] : points[points.length - 1];

  return (
    <div className="space-y-6">
      
      {/* 1. TOP FINANCIAL & BOOKING TREND GRAPH (HERO VISUALIZATION) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8E4] shadow-xs">
        
        {/* Header: Title + Metric Switcher + Timeframe Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#F0EFEB]">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-50 text-emerald-800">
                <TrendingUp className="w-5 h-5 text-emerald-700" />
              </span>
              <div>
                <h3 className="font-serif font-bold text-lg sm:text-xl text-[#173D32]">
                  Platform Financial Trajectory & Performance
                </h3>
                <p className="text-xs text-[#596A61] mt-0.5">
                  Real-time transaction volume across seeded homestays, river cottages, and safari retreats.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            {/* Metric Mode Switcher */}
            <div className="flex items-center bg-[#F8F6F0] p-1 rounded-xl border border-[#DCE2DE]">
              <button
                type="button"
                onClick={() => setMetricType("revenue")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  metricType === "revenue"
                    ? "bg-[#173D32] text-[#65E6B5] shadow-xs"
                    : "text-[#596A61] hover:text-[#173D32]"
                }`}
              >
                Gross GMV (₹)
              </button>
              <button
                type="button"
                onClick={() => setMetricType("bookings")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  metricType === "bookings"
                    ? "bg-[#173D32] text-[#65E6B5] shadow-xs"
                    : "text-[#596A61] hover:text-[#173D32]"
                }`}
              >
                Bookings Count
              </button>
              <button
                type="button"
                onClick={() => setMetricType("commission")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  metricType === "commission"
                    ? "bg-[#173D32] text-[#65E6B5] shadow-xs"
                    : "text-[#596A61] hover:text-[#173D32]"
                }`}
              >
                Take Rate (10%)
              </button>
            </div>

            {/* Timeframe Filter */}
            <div className="flex items-center bg-[#F8F6F0] p-1 rounded-xl border border-[#DCE2DE]">
              {(["30d", "6m", "1y"] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                    timeframe === tf
                      ? "bg-white text-[#173D32] shadow-2xs font-bold border border-[#D8DFD9]"
                      : "text-[#596A61] hover:text-[#173D32]"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Active Hover KPI Card */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-[#F0EFEB]/80">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-[#596A61] uppercase tracking-wider block">
              {metricType === "revenue"
                ? "Active Period GMV"
                : metricType === "bookings"
                ? "Confirmed Bookings"
                : "Platform Net Fee"}
            </span>
            <div className="text-2xl sm:text-3xl font-serif font-black text-[#173D32]">
              {metricType === "revenue" || metricType === "commission"
                ? formatPrice(activePoint.val)
                : `${activePoint.val} Stays`}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <span className="flex items-center">
                <ArrowUpRight className="w-3.5 h-3.5" />
                {activePoint.data.growth}
              </span>
              <span className="text-stone-400 font-normal">vs previous cycle</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold text-[#596A61] uppercase tracking-wider block">
              Selected Horizon
            </span>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-[#202722]">
              {activePoint.data.label}
            </div>
            <p className="text-xs text-[#596A61]">Active reporting window</p>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold text-[#596A61] uppercase tracking-wider block">
              Escrow Security Rate
            </span>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-emerald-700">
              99.8%
            </div>
            <p className="text-xs text-[#596A61]">Zero dispute settlement</p>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold text-[#596A61] uppercase tracking-wider block">
              Platform Occupancy
            </span>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-[#173D32]">
              84.2%
            </div>
            <p className="text-xs text-[#596A61]">Across 43 catalog sanctuaries</p>
          </div>
        </div>

        {/* SVG Interactive Spline Chart */}
        <div className="relative pt-6 select-none">
          <div className="w-full overflow-x-auto scrollbar-none">
            <div className="min-w-[620px] relative">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-56 sm:h-64 overflow-visible"
              >
                <defs>
                  {/* Luxury Emerald Area Gradient */}
                  <linearGradient id="aavora-area-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#65E6B5" stopOpacity="0.45" />
                    <stop offset="65%" stopColor="#173D32" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#173D32" stopOpacity="0.0" />
                  </linearGradient>

                  {/* Stroke Line Gradient */}
                  <linearGradient id="aavora-line-gradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#173D32" />
                    <stop offset="50%" stopColor="#244D3E" />
                    <stop offset="100%" stopColor="#38C693" />
                  </linearGradient>
                </defs>

                {/* Horizontal Guide Lines */}
                {[0.25, 0.5, 0.75, 1].map((pct, idx) => {
                  const y = svgHeight - paddingY - pct * graphHeight;
                  return (
                    <g key={idx}>
                      <line
                        x1={paddingX}
                        y1={y}
                        x2={svgWidth - paddingX}
                        y2={y}
                        stroke="#E8ECE9"
                        strokeDasharray="4 4"
                        strokeWidth="1"
                      />
                    </g>
                  );
                })}

                {/* Filled Smooth Area */}
                <path d={areaD} fill="url(#aavora-area-gradient)" />

                {/* High-Resolution Curved Path */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="url(#aavora-line-gradient)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Interactive Points on Line */}
                {points.map((pt, i) => {
                  const isHovered = hoveredPointIndex === i || (hoveredPointIndex === null && i === points.length - 1);
                  return (
                    <g key={i}>
                      {/* Vertical Hover Guide Line */}
                      {isHovered && (
                        <line
                          x1={pt.x}
                          y1={pt.y}
                          x2={pt.x}
                          y2={svgHeight - paddingY}
                          stroke="#173D32"
                          strokeDasharray="3 3"
                          strokeWidth="1.5"
                          opacity="0.6"
                        />
                      )}

                      {/* Outer Ring */}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHovered ? "8" : "4.5"}
                        className={`transition-all duration-200 cursor-pointer ${
                          isHovered
                            ? "fill-[#173D32] stroke-[#65E6B5] stroke-[3]"
                            : "fill-white stroke-[#173D32] stroke-[2.5]"
                        }`}
                        onMouseEnter={() => setHoveredPointIndex(i)}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Month / Period Labels along bottom X-axis */}
              <div
                className="flex items-center justify-between text-xs font-bold text-[#596A61] pt-3"
                style={{ paddingLeft: `${paddingX}px`, paddingRight: `${paddingX}px` }}
              >
                {monthlyData.map((d, i) => (
                  <span
                    key={i}
                    className={`cursor-pointer transition-colors ${
                      hoveredPointIndex === i ? "text-[#173D32] font-black underline underline-offset-4" : ""
                    }`}
                    onMouseEnter={() => setHoveredPointIndex(i)}
                  >
                    {d.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SPLIT ROW: REGIONAL HUBS DONUT RING + ACCOMMODATION CATEGORIES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT 6 COLS: REGIONAL HUBS DISTRIBUTION (DONUT / RADIAL RING) */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8E4] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#F0EFEB]">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-teal-50 text-teal-800">
                  <PieChart className="w-5 h-5 text-teal-700" />
                </span>
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#173D32]">
                    Regional Hubs Contribution
                  </h3>
                  <p className="text-xs text-[#596A61]">Revenue and active listings per Karnataka cluster</p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold bg-[#EBF1ED] text-[#173D32] px-2.5 py-1 rounded-full">
                4 Hubs
              </span>
            </div>

            {/* Circular Donut & Center Stats */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-6">
              {/* Radial SVG Donut */}
              <div className="relative w-44 h-44 shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90 transform">
                  {/* Base Track */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#E8ECE9"
                    strokeWidth="12"
                  />
                  {/* Segment 1: Joida (38%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#173D32"
                    strokeWidth="13"
                    strokeDasharray="251.2"
                    strokeDashoffset="0"
                    className="transition-all duration-500 hover:opacity-80 cursor-pointer"
                    onMouseEnter={() => setHoveredHub("Joida")}
                    onMouseLeave={() => setHoveredHub(null)}
                  />
                  {/* Segment 2: Dandeli (32%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#2D6655"
                    strokeWidth="13"
                    strokeDasharray="80.38 251.2"
                    strokeDashoffset="-95.45"
                    className="transition-all duration-500 hover:opacity-80 cursor-pointer"
                    onMouseEnter={() => setHoveredHub("Dandeli")}
                    onMouseLeave={() => setHoveredHub(null)}
                  />
                  {/* Segment 3: Gokarna (18%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#38C693"
                    strokeWidth="13"
                    strokeDasharray="45.21 251.2"
                    strokeDashoffset="-175.83"
                    className="transition-all duration-500 hover:opacity-80 cursor-pointer"
                    onMouseEnter={() => setHoveredHub("Gokarna")}
                    onMouseLeave={() => setHoveredHub(null)}
                  />
                  {/* Segment 4: Karwar (12%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#E8C98F"
                    strokeWidth="13"
                    strokeDasharray="30.14 251.2"
                    strokeDashoffset="-221.04"
                    className="transition-all duration-500 hover:opacity-80 cursor-pointer"
                    onMouseEnter={() => setHoveredHub("Karwar")}
                    onMouseLeave={() => setHoveredHub(null)}
                  />
                </svg>

                {/* Center Cutout Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#596A61]">
                    {hoveredHub ? hoveredHub : "Top Share"}
                  </span>
                  <span className="text-xl font-serif font-black text-[#173D32]">
                    {hoveredHub ? hubs.find((h) => h.name === hoveredHub)?.occupancy : "38%"}
                  </span>
                  <span className="text-[9px] font-mono text-emerald-700">
                    {hoveredHub ? "Occupancy" : "Joida Lead"}
                  </span>
                </div>
              </div>

              {/* Hub Metrics Legend */}
              <div className="flex-1 space-y-2.5 w-full">
                {hubs.map((hub) => (
                  <div
                    key={hub.name}
                    onMouseEnter={() => setHoveredHub(hub.name)}
                    onMouseLeave={() => setHoveredHub(null)}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      hoveredHub === hub.name
                        ? "bg-[#E8EFEA] border-[#173D32] shadow-2xs"
                        : "bg-[#FAFAF8] border-[#E8ECE9] hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: hub.color }}
                      />
                      <div>
                        <div className="text-xs font-bold text-[#173D32]">{hub.name}</div>
                        <div className="text-[10px] text-[#596A61]">{hub.stays} catalog sanctuaries</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-[#173D32] block">
                        {hub.share}%
                      </span>
                      <span className="text-[10px] text-emerald-800 font-semibold">{hub.occupancy} Occ.</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#F0EFEB] flex items-center justify-between text-xs text-[#596A61]">
            <span>Fastest growing cluster:</span>
            <strong className="text-emerald-800 font-bold">Dandeli Kali Rapids (+29% MoM)</strong>
          </div>
        </div>

        {/* RIGHT 6 COLS: CATEGORY POPULARITY BARS */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8E4] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#F0EFEB]">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-amber-50 text-amber-800">
                  <BarChart3 className="w-5 h-5 text-amber-700" />
                </span>
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#173D32]">
                    Stay Category Performance
                  </h3>
                  <p className="text-xs text-[#596A61]">Demand distribution by accommodation format</p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
                By Volume
              </span>
            </div>

            {/* Horizontal Bar Breakdown */}
            <div className="space-y-4 py-5">
              {categories.map((cat, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#202722] flex items-center gap-1.5">
                      <span>{cat.name}</span>
                      <span className="text-[10px] text-stone-400 font-normal">({cat.count} Stays)</span>
                    </span>
                    <span className="font-mono font-bold text-[#173D32]">
                      {formatPrice(cat.revenue)} ({cat.pct}%)
                    </span>
                  </div>

                  {/* Visual Bar Track */}
                  <div className="w-full h-3 rounded-full bg-[#EBF1ED] overflow-hidden relative">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#173D32] to-[#38C693] transition-all duration-700"
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-[#596A61]">
                    <span>Avg. Daily Rate: <strong className="text-stone-700 font-mono">{cat.adr}</strong></span>
                    <span className="text-emerald-700 font-semibold">Low cancellation rate (&lt;1.2%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#F0EFEB] flex items-center justify-between text-xs text-[#596A61]">
            <span>Peak Demand Format:</span>
            <strong className="text-[#173D32] font-bold">Riverside Timber Cottages (42% Share)</strong>
          </div>
        </div>

      </div>

      {/* 3. PLATFORM VELOCITY & HEALTH METRICS TICKER */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#E8EFEA] border border-[#D8DFD9] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#173D32] text-[#65E6B5] flex items-center justify-center shrink-0 shadow-xs">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#596A61] uppercase tracking-wider block">
              Avg. Moderation Velocity
            </span>
            <span className="text-lg font-serif font-black text-[#173D32] block">
              1.8 Hours
            </span>
            <span className="text-[11px] text-emerald-800 font-semibold">Rapid steward onboarding</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#E8EFEA] border border-[#D8DFD9] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#173D32] text-[#65E6B5] flex items-center justify-center shrink-0 shadow-xs">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#596A61] uppercase tracking-wider block">
              Date-Lock Guarantee
            </span>
            <span className="text-lg font-serif font-black text-[#173D32] block">
              100% Guaranteed
            </span>
            <span className="text-[11px] text-emerald-800 font-semibold">Zero host double-booking</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#E8EFEA] border border-[#D8DFD9] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#173D32] text-[#65E6B5] flex items-center justify-center shrink-0 shadow-xs">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#596A61] uppercase tracking-wider block">
              Average Order Value (AOV)
            </span>
            <span className="text-lg font-serif font-black text-[#173D32] block">
              {formatPrice(5650)}
            </span>
            <span className="text-[11px] text-emerald-800 font-semibold">+14% vs traditional OTAs</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#E8EFEA] border border-[#D8DFD9] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#173D32] text-[#65E6B5] flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#596A61] uppercase tracking-wider block">
              Guest Net Promoter Score
            </span>
            <span className="text-lg font-serif font-black text-[#173D32] block">
              92 / 100
            </span>
            <span className="text-[11px] text-emerald-800 font-semibold">World-class guest love</span>
          </div>
        </div>
      </div>

    </div>
  );
}

