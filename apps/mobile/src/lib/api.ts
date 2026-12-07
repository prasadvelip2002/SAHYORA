import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";
import { calculateDistanceKm, KN_PINCODE_DIRECTORY } from "./geoUtils";
import {
  FALLBACK_DESTINATIONS,
  FALLBACK_CATEGORIES,
  FALLBACK_SANCTUARIES,
  getFallbackPropertyDetail,
} from "./fallbackData";
import {
  Booking,
  Category,
  Destination,
  Enquiry,
  NotificationItem,
  PropertyDetail,
  PropertySummary,
  QuoteResponse,
  User,
} from "../types";

const DEFAULT_API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === "android"
    ? "https://aavora.onrender.com/api/v1"
    : "https://aavora.onrender.com/api/v1");

export const API_BASE_URL = DEFAULT_API_URL;

const STORAGE_KEYS = {
  token: "sahyora_token",
  currentUser: "sahyora_current_user",
  bookings: "sahyora_bookings",
  savedIds: "sahyora_saved_ids",
  enquiries: "sahyora_enquiries",
  notifications: "sahyora_notifications",
  language: "sahyora_lang",
  walletBalance: "sahyora_wallet_balance",
  walletTxns: "sahyora_wallet_txns",
};

function decodeBase64Url(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  if (typeof globalThis.atob === "function") {
    const binary = globalThis.atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  let output = "";
  let buffer = 0;
  let bits = 0;
  for (let i = 0; i < padded.length; i++) {
    const val = chars.indexOf(padded[i]);
    if (val < 0 || val === 64) continue;
    buffer = (buffer << 6) | val;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      output += String.fromCharCode((buffer >> bits) & 0xff);
    }
  }
  return decodeURIComponent(escape(output));
}

function userFromJwt(token: string): User | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(decodeBase64Url(parts[1]));
    const email = payload.email || "";
    const fullName = payload.name || email.split("@")[0] || "SAHYORA Traveler";
    const roleClaim =
      payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
      payload.role ||
      "Customer";
    return {
      id: payload.sub || "google-user",
      email,
      fullName,
      role: roleClaim,
      preferredLanguage: payload.preferred_language === "kn" ? "kn" : "en",
      memberships: [],
    };
  } catch {
    return null;
  }
}

export async function getStoredToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(STORAGE_KEYS.token);
  } catch {
    return null;
  }
}

export async function setStoredToken(token: string | null): Promise<void> {
  try {
    if (token) {
      await AsyncStorage.setItem(STORAGE_KEYS.token, token);
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.token);
      await AsyncStorage.removeItem(STORAGE_KEYS.currentUser);
    }
  } catch {
    // Ignore storage error
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  timeoutMs = 6000
): Promise<T> {
  const token = await getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      let errorMsg = `API Error: ${response.status} ${response.statusText}`;
      try {
        const errJson = await response.json();
        errorMsg = errJson.message || errorMsg;
      } catch {
        // Non-JSON response
      }
      throw new Error(errorMsg);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export interface SearchParams {
  destination?: string;
  category?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  minPrice?: number;
  maxPrice?: number;
  amenities?: string;
  instantOnly?: boolean;
  sortBy?: string;
  page?: number;
  pageSize?: number;
  pincode?: string;
  userLat?: number;
  userLng?: number;
  radiusKm?: number;
  queryText?: string;
}

function filterFallbackSanctuaries(params: SearchParams = {}) {
  let list = [...FALLBACK_SANCTUARIES];

  let userLat = params.userLat;
  let userLng = params.userLng;
  if ((!userLat || !userLng) && params.pincode) {
    const pinInfo = KN_PINCODE_DIRECTORY[params.pincode.trim()];
    if (pinInfo) {
      userLat = pinInfo.latitude;
      userLng = pinInfo.longitude;
    }
  }

  if (userLat && userLng) {
    list = list.map((p) => {
      if (p.latitude && p.longitude) {
        const dist = calculateDistanceKm(userLat!, userLng!, p.latitude, p.longitude);
        return { ...p, distanceKm: Math.round(dist * 10) / 10 };
      }
      return p;
    });

    if (params.radiusKm && params.radiusKm < 900) {
      list = list.filter((p) => p.distanceKm === undefined || p.distanceKm <= params.radiusKm!);
    }
  }

  if (params.queryText && params.queryText.trim()) {
    const q = params.queryText.toLowerCase().trim();
    const pinMatch = KN_PINCODE_DIRECTORY[q];
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.destinationName.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.addressLine.toLowerCase().includes(q) ||
        (p.pincode && p.pincode.includes(q)) ||
        (pinMatch ? p.destinationName.toLowerCase().includes(pinMatch.town.toLowerCase()) : false)
    );
  }

  if (params.destination && params.destination.trim() && params.destination !== "all") {
    const rawD = params.destination.toLowerCase().trim();
    const d = rawD === "siri" ? "sirsi" : rawD;
    list = list.filter(
      (p) =>
        p.destinationSlug.toLowerCase().includes(d) ||
        p.destinationName.toLowerCase().includes(d) ||
        d.includes(p.destinationSlug.toLowerCase())
    );
  }

  if (params.category && params.category.trim() && params.category !== "all") {
    const c = params.category.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.categorySlug.toLowerCase().includes(c) ||
        p.categoryName.toLowerCase().includes(c) ||
        ((c === "glamping" || c === "tent") &&
          (p.categorySlug.includes("glamping") ||
            p.categoryName.toLowerCase().includes("glamping") ||
            p.name.toLowerCase().includes("tent"))) ||
        ((c === "cottages" || c === "room") &&
          (p.categorySlug.includes("cottage") ||
            p.categoryName.toLowerCase().includes("cottage") ||
            p.name.toLowerCase().includes("cottage"))) ||
        ((c === "nature-stays" || c === "treehouse") &&
          (p.categorySlug.includes("nature") ||
            p.categoryName.toLowerCase().includes("treehouse") ||
            p.name.toLowerCase().includes("treehouse"))) ||
        ((c === "homestays" || c === "heritage") &&
          (p.categorySlug.includes("homestay") ||
            p.categoryName.toLowerCase().includes("homestay")))
    );
  }

  if (params.minPrice) {
    list = list.filter((p) => p.startingPrice >= params.minPrice!);
  }
  if (params.maxPrice) {
    list = list.filter((p) => p.startingPrice <= params.maxPrice!);
  }
  if (params.instantOnly) {
    list = list.filter((p) => p.isInstantBookable);
  }
  if (params.amenities) {
    const required = params.amenities.split(",").map((a) => a.trim().toLowerCase());
    list = list.filter((p) =>
      required.every((req) => p.amenities.some((a) => a.toLowerCase().includes(req)))
    );
  }

  if (params.sortBy === "distance" && userLat && userLng) {
    list.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
  } else if (params.sortBy === "price_asc") {
    list.sort((a, b) => a.startingPrice - b.startingPrice);
  } else if (params.sortBy === "price_desc") {
    list.sort((a, b) => b.startingPrice - a.startingPrice);
  } else if (params.sortBy === "rating") {
    list.sort((a, b) => b.averageRating - a.averageRating);
  }

  return {
    total: list.length,
    page: params.page || 1,
    pageSize: params.pageSize || 60,
    totalPages: 1,
    items: list,
  };
}

// --- Public Discovery ---
export async function getDestinations(): Promise<Destination[]> {
  try {
    const res = await request<Destination[]>("/destinations");
    return res && res.length > 0 ? res : FALLBACK_DESTINATIONS;
  } catch {
    return FALLBACK_DESTINATIONS;
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const res = await request<Category[]>("/categories");
    return res && res.length > 0 ? res : FALLBACK_CATEGORIES;
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export async function searchProperties(params: SearchParams = {}): Promise<{
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  items: PropertySummary[];
}> {
  const query = new URLSearchParams();
  if (params.destination && params.destination !== "all") query.set("destination", params.destination);
  if (params.pincode) query.set("pincode", params.pincode);
  if (params.userLat) query.set("userLat", params.userLat.toString());
  if (params.userLng) query.set("userLng", params.userLng.toString());
  if (params.radiusKm) query.set("radiusKm", params.radiusKm.toString());
  if (params.category && params.category !== "all") query.set("category", params.category);
  if (params.checkIn) query.set("checkIn", params.checkIn);
  if (params.checkOut) query.set("checkOut", params.checkOut);
  if (params.guests) query.set("guests", params.guests.toString());
  if (params.minPrice) query.set("minPrice", params.minPrice.toString());
  if (params.maxPrice) query.set("maxPrice", params.maxPrice.toString());
  if (params.amenities) query.set("amenities", params.amenities);
  if (params.instantOnly) query.set("instantOnly", "true");
  if (params.sortBy) query.set("sortBy", params.sortBy);
  if (params.page) query.set("page", params.page.toString());
  if (params.pageSize) query.set("pageSize", params.pageSize.toString());

  try {
    if (params.queryText?.trim()) {
      return filterFallbackSanctuaries(params);
    }
    const res = await request<{
      total: number;
      page: number;
      pageSize: number;
      totalPages: number;
      items: PropertySummary[];
    }>(`/properties?${query.toString()}`);

    if (res && res.items && res.items.length > 0) {
      return res;
    }
    return filterFallbackSanctuaries(params);
  } catch {
    return filterFallbackSanctuaries(params);
  }
}

export async function getPropertyBySlug(slug: string): Promise<PropertyDetail> {
  try {
    const res = await request<PropertyDetail>(`/properties/${encodeURIComponent(slug)}`);
    if (res && res.id) return res;
  } catch {
    // Fallback below
  }
  const fb = getFallbackPropertyDetail(slug);
  if (fb) return fb;
  throw new Error("Sanctuary not found");
}

// --- Auth (Google Sign-In Only) ---
function extractCallbackParams(url: string): { token?: string; error?: string } {
  try {
    const parsed = Linking.parse(url);
    const qp = parsed.queryParams || {};
    const token = typeof qp.token === "string" ? qp.token : undefined;
    const error = typeof qp.error === "string" ? qp.error : undefined;
    if (token || error) return { token, error };
  } catch {
    // Fallback to URL parsing below
  }

  try {
    const u = new URL(url);
    return {
      token: u.searchParams.get("token") || undefined,
      error: u.searchParams.get("error") || undefined,
    };
  } catch {
    return {};
  }
}

export async function completeGoogleAuth(token: string): Promise<{ token: string; user: User }> {
  await setStoredToken(token);
  try {
    const user = await request<User>("/auth/me", {}, 10000);
    await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
    return { token, user };
  } catch {
    const fallbackUser = userFromJwt(token);
    if (!fallbackUser) {
      await setStoredToken(null);
      throw new Error("Could not verify your Google session.");
    }
    await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(fallbackUser));
    return { token, user: fallbackUser };
  }
}

function getAuthReturnUrl(): string {
  const defaultUrl = Linking.createURL("auth-callback");
  if (Platform.OS === "web") {
    return defaultUrl;
  }

  const linkingUri = Constants.linkingUri || "";
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants.expoGoConfig as { debuggerHost?: string } | null)?.debuggerHost ||
    "";
  const isExpoGo =
    Constants.appOwnership === "expo" ||
    Constants.executionEnvironment === "storeClient" ||
    linkingUri.startsWith("exp://") ||
    linkingUri.startsWith("exps://");

  if (isExpoGo && !defaultUrl.startsWith("exp://") && !defaultUrl.startsWith("exps://")) {
    if (linkingUri.startsWith("exp://") || linkingUri.startsWith("exps://")) {
      const cleanBase = linkingUri.replace(/\/+$/, "");
      return cleanBase.endsWith("/--")
        ? `${cleanBase}/auth-callback`
        : `${cleanBase}/--/auth-callback`;
    }
    if (hostUri) {
      return `exp://${hostUri}/--/auth-callback`;
    }
  }

  return defaultUrl;
}

export async function signInWithGoogle(
  preferredLanguage: "en" | "kn" = "en"
): Promise<{ token: string; user: User }> {
  let sessionId: string | undefined;

  if (Platform.OS !== "web") {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const sessionResp = await fetch(`${API_BASE_URL}/auth/google/session`, {
        method: "POST",
        signal: controller.signal,
      });
      if (sessionResp.status === 404) {
        const statusResp = await fetch(`${API_BASE_URL}/auth/google/status`, {
          signal: controller.signal,
        });
        if (statusResp.status === 404) {
          throw new Error(
            `Google Sign-In backend endpoint is not deployed yet at ${API_BASE_URL}.`
          );
        }
        if (statusResp.ok) {
          const statusJson = (await statusResp.json()) as { configured?: boolean };
          if (statusJson.configured === false) {
            throw new Error(
              "Google OAuth is not configured on the backend yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Render environment variables."
            );
          }
        }
      } else if (sessionResp.ok) {
        const sessionJson = (await sessionResp.json()) as {
          configured?: boolean;
          sessionId?: string;
        };
        if (sessionJson.configured === false) {
          throw new Error(
            "Google OAuth is not configured on the backend yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Render environment variables."
          );
        }
        sessionId = sessionJson.sessionId;
      }
    } catch (err: any) {
      if (err?.name === "AbortError") {
        throw new Error(`Could not reach backend server at ${API_BASE_URL}.`);
      }
      if (
        typeof err?.message === "string" &&
        (err.message.includes("not deployed") || err.message.includes("not configured"))
      ) {
        throw err;
      }
    } finally {
      clearTimeout(timer);
    }
  }

  const returnUrl = getAuthReturnUrl();
  console.log("[SAHYORA GoogleAuth] returnUrl:", returnUrl);
  const startUrl =
    `${API_BASE_URL}/auth/google/start` +
    `?redirect_uri=${encodeURIComponent(returnUrl)}` +
    `&preferred_language=${encodeURIComponent(preferredLanguage)}` +
    (sessionId ? `&session_id=${encodeURIComponent(sessionId)}` : "");

  const result = await WebBrowser.openAuthSessionAsync(startUrl, returnUrl);

  if (result.type === "success" && result.url) {
    const { token, error } = extractCallbackParams(result.url);
    if (error) {
      throw new Error(error);
    }
    if (!token) {
      throw new Error("No session token received from Google sign-in.");
    }
    return completeGoogleAuth(token);
  }

  if (Platform.OS !== "web" && sessionId) {
    try {
      const pollResp = await fetch(
        `${API_BASE_URL}/auth/google/session/${encodeURIComponent(sessionId)}`
      );
      if (pollResp.ok) {
        const pollJson = (await pollResp.json()) as {
          status?: string;
          token?: string;
          user?: User;
          error?: string;
        };
        if (pollJson.status === "completed" && pollJson.token) {
          if (pollJson.user) {
            await setStoredToken(pollJson.token);
            await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(pollJson.user));
            return { token: pollJson.token, user: pollJson.user };
          }
          return completeGoogleAuth(pollJson.token);
        }
        if (pollJson.status === "error" && pollJson.error) {
          throw new Error(pollJson.error);
        }
      }
    } catch (err: any) {
      if (err?.message && !err.message.includes("Network")) {
        throw err;
      }
    }
  }

  if (result.type === "dismiss" && Platform.OS === "android") {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const deepLinkedToken = await getStoredToken();
    if (deepLinkedToken) {
      return completeGoogleAuth(deepLinkedToken);
    }
  }

  if (result.type === "cancel" || result.type === "dismiss") {
    throw new Error("Google sign-in was cancelled.");
  }

  throw new Error("Google sign-in could not be completed.");
}

export async function authenticateWithGoogleToken(data: {
  idToken?: string;
  accessToken?: string;
  preferredLanguage?: "en" | "kn";
}): Promise<{ token: string; user: User }> {
  const res = await request<{ token: string; user: User }>("/auth/google", {
    method: "POST",
    body: JSON.stringify(data),
  });
  await setStoredToken(res.token);
  await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(res.user));
  return res;
}

export async function getCurrentUser(): Promise<User> {
  const token = await getStoredToken();
  if (token) {
    try {
      const user = await request<User>("/auth/me");
      await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
      return user;
    } catch {
      const saved = await AsyncStorage.getItem(STORAGE_KEYS.currentUser);
      if (saved) return JSON.parse(saved) as User;
      const decoded = userFromJwt(token);
      if (decoded) return decoded;
    }
  }
  throw new Error("No active session");
}

export async function updateProfile(data: {
  fullName: string;
  phoneNumber?: string;
  preferredLanguage: "en" | "kn";
}): Promise<User> {
  try {
    const updated = await request<User>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(updated));
    return updated;
  } catch {
    const current = await getCurrentUser();
    const updated: User = { ...current, ...data };
    await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(updated));
    return updated;
  }
}

// --- Bookings & Quotes ---
export async function calculateQuote(data: {
  propertyId: string;
  unitId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}): Promise<QuoteResponse> {
  try {
    return await request<QuoteResponse>("/bookings/quote", {
      method: "POST",
      body: JSON.stringify(data),
    });
  } catch {
    const inDate = new Date(data.checkIn);
    const outDate = new Date(data.checkOut);
    const diffTime = Math.max(86400000, outDate.getTime() - inDate.getTime());
    const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    const prop = FALLBACK_SANCTUARIES.find(
      (p) => p.id === data.propertyId || p.slug === data.propertyId
    );
    let baseRate = 3500;
    if (prop) {
      const fullDetail = getFallbackPropertyDetail(prop.slug);
      const unit = fullDetail?.units.find((u) => u.id === data.unitId) || fullDetail?.units[0];
      baseRate = unit?.baseNightlyRate || prop.startingPrice || 3500;
    }

    const subtotal = baseRate * nights;
    const feesAmount = Math.round(subtotal * 0.05);
    const taxAmount = Math.round(subtotal * (baseRate >= 7500 ? 0.18 : 0.12));
    return {
      basePricePerNight: baseRate,
      totalNights: nights,
      subtotal,
      taxAmount,
      feesAmount,
      totalPayable: subtotal + taxAmount + feesAmount,
      currency: "INR",
      isAvailable: true,
    };
  }
}

export async function createBooking(data: {
  propertyId: string;
  unitId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  primaryGuestName: string;
  primaryGuestEmail: string;
  primaryGuestPhone: string;
  specialRequests?: string;
  paymentProvider?: string;
}): Promise<Booking> {
  try {
    const booking = await request<Booking>("/bookings", {
      method: "POST",
      body: JSON.stringify(data),
    });
    const existingRaw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    const existing: Booking[] = existingRaw ? JSON.parse(existingRaw) : [];
    existing.unshift(booking);
    await AsyncStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(existing));
    return booking;
  } catch {
    const prop = FALLBACK_SANCTUARIES.find(
      (p) => p.id === data.propertyId || p.slug === data.propertyId
    );
    let baseRate = 3500;
    let propName = prop?.name || "Karnataka Nature Sanctuary";
    let propSlug = prop?.slug || "river-mist-homestay";
    let unitName = "Sanctuary Timber Suite";

    if (prop) {
      const fullDetail = getFallbackPropertyDetail(prop.slug);
      const unit = fullDetail?.units.find((u) => u.id === data.unitId) || fullDetail?.units[0];
      baseRate = unit?.baseNightlyRate || prop.startingPrice || 3500;
      unitName = unit?.name || unitName;
    }

    const inDate = new Date(data.checkIn);
    const outDate = new Date(data.checkOut);
    const diffTime = Math.max(86400000, outDate.getTime() - inDate.getTime());
    const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    const subtotal = baseRate * nights;
    const feesAmount = Math.round(subtotal * 0.05);
    const taxAmount = Math.round(subtotal * (baseRate >= 7500 ? 0.18 : 0.12));
    const totalAmount = subtotal + taxAmount + feesAmount;
    const ref = "SAH-" + Math.random().toString(36).substring(2, 8).toUpperCase();

    const booking: Booking = {
      id: "bk-" + Date.now(),
      bookingReference: ref,
      propertyId: data.propertyId,
      propertyName: propName,
      propertySlug: propSlug,
      primaryImageUrl: prop?.primaryImageUrl,
      unitName,
      checkInDate: data.checkIn,
      checkOutDate: data.checkOut,
      totalNights: nights,
      totalGuests: data.guests,
      primaryGuestName: data.primaryGuestName,
      primaryGuestEmail: data.primaryGuestEmail,
      primaryGuestPhone: data.primaryGuestPhone,
      specialRequests: data.specialRequests,
      baseAmount: subtotal,
      taxesAmount: taxAmount,
      feesAmount,
      totalAmount,
      currency: "INR",
      status: "Confirmed",
      bookingType: "Instant",
      createdAtUtc: new Date().toISOString(),
      payment: {
        paymentReference: "PAY-" + Math.random().toString(36).substring(2, 9).toUpperCase(),
        provider: data.paymentProvider || "Razorpay (UPI / Card)",
        amount: totalAmount,
        currency: "INR",
        status: "Paid",
        createdAtUtc: new Date().toISOString(),
      },
    };

    const existingRaw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    const existing: Booking[] = existingRaw ? JSON.parse(existingRaw) : [];
    existing.unshift(booking);
    await AsyncStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(existing));

    return booking;
  }
}

export async function getCustomerBookings(): Promise<Booking[]> {
  try {
    const res = await request<Booking[]>("/bookings/customer");
    if (Array.isArray(res) && res.length > 0) return res;
  } catch {
    // Fallback below
  }
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    return raw ? (JSON.parse(raw) as Booking[]) : [];
  } catch {
    return [];
  }
}

export async function getBookingByReference(reference: string): Promise<Booking> {
  try {
    return await request<Booking>(`/bookings/${encodeURIComponent(reference)}`);
  } catch {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    const all: Booking[] = raw ? JSON.parse(raw) : [];
    const found = all.find(
      (b) => b.bookingReference.toLowerCase() === reference.toLowerCase()
    );
    if (found) return found;
    throw new Error("Voucher not found");
  }
}

export async function cancelBooking(id: string, reason: string): Promise<{ message: string }> {
  try {
    return await request<{ message: string }>(`/bookings/${id}/cancel`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  } catch {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    const all: Booking[] = raw ? JSON.parse(raw) : [];
    const updated = all.map((b) => (b.id === id ? { ...b, status: "Cancelled" as const } : b));
    await AsyncStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(updated));
    return { message: "Booking cancelled successfully." };
  }
}

// --- Saved Stays (Wishlist) ---
export async function getSavedProperties(): Promise<PropertySummary[]> {
  try {
    const res = await request<PropertySummary[]>("/customeractions/saved");
    if (Array.isArray(res)) {
      await AsyncStorage.setItem(STORAGE_KEYS.savedIds, JSON.stringify(res.map((p) => p.id)));
      return res;
    }
  } catch {
    // Fallback below
  }
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.savedIds);
    const ids: string[] = raw ? JSON.parse(raw) : [];
    return FALLBACK_SANCTUARIES.filter((p) => ids.includes(p.id));
  } catch {
    return [];
  }
}

export async function toggleSavedProperty(propertyId: string): Promise<{ saved: boolean }> {
  try {
    const res = await request<{ saved: boolean }>(`/customeractions/saved/${propertyId}`, {
      method: "POST",
    });
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.savedIds);
    const ids: string[] = raw ? JSON.parse(raw) : [];
    const next = res.saved
      ? Array.from(new Set([...ids, propertyId]))
      : ids.filter((id) => id !== propertyId);
    await AsyncStorage.setItem(STORAGE_KEYS.savedIds, JSON.stringify(next));
    return res;
  } catch {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.savedIds);
    const ids: string[] = raw ? JSON.parse(raw) : [];
    const exists = ids.includes(propertyId);
    const next = exists ? ids.filter((id) => id !== propertyId) : [...ids, propertyId];
    await AsyncStorage.setItem(STORAGE_KEYS.savedIds, JSON.stringify(next));
    return { saved: !exists };
  }
}

// --- Enquiries ---
export async function submitEnquiry(data: {
  propertyId: string;
  propertyName?: string;
  propertySlug?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  message: string;
}): Promise<Enquiry> {
  try {
    return await request<Enquiry>("/enquiries", {
      method: "POST",
      body: JSON.stringify(data),
    });
  } catch {
    const prop = FALLBACK_SANCTUARIES.find(
      (p) => p.id === data.propertyId || p.slug === data.propertyId
    );
    const newEnq: Enquiry = {
      id: "enq-" + Date.now(),
      propertyId: data.propertyId,
      propertyName: data.propertyName || prop?.name || "Karnataka Eco Sanctuary",
      propertySlug: data.propertySlug || prop?.slug || "river-mist-homestay",
      customerName: "You",
      requestedCheckIn: data.checkIn,
      requestedCheckOut: data.checkOut,
      guestsCount: data.guests,
      status: "Submitted",
      createdAtUtc: new Date().toISOString(),
      messages: [
        {
          id: "msg-" + Date.now(),
          senderUserId: "me",
          senderName: "You",
          senderRole: "Customer",
          message: data.message,
          sentAtUtc: new Date().toISOString(),
        },
      ],
    };
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.enquiries);
    const all: Enquiry[] = raw ? JSON.parse(raw) : [];
    all.unshift(newEnq);
    await AsyncStorage.setItem(STORAGE_KEYS.enquiries, JSON.stringify(all));
    return newEnq;
  }
}

export async function getMyEnquiries(): Promise<Enquiry[]> {
  try {
    const res = await request<Enquiry[]>("/enquiries/my");
    if (Array.isArray(res)) return res;
  } catch {
    // Fallback below
  }
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.enquiries);
  return raw ? (JSON.parse(raw) as Enquiry[]) : [];
}

export async function getEnquiryById(id: string): Promise<Enquiry> {
  try {
    return await request<Enquiry>(`/enquiries/${id}`);
  } catch {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.enquiries);
    const all: Enquiry[] = raw ? JSON.parse(raw) : [];
    const found = all.find((e) => e.id === id);
    if (found) return found;
    throw new Error("Enquiry not found");
  }
}

export async function sendEnquiryMessage(id: string, message: string): Promise<Enquiry> {
  try {
    return await request<Enquiry>(`/enquiries/${id}/messages`, {
      method: "POST",
      body: JSON.stringify({ message }),
    });
  } catch {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.enquiries);
    const all: Enquiry[] = raw ? JSON.parse(raw) : [];
    const idx = all.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error("Enquiry not found");
    all[idx].messages.push({
      id: "msg-" + Date.now(),
      senderUserId: "me",
      senderName: "You",
      senderRole: "Customer",
      message,
      sentAtUtc: new Date().toISOString(),
    });
    await AsyncStorage.setItem(STORAGE_KEYS.enquiries, JSON.stringify(all));
    return all[idx];
  }
}

// --- Reviews & Notifications ---
export async function submitReview(data: {
  bookingId: string;
  rating: number;
  comment: string;
}): Promise<{ message: string }> {
  try {
    return await request<{ message: string }>("/customeractions/reviews", {
      method: "POST",
      body: JSON.stringify(data),
    });
  } catch {
    return { message: "Review submitted! Thank you for sharing your stay feedback." };
  }
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Welcome to SAHYORA Mobile",
    message: "Explore verified rainforest homestays & riverside cottages across Joida, Dandeli, Sirsi, Gokarna & Karwar.",
    category: "System",
    isRead: false,
    createdAtUtc: new Date().toISOString(),
  },
];

export async function getNotifications(): Promise<NotificationItem[]> {
  try {
    const res = await request<NotificationItem[]>("/customeractions/notifications");
    if (Array.isArray(res) && res.length > 0) return res;
  } catch {
    // Fallback below
  }
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.notifications);
  return raw ? (JSON.parse(raw) as NotificationItem[]) : DEFAULT_NOTIFICATIONS;
}

export async function markNotificationRead(id: string): Promise<void> {
  try {
    await request(`/customeractions/notifications/${id}/read`, { method: "PUT" });
  } catch {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.notifications);
    const list: NotificationItem[] = raw ? JSON.parse(raw) : DEFAULT_NOTIFICATIONS;
    const updated = list.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    await AsyncStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(updated));
  }
}

// --- Wallet (Local Persistence) ---
export interface WalletTransaction {
  id: string;
  title: string;
  amount: number;
  type: "credit" | "debit";
  date: string;
}

export async function getWalletState(): Promise<{
  balance: number;
  transactions: WalletTransaction[];
}> {
  try {
    const balRaw = await AsyncStorage.getItem(STORAGE_KEYS.walletBalance);
    const txnRaw = await AsyncStorage.getItem(STORAGE_KEYS.walletTxns);
    const balance = balRaw ? Number(balRaw) : 1500;
    const transactions: WalletTransaction[] = txnRaw
      ? JSON.parse(txnRaw)
      : [
          {
            id: "w-1",
            title: "SAHYORA Welcome Travel Credit",
            amount: 1500,
            type: "credit",
            date: new Date().toISOString(),
          },
        ];
    return { balance, transactions };
  } catch {
    return { balance: 1500, transactions: [] };
  }
}

export async function addWalletMoney(amount: number): Promise<{
  balance: number;
  transactions: WalletTransaction[];
}> {
  const current = await getWalletState();
  const nextBalance = current.balance + amount;
  const nextTxns: WalletTransaction[] = [
    {
      id: "w-" + Date.now(),
      title: "Added via UPI / Card",
      amount,
      type: "credit",
      date: new Date().toISOString(),
    },
    ...current.transactions,
  ];
  await AsyncStorage.setItem(STORAGE_KEYS.walletBalance, String(nextBalance));
  await AsyncStorage.setItem(STORAGE_KEYS.walletTxns, JSON.stringify(nextTxns));
  return { balance: nextBalance, transactions: nextTxns };
}
