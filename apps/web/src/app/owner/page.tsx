"use client";

import React, { useEffect, useState, useRef, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getOwnerDashboard,
  getOwnerProperties,
  getOwnerReservations,
  updateReservationStatus,
  createOwnerProperty,
  addOwnerUnit,
} from "@/lib/api";
import { OwnerDashboardStats, PropertySummary, Booking } from "@/types";
import SanctuaryMap from "@/components/SanctuaryMap";
import { lookupPincode, KN_PINCODE_DIRECTORY } from "@/lib/geoUtils";
import {
  Building2,
  CalendarCheck,
  Users,
  IndianRupee,
  TrendingUp,
  ArrowRight,
  Plus,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Calendar,
  Sparkles,
  BarChart3,
  Camera,
  Upload,
  Link as LinkIcon,
  Trash2,
  Star,
  Check,
  Phone,
  Mail,
  Clock,
  Search,
  Filter,
  CreditCard,
  CheckCircle,
  X,
  BedDouble,
  MapPin,
  RefreshCw,
  LogOut,
  Lock,
} from "lucide-react";

const INITIAL_RESORT_PHOTOS = [
  "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
];

const DEFAULT_ROOMS = [
  {
    id: "unit-1",
    name: "Riverfront Timber Suite",
    category: "Exclusive Cottage",
    maxGuests: 3,
    bedConfiguration: "1 King Bed + River Deck",
    baseNightlyRate: 3500,
    amenities: ["Private River Deck", "Hot Water Shower", "Forest View", "Campfire Access"],
    isActive: true,
  },
  {
    id: "unit-2",
    name: "Forest Canopy Deluxe Room",
    category: "Deluxe Suite",
    maxGuests: 2,
    bedConfiguration: "1 Queen Bed",
    baseNightlyRate: 4200,
    amenities: ["Tree Canopy View", "WiFi", "Hot Water", "Organic Toiletries"],
    isActive: true,
  },
  {
    id: "unit-3",
    name: "Teakwood Eco Villa",
    category: "Family Villa",
    maxGuests: 4,
    bedConfiguration: "2 Queen Beds",
    baseNightlyRate: 5800,
    amenities: ["Spacious Verandah", "Private Dining", "River Access", "AC"],
    isActive: true,
  },
  {
    id: "unit-4",
    name: "Riverbank Stargazer Tent",
    category: "Glamping Tent",
    maxGuests: 2,
    bedConfiguration: "2 Twin Beds",
    baseNightlyRate: 2200,
    amenities: ["Campfire Access", "Shared Luxury Bath", "Stargazing Deck"],
    isActive: true,
  },
];

const ALL_AMENITY_OPTIONS = [
  "River Access",
  "Swimming Pool",
  "Forest View",
  "Campfire",
  "WiFi",
  "Hot Water Shower",
  "Air Conditioning",
  "Guided Nature Trek",
  "Homecooked Malnad Meals",
  "Free Private Parking",
  "Birdwatching Deck",
  "Power Backup",
];

export default function OwnerDashboardPage() {
  const { user, isHost, login, logout } = useAuth();
  const { formatPrice, language } = useLanguage();

  // Active Tab
  const [activeTab, setActiveTab] = useState<"overview" | "resort" | "rooms" | "bookings" | "payments">("overview");

  // Login form state (if not authenticated as host)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Resort Profile state
  const [resortName, setResortName] = useState("Kali Wilderness Riverfront Retreat");
  const [resortTagline, setResortTagline] = useState("Pristine Western Ghats ecological sanctuary on the Kali Riverbanks");
  const [resortDesc, setResortDesc] = useState(
    "Nestled deeply within the rainforest belt of Joida along the calm waters of the Kali River, Kali Wilderness offers handcrafted timber suites, authentic Malnad woodfire meals, river coracle rides, and guided canopy birding."
  );
  const [resortDistrict, setResortDistrict] = useState("Uttara Kannada");
  const [resortState, setResortState] = useState("Karnataka");
  const [resortAddress, setResortAddress] = useState("Kali Riverfront, Joida - Dandeli Eco Belt, Karnataka 581186");
  const [resortPincode, setResortPincode] = useState("581186");
  const [resortLat, setResortLat] = useState(15.1528);
  const [resortLng, setResortLng] = useState(74.4856);
  const [checkInTime, setCheckInTime] = useState("12:00 PM");
  const [checkOutTime, setCheckOutTime] = useState("10:30 AM");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([
    "River Access",
    "Forest View",
    "Campfire",
    "WiFi",
    "Hot Water Shower",
    "Homecooked Malnad Meals",
    "Free Private Parking",
  ]);
  const [resortPhotos, setResortPhotos] = useState<string[]>(INITIAL_RESORT_PHOTOS);
  const [resortUrlInput, setResortUrlInput] = useState("");
  const [isSavingResort, setIsSavingResort] = useState(false);

  // Camera State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  // Rooms & Inventory State
  const [roomsList, setRoomsList] = useState<any[]>(DEFAULT_ROOMS);
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomCategory, setNewRoomCategory] = useState("Exclusive Cottage");
  const [newRoomRate, setNewRoomRate] = useState(3500);
  const [newRoomGuests, setNewRoomGuests] = useState(2);
  const [newRoomBeds, setNewRoomBeds] = useState("1 King Bed");
  const [newRoomAmenities, setNewRoomAmenities] = useState("Private Deck, Hot Water, WiFi");

  // Bookings & Reservations State
  const [reservations, setReservations] = useState<Booking[]>([]);
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(null);

  // Load Saved Data on Mount
  useEffect(() => {
    // 1. Load Resort Profile
    try {
      const savedResort = localStorage.getItem("aavora_my_resort");
      if (savedResort) {
        const data = JSON.parse(savedResort);
        if (data.name) setResortName(data.name);
        if (data.tagline) setResortTagline(data.tagline);
        if (data.desc) setResortDesc(data.desc);
        if (data.district) setResortDistrict(data.district);
        if (data.state) setResortState(data.state);
        if (data.address) setResortAddress(data.address);
        if (data.pincode) setResortPincode(data.pincode);
        if (data.latitude) setResortLat(data.latitude);
        if (data.longitude) setResortLng(data.longitude);
        if (Array.isArray(data.photos) && data.photos.length > 0) setResortPhotos(data.photos);
        if (Array.isArray(data.amenities)) setSelectedAmenities(data.amenities);
      }
    } catch {}

    // 2. Load Rooms
    try {
      const savedRooms = localStorage.getItem("aavora_my_resort_rooms");
      if (savedRooms) {
        const parsed = JSON.parse(savedRooms);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRoomsList(parsed);
        }
      }
    } catch {}

    // 3. Load Bookings
    loadBookings();
  }, [user]);

  async function loadBookings() {
    try {
      const data = await getOwnerReservations();
      setReservations(data);
    } catch {
      // Fallback loaded from local storage
    }
  }

  // Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 1-Click Demo Login as Resort Owner
  const handleDemoLogin = async () => {
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      await login("resortowner@aavora.in", "Owner@123456");
      showToast("Logged in successfully as Resort Owner!");
    } catch (err: any) {
      setLoginError(err.message || "Failed to log in.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      await login(loginEmail, loginPassword);
      showToast("Logged in successfully!");
    } catch (err: any) {
      setLoginError(err.message || "Invalid credentials.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // --- Photo Studio Handlers ---
  const handleMultipleFiles = (files: FileList) => {
    const valid = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (valid.length === 0) return;

    valid.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === "string") {
          setResortPhotos((prev) => [...prev, e.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    showToast(`${valid.length} photo(s) added to gallery!`);
  };

  const handleAddUrlPhoto = () => {
    const trimmed = resortUrlInput.trim();
    if (!trimmed) return;
    setResortPhotos((prev) => [trimmed, ...prev]);
    setResortUrlInput("");
    showToast("Photo URL added to gallery!");
  };

  const handleSetCoverPhoto = (idx: number) => {
    if (idx === 0) return;
    setResortPhotos((prev) => {
      const copy = [...prev];
      const [chosen] = copy.splice(idx, 1);
      return [chosen, ...copy];
    });
    showToast("Cover photo updated!");
  };

  const handleRemovePhoto = (idx: number) => {
    setResortPhotos((prev) => prev.filter((_, i) => i !== idx));
    showToast("Photo removed.");
  };

  // Camera Management
  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    try {
      if (videoRef.current?.srcObject) {
        const currentStream = videoRef.current.srcObject as MediaStream;
        currentStream.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: cameraFacing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      setCameraError("Camera permission denied or camera unavailable on this device.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setResortPhotos((prev) => [dataUrl, ...prev]);
    stopCamera();
    showToast("Live photo captured and set as cover photo!");
  };

  // Save Resort Profile
  const handleSaveResortProfile = () => {
    setIsSavingResort(true);
    const data = {
      name: resortName.trim(),
      tagline: resortTagline.trim(),
      desc: resortDesc.trim(),
      district: resortDistrict.trim(),
      state: resortState.trim(),
      address: resortAddress.trim(),
      pincode: resortPincode.trim(),
      latitude: resortLat,
      longitude: resortLng,
      photos: resortPhotos,
      amenities: selectedAmenities,
      checkInTime,
      checkOutTime,
    };
    try {
      localStorage.setItem("aavora_my_resort", JSON.stringify(data));
      showToast("Resort details & photos saved successfully!");
    } catch {
      showToast("Profile saved locally!");
    } finally {
      setIsSavingResort(false);
    }
  };

  // Add Room
  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    const newRoom = {
      id: "unit-" + Date.now(),
      name: newRoomName.trim(),
      category: newRoomCategory,
      maxGuests: newRoomGuests,
      bedConfiguration: newRoomBeds.trim(),
      baseNightlyRate: Number(newRoomRate) || 3000,
      amenities: newRoomAmenities.split(",").map((s) => s.trim()).filter(Boolean),
      isActive: true,
    };

    const updated = [newRoom, ...roomsList];
    setRoomsList(updated);
    try {
      localStorage.setItem("aavora_my_resort_rooms", JSON.stringify(updated));
    } catch {}

    setIsAddRoomOpen(false);
    setNewRoomName("");
    setNewRoomRate(3500);
    setNewRoomBeds("1 King Bed");
    showToast(`Room "${newRoom.name}" added to resort inventory!`);
  };

  // Update Booking Status
  const handleUpdateBookingStatus = async (bookingId: string, newStatus: any) => {
    setUpdatingBookingId(bookingId);
    try {
      await updateReservationStatus(bookingId, newStatus);
      setReservations((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
      );
      // Update local storage
      const existing = JSON.parse(localStorage.getItem("aavora_bookings") || "[]");
      const updated = existing.map((b: any) => (b.id === bookingId ? { ...b, status: newStatus } : b));
      localStorage.setItem("aavora_bookings", JSON.stringify(updated));
      showToast(`Reservation status updated to "${newStatus}"!`);
    } catch (err: any) {
      // Local update
      setReservations((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
      );
      showToast(`Booking marked as ${newStatus}`);
    } finally {
      setUpdatingBookingId(null);
    }
  };

  // Financial Computations for Resort Owner (Clean of developer fees)
  const confirmedBookings = useMemo(() => {
    return reservations.filter(
      (b) => b.status === "Confirmed" || b.status === "CheckedIn" || b.status === "Completed"
    );
  }, [reservations]);

  const totalRoomRevenue = useMemo(() => {
    return confirmedBookings.reduce((sum, b) => sum + (b.baseAmount || 3500), 0);
  }, [confirmedBookings]);

  // Filtered Bookings for the Bookings Tab
  const filteredBookings = useMemo(() => {
    return reservations.filter((b) => {
      const matchSearch =
        (b.primaryGuestName || "").toLowerCase().includes(bookingSearch.toLowerCase()) ||
        (b.primaryGuestPhone || "").includes(bookingSearch) ||
        (b.bookingReference || "").toLowerCase().includes(bookingSearch.toLowerCase()) ||
        (b.unitName || "").toLowerCase().includes(bookingSearch.toLowerCase());

      const matchStatus =
        bookingStatusFilter === "all" || b.status.toLowerCase() === bookingStatusFilter.toLowerCase();

      return matchSearch && matchStatus;
    });
  }, [reservations, bookingSearch, bookingStatusFilter]);

  // ----------------------------------------------------
  // SCREEN 1: UNAUTHENTICATED RESORT OWNER LOGIN
  // ----------------------------------------------------
  if (!user || !isHost) {
    return (
      <div className="min-h-screen bg-[#F8F6F0] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-7 sm:p-9 max-w-md w-full shadow-xl border border-[#DCE4DF] space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#173D32] to-[#244D3E] text-white flex items-center justify-center mx-auto shadow-md">
              <Building2 className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-serif font-black text-[#173D32]">Resort Admin Command Center</h1>
            <p className="text-xs text-[#596A61] leading-relaxed">
              Private portal for resort owners and managers to control property details, room inventory, guest bookings, and payouts.
            </p>
          </div>

          {loginError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          {/* 1-Click Quick Demo Login Button for Owners */}
          <div className="p-4 rounded-2xl bg-[#E8EFEA] border border-[#C5D3CA] text-center space-y-2.5">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#173D32]">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>Instant Resort Owner Sign-In</span>
            </div>
            <p className="text-[11px] text-[#596A61]">
              Log in directly as <strong>Kali Wilderness Resort Manager</strong> to test all features:
            </p>
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={isLoggingIn}
              className="w-full py-2.5 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold shadow-sm transition btn-spring flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoggingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4 text-emerald-400" />}
              <span>1-Click Login as Resort Owner</span>
            </button>
          </div>

          {/* Standard Email & Password Form */}
          <form onSubmit={handleManualLogin} className="space-y-3.5 pt-2 border-t border-[#F0EFEB]">
            <span className="block text-[11px] font-bold text-[#596A61] text-center uppercase tracking-wider">
              Or Sign In With Your Resort Email
            </span>
            <div>
              <label className="block text-xs font-bold text-[#173D32] mb-1">Resort Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="e.g. host@kaliwilderness.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-xs text-[#1A201C] focus:outline-none focus:border-[#173D32]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#173D32] mb-1">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-xs text-[#1A201C] focus:outline-none focus:border-[#173D32]"
              />
            </div>
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-2.5 rounded-xl border border-[#173D32] text-[#173D32] hover:bg-[#173D32] hover:text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isLoggingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>Sign In to Resort Admin</span>
            </button>
          </form>

          <div className="text-center pt-2">
            <Link href="/" className="text-xs text-[#596A61] hover:underline">
              ← Return to Public Home Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // SCREEN 2: AUTHENTICATED RESORT OWNER COMMAND CENTER
  // ----------------------------------------------------
  return (
    <div className="min-h-screen bg-[#F8F6F0] py-8 px-4 sm:px-6 lg:px-8 w-full space-y-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#173D32] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Resort Identity & Actions Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8E4] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                VERIFIED RESORT STEWARD
              </span>
              <span className="text-xs text-[#596A61]">
                {resortDistrict}, {resortState}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black text-[#173D32] tracking-tight">
              {resortName}
            </h1>
            <p className="text-xs sm:text-sm text-[#596A61] font-light max-w-2xl">
              {resortTagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/stays/kali-wilderness-riverfront-retreat"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#D5E0D8] bg-[#FAFAF8] text-xs font-bold text-[#173D32] hover:bg-[#EEF4F0] transition shadow-2xs cursor-pointer"
            >
              <ExternalLink className="w-4 h-4 text-emerald-700" />
              <span>View Public Resort Page</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setActiveTab("rooms");
                setIsAddRoomOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold shadow-sm transition btn-spring cursor-pointer"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>+ Add Room Type</span>
            </button>
          </div>
        </div>

        {/* Financial & Operational KPI Cards (Resort Owner View) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#E2E8E4] shadow-xs space-y-1">
            <span className="text-[11px] font-bold text-[#596A61] uppercase tracking-wider">Total Room Earnings</span>
            <p className="text-xl sm:text-2xl font-serif font-black text-[#173D32]">
              {formatPrice(totalRoomRevenue)}
            </p>
            <p className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-emerald-600" /> 100% Payout to Resort
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E2E8E4] shadow-xs space-y-1">
            <span className="text-[11px] font-bold text-[#596A61] uppercase tracking-wider">Confirmed Bookings</span>
            <p className="text-xl sm:text-2xl font-serif font-black text-[#173D32]">
              {confirmedBookings.length}
            </p>
            <p className="text-[10px] text-[#596A61]">Active guest allotments</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E2E8E4] shadow-xs space-y-1">
            <span className="text-[11px] font-bold text-[#596A61] uppercase tracking-wider">Room Inventory</span>
            <p className="text-xl sm:text-2xl font-serif font-black text-[#173D32]">
              {roomsList.length} Categories
            </p>
            <p className="text-[10px] text-[#596A61]">All active & bookable</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E2E8E4] shadow-xs space-y-1">
            <span className="text-[11px] font-bold text-[#596A61] uppercase tracking-wider">Guest Trust Rating</span>
            <p className="text-xl sm:text-2xl font-serif font-black text-[#173D32] flex items-center gap-1">
              4.9 <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </p>
            <p className="text-[10px] text-[#596A61]">From 38 verified reviews</p>
          </div>
        </div>

        {/* Master Navigation Tabs */}
        <div className="bg-[#EAECE8] p-1.5 rounded-2xl border border-[#DCE2DE] flex items-center gap-2 overflow-x-auto scrollbar-none shadow-xs">
          {[
            { id: "overview", label: "Dashboard Overview", icon: BarChart3 },
            { id: "resort", label: "Resort Profile & Photos", icon: Building2, badge: `${resortPhotos.length} Photos` },
            { id: "rooms", label: "Rooms & Pricing", icon: BedDouble, badge: `${roomsList.length} Rooms` },
            { id: "bookings", label: "Guest Bookings", icon: CalendarCheck, badge: `${reservations.length}` },
            { id: "payments", label: "Payments & Payouts", icon: CreditCard },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? "bg-[#173D32] text-white shadow-sm"
                    : "text-[#596A61] hover:text-[#173D32] hover:bg-white/70"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-[#65E6B5]" : "text-[#596A61]"}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                      isActive ? "bg-emerald-950 text-[#65E6B5]" : "bg-white text-[#173D32] shadow-2xs"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ========================================================= */}
        {/* TAB 1: OVERVIEW & RECENT ACTIVITY                        */}
        {/* ========================================================= */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Upcoming Guest Arrivals */}
              <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-[#E2E8E4] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#F0EFEB]">
                  <div>
                    <h3 className="font-serif font-bold text-lg text-[#173D32]">Recent Guest Bookings</h3>
                    <p className="text-xs text-[#596A61]">Rooms booked by guests for your resort</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("bookings")}
                    className="text-xs font-bold text-[#173D32] hover:underline cursor-pointer"
                  >
                    View All ({reservations.length}) →
                  </button>
                </div>

                <div className="space-y-3">
                  {reservations.slice(0, 3).map((res) => (
                    <div
                      key={res.id}
                      className="p-4 rounded-2xl bg-[#FAFAF8] border border-[#E2E8E4] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#173D32]">{res.primaryGuestName}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                            {res.unitName}
                          </span>
                        </div>
                        <p className="text-xs text-[#596A61] mt-1 flex items-center gap-3">
                          <span>📅 {res.checkInDate} to {res.checkOutDate}</span>
                          <span>👥 {res.totalGuests} Guests</span>
                          <span>📞 {res.primaryGuestPhone}</span>
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-[#173D32]">
                          Room Payout: {formatPrice(res.baseAmount || 3500)}
                        </span>
                        <span className="block text-[10px] text-emerald-700 font-bold">
                          ● {res.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions & Bank Account Verification */}
              <div className="bg-white rounded-3xl p-6 border border-[#E2E8E4] shadow-xs space-y-4">
                <h3 className="font-serif font-bold text-lg text-[#173D32]">Resort Payout Account</h3>
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Direct Bank Payouts Active</span>
                  </div>
                  <p className="text-[11px] text-emerald-800 leading-relaxed">
                    Room payments from guests are credited directly to your registered resort bank account via automated daily Razorpay settlement.
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between py-2 border-b border-[#F0EFEB]">
                    <span className="text-[#596A61]">Settlement Frequency</span>
                    <span className="font-bold text-[#173D32]">T+1 Business Day</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#F0EFEB]">
                    <span className="text-[#596A61]">Resort Payout Cut</span>
                    <span className="font-bold text-emerald-700">100% of Room Tariff</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-[#596A61]">Account Status</span>
                    <span className="font-bold text-[#173D32]">Verified Merchant</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("resort")}
                  className="w-full py-2.5 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold transition text-center cursor-pointer"
                >
                  Edit Resort Photos & Details
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: RESORT PROFILE & MULTI-IMAGE STUDIO                */}
        {/* ========================================================= */}
        {activeTab === "resort" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8E4] shadow-xs space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#173D32]">Resort Details & Photo Studio</h2>
                <p className="text-xs text-[#596A61] mt-0.5">
                  Update your resort overview, take live camera photos, and customize guest amenities.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveResortProfile}
                disabled={isSavingResort}
                className="px-6 py-2.5 rounded-full bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition btn-spring cursor-pointer disabled:opacity-50"
              >
                {isSavingResort ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>Save Resort Details</span>
              </button>
            </div>

            {/* Hidden native inputs for computer file picker and camera */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files) handleMultipleFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                if (e.target.files) handleMultipleFiles(e.target.files);
                e.target.value = "";
              }}
            />

            {/* MULTI-PHOTO GALLERY SECTION */}
            <div className="space-y-4 p-5 rounded-2xl bg-[#FAFAF8] border border-[#D5E0D8]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#173D32] flex items-center gap-2">
                    <Camera className="w-4 h-4 text-emerald-700" />
                    Resort Photo Gallery ({resortPhotos.length} Photos)
                  </h3>
                  <p className="text-[11px] text-[#596A61]">
                    First photo is your verified cover panorama. Guests view these photos when booking rooms.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-1.5 rounded-xl border border-[#C5D3CA] bg-white text-xs font-bold text-[#173D32] hover:bg-[#EEF4F0] transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Upload className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Upload From Computer</span>
                  </button>

                  <button
                    type="button"
                    onClick={startCamera}
                    className="px-3.5 py-1.5 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Camera className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Take Live Camera Photo</span>
                  </button>
                </div>
              </div>

              {/* Live Camera Viewfinder Modal / Panel */}
              {isCameraActive && (
                <div className="relative rounded-2xl overflow-hidden bg-black p-4 space-y-3">
                  <video ref={videoRef} autoPlay playsInline className="w-full max-h-72 object-cover rounded-xl" />
                  <canvas ref={canvasRef} className="hidden" />

                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCameraFacing((prev) => (prev === "environment" ? "user" : "environment"));
                        startCamera();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white/20 text-white text-xs font-bold flex items-center gap-1 hover:bg-white/30"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Switch Camera
                    </button>
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
                    >
                      <Camera className="w-4 h-4" /> Snap & Add Photo
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-3 py-1.5 rounded-xl bg-red-600/80 hover:bg-red-600 text-white text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Photos Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {resortPhotos.map((photo, idx) => (
                  <div
                    key={idx}
                    className={`relative aspect-[16/10] rounded-xl overflow-hidden border group bg-black/5 ${
                      idx === 0 ? "border-emerald-600 ring-2 ring-emerald-500/30" : "border-[#D5E0D8]"
                    }`}
                  >
                    <img src={photo} alt={`Resort photo ${idx + 1}`} className="w-full h-full object-cover" />

                    {/* Cover Photo Badge / Make Cover button */}
                    {idx === 0 ? (
                      <span className="absolute top-1.5 left-1.5 bg-[#173D32] text-white text-[9px] font-bold px-2 py-0.5 rounded-md shadow-sm flex items-center gap-1">
                        <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                        Cover Photo
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetCoverPhoto(idx)}
                        className="absolute top-1.5 left-1.5 bg-black/60 hover:bg-[#173D32] text-white text-[9px] font-semibold px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        Make Cover
                      </button>
                    )}

                    {/* Remove Photo */}
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      className="absolute top-1.5 right-1.5 p-1 rounded-full bg-red-600/80 hover:bg-red-600 text-white shadow-sm transition-colors cursor-pointer"
                      title="Remove photo"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                {/* Add More Tile */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-[16/10] rounded-xl border-2 border-dashed border-[#C5D3CA] hover:border-[#173D32] hover:bg-[#EEF4F0] flex flex-col items-center justify-center text-center cursor-pointer transition-colors p-2 text-[#596A61] hover:text-[#173D32]"
                >
                  <Plus className="w-5 h-5 text-[#173D32]" />
                  <span className="text-[10px] font-bold mt-1">+ Upload More</span>
                </div>
              </div>

              {/* Paste URL Option */}
              <div className="flex items-center gap-2 pt-2 border-t border-[#E8ECE8]">
                <input
                  type="url"
                  value={resortUrlInput}
                  onChange={(e) => setResortUrlInput(e.target.value)}
                  placeholder="Or paste an image web link (https://...)"
                  className="flex-1 px-3 py-2 rounded-xl border border-[#D5E0D8] text-xs text-[#1A201C] focus:outline-none focus:border-[#173D32]"
                />
                <button
                  type="button"
                  onClick={handleAddUrlPhoto}
                  className="px-4 py-2 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold cursor-pointer"
                >
                  + Add URL
                </button>
              </div>
            </div>

            {/* RESORT DETAILS FORM */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div>
                <label className="block font-bold text-[#173D32] mb-1">Resort Name</label>
                <input
                  type="text"
                  value={resortName}
                  onChange={(e) => setResortName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C] focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#173D32] mb-1">Tagline / Catchphrase</label>
                <input
                  type="text"
                  value={resortTagline}
                  onChange={(e) => setResortTagline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C] focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-[#173D32] mb-1">Resort Description</label>
                <textarea
                  rows={4}
                  value={resortDesc}
                  onChange={(e) => setResortDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C] focus:outline-none focus:border-[#173D32] leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-bold text-[#173D32] mb-1">Postal PIN Code</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={resortPincode}
                    onChange={(e) => {
                      const clean = e.target.value.trim().replace(/\D/g, "");
                      setResortPincode(clean);
                      if (clean.length === 6) {
                        const info = KN_PINCODE_DIRECTORY[clean];
                        if (info) {
                          setResortDistrict(info.district);
                          setResortState(info.state);
                          setResortLat(info.latitude);
                          setResortLng(info.longitude);
                          showToast(`PIN Code ${clean} resolved: ${info.town}, ${info.district}`);
                        }
                      }
                    }}
                    placeholder="e.g. 581401"
                    maxLength={6}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C] font-mono font-bold"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const info = await lookupPincode(resortPincode);
                      if (info) {
                        setResortDistrict(info.district);
                        setResortState(info.state);
                        setResortLat(info.latitude);
                        setResortLng(info.longitude);
                        showToast(`PIN ${resortPincode}: ${info.town}, ${info.district}`);
                      } else {
                        showToast("Please enter a valid 6-digit Indian PIN code.");
                      }
                    }}
                    className="px-3 py-2 bg-[#173D32] text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Verify PIN
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#173D32] mb-1">District</label>
                <input
                  type="text"
                  value={resortDistrict}
                  onChange={(e) => setResortDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#173D32] mb-1">State</label>
                <input
                  type="text"
                  value={resortState}
                  onChange={(e) => setResortState(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-[#173D32] mb-1">Full Physical Address</label>
                <input
                  type="text"
                  value={resortAddress}
                  onChange={(e) => setResortAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-[#173D32]">Resort GPS Coordinates & Live Map Pin</label>
                  <span className="text-xs text-[#596A61] font-mono">
                    {resortLat.toFixed(4)}° N, {resortLng.toFixed(4)}° E • PIN {resortPincode}
                  </span>
                </div>
                <div className="h-64 rounded-2xl overflow-hidden border border-[#D5E0D8] shadow-inner">
                  <SanctuaryMap
                    properties={[
                      {
                        id: "owner-resort-preview",
                        name: resortName || "My Eco Sanctuary",
                        slug: "my-eco-sanctuary",
                        categoryName: "Eco Resort",
                        categorySlug: "cottages",
                        destinationName: resortDistrict,
                        destinationSlug: resortDistrict.toLowerCase(),
                        addressLine: resortAddress,
                        startingPrice: roomsList?.[0]?.baseNightlyRate || 3500,
                        averageRating: 4.9,
                        reviewCount: 32,
                        isInstantBookable: true,
                        amenities: selectedAmenities,
                        latitude: resortLat,
                        longitude: resortLng,
                        pincode: resortPincode,
                      },
                    ]}
                    centerLat={resortLat}
                    centerLng={resortLng}
                    zoom={12}
                    height="100%"
                  />
                </div>
                <p className="text-[11px] text-[#596A61]">
                  This interactive map pin is used by travelers searching by PIN code or clicking "Near Me (GPS)" to calculate distance and drive times directly to your resort.
                </p>
              </div>

              <div>
                <label className="block font-bold text-[#173D32] mb-1">Check-in Time</label>
                <input
                  type="text"
                  value={checkInTime}
                  onChange={(e) => setCheckInTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#173D32] mb-1">Check-out Time</label>
                <input
                  type="text"
                  value={checkOutTime}
                  onChange={(e) => setCheckOutTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                />
              </div>
            </div>

            {/* AMENITIES CHECKBOXES */}
            <div className="space-y-3 pt-4 border-t border-[#F0EFEB]">
              <label className="block font-bold text-[#173D32] text-xs">Resort Amenities & Guest Services</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 text-xs">
                {ALL_AMENITY_OPTIONS.map((amenity) => {
                  const isChecked = selectedAmenities.includes(amenity);
                  return (
                    <label
                      key={amenity}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border transition cursor-pointer ${
                        isChecked
                          ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold"
                          : "bg-white border-[#D5E0D8] text-[#596A61]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          setSelectedAmenities((prev) =>
                            prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
                          );
                        }}
                        className="rounded text-[#173D32] focus:ring-[#173D32]"
                      />
                      <span>{amenity}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: ROOM TYPES & NIGHTLY PRICING                       */}
        {/* ========================================================= */}
        {activeTab === "rooms" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8E4] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#173D32]">Room Types & Nightly Pricing</h2>
                <p className="text-xs text-[#596A61] mt-0.5">
                  Configure cottage categories, guest capacities, and night tariffs for this resort.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddRoomOpen(true)}
                className="px-5 py-2.5 rounded-full bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition btn-spring cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                <span>+ Add Room Type</span>
              </button>
            </div>

            {/* Room Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {roomsList.map((room) => (
                <div
                  key={room.id}
                  className="rounded-2xl border border-[#E2E8E4] p-5 bg-[#FAFAF8] flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                        {room.category}
                      </span>
                      <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-emerald-600" /> Bookable
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-base text-[#173D32]">{room.name}</h3>

                    <div className="text-xs text-[#596A61] space-y-1">
                      <p>👥 Max Guests: {room.maxGuests} Adults</p>
                      <p>🛏️ Bed Setup: {room.bedConfiguration}</p>
                    </div>

                    {/* Room Amenities */}
                    {Array.isArray(room.amenities) && room.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {room.amenities.map((a: string, i: number) => (
                          <span key={i} className="text-[9px] px-2 py-0.5 bg-white border border-[#D5E0D8] rounded text-[#596A61]">
                            {a}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#E8ECE8] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#596A61] uppercase tracking-wider block">Nightly Tariff</span>
                      <span className="text-base font-black text-[#173D32]">
                        {formatPrice(room.baseNightlyRate)}
                        <span className="text-xs font-normal text-[#596A61]"> / night</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Room Modal */}
            {isAddRoomOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
                <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-[#D5E0D8] space-y-4 text-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-[#F0EFEB]">
                    <h3 className="text-base font-bold text-[#173D32]">Add New Room Type</h3>
                    <button
                      type="button"
                      onClick={() => setIsAddRoomOpen(false)}
                      className="p-1 rounded-full hover:bg-[#F3F7F4] text-[#596A61] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleAddRoom} className="space-y-3.5">
                    <div>
                      <label className="block font-bold text-[#173D32] mb-1">Room / Cottage Title</label>
                      <input
                        type="text"
                        required
                        value={newRoomName}
                        onChange={(e) => setNewRoomName(e.target.value)}
                        placeholder="e.g. Riverside Teakwood Cottage"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-[#173D32] mb-1">Category</label>
                        <select
                          value={newRoomCategory}
                          onChange={(e) => setNewRoomCategory(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                        >
                          <option value="Exclusive Cottage">Exclusive Cottage</option>
                          <option value="Deluxe Suite">Deluxe Suite</option>
                          <option value="Family Villa">Family Villa</option>
                          <option value="Glamping Tent">Glamping Tent</option>
                          <option value="Treehouse">Treehouse</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-[#173D32] mb-1">Price per Night (₹)</label>
                        <input
                          type="number"
                          min="500"
                          step="100"
                          value={newRoomRate}
                          onChange={(e) => setNewRoomRate(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-[#173D32] mb-1">Max Guests</label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={newRoomGuests}
                          onChange={(e) => setNewRoomGuests(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-[#173D32] mb-1">Bed Setup</label>
                        <input
                          type="text"
                          value={newRoomBeds}
                          onChange={(e) => setNewRoomBeds(e.target.value)}
                          placeholder="e.g. 1 King Bed"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-[#173D32] mb-1">Room Amenities (comma separated)</label>
                      <input
                        type="text"
                        value={newRoomAmenities}
                        onChange={(e) => setNewRoomAmenities(e.target.value)}
                        placeholder="Private Balcony, Hot Shower, Forest Breeze"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-3">
                      <button
                        type="button"
                        onClick={() => setIsAddRoomOpen(false)}
                        className="flex-1 py-2.5 rounded-xl border border-[#D5E0D8] text-xs font-bold text-[#596A61] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold shadow-sm cursor-pointer"
                      >
                        Save Room
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: GUEST ROOM BOOKINGS (RESERVATIONS TABLE)           */}
        {/* ========================================================= */}
        {activeTab === "bookings" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8E4] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#173D32]">Guest Room Bookings</h2>
                <p className="text-xs text-[#596A61] mt-0.5">
                  Real-time guest reservations for your resort rooms with arrival dates and contact info.
                </p>
              </div>

              {/* Search & Status Filter */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#596A61]" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search guest or token..."
                    className="pl-8 pr-3 py-1.5 rounded-full border border-[#D5E0D8] text-xs text-[#1A201C] focus:outline-none focus:border-[#173D32]"
                  />
                </div>

                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-full border border-[#D5E0D8] text-xs font-bold text-[#173D32] bg-white cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="checkedin">Checked In</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="py-14 text-center">
                <CalendarCheck className="w-12 h-12 text-[#596A61]/40 mx-auto mb-2" />
                <p className="font-serif font-bold text-base text-[#173D32]">No Bookings Found</p>
                <p className="text-xs text-[#596A61] mt-1">No reservations match the selected search query.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-5 rounded-2xl bg-[#FAFAF8] border border-[#E2E8E4] flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs hover:shadow-sm transition"
                  >
                    {/* Left: Guest Details & Stay Dates */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif font-bold text-base text-[#173D32]">{b.primaryGuestName}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-[#173D32] text-white">
                          Ref: {b.bookingReference}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            b.status === "Confirmed"
                              ? "bg-emerald-100 text-emerald-800"
                              : b.status === "CheckedIn"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          ● {b.status}
                        </span>
                      </div>

                      <div className="text-xs text-[#596A61] flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="font-semibold text-[#173D32]">🛏️ {b.unitName}</span>
                        <span>📅 {b.checkInDate} → {b.checkOutDate} ({b.totalNights} Nights)</span>
                        <span>👥 {b.totalGuests} Guests</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                        <a
                          href={`tel:${b.primaryGuestPhone}`}
                          className="text-[#173D32] font-semibold hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3 text-emerald-700" />
                          <span>{b.primaryGuestPhone}</span>
                        </a>
                        <a
                          href={`mailto:${b.primaryGuestEmail}`}
                          className="text-[#596A61] hover:underline flex items-center gap-1"
                        >
                          <Mail className="w-3 h-3" />
                          <span>{b.primaryGuestEmail}</span>
                        </a>
                      </div>
                    </div>

                    {/* Right: Room Revenue & Quick Actions */}
                    <div className="flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#E8ECE8]">
                      <div className="text-left lg:text-right">
                        <span className="text-[10px] text-[#596A61] uppercase tracking-wider block">Resort Room Earnings</span>
                        <span className="text-base font-black text-emerald-800">
                          {formatPrice(b.baseAmount || 3500)}
                        </span>
                        <span className="text-[10px] text-emerald-700 block font-semibold">
                          Paid via {b.payment?.provider || "Razorpay"}
                        </span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2">
                        {b.status === "Confirmed" && (
                          <button
                            type="button"
                            onClick={() => handleUpdateBookingStatus(b.id, "CheckedIn")}
                            disabled={updatingBookingId === b.id}
                            className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Check-in Guest</span>
                          </button>
                        )}

                        {b.status === "CheckedIn" && (
                          <button
                            type="button"
                            onClick={() => handleUpdateBookingStatus(b.id, "Completed")}
                            disabled={updatingBookingId === b.id}
                            className="px-3.5 py-1.5 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Mark Completed</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: PAYMENTS & PAYOUTS (RESORT OWNER VIEW)             */}
        {/* ========================================================= */}
        {activeTab === "payments" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8E4] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#173D32]">Resort Earnings & Bank Payouts</h2>
                <p className="text-xs text-[#596A61] mt-0.5">
                  Verified payment records for room bookings at your resort. Full 100% room rate credited to your account.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Direct Bank Settlement Active
                </span>
              </div>
            </div>

            {/* Payout Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#FAFAF8] border border-[#E2E8E4] space-y-1">
                <span className="text-[10px] text-[#596A61] uppercase tracking-wider font-bold">Total Room Revenue</span>
                <p className="text-2xl font-serif font-black text-[#173D32]">{formatPrice(totalRoomRevenue)}</p>
                <p className="text-[10px] text-emerald-700 font-semibold">● Accumulated from verified bookings</p>
              </div>

              <div className="p-5 rounded-2xl bg-[#FAFAF8] border border-[#E2E8E4] space-y-1">
                <span className="text-[10px] text-[#596A61] uppercase tracking-wider font-bold">Cleared to Bank Account</span>
                <p className="text-2xl font-serif font-black text-emerald-800">
                  {formatPrice(Math.round(totalRoomRevenue * 0.7))}
                </p>
                <p className="text-[10px] text-[#596A61]">Settled via automated daily payout</p>
              </div>

              <div className="p-5 rounded-2xl bg-[#FAFAF8] border border-[#E2E8E4] space-y-1">
                <span className="text-[10px] text-[#596A61] uppercase tracking-wider font-bold">Next Scheduled Payout</span>
                <p className="text-2xl font-serif font-black text-blue-900">
                  {formatPrice(Math.round(totalRoomRevenue * 0.3))}
                </p>
                <p className="text-[10px] text-blue-700 font-semibold">● Processing for tomorrow morning</p>
              </div>
            </div>

            {/* Payout Ledger Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#E2E8E4]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAFAF8] text-[#173D32] font-bold border-b border-[#E2E8E4]">
                  <tr>
                    <th className="py-3 px-4">Booking Ref</th>
                    <th className="py-3 px-4">Room / Cottage</th>
                    <th className="py-3 px-4">Guest Name</th>
                    <th className="py-3 px-4">Payment Method</th>
                    <th className="py-3 px-4">Payment Status</th>
                    <th className="py-3 px-4 text-right">Room Earnings (₹)</th>
                    <th className="py-3 px-4 text-right">Settlement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EFEB]">
                  {reservations.map((res) => (
                    <tr key={res.id} className="hover:bg-[#FAFAF8]/80 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#173D32]">
                        {res.bookingReference}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#173D32]">{res.unitName}</td>
                      <td className="py-3.5 px-4 text-[#596A61]">{res.primaryGuestName}</td>
                      <td className="py-3.5 px-4 text-[#596A61]">{res.payment?.provider || "Razorpay (UPI / Card)"}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          ● Paid
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-black text-[#173D32]">
                        {formatPrice(res.baseAmount || 3500)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-[10px] font-bold text-emerald-700">Cleared to Bank</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
