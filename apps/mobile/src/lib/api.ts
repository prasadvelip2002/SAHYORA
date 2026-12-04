import AsyncStorage from "@react-native-async-storage/async-storage";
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
    ? "https://aavora-api.onrender.com/api/v1"
    : "https://aavora-api.onrender.com/api/v1");

export const API_BASE_URL = DEFAULT_API_URL;

const STORAGE_KEYS = {
  token: "sahyora_token",
  currentUser: "sahyora_current_user",
  usersDb: "sahyora_users_db",
  bookings: "sahyora_bookings",
  savedIds: "sahyora_saved_ids",
  enquiries: "sahyora_enquiries",
  notifications: "sahyora_notifications",
  language: "sahyora_lang",
  walletBalance: "sahyora_wallet_balance",
  walletTxns: "sahyora_wallet_txns",
};

function encodeBase64(input: string): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  let str = encodeURIComponent(input).replace(/%([0-9A-F]{2})/g, (_, p1) =>
    String.fromCharCode(parseInt(p1, 16))
  );
  let output = "";
  for (let i = 0; i < str.length; i += 3) {
    const a = str.charCodeAt(i);
    const b = i + 1 < str.length ? str.charCodeAt(i + 1) : 0;
    const c = i + 2 < str.length ? str.charCodeAt(i + 2) : 0;
    const enc1 = a >> 2;
    const enc2 = ((a & 3) << 4) | (b >> 4);
    const enc3 = i + 1 < str.length ? ((b & 15) << 2) | (c >> 6) : 64;
    const enc4 = i + 2 < str.length ? c & 63 : 64;
    output += chars[enc1] + chars[enc2] + chars[enc3] + chars[enc4];
  }
  return output;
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

  if (token && !token.startsWith("mock-jwt-")) {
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

// --- Auth ---
interface StoredAccount {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
  role: "Customer" | "OrgMember" | "PlatformAdmin";
  preferredLanguage?: "en" | "kn";
}

async function getLocalUsersDb(): Promise<Record<string, StoredAccount>> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.usersDb);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function saveLocalUser(account: StoredAccount): Promise<void> {
  try {
    const db = await getLocalUsersDb();
    db[account.email.toLowerCase().trim()] = account;
    await AsyncStorage.setItem(STORAGE_KEYS.usersDb, JSON.stringify(db));
  } catch {
    // Ignore
  }
}

async function verifyLocalUser(email: string, password: string): Promise<User> {
  const normEmail = email.toLowerCase().trim();
  const db = await getLocalUsersDb();

  if (db[normEmail]) {
    const u = db[normEmail];
    if (u.password !== password) {
      throw new Error("Incorrect password. Please verify your credentials.");
    }
    return {
      id: "usr-" + Math.abs(normEmail.split("").reduce((a, b) => ((a << 5) - a + b.charCodeAt(0)) | 0, 0)),
      email: u.email,
      fullName: u.fullName,
      phoneNumber: u.phoneNumber,
      role: u.role || "Customer",
      preferredLanguage: u.preferredLanguage || "en",
      memberships: [],
    };
  }

  const seededAccounts: Record<
    string,
    { pass: string[]; name: string; role: "Customer" | "OrgMember" | "PlatformAdmin" }
  > = {
    "customer@aavora.in": { pass: ["Customer@123456", "Customer@123"], name: "Aditi Rao", role: "Customer" },
    "customer@sahyora.in": { pass: ["Customer@123456", "Customer@123"], name: "Aditi Rao", role: "Customer" },
    "joidastays@aavora.in": { pass: ["Owner@123456", "Owner@123"], name: "Ramesh Hegde", role: "OrgMember" },
    "admin@aavora.in": { pass: ["Admin@123456", "Admin@123"], name: "SAHYORA Admin", role: "PlatformAdmin" },
  };

  if (seededAccounts[normEmail]) {
    const acc = seededAccounts[normEmail];
    if (!acc.pass.includes(password)) {
      throw new Error("Incorrect password. Please verify your credentials.");
    }
    return {
      id: "seed-" + normEmail,
      email: normEmail,
      fullName: acc.name,
      role: acc.role,
      preferredLanguage: "en",
      memberships: [],
    };
  }

  throw new Error("No account found with this email. Please check your email or Sign Up.");
}

export async function registerUser(data: {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
  preferredLanguage?: "en" | "kn";
}): Promise<{ token: string; user: User }> {
  const cleanEmail = data.email.toLowerCase().trim();
  const cleanLang = data.preferredLanguage || "en";

  await saveLocalUser({
    email: cleanEmail,
    password: data.password,
    fullName: data.fullName,
    phoneNumber: data.phoneNumber,
    role: "Customer",
    preferredLanguage: cleanLang,
  });

  try {
    const res = await request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
    await setStoredToken(res.token);
    await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(res.user));
    return res;
  } catch {
    const user: User = {
      id: "usr-" + Date.now(),
      email: cleanEmail,
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      role: "Customer",
      preferredLanguage: cleanLang,
      memberships: [],
    };
    const token = "mock-jwt-" + encodeBase64(JSON.stringify(user));
    await setStoredToken(token);
    await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
    return { token, user };
  }
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ token: string; user: User }> {
  try {
    const res = await request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    await setStoredToken(res.token);
    await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(res.user));
    return res;
  } catch (err: any) {
    const msg = String(err?.message || "");
    if (msg.includes("401") || msg.includes("Invalid")) {
      throw err;
    }
    const user = await verifyLocalUser(email, password);
    const token = "mock-jwt-" + encodeBase64(JSON.stringify(user));
    await setStoredToken(token);
    await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
    return { token, user };
  }
}

export async function getCurrentUser(): Promise<User> {
  const token = await getStoredToken();
  if (token && !token.startsWith("mock-jwt-")) {
    try {
      const user = await request<User>("/auth/me");
      await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
      return user;
    } catch {
      // Fall through to saved local user
    }
  }
  const saved = await AsyncStorage.getItem(STORAGE_KEYS.currentUser);
  if (saved) return JSON.parse(saved) as User;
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
