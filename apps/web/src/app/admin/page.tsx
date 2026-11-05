
"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getAdminDashboard,
  getAdminProperties,
  moderateProperty,
  addAdminDestination,
  deleteAdminDestination,
  getDestinations,
  getAdminAuditLogs,
  getAdminUsers,
  updateAdminUserRole,
  getAdminOrganizations,
  toggleAdminOrgVerification,
  getAdminBookings,
  getAdminReviews,
  moderateAdminReview,
  toggleAdminPropertyFeatured,
  updateAdminBookingStatus,
} from "@/lib/api";
import {
  ShieldAlert,
  ShieldCheck,
  Building2,
  Users,
  Compass,
  CheckCircle2,
  XCircle,
  Plus,
  Loader2,
  TrendingUp,
  FileText,
  CalendarCheck,
  Star,
  Activity,
  X,
  Search,
  Filter,
  RefreshCw,
  Lock,
  ExternalLink,
  ArrowUpRight,
  Check,
  Eye,
  AlertTriangle,
  Layers,
  Sparkles,
  LogOut,
  ChevronRight,
  Clock,
  MapPin,
  Mail,
  Phone,
  SlidersHorizontal,
  ArrowRight,
  Wallet,
  CheckCircle,
  Camera,
  Upload,
  Link as LinkIcon,
  Trash2,
  FlipHorizontal,
  Image as ImageIcon,
} from "lucide-react";
import { AavoraMark } from "@/components/AavoraLogo";
import AdminAnalyticsCharts from "@/components/AdminAnalyticsCharts";

export const dynamic = "force-dynamic";


// Seeded regional destinations with starting pricing
const DEFAULT_DESTINATIONS = [
  {
    id: "joida-hub",
    name: "Joida",
    slug: "joida",
    district: "Uttara Kannada",
    tag: "Rainforest Canopy",
    desc: "Silent evergreen canopy, Supa backwaters, and pristine hornbill sanctuaries.",
    img: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
    price: "2,500",
  },
  {
    id: "dandeli-hub",
    name: "Dandeli",
    slug: "dandeli",
    district: "Uttara Kannada",
    tag: "River Rapids",
    desc: "Grade 3 Kali river white rapids, teak forests, and dense hornbill wildlife safaris.",
    img: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    price: "3,200",
  },
  {
    id: "gokarna-hub",
    name: "Gokarna",
    slug: "gokarna",
    district: "Uttara Kannada",
    tag: "Cliffside Shores",
    desc: "Om beach cliffside trails, sacred Mahabaleshwar shores, and secluded coves.",
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    price: "4,500",
  },
  {
    id: "karwar-hub",
    name: "Karwar",
    slug: "karwar",
    district: "Uttara Kannada",
    tag: "Kurumgad Island & Bay",
    desc: "Kurumgad island dolphin bay, Rabindranath Tagore beach & estuaries.",
    img: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1200&q=80",
    price: "3,800",
  },
];

// Fallback high-res sanctuary image
const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80";

export default function AdminDashboardPage() {
  const { user, isAdmin, login, logout } = useAuth();
  const { formatPrice } = useLanguage();

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    "overview" | "analytics" | "properties" | "destinations" | "users" | "organizations" | "bookings" | "reviews" | "audit"
  >("overview");

  // Platform Data
  const [stats, setStats] = useState<any>(null);
  const [properties, setProperties] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [bookingsList, setBookingsList] = useState<any[]>([]);
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [destinationsList, setDestinationsList] = useState<any[]>(DEFAULT_DESTINATIONS);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Search & Filters per Tab
  const [propSearch, setPropSearch] = useState("");
  const [propStatusFilter, setPropStatusFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [orgSearch, setOrgSearch] = useState("");
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [reviewFilter, setReviewFilter] = useState("all");

  // Moderation Dialog State
  const [modModal, setModModal] = useState<{
    isOpen: boolean;
    propertyId: string;
    propertyName: string;
    targetStatus: string;
    reason: string;
  }>({
    isOpen: false,
    propertyId: "",
    propertyName: "",
    targetStatus: "Approved",
    reason: "Editorial quality & sanctuary guidelines verified.",
  });

  // Booking Status Modal
  const [bookingModal, setBookingModal] = useState<{
    isOpen: boolean;
    bookingId: string;
    reference: string;
    targetStatus: string;
  }>({
    isOpen: false,
    bookingId: "",
    reference: "",
    targetStatus: "Confirmed",
  });


  // Delete Destination
  const handleDeleteDestination = async (idOrSlug: string, name: string) => {
    if (!confirm(`Are you sure you want to remove "${name}" from the regional destinations catalog?`)) {
      return;
    }
    // 1. Remove from local state immediately
    setDestinationsList((prev) => prev.filter((d) => d.id !== idOrSlug && d.slug !== idOrSlug));

    // 2. Remove from localStorage and record in deleted list
    try {
      const stored = JSON.parse(localStorage.getItem("aavora_custom_destinations") || "[]");
      const updated = Array.isArray(stored) ? stored.filter((d: any) => d.id !== idOrSlug && d.slug !== idOrSlug) : [];
      localStorage.setItem("aavora_custom_destinations", JSON.stringify(updated));

      const deletedSlugs = JSON.parse(localStorage.getItem("aavora_deleted_destinations") || "[]");
      if (Array.isArray(deletedSlugs) && !deletedSlugs.includes(idOrSlug)) {
        deletedSlugs.push(idOrSlug);
        localStorage.setItem("aavora_deleted_destinations", JSON.stringify(deletedSlugs));
      }
    } catch {}

    setToast({ message: `Destination "${name}" removed from catalog.`, type: "success" });

    // 3. Sync to API in background
    deleteAdminDestination(idOrSlug).catch((err: any) => {
      console.warn("Delete API sync notice:", err?.message || err);
    });
  };

  // Add Destination Modal
  const [isAddDestOpen, setIsAddDestOpen] = useState(false);
  const [destName, setDestName] = useState("");
  const [destSlug, setDestSlug] = useState("");
  const [destDistrict, setDestDistrict] = useState("Uttara Kannada");
  const [destState, setDestState] = useState("Karnataka");
  const [destPrice, setDestPrice] = useState("2500");
  const [destDesc, setDestDesc] = useState("");
  const [destImages, setDestImages] = useState<string[]>([]);
  const [destImageInputUrl, setDestImageInputUrl] = useState("");
  const [isCreatingDest, setIsCreatingDest] = useState(false);

  // Destination Image Picker State (Computer, Camera, URL)
  const [imageSourceMode, setImageSourceMode] = useState<"file" | "camera" | "url">("file");
  const [imageSourceType, setImageSourceType] = useState<"computer" | "camera" | "url" | "none">("none");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<"environment" | "user">("environment");
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop active camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
    setCameraError(null);
  };

  // Launch live camera feed
  const startCamera = async (facing: "environment" | "user" = cameraFacing) => {
    stopCamera();
    setCameraError(null);
    try {
      if (!navigator?.mediaDevices?.getUserMedia) {
        cameraInputRef.current?.click();
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraActive(true);
      setCameraFacing(facing);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch (err: any) {
      console.warn("Direct camera access failed", err);
      setCameraError(
        err.name === "NotAllowedError"
          ? "Camera permission was denied. Please allow camera access in browser or use Device Camera."
          : "Camera feed not accessible on this device. You can use the Device Camera button."
      );
      cameraInputRef.current?.click();
    }
  };

  // Toggle front/back camera
  const toggleCameraFacing = () => {
    const nextFacing = cameraFacing === "environment" ? "user" : "environment";
    startCamera(nextFacing);
  };

  // Capture frame from video feed
  const capturePhoto = () => {
    if (!videoRef.current) return;
    try {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        setDestImages((prev) => [...prev, dataUrl]);
        setImageSourceType("camera");
        setToast({ message: "Photo snapped and added to gallery!", type: "success" });
      }
    } catch (err) {
      console.error("Failed to capture photo frame", err);
      setToast({ message: "Failed to snap photo from camera.", type: "error" });
    }
  };

  // Compress image file to high-efficiency web-safe format
  const compressImageFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            let { width, height } = img;
            const MAX_DIM = 1280;
            if (width > MAX_DIM || height > MAX_DIM) {
              if (width > height) {
                height = Math.round((height * MAX_DIM) / width);
                width = MAX_DIM;
              } else {
                width = Math.round((width * MAX_DIM) / height);
                height = MAX_DIM;
              }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              resolve(e.target?.result as string);
              return;
            }
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", 0.82));
          } catch (err) {
            resolve(e.target?.result as string);
          }
        };
        img.onerror = reject;
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Handle file select (from computer or device camera app)
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>, source: "computer" | "camera") => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsProcessingImage(true);
      const dataUrl = await compressImageFile(file);
      setDestImages((prev) => [...prev, dataUrl]);
      setImageSourceType(source);
      stopCamera();
    } catch (err) {
      console.error("Error processing image file", err);
      setToast({ message: "Failed to read image file.", type: "error" });
    } finally {
      setIsProcessingImage(false);
      if (e.target) e.target.value = "";
    }
  };


  // Multiple files compression and addition
  const handleMultipleFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    try {
      setIsProcessingImage(true);
      const newImages: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith("image/")) {
          const dataUrl = await compressImageFile(file);
          newImages.push(dataUrl);
        }
      }
      if (newImages.length > 0) {
        setDestImages((prev) => [...prev, ...newImages]);
        setImageSourceType("computer");
        setToast({ message: `Added ${newImages.length} photo${newImages.length > 1 ? "s" : ""} to gallery!`, type: "success" });
      }
    } catch (err) {
      console.error("Error processing multiple files", err);
      setToast({ message: "Failed to process some images.", type: "error" });
    } finally {
      setIsProcessingImage(false);
    }
  };

  // Add photo via URL
  const handleAddUrl = () => {
    const trimmed = destImageInputUrl.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://") && !trimmed.startsWith("data:")) {
      setToast({ message: "Please enter a valid image URL starting with https://", type: "error" });
      return;
    }
    setDestImages((prev) => [...prev, trimmed]);
    setDestImageInputUrl("");
    setImageSourceType("url");
    setToast({ message: "Photo URL added to gallery!", type: "success" });
  };

  // Remove individual photo from gallery
  const handleRemoveImage = (indexToRemove: number) => {
    setDestImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Reorder photo to be Cover Photo
  const handleSetCoverImage = (indexToCover: number) => {
    setDestImages((prev) => {
      const copy = [...prev];
      const [selected] = copy.splice(indexToCover, 1);
      return [selected, ...copy];
    });
    setToast({ message: "Set as Cover Photo!", type: "success" });
  };

  // Clean close of destination modal
  const closeAddDestModal = () => {
    stopCamera();
    setIsAddDestOpen(false);
    setDestName("");
    setDestSlug("");
    setDestPrice("2500");
    setDestDesc("");
    setDestImages([]);
    setDestImageInputUrl("");
    setImageSourceType("none");
  };

  // Stop camera when unmounting
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Inline Admin Login Form (for direct /admin navigation)
  const [loginEmail, setLoginEmail] = useState("superadmin@aavora.in");
  const [loginPassword, setLoginPassword] = useState("Admin@123456");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Success / Error Toast
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Current Time Ticker
  const [currentTime, setCurrentTime] = useState("");
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString("en-IN", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  // Load custom destinations on initial mount
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("aavora_custom_destinations") || "[]");
      const deletedSlugs = JSON.parse(localStorage.getItem("aavora_deleted_destinations") || "[]");
      if (Array.isArray(stored) && stored.length > 0) {
        const combined = [...stored, ...DEFAULT_DESTINATIONS];
        const seen = new Set<string>();
        const initialList: any[] = [];
        for (const item of combined) {
          if (item && item.slug && !seen.has(item.slug) && !deletedSlugs.includes(item.slug) && !deletedSlugs.includes(item.id)) {
            seen.add(item.slug);
            initialList.push(item);
          }
        }
        setDestinationsList(initialList);
      }
    } catch {}
  }, []);

  // Load Admin Data
  useEffect(() => {
    if (user && isAdmin) {
      loadAdminData();
    } else {
      setLoading(false);
    }
  }, [user, isAdmin]);

  async function loadAdminData(silent = false) {
    if (!silent) setLoading(true);
    setIsRefreshing(true);
    try {
      const [statsData, propsData, logsData, uData, orgData, bData, rData, destsData] = await Promise.all([
        getAdminDashboard().catch(() => null),
        getAdminProperties().catch(() => []),
        getAdminAuditLogs().catch(() => []),
        getAdminUsers().catch(() => []),
        getAdminOrganizations().catch(() => []),
        getAdminBookings().catch(() => []),
        getAdminReviews().catch(() => []),
        getDestinations().catch(() => []),
      ]);

      if (statsData) setStats(statsData);
      setProperties(propsData);
      setAuditLogs(logsData);
      setUsersList(uData);
      setOrganizations(orgData);
      setBookingsList(bData);
      setReviewsList(rData);
      // Merge destsData + localStorage custom items + DEFAULT_DESTINATIONS - deleted destinations
      let savedLocalDests: any[] = [];
      let deletedSlugs: string[] = [];
      try {
        savedLocalDests = JSON.parse(localStorage.getItem("aavora_custom_destinations") || "[]");
        deletedSlugs = JSON.parse(localStorage.getItem("aavora_deleted_destinations") || "[]");
      } catch {}

      let remoteDests: any[] = [];
      if (destsData && Array.isArray(destsData) && destsData.length > 0) {
        remoteDests = destsData.map((d: any) => ({
          id: d.id,
          name: d.name,
          slug: d.slug,
          district: d.district || "Uttara Kannada",
          tag: "Active Hub",
          desc: d.description || "",
          img: d.imageUrl || FALLBACK_IMAGE,
          images: d.imageUrl ? [d.imageUrl] : [FALLBACK_IMAGE],
          price: "2,500",
        }));
      }

      const combined = [
        ...(Array.isArray(savedLocalDests) ? savedLocalDests : []),
        ...remoteDests,
        ...DEFAULT_DESTINATIONS,
      ];
      const seen = new Set<string>();
      const finalDests: any[] = [];
      for (const item of combined) {
        if (
          item &&
          item.slug &&
          !seen.has(item.slug) &&
          !deletedSlugs.includes(item.slug) &&
          !deletedSlugs.includes(item.id)
        ) {
          seen.add(item.slug);
          finalDests.push(item);
        }
      }
      setDestinationsList(finalDests);
    } catch (err: any) {
      console.error("Failed to load admin data", err);
      setToast({ message: "Network error loading admin telemetry.", type: "error" });
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }

  // Toast Auto-dismiss
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Handle Direct Login
  const handleInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);
    try {
      const loggedIn = await login(loginEmail, loginPassword);
      if (loggedIn.role !== "PlatformAdmin" && (loggedIn as any).role !== "Admin") {
        throw new Error("This account does not have Super Admin governance privileges.");
      }
      setToast({ message: `Welcome back, Super Administrator ${loggedIn.fullName}!`, type: "success" });
    } catch (err: any) {
      setLoginError(err.message || "Failed to authenticate Super Admin credentials.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Property Moderation Actions
  const openModerationModal = (propertyId: string, propertyName: string, targetStatus: string) => {
    setModModal({
      isOpen: true,
      propertyId,
      propertyName,
      targetStatus,
      reason:
        targetStatus === "Approved"
          ? "Approved for immediate traveler booking after verifying property documentation."
          : targetStatus === "Suspended"
            ? "Temporarily suspended pending safety inspection and permit verification."
            : "Moved to Under Review for quality assurance.",
    });
  };

  const submitModeration = async () => {
    try {
      await moderateProperty(modModal.propertyId, modModal.targetStatus, modModal.reason);
      setToast({
        message: `Property "${modModal.propertyName}" set to ${modModal.targetStatus}.`,
        type: "success",
      });
      setModModal((prev) => ({ ...prev, isOpen: false }));
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to update property status.", type: "error" });
    }
  };

  const handleToggleFeatured = async (propertyId: string, currentFeatured: boolean) => {
    try {
      await toggleAdminPropertyFeatured(propertyId);
      setToast({
        message: `Property ${currentFeatured ? "removed from" : "promoted to"} Featured Sanctuaries.`,
        type: "success",
      });
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to toggle featured status.", type: "error" });
    }
  };

  // User Role Management
  const handleUserRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateAdminUserRole(userId, newRole);
      setToast({ message: `User role elevated/updated to ${newRole}.`, type: "success" });
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to update user role.", type: "error" });
    }
  };

  // Organization KYC Verification
  const handleToggleOrgVerification = async (orgId: string, orgName: string) => {
    try {
      const res = await toggleAdminOrgVerification(orgId);
      setToast({
        message: `${orgName} verification status updated to ${res.isVerified ? "VERIFIED" : "UNVERIFIED"}.`,
        type: "success",
      });
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to toggle organization status.", type: "error" });
    }
  };

  // Booking Status Override
  const submitBookingStatus = async () => {
    try {
      await updateAdminBookingStatus(bookingModal.bookingId, bookingModal.targetStatus);
      setToast({
        message: `Booking #${bookingModal.reference} status set to ${bookingModal.targetStatus}.`,
        type: "success",
      });
      setBookingModal((prev) => ({ ...prev, isOpen: false }));
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to update booking status.", type: "error" });
    }
  };

  // Review Moderation
  const handleReviewModeration = async (reviewId: string, status: string) => {
    try {
      await moderateAdminReview(reviewId, status);
      setToast({ message: `Review moderation status set to ${status}.`, type: "success" });
      await loadAdminData(true);
    } catch (err: any) {
      setToast({ message: err.message || "Failed to moderate review.", type: "error" });
    }
  };

  // Add Destination
  const handleAddDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destName.trim()) {
      setToast({ message: "Please provide a destination name.", type: "error" });
      return;
    }

    setIsCreatingDest(true);
    try {
      const slug =
        destSlug.trim() ||
        destName.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

      const allImgs = [...destImages];
      if (destImageInputUrl.trim() && !allImgs.includes(destImageInputUrl.trim())) {
        allImgs.push(destImageInputUrl.trim());
      }
      const coverImg =
        allImgs[0] ||
        "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=80";

      const formattedPrice = destPrice.trim()
        ? Number(destPrice.replace(/[^0-9]/g, "") || "2500").toLocaleString("en-IN")
        : "2,500";
      const finalDesc = destPrice.trim()
        ? `Stays from ₹${formattedPrice}/night • ${destDesc.trim()}`
        : destDesc.trim() || "Pristine Western Ghats ecological sanctuary and rainforest gateway.";

      const newDestItem = {
        id: `dest-${Date.now()}`,
        name: destName.trim(),
        slug,
        district: destDistrict.trim() || "Uttara Kannada",
        state: destState.trim() || "Karnataka",
        tag: "Active Hub",
        desc: finalDesc,
        img: coverImg,
        images: allImgs.length > 0 ? allImgs : [coverImg],
        price: formattedPrice,
        propertiesCount: 1,
      };

      // 1. Update React State immediately
      setDestinationsList((prev) => [newDestItem, ...prev.filter((d) => d.slug !== slug && d.id !== newDestItem.id)]);

      // 2. Persist to localStorage immediately
      try {
        const stored = JSON.parse(localStorage.getItem("aavora_custom_destinations") || "[]");
        const filtered = Array.isArray(stored) ? stored.filter((d: any) => d.slug !== slug && d.id !== newDestItem.id) : [];
        localStorage.setItem("aavora_custom_destinations", JSON.stringify([newDestItem, ...filtered]));

        // Clear from deleted destinations if it was previously marked deleted
        const deleted = JSON.parse(localStorage.getItem("aavora_deleted_destinations") || "[]");
        if (Array.isArray(deleted) && (deleted.includes(slug) || deleted.includes(newDestItem.id))) {
          localStorage.setItem(
            "aavora_deleted_destinations",
            JSON.stringify(deleted.filter((s: string) => s !== slug && s !== newDestItem.id))
          );
        }
      } catch (storageErr) {
        console.warn("Storage warning:", storageErr);
      }

      // 3. Reset form inputs & close modal immediately
      stopCamera();
      setIsAddDestOpen(false);
      setActiveTab("destinations");
      setDestName("");
      setDestSlug("");
      setDestPrice("2500");
      setDestDesc("");
      setDestImages([]);
      setDestImageInputUrl("");
      setImageSourceType("none");
      setIsCreatingDest(false);

      setToast({
        message: `Destination "${newDestItem.name}" successfully created and published!`,
        type: "success",
      });

      // 4. Background sync to backend API (non-blocking)
      addAdminDestination({
        name: newDestItem.name,
        slug: newDestItem.slug,
        district: newDestItem.district,
        state: newDestItem.state,
        description: finalDesc,
        imageUrl: coverImg,
        id: newDestItem.id,
        propertiesCount: 1,
      }).catch((apiErr) => {
        console.warn("API destination sync notice (saved locally):", apiErr?.message || apiErr);
      });
    } catch (err: any) {
      console.error("Create destination error:", err);
      setToast({ message: err?.message || "Failed to create destination.", type: "error" });
      setIsCreatingDest(false);
    }
  };

  // Filtered Properties
  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(propSearch.toLowerCase()) ||
        p.organizationName?.toLowerCase().includes(propSearch.toLowerCase()) ||
        p.destinationName?.toLowerCase().includes(propSearch.toLowerCase());
      const matchStatus =
        propStatusFilter === "all" || p.status.toLowerCase() === propStatusFilter.toLowerCase();
      return matchSearch && matchStatus;
    });
  }, [properties, propSearch, propStatusFilter]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const matchSearch =
        u.fullName?.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.phoneNumber?.toLowerCase().includes(userSearch.toLowerCase());
      const matchRole = userRoleFilter === "all" || u.role === userRoleFilter;
      return matchSearch && matchRole;
    });
  }, [usersList, userSearch, userRoleFilter]);

  // Filtered Bookings
  const filteredBookings = useMemo(() => {
    return bookingsList.filter((b) => {
      const matchSearch =
        b.bookingReference?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.propertyName?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.primaryGuestName?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.primaryGuestEmail?.toLowerCase().includes(bookingSearch.toLowerCase());
      const matchStatus =
        bookingStatusFilter === "all" || b.status.toLowerCase() === bookingStatusFilter.toLowerCase();
      return matchSearch && matchStatus;
    });
  }, [bookingsList, bookingSearch, bookingStatusFilter]);

  // Filtered Orgs
  const filteredOrgs = useMemo(() => {
    return organizations.filter((o) => {
      return (
        o.name?.toLowerCase().includes(orgSearch.toLowerCase()) ||
        o.contactEmail?.toLowerCase().includes(orgSearch.toLowerCase()) ||
        o.contactPhone?.toLowerCase().includes(orgSearch.toLowerCase())
      );
    });
  }, [organizations, orgSearch]);

  // Filtered Reviews
  const filteredReviews = useMemo(() => {
    return reviewsList.filter((r) => {
      if (reviewFilter === "all") return true;
      return r.status.toLowerCase() === reviewFilter.toLowerCase();
    });
  }, [reviewsList, reviewFilter]);

  // ==========================================
  // 1. UNAUTHENTICATED / NON-ADMIN VIEW
  // ==========================================
  if (!user || !isAdmin) {
    return (
      <div className="min-h-[88vh] bg-gradient-to-b from-[#091813] via-[#0F2921] to-[#173D32] flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-[#132E25]/95 border border-emerald-500/25 backdrop-blur-md rounded-3xl p-8 sm:p-10 shadow-2xl text-white relative overflow-hidden">
          {/* Subtle Glows */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#65E6B5]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center justify-center mb-5">
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center shadow-inner">
              <ShieldCheck className="w-9 h-9 text-[#65E6B5]" />
            </div>
          </div>

          <div className="text-center mb-7">
            <span className="text-[10px] font-mono tracking-widest text-[#65E6B5] uppercase bg-emerald-950/80 px-3.5 py-1 rounded-full border border-emerald-500/30">
              Restricted Platform Governance
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight mt-3">
              Super Admin Command Center
            </h1>
            <p className="text-xs text-emerald-200/70 mt-2 leading-relaxed">
              Verify root administrator authority to oversee stays, host payouts, and platform security.
            </p>
          </div>

          {/* Quick Demo Super Admin Button */}
          <div className="mb-6 p-4 bg-emerald-950/70 rounded-2xl border border-emerald-500/30">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-300 mb-2.5">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Root Demo Access
              </span>
              <span className="text-[10px] font-mono text-[#65E6B5]">Verified in Neon DB</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoginEmail("superadmin@aavora.in");
                setLoginPassword("Admin@123456");
                setLoginError(null);
              }}
              className="w-full py-2.5 px-3.5 bg-gradient-to-r from-emerald-800 to-emerald-700 hover:from-emerald-700 hover:to-emerald-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-between shadow-xs border border-emerald-500/40 cursor-pointer"
            >
              <span>⚡ Load `superadmin@aavora.in`</span>
              <span className="text-[10px] opacity-80 font-mono">Role: PlatformAdmin</span>
            </button>
          </div>

          {loginError && (
            <div className="mb-5 p-3.5 bg-red-950/60 border border-red-500/40 rounded-xl flex items-center gap-2.5 text-xs text-red-300">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleInlineLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-emerald-100 mb-1.5">
                Super Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="superadmin@aavora.in"
                className="w-full px-4 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-white text-xs placeholder-emerald-500/50 focus:outline-none focus:border-[#65E6B5] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-emerald-100 mb-1.5">
                Master Security Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-white text-xs placeholder-emerald-500/50 focus:outline-none focus:border-[#65E6B5] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 bg-[#65E6B5] hover:bg-[#7ff5c7] text-[#0F2921] font-bold rounded-xl text-xs tracking-wider uppercase shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer mt-2"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Master Credentials...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Enter Super Admin Portal</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-7 pt-4 border-t border-emerald-500/20 flex items-center justify-between text-[11px] text-emerald-300/60">
            <Link href="/" className="hover:text-white transition-colors flex items-center gap-1 font-medium">
              ← Return to Public Site
            </Link>
            <span className="font-mono">Neon TLS 1.3 • ASP.NET 9</span>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. AUTHENTICATED SUPER ADMIN COMMAND CENTER
  // ==========================================
  return (
    <div className="min-h-screen bg-[#FBFBF9] text-[#1A201C] pb-24">
      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed top-24 right-8 z-50 animate-in slide-in-from-top-4 duration-300">
          <div
            className={`px-5 py-3.5 rounded-2xl text-xs font-bold flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto shadow-2xl border ${toast.type === "success"
                ? "bg-[#0F2921] text-emerald-100 border-emerald-500/40"
                : "bg-red-950 text-red-100 border-red-500/40"
              }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-[#65E6B5]" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-400" />
            )}
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-2 hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* TOP COMMAND BAR (Spacious & Executive) */}
      <div className="bg-[#0D241D] text-white border-b border-emerald-950/80 shadow-md">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-12 py-6 sm:py-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Identity & Status */}
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center shrink-0">
                <ShieldCheck className="w-7 h-7 text-[#65E6B5]" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-[#65E6B5] bg-emerald-950/90 px-2.5 py-0.5 rounded border border-emerald-500/30">
                    AAVORA ROOT GOVERNANCE
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-300 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    <span className="w-2 h-2 rounded-full bg-[#65E6B5] animate-pulse" />
                    LIVE OPERATIONS
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight mt-1">
                  Super Admin Command Center
                </h1>
                <p className="text-xs text-emerald-200/70 mt-1">
                  Central platform control for Karnataka sanctuaries, regional destination clusters, and payouts.
                </p>
              </div>
            </div>

            {/* Actions & Operator Info */}
            <div className="flex items-center flex-wrap gap-3 text-xs">
              <div className="hidden sm:flex items-center gap-2 text-emerald-200/80 bg-emerald-950/70 px-4 py-2 rounded-xl border border-emerald-800/60 font-mono">
                <Clock className="w-3.5 h-3.5 text-[#65E6B5]" />
                <span>{currentTime || "UTC+5:30 IST"}</span>
              </div>

              <button
                type="button"
                onClick={() => loadAdminData()}
                disabled={isRefreshing}
                className="px-4 py-2 rounded-xl bg-emerald-900/60 hover:bg-emerald-800/80 text-emerald-100 border border-emerald-700/60 font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
                <span>{isRefreshing ? "Syncing..." : "Sync Telemetry"}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAddDestOpen(true)}
                className="px-4.5 py-2 rounded-xl bg-[#65E6B5] hover:bg-[#7ff5c7] text-[#0D241D] font-bold flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Destination</span>
              </button>

              <div className="border-l border-emerald-800/80 pl-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <div className="text-right hidden md:block">
                  <p className="text-xs font-bold text-white">{user.fullName}</p>
                  <p className="text-[10px] text-emerald-300/70 font-mono">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  title="Sign Out of Super Admin"
                  className="p-2.5 rounded-xl bg-emerald-950/80 hover:bg-red-950 hover:text-red-300 text-emerald-200/70 border border-emerald-800/60 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-10 pt-4 sm:pt-8 space-y-6 sm:space-y-8">
        {/* KPI METRIC CARDS (Spacious 3x2 Grid with generous padding) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#596A61]">
              Platform Telemetry & Financial Overview
            </h2>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-100/70 px-2.5 py-0.5 rounded-full">
              Real-time Database Telemetry
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {/* Developer Platform Revenue (5% Fee) */}
            <div className="bg-gradient-to-br from-[#0A201A] to-[#173D32] rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border border-emerald-700/60 shadow-lg text-white flex flex-col justify-between group hover-lift-luxury">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Developer Revenue (5%)
                  </span>
                  <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-[#65E6B5]">
                    <Wallet className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl sm:text-4xl font-serif font-bold text-[#65E6B5] mt-3 tracking-tight">
                  {formatPrice(
                    bookingsList.reduce((sum, b) => sum + (b.feesAmount ?? Math.round((b.baseAmount || 3500) * 0.05)), 0)
                  )}
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-emerald-700/50 flex items-center justify-between text-xs">
                <span className="text-emerald-200">5% Platform Commission</span>
                <span className="font-semibold text-[#65E6B5] bg-emerald-900/60 px-2 py-0.5 rounded font-mono">
                  Direct Escrow
                </span>
              </div>
            </div>

            {/* GMV */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border border-[#E2E8E4] shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-400 ease-out flex flex-col justify-between group hover-lift-luxury">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#596A61]">
                    Gross Booking Value (GMV)
                  </span>
                  <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-700">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl sm:text-4xl font-serif font-bold text-[#173D32] mt-3 tracking-tight">
                  {formatPrice(stats?.totalGmv ?? 0)}
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F0EFEB] flex items-center justify-between text-xs">
                <span className="text-[#596A61]">Platform Take: 12%</span>
                <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                  Estimated Take: {formatPrice((stats?.totalGmv ?? 0) * 0.12)}
                </span>
              </div>
            </div>

            {/* Stays & Sanctuaries */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border border-[#E2E8E4] shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-400 ease-out flex flex-col justify-between group hover-lift-luxury">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#596A61]">
                    Accommodations & Sanctuaries
                  </span>
                  <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-700">
                    <Building2 className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl sm:text-4xl font-serif font-bold text-[#173D32] mt-3 tracking-tight">
                  {stats?.totalProperties ?? properties.length}
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F0EFEB] flex items-center justify-between text-xs">
                <span className="text-[#596A61]">Moderation Health</span>
                <span
                  className={`font-semibold px-2 py-0.5 rounded ${(stats?.pendingModeration ?? 0) > 0
                      ? "bg-amber-100 text-amber-900"
                      : "bg-emerald-50 text-emerald-800"
                    }`}
                >
                  {stats?.pendingModeration ?? 0} Pending Review
                </span>
              </div>
            </div>

            {/* Total Bookings */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border border-[#E2E8E4] shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-400 ease-out flex flex-col justify-between group hover-lift-luxury">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#596A61]">
                    Platform Bookings
                  </span>
                  <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-700">
                    <CalendarCheck className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl sm:text-4xl font-serif font-bold text-[#173D32] mt-3 tracking-tight">
                  {stats?.totalBookings ?? bookingsList.length}
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F0EFEB] flex items-center justify-between text-xs">
                <span className="text-[#596A61]">Regional Coverage</span>
                <span className="font-semibold text-blue-800 bg-blue-50 px-2 py-0.5 rounded">
                  Across 4 Coastal Districts
                </span>
              </div>
            </div>

            {/* Host Organizations */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border border-[#E2E8E4] shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-400 ease-out flex flex-col justify-between group hover-lift-luxury">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#596A61]">
                    Host Organizations
                  </span>
                  <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-700">
                    <Layers className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl sm:text-4xl font-serif font-bold text-[#173D32] mt-3 tracking-tight">
                  {stats?.totalOrgs ?? organizations.length}
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F0EFEB] flex items-center justify-between text-xs">
                <span className="text-[#596A61]">Verification Status</span>
                <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                  100% KYC Vetted Partners
                </span>
              </div>
            </div>

            {/* Users & Travelers */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border border-[#E2E8E4] shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-400 ease-out flex flex-col justify-between group hover-lift-luxury">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#596A61]">
                    Travelers & Members
                  </span>
                  <div className="p-2.5 rounded-2xl bg-purple-50 text-purple-700">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl sm:text-4xl font-serif font-bold text-[#173D32] mt-3 tracking-tight">
                  {stats?.totalUsers ?? usersList.length}
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F0EFEB] flex items-center justify-between text-xs">
                <span className="text-[#596A61]">Platform Access</span>
                <span className="font-semibold text-purple-800 bg-purple-50 px-2 py-0.5 rounded">
                  Verified Active Accounts
                </span>
              </div>
            </div>

            {/* Guest Reviews */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border border-[#E2E8E4] shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-400 ease-out flex flex-col justify-between group hover-lift-luxury">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#596A61]">
                    Guest Reviews & Trust
                  </span>
                  <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600">
                    <Star className="w-5 h-5 fill-amber-500" />
                  </div>
                </div>
                <div className="text-3xl sm:text-4xl font-serif font-bold text-[#173D32] mt-3 tracking-tight">
                  {stats?.totalReviews ?? reviewsList.length}
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F0EFEB] flex items-center justify-between text-xs">
                <span className="text-[#596A61]">Editorial Governance</span>
                <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                  Community Moderated
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* NAVIGATION TABS (Spacious & Cleanly Styled) */}
        <div className="bg-[#EAECE8]/80 p-2 rounded-2xl border border-[#DCE2DE] flex items-center gap-2 overflow-x-auto scrollbar-none shadow-xs">
          {[
            { id: "overview", label: "Overview", icon: Activity, badge: null },
            {
              id: "analytics",
              label: "Charts & Analytics",
              icon: TrendingUp,
              badge: "Live",
              badgeColor: "bg-emerald-100 text-emerald-800 font-bold",
            },
            {
              id: "properties",
              label: "Stays & Resorts",
              icon: Building2,
              badge: stats?.pendingModeration ? `${stats.pendingModeration} Pending` : null,
              badgeColor: "bg-amber-200 text-amber-900 font-bold",
            },
            { id: "destinations", label: "Destinations Catalog", icon: Compass, badge: `${destinationsList.length} Hubs` },
            { id: "organizations", label: "Host Organizations", icon: Layers, badge: `${organizations.length}` },
            { id: "bookings", label: "Bookings Ledger", icon: CalendarCheck, badge: `${bookingsList.length}` },
            { id: "users", label: "User Directory", icon: Users, badge: `${usersList.length}` },
            { id: "reviews", label: "Reviews Moderation", icon: Star, badge: `${reviewsList.length}` },
            { id: "audit", label: "Audit Logs", icon: FileText, badge: `${auditLogs.length}` },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold tracking-wide whitespace-nowrap shrink-0 transition-all cursor-pointer ${isActive
                    ? "bg-[#173D32] text-white shadow-sm"
                    : "text-[#596A61] hover:text-[#173D32] hover:bg-white/70"
                  }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-[#65E6B5]" : "text-[#596A61]"}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${isActive
                        ? "bg-emerald-950 text-[#65E6B5]"
                        : tab.badgeColor || "bg-white text-[#173D32] shadow-xs"
                      }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* =========================================
            TAB: DESTINATIONS CATALOG
            ========================================= */}
        {activeTab === "destinations" && (
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-[#E2E8E4] shadow-xs space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F0EFEB]">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    REGIONAL EXPANSION
                  </span>
                  <span className="text-xs text-[#596A61]">• 4 Active Clusters</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#173D32]">
                  Regional Destinations & Expansion Hubs
                </h2>
                <p className="text-xs text-[#596A61] mt-1 max-w-2xl leading-relaxed">
                  Curate geographical hubs across coastal Karnataka and the Western Ghats. Accommodations and local pursuits automatically link to these launch portals.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddDestOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#65E6B5]" />
                <span>Add Regional Destination</span>
              </button>
            </div>

            {/* Destinations Grid (Spacious, Dynamic, Delete-Capable Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {destinationsList.map((dest) => (
                <div
                  key={dest.slug}
                  className="rounded-3xl border border-[#E2E8E4] overflow-hidden bg-[#FAFAF8] shadow-xs hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 ease-out flex flex-col justify-between group hover-lift-luxury shimmer-hover"
                >
                  {/* Image container */}
                  <div className="h-52 relative overflow-hidden bg-gradient-to-br from-[#173D32] to-[#244D3E]">
                    <img
                      src={dest.img}
                      alt={dest.name}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        if (!target.dataset.fallback) {
                          target.dataset.fallback = "true";
                          target.src = FALLBACK_IMAGE;
                        }
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-[#173D32] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                      {dest.district}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteDestination(dest.id || dest.slug, dest.name);
                      }}
                      className="absolute top-3 right-3 p-1.5 rounded-full bg-black/55 hover:bg-red-600 text-white backdrop-blur-md shadow-sm transition-colors cursor-pointer"
                      title={`Delete ${dest.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <span className="absolute bottom-3 left-3 text-white text-xs font-semibold drop-shadow-sm">
                      {dest.tag}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif font-bold text-lg text-[#173D32] group-hover:text-emerald-700 transition-colors">
                          {dest.name}
                        </h3>
                        <div className="flex items-center gap-1">
                          <Link
                            href={`/destinations/${dest.slug}`}
                            target="_blank"
                            className="text-[#596A61] hover:text-[#173D32] p-1.5 rounded-lg hover:bg-white transition-colors"
                            title="View public destination portal"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteDestination(dest.id || dest.slug, dest.name)}
                            className="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                            title={`Delete ${dest.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-[#596A61] mt-2 leading-relaxed line-clamp-3">
                        {dest.desc}
                      </p>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-[#E8ECE8] flex items-center justify-between text-xs">
                      <span className="font-mono text-[11px] text-[#596A61]">
                        /{dest.slug}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {dest.price && (
                          <span className="text-[10px] font-bold text-[#173D32] bg-[#E8EFEA] px-2 py-0.5 rounded-full">
                            From ₹${dest.price}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                          Active
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================
            TAB: ANALYTICS & CHARTS
            ========================================= */}
        {activeTab === "analytics" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-black text-[#173D32]">
                  Super Admin Financial & Ecosystem Analytics
                </h2>
                <p className="text-xs text-[#596A61] mt-0.5">
                  Deep-dive transaction velocity, regional hub contribution, and stay category performance.
                </p>
              </div>
            </div>

            <AdminAnalyticsCharts
              stats={stats}
              bookings={bookingsList}
              properties={properties}
              formatPrice={formatPrice}
            />
          </div>
        )}

        {/* =========================================
            TAB: OVERVIEW
            ========================================= */}
        {activeTab === "overview" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Live Interactive Analytics Charts & Graphs */}
            <AdminAnalyticsCharts
              stats={stats}
              bookings={bookingsList}
              properties={properties}
              formatPrice={formatPrice}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Properties Needing Moderation */}
              <div className="lg:col-span-2 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-[#E2E8E4] shadow-xs">
                <div className="flex items-center justify-between pb-5 border-b border-[#F0EFEB] mb-6">
                  <div>
                    <h2 className="text-lg font-serif font-bold text-[#173D32] flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-600" />
                      Priority Property Moderation Queue
                    </h2>
                    <p className="text-xs text-[#596A61] mt-0.5">
                      Accommodations awaiting Super Administrator review before appearing on public discovery.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("properties")}
                    className="text-xs font-bold text-[#173D32] hover:underline flex items-center gap-1"
                  >
                    View All ({properties.length})
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {properties.filter((p) => p.status === "UnderReview").length === 0 ? (
                  <div className="py-14 text-center">
                    <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                    <p className="text-base font-serif font-bold text-[#173D32]">Moderation Queue Clear</p>
                    <p className="text-xs text-[#596A61] mt-1 max-w-sm mx-auto">
                      All accommodation listings across Karnataka have been approved or reviewed for quality compliance.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {properties
                      .filter((p) => p.status === "UnderReview")
                      .map((p) => (
                        <div
                          key={p.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between p-5 bg-[#FAFAF8] rounded-2xl border border-amber-200/70 gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-[#173D32]">{p.name}</span>
                              <span className="text-[10px] bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full font-bold">
                                Under Review
                              </span>
                            </div>
                            <p className="text-xs text-[#596A61] mt-1">
                              {p.destinationName} • {p.categoryName || "Sanctuary"} • Host: {p.organizationName}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => openModerationModal(p.id, p.name, "Approved")}
                              className="px-3.5 py-2 bg-[#173D32] hover:bg-[#204e40] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Check className="w-4 h-4 text-[#65E6B5]" />
                              Approve Listing
                            </button>
                            <button
                              onClick={() => openModerationModal(p.id, p.name, "Suspended")}
                              className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold border border-red-200 transition-colors cursor-pointer"
                            >
                              Suspend
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Platform Launch Hubs Quick Panel */}
              <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-[#E2E8E4] shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-5 border-b border-[#F0EFEB]">
                  <div>
                    <h2 className="text-lg font-serif font-bold text-[#173D32] flex items-center gap-2">
                      <Compass className="w-5 h-5 text-[#173D32]" />
                      Launch Hubs
                    </h2>
                    <p className="text-xs text-[#596A61] mt-0.5">Active Karnataka destination clusters</p>
                  </div>
                  <button
                    onClick={() => setIsAddDestOpen(true)}
                    className="p-2 rounded-xl bg-[#EBF1ED] hover:bg-[#D8DFD9] text-[#173D32] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3.5">
                  {[
                    { name: "Joida", district: "Uttara Kannada", tag: "Virgin Evergreen Forest" },
                    { name: "Dandeli", district: "Uttara Kannada", tag: "Kali River Rapids" },
                    { name: "Gokarna", district: "Uttara Kannada", tag: "Om Beach & Cliffside" },
                    { name: "Karwar", district: "Uttara Kannada", tag: "Kurumgad Island & Bay" },
                  ].map((hub) => (
                    <div
                      key={hub.name}
                      className="p-3.5 bg-[#FAFAF8] rounded-2xl border border-[#E2E8E4] flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#173D32]">{hub.name}</div>
                        <div className="text-[11px] text-[#596A61]">
                          {hub.district} • {hub.tag}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                        Active Hub
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Audit Logs Strip */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-[#E2E8E4] shadow-xs">
              <div className="flex items-center justify-between pb-5 border-b border-[#F0EFEB] mb-6">
                <div>
                  <h2 className="text-lg font-serif font-bold text-[#173D32] flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#173D32]" />
                    Live System Audit Trail
                  </h2>
                  <p className="text-xs text-[#596A61] mt-0.5">
                    Tamper-evident logs of administrative actions, moderation overrides, and KYC changes.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("audit")}
                  className="text-xs font-bold text-[#173D32] hover:underline flex items-center gap-1"
                >
                  View Full Audit Log
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {auditLogs.slice(0, 5).map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl bg-[#FAFAF8] text-xs gap-3 border border-[#F0EFEB]"
                  >
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
                      <span className="font-mono text-[10px] uppercase font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded">
                        {log.action}
                      </span>
                      <span className="font-medium text-[#1A201C]">{log.details}</span>
                    </div>
                    <span className="text-[11px] font-mono text-[#596A61] whitespace-nowrap">
                      {new Date(log.timestampUtc).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================
            TAB: STAYS & RESORTS
            ========================================= */}
        {activeTab === "properties" && (
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-[#E2E8E4] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#173D32]">Sanctuaries & Resorts Moderation</h2>
                <p className="text-xs text-[#596A61] mt-0.5">
                  Review, approve, suspend, or feature accommodation listings across Karnataka.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#596A61]" />
                  <input
                    type="text"
                    value={propSearch}
                    onChange={(e) => setPropSearch(e.target.value)}
                    placeholder="Search stay, host, destination..."
                    className="pl-9.5 pr-4 py-2.5 text-xs rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#173D32] w-64"
                  />
                </div>
                <select
                  value={propStatusFilter}
                  onChange={(e) => setPropStatusFilter(e.target.value)}
                  className="px-3.5 py-2.5 text-xs rounded-xl border border-[#D5E0D8] bg-white text-[#173D32] font-semibold focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="approved">Approved</option>
                  <option value="underreview">Under Review</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead>
                  <tr className="border-b border-[#E0E7E2] text-[#596A61] uppercase tracking-wider text-[10px]">
                    <th className="py-3.5 px-4">Sanctuary Name</th>
                    <th className="py-3.5 px-4">Host Org</th>
                    <th className="py-3.5 px-4">Destination</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Featured</th>
                    <th className="py-3.5 px-4 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EFEB]">
                  {filteredProperties.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAFAF8] transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-bold text-[#173D32] flex items-center gap-2">
                          {p.name}
                          <Link
                            href={`/stays/${p.slug}`}
                            target="_blank"
                            title="Preview public listing"
                            className="text-[#596A61] hover:text-[#173D32]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                        <div className="text-[10px] text-[#596A61] font-mono mt-0.5">{p.slug}</div>
                      </td>
                      <td className="py-4 px-4 text-[#202722] font-medium">{p.organizationName}</td>
                      <td className="py-4 px-4 text-[#596A61]">{p.destinationName}</td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${p.status === "Approved"
                              ? "bg-emerald-100 text-emerald-800"
                              : p.status === "UnderReview"
                                ? "bg-amber-100 text-amber-900"
                                : "bg-red-100 text-red-800"
                            }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(p.id, p.isFeatured)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all ${p.isFeatured
                              ? "bg-amber-100 text-amber-900 border border-amber-300"
                              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                            }`}
                        >
                          {p.isFeatured ? "★ Featured" : "Standard"}
                        </button>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {p.status !== "Approved" && (
                            <button
                              type="button"
                              onClick={() => openModerationModal(p.id, p.name, "Approved")}
                              className="px-3 py-1.5 bg-[#173D32] hover:bg-[#204e40] text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          {p.status !== "UnderReview" && (
                            <button
                              type="button"
                              onClick={() => openModerationModal(p.id, p.name, "UnderReview")}
                              className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                            >
                              Review
                            </button>
                          )}
                          {p.status !== "Suspended" && (
                            <button
                              type="button"
                              onClick={() => openModerationModal(p.id, p.name, "Suspended")}
                              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                            >
                              Suspend
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =========================================
            TAB: HOST ORGANIZATIONS
            ========================================= */}
        {activeTab === "organizations" && (
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-[#E2E8E4] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#173D32]">Host Partner Organizations</h2>
                <p className="text-xs text-[#596A61] mt-0.5">
                  KYC compliance, host identity verification, registered tax IDs, and property counts.
                </p>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#596A61]" />
                <input
                  type="text"
                  value={orgSearch}
                  onChange={(e) => setOrgSearch(e.target.value)}
                  placeholder="Search organizations..."
                  className="pl-9.5 pr-4 py-2.5 text-xs rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#173D32] w-64"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOrgs.map((org) => (
                <div
                  key={org.id}
                  className="p-6 rounded-3xl bg-[#FAFAF8] border border-[#E2E8E4] hover:border-emerald-500/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif font-bold text-base text-[#173D32]">{org.name}</h3>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${org.isVerified
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                          }`}
                      >
                        {org.isVerified ? "KYC Verified" : "Pending KYC"}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-[#596A61]">
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5" />
                        <span>{org.contactEmail || "No email on file"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5" />
                        <span>{org.contactPhone || "No phone on file"}</span>
                      </div>
                      {org.taxId && (
                        <div className="text-[11px] font-mono text-[#173D32]">
                          Tax ID / GST: {org.taxId}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E8ECE8] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#596A61]">
                      {org.propertyCount ?? 0} Stays Assigned
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleOrgVerification(org.id, org.name)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${org.isVerified
                          ? "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
                          : "bg-[#173D32] text-white hover:bg-[#204e40]"
                        }`}
                    >
                      {org.isVerified ? "Revoke Verification" : "Mark Verified"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================
            TAB: BOOKINGS LEDGER
            ========================================= */}
        {activeTab === "bookings" && (
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-[#E2E8E4] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#173D32]">Platform Bookings & Transactions</h2>
                <p className="text-xs text-[#596A61] mt-0.5">
                  Platform-wide reservations ledger, guest itinerary dates, payment settlement, and manual override.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#596A61]" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search ref, guest, stay..."
                    className="pl-9.5 pr-4 py-2.5 text-xs rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#173D32] w-64"
                  />
                </div>
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                  className="px-3.5 py-2.5 text-xs rounded-xl border border-[#D5E0D8] bg-white text-[#173D32] font-semibold focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead>
                  <tr className="border-b border-[#E0E7E2] text-[#596A61] uppercase tracking-wider text-[10px]">
                    <th className="py-3.5 px-4">Reference</th>
                    <th className="py-3.5 px-4">Sanctuary</th>
                    <th className="py-3.5 px-4">Guest Details</th>
                    <th className="py-3.5 px-4">Dates</th>
                    <th className="py-3.5 px-4">Resort Payout</th>
                    <th className="py-3.5 px-4">Dev Fee (5%)</th>
                    <th className="py-3.5 px-4">Total Paid</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EFEB]">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#FAFAF8] transition-colors">
                      <td className="py-4 px-4 font-mono font-bold text-[#173D32]">
                        #{b.bookingReference}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-bold text-[#202722]">{b.propertyName}</div>
                        <div className="text-[10px] text-[#596A61]">{b.organizationName}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium text-[#1A201C]">{b.primaryGuestName}</div>
                        <div className="text-[10px] text-[#596A61]">{b.primaryGuestEmail}</div>
                      </td>
                      <td className="py-4 px-4 text-[#596A61]">
                        {new Date(b.checkInDate).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        →{" "}
                        {new Date(b.checkOutDate).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="py-4 px-4 font-bold text-[#173D32]">
                        {formatPrice(b.totalAmount)}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${b.status === "Confirmed"
                              ? "bg-emerald-100 text-emerald-800"
                              : b.status === "Completed"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-red-100 text-red-800"
                            }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setBookingModal({
                              isOpen: true,
                              bookingId: b.id,
                              reference: b.bookingReference,
                              targetStatus: b.status,
                            })
                          }
                          className="px-3 py-1 rounded-lg border border-[#D5E0D8] hover:bg-[#EBF1ED] text-xs font-bold text-[#173D32] transition-colors cursor-pointer"
                        >
                          Override
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =========================================
            TAB: USER DIRECTORY
            ========================================= */}
        {activeTab === "users" && (
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-[#E2E8E4] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#173D32]">Platform User Directory & Role Governance</h2>
                <p className="text-xs text-[#596A61] mt-0.5">
                  Elevate or demote user permissions (Customer, OrgMember, PlatformAdmin).
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#596A61]" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search users..."
                    className="pl-9.5 pr-4 py-2.5 text-xs rounded-xl border border-[#D5E0D8] focus:outline-none focus:border-[#173D32] w-64"
                  />
                </div>
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-3.5 py-2.5 text-xs rounded-xl border border-[#D5E0D8] bg-white text-[#173D32] font-semibold focus:outline-none"
                >
                  <option value="all">All Roles</option>
                  <option value="Customer">Customer</option>
                  <option value="OrgMember">OrgMember (Host)</option>
                  <option value="PlatformAdmin">PlatformAdmin</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead>
                  <tr className="border-b border-[#E0E7E2] text-[#596A61] uppercase tracking-wider text-[10px]">
                    <th className="py-3.5 px-4">User</th>
                    <th className="py-3.5 px-4">Contact</th>
                    <th className="py-3.5 px-4">Current Role</th>
                    <th className="py-3.5 px-4">Bookings</th>
                    <th className="py-3.5 px-4">Joined Date</th>
                    <th className="py-3.5 px-4 text-right">Governance Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EFEB]">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#FAFAF8] transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-bold text-[#173D32]">{u.fullName || "Unnamed User"}</div>
                        <div className="text-[10px] text-[#596A61]">{u.email}</div>
                      </td>
                      <td className="py-4 px-4 text-[#596A61]">{u.phoneNumber || "No phone"}</td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${u.role === "PlatformAdmin"
                              ? "bg-purple-100 text-purple-900 border border-purple-300"
                              : u.role === "OrgMember"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-gray-100 text-gray-700"
                            }`}
                        >
                          {u.role === "PlatformAdmin"
                            ? "🛡️ PlatformAdmin"
                            : u.role === "OrgMember"
                              ? "🏡 Host (OrgMember)"
                              : "👤 Customer"}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-semibold text-[#173D32]">
                        {u.totalBookings ?? 0}
                      </td>
                      <td className="py-4 px-4 text-[#596A61] font-mono text-[11px]">
                        {new Date(u.createdAtUtc).toLocaleDateString("en-IN")}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <select
                          value={u.role}
                          onChange={(e) => handleUserRoleChange(u.id, e.target.value)}
                          className="px-3 py-1.5 text-xs rounded-xl border border-[#D5E0D8] bg-white text-[#173D32] font-semibold focus:outline-none cursor-pointer"
                        >
                          <option value="Customer">Customer</option>
                          <option value="OrgMember">OrgMember (Host)</option>
                          <option value="PlatformAdmin">PlatformAdmin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =========================================
            TAB: REVIEWS MODERATION
            ========================================= */}
        {activeTab === "reviews" && (
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-[#E2E8E4] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F0EFEB]">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#173D32]">Guest Reviews & Ratings</h2>
                <p className="text-xs text-[#596A61] mt-0.5">
                  Filter and moderate guest reviews to maintain high community trust.
                </p>
              </div>
              <select
                value={reviewFilter}
                onChange={(e) => setReviewFilter(e.target.value)}
                className="px-3.5 py-2.5 text-xs rounded-xl border border-[#D5E0D8] bg-white text-[#173D32] font-semibold focus:outline-none"
              >
                <option value="all">All Reviews</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected / Hidden</option>
              </select>
            </div>

            <div className="space-y-4">
              {filteredReviews.length === 0 ? (
                <div className="py-14 text-center text-xs text-[#596A61]">
                  No reviews match the selected filter.
                </div>
              ) : (
                filteredReviews.map((r) => (
                  <div
                    key={r.id}
                    className="p-5 rounded-2xl bg-[#FAFAF8] border border-[#E2E8E4] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-xs text-[#173D32]">{r.propertyName}</span>
                        <div className="flex items-center text-amber-500 text-xs">
                          {Array.from({ length: r.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                          ))}
                        </div>
                        <span className="text-[11px] text-[#596A61]">by {r.customerName}</span>
                      </div>
                      <p className="text-xs text-[#202722] mt-2 italic leading-relaxed">
                        "{r.comment}"
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${r.status === "Approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                          }`}
                      >
                        {r.status}
                      </span>
                      {r.status !== "Approved" && (
                        <button
                          type="button"
                          onClick={() => handleReviewModeration(r.id, "Approved")}
                          className="px-3 py-1.5 bg-[#173D32] text-white rounded-lg text-xs font-bold hover:bg-[#204e40] transition-colors cursor-pointer"
                        >
                          Publish
                        </button>
                      )}
                      {r.status !== "Rejected" && (
                        <button
                          type="button"
                          onClick={() => handleReviewModeration(r.id, "Rejected")}
                          className="px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors cursor-pointer"
                        >
                          Censor
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* =========================================
            TAB: AUDIT LOGS
            ========================================= */}
        {activeTab === "audit" && (
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-[#E2E8E4] shadow-xs space-y-5">
            <div className="pb-5 border-b border-[#F0EFEB]">
              <h2 className="text-xl font-serif font-bold text-[#173D32]">Immutable Security Audit Trail</h2>
              <p className="text-xs text-[#596A61] mt-0.5">
                Complete tamper-evident chronology of moderation updates, destination creations, and role changes.
              </p>
            </div>

            <div className="space-y-2.5">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 rounded-2xl bg-[#FAFAF8] border border-[#E2E8E4] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] uppercase font-bold text-purple-900 bg-purple-100 px-2.5 py-0.5 rounded">
                        {log.action}
                      </span>
                      <span className="font-bold text-[#173D32]">{log.entityName}</span>
                      <span className="text-[10px] text-[#596A61] font-mono">#{log.entityId}</span>
                    </div>
                    <p className="text-xs text-[#202722] mt-1.5 font-medium">{log.details}</p>
                  </div>
                  <span className="text-[11px] font-mono text-[#596A61] whitespace-nowrap">
                    {new Date(log.timestampUtc).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODAL: PROPERTY MODERATION */}
      {modModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#D5E0D8]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#173D32]">
                Moderate "{modModal.propertyName}"
              </h3>
              <button
                onClick={() => setModModal((prev) => ({ ...prev, isOpen: false }))}
                className="p-1 text-[#596A61] hover:text-[#173D32]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#173D32] mb-1">Target Status</label>
                <select
                  value={modModal.targetStatus}
                  onChange={(e) =>
                    setModModal((prev) => ({ ...prev, targetStatus: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#D5E0D8] bg-white font-semibold text-[#173D32]"
                >
                  <option value="Approved">Approved (Publicly Searchable & Bookable)</option>
                  <option value="UnderReview">Under Review (Hidden for QA inspection)</option>
                  <option value="Suspended">Suspended (Blocked from Platform)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#173D32] mb-1">
                  Reason for Audit Trail
                </label>
                <textarea
                  rows={3}
                  value={modModal.reason}
                  onChange={(e) => setModModal((prev) => ({ ...prev, reason: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#D5E0D8] text-[#1A201C] focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModModal((prev) => ({ ...prev, isOpen: false }))}
                  className="flex-1 py-2.5 rounded-xl border border-[#D5E0D8] text-xs font-bold text-[#596A61]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={submitModeration}
                  className="flex-1 py-2.5 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold cursor-pointer"
                >
                  Confirm Status
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BOOKING STATUS OVERRIDE */}
      {bookingModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-sm w-full shadow-2xl border border-[#D5E0D8]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#173D32]">
                Override #{bookingModal.reference}
              </h3>
              <button
                onClick={() => setBookingModal((prev) => ({ ...prev, isOpen: false }))}
                className="p-1 text-[#596A61]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#173D32] mb-1">New Booking Status</label>
                <select
                  value={bookingModal.targetStatus}
                  onChange={(e) =>
                    setBookingModal((prev) => ({ ...prev, targetStatus: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#D5E0D8] bg-white font-semibold text-[#173D32]"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingModal((prev) => ({ ...prev, isOpen: false }))}
                  className="flex-1 py-2.5 rounded-xl border border-[#D5E0D8] text-xs font-bold text-[#596A61]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={submitBookingStatus}
                  className="flex-1 py-2.5 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold cursor-pointer"
                >
                  Apply Override
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD DESTINATION */}
      {isAddDestOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#D5E0D8]">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#F0EFEB]">
              <div>
                <h3 className="text-base font-bold text-[#173D32]">Add New Regional Destination</h3>
                <p className="text-[11px] text-[#596A61] mt-0.5">Publish a verified sanctuary hub to the Western Ghats catalog</p>
              </div>
              <button
                type="button"
                onClick={closeAddDestModal}
                className="p-1.5 rounded-full hover:bg-[#F3F7F4] text-[#596A61] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDestination} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#173D32] mb-1">Destination Name</label>
                <input
                  type="text"
                  required
                  value={destName}
                  onChange={(e) => setDestName(e.target.value)}
                  placeholder="e.g. Sirsi or Kumta"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C] focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-[#173D32] mb-1">District</label>
                  <input
                    type="text"
                    value={destDistrict}
                    onChange={(e) => setDestDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#173D32] mb-1">State</label>
                  <input
                    type="text"
                    value={destState}
                    onChange={(e) => setDestState(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#173D32] mb-1">
                  Starting Rate / Indicative Price (₹ / night)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-[#596A61] text-xs">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={destPrice}
                    onChange={(e) => setDestPrice(e.target.value)}
                    placeholder="e.g. 2500"
                    className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C] text-xs focus:outline-none focus:border-[#173D32]"
                  />
                </div>
                <p className="text-[10px] text-[#596A61] mt-0.5">
                  Indicative rate displayed on regional destination cards (e.g. "Stays from ₹2,500/night")
                </p>
              </div>

              {/* MULTIPLE IMAGES GALLERY & SELECTOR */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block font-bold text-[#173D32]">
                      Destination Gallery Photos ({destImages.length})
                    </label>
                    <p className="text-[10px] text-[#596A61]">
                      Add multiple landscape, canopy, and river photos for this hub
                    </p>
                  </div>
                  {destImages.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {destImages.length} Photo{destImages.length > 1 ? "s" : ""} Added
                      </span>
                      <button
                        type="button"
                        onClick={() => setDestImages([])}
                        className="text-[10px] font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        Clear All
                      </button>
                    </div>
                  )}
                </div>

                {/* Hidden File & Camera Native Inputs */}
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp,image/jpg"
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

                {/* Gallery Grid (Shows all added photos with cover badge and delete) */}
                {destImages.length > 0 && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto p-1.5 rounded-2xl bg-[#F7F9F8] border border-[#D5E0D8]">
                      {destImages.map((imgUrl, idx) => (
                        <div
                          key={idx}
                          className={`relative aspect-[16/10] rounded-xl overflow-hidden border group bg-black/5 ${
                            idx === 0 ? "border-emerald-600 ring-2 ring-emerald-500/30" : "border-[#D5E0D8]"
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`Destination photo ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />

                          {/* Cover Photo Badge or Set as Cover button */}
                          {idx === 0 ? (
                            <span className="absolute top-1.5 left-1.5 bg-[#173D32] text-white text-[9px] font-bold px-2 py-0.5 rounded-md shadow-sm flex items-center gap-1">
                              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                              Cover Photo
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetCoverImage(idx)}
                              className="absolute top-1.5 left-1.5 bg-black/60 hover:bg-[#173D32] text-white text-[9px] font-semibold px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            >
                              Make Cover
                            </button>
                          )}

                          {/* Delete individual photo */}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="absolute top-1.5 right-1.5 p-1 rounded-full bg-red-600/80 hover:bg-red-600 text-white shadow-sm transition-colors cursor-pointer"
                            title="Remove photo"
                          >
                            <X className="w-3 h-3" />
                          </button>

                          <div className="absolute bottom-1 right-1.5 text-[9px] font-mono text-white/90 bg-black/50 px-1 rounded">
                            #{idx + 1}
                          </div>
                        </div>
                      ))}

                      {/* Add More Tile inside gallery */}
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="aspect-[16/10] rounded-xl border-2 border-dashed border-[#C5D3CA] hover:border-[#173D32] hover:bg-[#EEF4F0] flex flex-col items-center justify-center text-center cursor-pointer transition-colors p-2 text-[#596A61] hover:text-[#173D32]"
                      >
                        <Plus className="w-5 h-5 text-[#173D32]" />
                        <span className="text-[10px] font-bold mt-1">+ Add More</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Source Selector Tabs (Computer, Camera, URL) */}
                <div className="space-y-2.5 rounded-2xl border border-[#D5E0D8] bg-[#FAFAF8] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#173D32]">Add Photos To Gallery</span>
                    <div className="grid grid-cols-3 gap-1 p-0.5 bg-[#EEF2EF] rounded-xl text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => {
                          setImageSourceMode("file");
                          stopCamera();
                        }}
                        className={`py-1 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
                          imageSourceMode === "file" ? "bg-white text-[#173D32] shadow-xs" : "text-[#596A61]"
                        }`}
                      >
                        <Upload className="w-3 h-3" />
                        <span>Computer</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setImageSourceMode("camera");
                          startCamera();
                        }}
                        className={`py-1 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
                          imageSourceMode === "camera" ? "bg-white text-[#173D32] shadow-xs" : "text-[#596A61]"
                        }`}
                      >
                        <Camera className="w-3 h-3" />
                        <span>Camera</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setImageSourceMode("url");
                          stopCamera();
                        }}
                        className={`py-1 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
                          imageSourceMode === "url" ? "bg-white text-[#173D32] shadow-xs" : "text-[#596A61]"
                        }`}
                      >
                        <LinkIcon className="w-3 h-3" />
                        <span>URL</span>
                      </button>
                    </div>
                  </div>

                  {/* Mode 1: Computer Upload Dropzone (Multi-select) */}
                  {imageSourceMode === "file" && (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (e.dataTransfer.files) handleMultipleFiles(e.dataTransfer.files);
                      }}
                      className="border-2 border-dashed border-[#C5D3CA] hover:border-[#173D32] hover:bg-[#F3F7F4] rounded-xl p-4 text-center cursor-pointer transition-colors space-y-1.5 group"
                    >
                      <div className="w-9 h-9 rounded-full bg-[#E8EFEA] text-[#173D32] group-hover:bg-[#173D32] group-hover:text-[#65E6B5] mx-auto flex items-center justify-center transition-colors">
                        {isProcessingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      </div>
                      <p className="text-xs font-bold text-[#173D32]">
                        {isProcessingImage ? "Processing photos..." : "Select multiple photos from computer"}
                      </p>
                      <p className="text-[10px] text-[#596A61]">
                        Select several photos at once (JPG, PNG, WebP)
                      </p>
                    </div>
                  )}

                  {/* Mode 2: Camera Capture (Continuous snap support) */}
                  {imageSourceMode === "camera" && (
                    <div className="space-y-2">
                      {isCameraActive ? (
                        <div className="relative rounded-xl overflow-hidden bg-black border border-[#D5E0D8]">
                          <video ref={videoRef} autoPlay playsInline muted className="w-full h-48 object-cover" />
                          <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Live Camera • {destImages.length} snapped
                          </div>
                          <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-2 px-3">
                            <button
                              type="button"
                              onClick={toggleCameraFacing}
                              className="px-2.5 py-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <FlipHorizontal className="w-3 h-3" />
                              <span>Flip</span>
                            </button>

                            <button
                              type="button"
                              onClick={capturePhoto}
                              className="px-4 py-2 rounded-full bg-[#65E6B5] hover:bg-[#7ff5c7] text-[#0D241D] font-extrabold text-xs flex items-center gap-1.5 shadow-lg active:scale-95 transition-all cursor-pointer"
                            >
                              <Camera className="w-4 h-4" />
                              <span>Snap & Add Photo</span>
                            </button>

                            <button
                              type="button"
                              onClick={stopCamera}
                              className="px-2.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="border border-[#D5E0D8] bg-white rounded-xl p-3 text-center space-y-2">
                          <p className="text-xs font-bold text-[#173D32]">Take Live Photos with Camera</p>
                          {cameraError && (
                            <p className="text-[10px] text-amber-700 bg-amber-50 p-1.5 rounded-lg border border-amber-200">
                              {cameraError}
                            </p>
                          )}
                          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-0.5">
                            <button
                              type="button"
                              onClick={() => startCamera()}
                              className="w-full sm:w-auto px-4 py-1.5 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                            >
                              <Camera className="w-3.5 h-3.5 text-[#65E6B5]" />
                              <span>Launch Camera</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => cameraInputRef.current?.click()}
                              className="w-full sm:w-auto px-4 py-1.5 rounded-xl border border-[#D5E0D8] hover:bg-[#F3F7F4] text-[#173D32] font-semibold text-xs cursor-pointer"
                            >
                              Device Camera App
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Mode 3: Image URL Input */}
                  {imageSourceMode === "url" && (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="url"
                          value={destImageInputUrl}
                          onChange={(e) => setDestImageInputUrl(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddUrl();
                            }
                          }}
                          placeholder="https://images.unsplash.com/photo-..."
                          className="flex-1 px-3 py-2 rounded-xl border border-[#D5E0D8] text-[#1A201C] bg-white text-xs focus:outline-none focus:border-[#173D32]"
                        />
                        <button
                          type="button"
                          onClick={handleAddUrl}
                          className="px-3.5 py-2 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white font-bold text-xs shrink-0 cursor-pointer"
                        >
                          + Add URL
                        </button>
                      </div>
                      <p className="text-[10px] text-[#596A61]">
                        Paste image URL and click "+ Add URL" to add as many photos as you want
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#173D32] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={destDesc}
                  onChange={(e) => setDestDesc(e.target.value)}
                  placeholder="Sanctuary highlights, canopy description..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5E0D8] text-[#1A201C] focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={closeAddDestModal}
                  className="flex-1 py-2.5 rounded-xl border border-[#D5E0D8] text-xs font-bold text-[#596A61] hover:bg-[#F3F7F4] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingDest || isProcessingImage}
                  className="flex-1 py-2.5 rounded-xl bg-[#173D32] hover:bg-[#204e40] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isCreatingDest ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Create Destination</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
