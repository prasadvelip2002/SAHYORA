import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";
import { NativeModules, Platform } from "react-native";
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
  activityBookings: "sahyora_activity_bookings",
  userReviews: "sahyora_user_reviews",
  walletBalance: "sahyora_wallet_v2_balance",
  walletTxns: "sahyora_wallet_v2_txns",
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
    const fullName = payload.name || email.split("@")[0] || "KaravaliGo Traveler";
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
    if (Platform.OS !== "web") {
      const secureToken = await SecureStore.getItemAsync(STORAGE_KEYS.token);
      if (secureToken) return secureToken;

      // Transparent one-time migration from legacy AsyncStorage to encrypted SecureStore
      const legacyToken = await AsyncStorage.getItem(STORAGE_KEYS.token);
      if (legacyToken) {
        await SecureStore.setItemAsync(STORAGE_KEYS.token, legacyToken);
        await AsyncStorage.removeItem(STORAGE_KEYS.token);
        return legacyToken;
      }
      return null;
    }
    return await AsyncStorage.getItem(STORAGE_KEYS.token);
  } catch {
    return null;
  }
}

export async function setStoredToken(token: string | null): Promise<void> {
  try {
    if (Platform.OS !== "web") {
      if (token) {
        await SecureStore.setItemAsync(STORAGE_KEYS.token, token);
        await AsyncStorage.removeItem(STORAGE_KEYS.token);
      } else {
        await SecureStore.deleteItemAsync(STORAGE_KEYS.token);
        await AsyncStorage.removeItem(STORAGE_KEYS.token);
        await AsyncStorage.removeItem(STORAGE_KEYS.currentUser);
      }
      return;
    }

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

  const isGet = !options.method || options.method.toUpperCase() === "GET";
  const maxAttempts = isGet ? 2 : 1;
  let lastError: any;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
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
    } catch (err: any) {
      lastError = err;
      const msg = String(err?.message || "");
      const isNetworkOrAbort =
        err?.name === "AbortError" ||
        msg === "Failed to fetch" ||
        msg.includes("Network request failed");

      if (attempt < maxAttempts && isNetworkOrAbort) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }

      if (err?.name === "AbortError") {
        throw new Error(
          `Request to ${API_BASE_URL} timed out. Render free servers can take a few seconds to wake up — please tap once more.`
        );
      }
      if (msg === "Failed to fetch" || msg.includes("Network request failed")) {
        throw new Error(
          `Connection to ${API_BASE_URL} was briefly interrupted. Your photos and details are still here — please click once more.`
        );
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError;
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

const DESTINATION_COORDS: Record<
  string,
  { lat: number; lng: number; pincode: string }
> = {
  joida: { lat: 15.1528, lng: 74.4856, pincode: "581186" },
  dandeli: { lat: 15.2427, lng: 74.6231, pincode: "581325" },
  sirsi: { lat: 14.6196, lng: 74.8354, pincode: "581401" },
  gokarna: { lat: 14.5479, lng: 74.3188, pincode: "581326" },
  karwar: { lat: 14.8136, lng: 74.1298, pincode: "581301" },
};

function enrichStayCoordinates<
  T extends {
    id: string;
    slug: string;
    destinationName: string;
    destinationSlug?: string;
    pincode?: string;
    latitude?: number;
    longitude?: number;
    primaryImageUrl?: string;
    imageUrls?: string[];
    images?: { id: string; imageUrl: string; caption?: string; isPrimary: boolean }[];
  }
>(stay: T): T {
  const destKey = (stay.destinationSlug || stay.destinationName || "").toLowerCase();
  const matchedEntry = Object.entries(DESTINATION_COORDS).find(([k]) =>
    destKey.includes(k)
  );
  const center = matchedEntry ? matchedEntry[1] : DESTINATION_COORDS.joida;
  const pinCenter = stay.pincode ? KN_PINCODE_DIRECTORY[stay.pincode.trim()] : undefined;

  const hasValidCoords =
    typeof stay.latitude === "number" &&
    typeof stay.longitude === "number" &&
    stay.latitude !== 0 &&
    stay.longitude !== 0;

  // Deterministic small offset so multiple stays in one hub form distinct map pins
  let hash = 0;
  const seed = stay.slug || stay.id || "";
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  const latJitter = ((hash % 17) - 8) * 0.0022;
  const lngJitter = (((hash >> 4) % 17) - 8) * 0.0022;

  let nextImages = stay.images;
  if (Array.isArray(stay.images) && stay.images.length > 0) {
    const seen = new Set<string>();
    nextImages = stay.images.filter((img) => {
      const clean = (img.imageUrl || "").trim();
      if (!clean || seen.has(clean)) return false;
      seen.add(clean);
      return true;
    });
  }

  const nextPrimaryImageUrl =
    (stay.primaryImageUrl || "").trim() ||
    (Array.isArray(stay.imageUrls) ? stay.imageUrls[0] : undefined) ||
    nextImages?.[0]?.imageUrl;

  return {
    ...stay,
    pincode: stay.pincode || center.pincode,
    latitude: hasValidCoords ? stay.latitude : (pinCenter?.latitude ?? center.lat) + latJitter,
    longitude: hasValidCoords ? stay.longitude : (pinCenter?.longitude ?? center.lng) + lngJitter,
    ...(nextPrimaryImageUrl ? { primaryImageUrl: nextPrimaryImageUrl } : {}),
    ...(nextImages ? { images: nextImages } : {}),
  };
}

function applySearchFilters(sourceList: PropertySummary[], params: SearchParams = {}) {
  let list = sourceList.map(enrichStayCoordinates);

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

  const trimmedQuery = params.queryText?.trim() || "";
  const pinMatch = trimmedQuery ? KN_PINCODE_DIRECTORY[trimmedQuery] : undefined;

  if (trimmedQuery) {
    const q = trimmedQuery.toLowerCase();
    list = list.filter((p) => {
      if (
        p.name.toLowerCase().includes(q) ||
        p.destinationName.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.addressLine.toLowerCase().includes(q) ||
        (p.pincode && p.pincode.includes(q))
      ) {
        return true;
      }
      if (pinMatch) {
        const townKey = pinMatch.town.toLowerCase();
        const talukKey = (pinMatch.taluk || "").toLowerCase();
        if (
          p.destinationName.toLowerCase().includes(townKey) ||
          (talukKey && p.destinationName.toLowerCase().includes(talukKey))
        ) {
          return true;
        }
        if (p.latitude && p.longitude) {
          return calculateDistanceKm(pinMatch.latitude, pinMatch.longitude, p.latitude, p.longitude) <= 35;
        }
      }
      return false;
    });
  }

  if (params.destination && params.destination.trim() && params.destination !== "all" && !pinMatch) {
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
  } else if (params.sortBy === "newest") {
    // Keep server/recency ordering when available
  }

  return {
    total: list.length,
    page: params.page || 1,
    pageSize: params.pageSize || 60,
    totalPages: 1,
    items: list,
  };
}

function filterFallbackSanctuaries(params: SearchParams = {}) {
  return applySearchFilters(FALLBACK_SANCTUARIES, params);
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
      const liveRes = await request<{
        total: number;
        page: number;
        pageSize: number;
        totalPages: number;
        items: PropertySummary[];
      }>("/properties?pageSize=100");
      if (liveRes && Array.isArray(liveRes.items) && liveRes.items.length > 0) {
        return applySearchFilters(liveRes.items, params);
      }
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
      return {
        ...res,
        items: res.items.map(enrichStayCoordinates),
      };
    }
    if (params.destination && params.destination !== "all") {
      return { total: 0, page: 1, pageSize: params.pageSize || 60, totalPages: 1, items: [] };
    }
    return filterFallbackSanctuaries(params);
  } catch {
    return filterFallbackSanctuaries(params);
  }
}

export async function getPropertyBySlug(slug: string): Promise<PropertyDetail> {
  let detail: PropertyDetail | null = null;
  try {
    const res = await request<PropertyDetail>(`/properties/${encodeURIComponent(slug)}`);
    if (res && res.id) detail = enrichStayCoordinates(res);
  } catch {
    // Fallback below
  }
  if (!detail) {
    const fb = getFallbackPropertyDetail(slug);
    if (fb) detail = enrichStayCoordinates(fb);
  }
  if (!detail) {
    throw new Error("Sanctuary not found");
  }
  return mergeUserReviewsIntoProperty(detail);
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

export async function clearSessionScopedStorage(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.bookings,
      STORAGE_KEYS.savedIds,
      STORAGE_KEYS.enquiries,
      STORAGE_KEYS.notifications,
      STORAGE_KEYS.userReviews,
      STORAGE_KEYS.walletBalance,
      STORAGE_KEYS.walletTxns,
    ]);
  } catch {
    // Ignore cleanup errors
  }
}

type ProfileExtras = {
  avatarUrl?: string;
  gender?: string;
  languagesSpoken?: string;
  city?: string;
};

async function getStoredProfileExtras(userId?: string): Promise<ProfileExtras> {
  if (!userId) return {};
  try {
    const raw = await AsyncStorage.getItem(`karavaligo_profile_extras:${userId}`);
    if (raw) {
      return JSON.parse(raw) as ProfileExtras;
    }
    const legacyAvatar = await AsyncStorage.getItem(`karavaligo_user_avatar:${userId}`);
    return legacyAvatar ? { avatarUrl: legacyAvatar } : {};
  } catch {
    return {};
  }
}

async function saveStoredProfileExtras(userId: string, extras: ProfileExtras): Promise<void> {
  if (!userId) return;
  try {
    await AsyncStorage.setItem(`karavaligo_profile_extras:${userId}`, JSON.stringify(extras));
    const trimmedAvatar = (extras.avatarUrl || "").trim();
    if (trimmedAvatar) {
      await AsyncStorage.setItem(`karavaligo_user_avatar:${userId}`, trimmedAvatar);
    } else {
      await AsyncStorage.removeItem(`karavaligo_user_avatar:${userId}`);
    }
  } catch {
    // Ignore storage quota errors
  }
}

async function withStoredAvatar(user: User): Promise<User> {
  const extras = await getStoredProfileExtras(user.id);
  return {
    ...user,
    avatarUrl: user.avatarUrl || extras.avatarUrl || undefined,
    gender: user.gender || extras.gender || undefined,
    languagesSpoken: user.languagesSpoken || extras.languagesSpoken || undefined,
    city: user.city || extras.city || undefined,
  };
}

export function warmUpBackend(): void {
  fetch(`${API_BASE_URL}/health`).catch(() => {});
}

async function saveAuthenticatedSession(token: string, user: User): Promise<void> {
  try {
    const prevRaw = await AsyncStorage.getItem(STORAGE_KEYS.currentUser);
    const prevUser = prevRaw ? (JSON.parse(prevRaw) as Partial<User>) : null;
    const isSameUser =
      prevUser &&
      ((prevUser.id && user.id && prevUser.id === user.id) ||
        (prevUser.email &&
          user.email &&
          prevUser.email.toLowerCase() === user.email.toLowerCase()));
    if (!isSameUser) {
      await clearSessionScopedStorage();
    }
  } catch {
    await clearSessionScopedStorage();
  }
  const mergedUser = await withStoredAvatar(user);
  await setStoredToken(token);
  await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(mergedUser));
}

async function getScopedActivityStorageKey(): Promise<{ key: string; email: string } | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.currentUser);
    if (!raw) return null;
    const u = JSON.parse(raw) as Partial<User>;
    const identity = (u.id || u.email || "").trim().toLowerCase();
    if (!identity) return null;
    return {
      key: `${STORAGE_KEYS.activityBookings}:${identity}`,
      email: (u.email || "").trim().toLowerCase(),
    };
  } catch {
    return null;
  }
}

export async function completeGoogleAuth(token: string): Promise<{ token: string; user: User }> {
  await setStoredToken(token);
  try {
    const user = await request<User>("/auth/me", {}, 10000);
    await saveAuthenticatedSession(token, user);
    return { token, user };
  } catch {
    const fallbackUser = userFromJwt(token);
    if (!fallbackUser) {
      await setStoredToken(null);
      throw new Error("Could not verify your Google session.");
    }
    await saveAuthenticatedSession(token, fallbackUser);
    return { token, user: fallbackUser };
  }
}

function getAuthReturnUrl(): string {
  const defaultUrl = Linking.createURL("auth-callback");
  if (Platform.OS === "web") {
    return defaultUrl;
  }

  if (
    defaultUrl.startsWith("exp://") ||
    defaultUrl.startsWith("exps://") ||
    defaultUrl.startsWith("sahyora://")
  ) {
    return defaultUrl;
  }

  let bundleOrigin: string | null = null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("expo/internal/bundle-origin");
    if (typeof mod?.getBundleOrigin === "function") {
      bundleOrigin = mod.getBundleOrigin();
    }
  } catch {
    // Ignore if unavailable
  }

  const linkingUri = Constants.linkingUri || "";
  const experienceUrl = Constants.experienceUrl || "";
  const manifestHost =
    Constants.expoConfig?.hostUri ||
    (Constants.manifest2 as { extra?: { expoClient?: { hostUri?: string } } } | null)?.extra
      ?.expoClient?.hostUri ||
    (Constants.expoGoConfig as { debuggerHost?: string } | null)?.debuggerHost ||
    "";

  let scriptHost = "";
  const scriptURL: string | undefined = NativeModules.SourceCode?.scriptURL;
  if (scriptURL && (scriptURL.startsWith("http://") || scriptURL.startsWith("https://"))) {
    try {
      scriptHost = new URL(scriptURL).host;
    } catch {
      // Ignore invalid scriptURL
    }
  }

  console.log("[SAHYORA GoogleAuth] env:", {
    defaultUrl,
    bundleOrigin,
    appOwnership: Constants.appOwnership,
    executionEnvironment: Constants.executionEnvironment,
    experienceUrl,
    linkingUri,
    manifestHost,
    scriptHost,
  });

  if (bundleOrigin && (bundleOrigin.startsWith("http://") || bundleOrigin.startsWith("https://"))) {
    const scheme = bundleOrigin.startsWith("https://") ? "exps://" : "exp://";
    const host = bundleOrigin.replace(/^https?:\/\//, "").replace(/\/+$/, "");
    return `${scheme}${host}/--/auth-callback`;
  }

  const expBase = [experienceUrl, linkingUri].find(
    (u) => u.startsWith("exp://") || u.startsWith("exps://")
  );
  if (expBase) {
    const cleanBase = expBase.replace(/\/+$/, "");
    return cleanBase.endsWith("/--")
      ? `${cleanBase}/auth-callback`
      : `${cleanBase}/--/auth-callback`;
  }

  const host = manifestHost || scriptHost;
  if (host) {
    return `exp://${host}/--/auth-callback`;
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
            await saveAuthenticatedSession(pollJson.token, pollJson.user);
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

export async function loginUser(
  email: string,
  password: string
): Promise<{ token: string; user: User }> {
  const res = await request<{ token: string; user: User }>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email: email.trim(), password }),
    },
    10000
  );
  await saveAuthenticatedSession(res.token, res.user);
  const mergedUser = await withStoredAvatar(res.user);
  return { ...res, user: mergedUser };
}

export async function sendSignupOtpApi(data: {
  email: string;
  fullName: string;
  phoneNumber?: string;
}): Promise<{ smsSent?: boolean; emailSent?: boolean; message: string }> {
  return request<{ smsSent?: boolean; emailSent?: boolean; message: string }>(
    "/auth/send-signup-otp",
    {
      method: "POST",
      body: JSON.stringify({
        email: data.email.trim(),
        fullName: data.fullName.trim(),
        phoneNumber: data.phoneNumber?.trim() || null,
      }),
    },
    45000
  );
}

export async function registerUser(
  data: {
    email: string;
    password: string;
    fullName: string;
    phoneNumber?: string;
    role?: "Customer" | "OrgMember";
    preferredLanguage?: "en" | "kn";
    otpCode?: string;
    firebaseIdToken?: string;
  },
  autoLogin = true
): Promise<{ token: string; user: User }> {
  const res = await request<{ token: string; user: User }>(
    "/auth/register",
    {
      method: "POST",
      body: JSON.stringify({
        email: data.email.trim(),
        password: data.password,
        fullName: data.fullName.trim(),
        phoneNumber: data.phoneNumber?.trim() || undefined,
        role: data.role || "Customer",
        preferredLanguage: data.preferredLanguage || "en",
        otpCode: data.otpCode?.trim() || undefined,
        firebaseIdToken: data.firebaseIdToken?.trim() || undefined,
      }),
    },
    15000
  );
  if (autoLogin) {
    await saveAuthenticatedSession(res.token, res.user);
  }
  return res;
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
  await saveAuthenticatedSession(res.token, res.user);
  return res;
}

export async function forgotPasswordApi(email: string): Promise<{ message: string }> {
  return request<{ message: string }>(
    "/auth/forgot-password",
    { method: "POST", body: JSON.stringify({ email: email.trim() }) },
    45000
  );
}

export async function resetPasswordApi(data: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<{ message: string }> {
  return request<{ message: string }>(
    "/auth/reset-password",
    {
      method: "POST",
      body: JSON.stringify({
        email: data.email.trim(),
        code: data.code.trim(),
        newPassword: data.newPassword,
      }),
    },
    45000
  );
}

export async function changePasswordApi(data: {
  currentPassword?: string;
  newPassword: string;
}): Promise<{ token: string; user: User }> {
  const res = await request<{ token: string; user: User }>(
    "/auth/change-password",
    {
      method: "POST",
      body: JSON.stringify({
        currentPassword: data.currentPassword || null,
        newPassword: data.newPassword,
      }),
    },
    15000
  );
  await saveAuthenticatedSession(res.token, res.user);
  const mergedUser = await withStoredAvatar(res.user);
  return { ...res, user: mergedUser };
}

export async function getCurrentUser(): Promise<User> {
  const token = await getStoredToken();
  if (token) {
    try {
      const user = await request<User>("/auth/me");
      const merged = await withStoredAvatar(user);
      await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(merged));
      return merged;
    } catch {
      const saved = await AsyncStorage.getItem(STORAGE_KEYS.currentUser);
      if (saved) return withStoredAvatar(JSON.parse(saved) as User);
      const decoded = userFromJwt(token);
      if (decoded) return withStoredAvatar(decoded);
    }
  }
  throw new Error("No active session");
}

export async function updateProfile(data: {
  fullName: string;
  phoneNumber?: string;
  preferredLanguage: "en" | "kn";
  avatarUrl?: string;
  gender?: string;
  languagesSpoken?: string;
  city?: string;
}): Promise<User> {
  let baseUser: User;
  try {
    baseUser = await request<User>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify({
        fullName: data.fullName,
        phoneNumber: data.phoneNumber,
        preferredLanguage: data.preferredLanguage,
      }),
    });
  } catch {
    const current = await getCurrentUser();
    baseUser = {
      ...current,
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      preferredLanguage: data.preferredLanguage,
    };
  }

  const prevExtras = await getStoredProfileExtras(baseUser.id);
  const nextExtras: ProfileExtras = {
    avatarUrl:
      data.avatarUrl !== undefined ? data.avatarUrl.trim() || undefined : prevExtras.avatarUrl,
    gender: data.gender !== undefined ? data.gender.trim() || undefined : prevExtras.gender,
    languagesSpoken:
      data.languagesSpoken !== undefined
        ? data.languagesSpoken.trim() || undefined
        : prevExtras.languagesSpoken,
    city: data.city !== undefined ? data.city.trim() || undefined : prevExtras.city,
  };
  await saveStoredProfileExtras(baseUser.id, nextExtras);

  baseUser = {
    ...baseUser,
    ...nextExtras,
  };

  await AsyncStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(baseUser));
  return baseUser;
}

// --- Bookings & Quotes ---
export async function calculateQuote(data: {
  propertyId: string;
  unitId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  activities?: { activityId: string; quantity: number }[];
  fallbackActivitiesTotal?: number;
}): Promise<QuoteResponse> {
  try {
    const { fallbackActivitiesTotal, ...payload } = data;
    return await request<QuoteResponse>("/bookings/quote", {
      method: "POST",
      body: JSON.stringify(payload),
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

    const staySubtotal = baseRate * nights;
    const activitiesTotal = Math.max(0, data.fallbackActivitiesTotal || 0);
    const combinedBase = staySubtotal + activitiesTotal;
    const feesAmount = Math.round(combinedBase * 0.10);
    const taxAmount = Math.round(combinedBase * (baseRate >= 7500 ? 0.18 : 0.12));
    return {
      basePricePerNight: baseRate,
      totalNights: nights,
      subtotal: staySubtotal,
      taxAmount,
      feesAmount,
      totalPayable: combinedBase + taxAmount + feesAmount,
      currency: "INR",
      isAvailable: true,
      activitiesTotal,
    };
  }
}

export async function payBooking(
  id: string,
  paymentMethod: string = "UPI"
): Promise<Booking> {
  try {
    const paid = await request<Booking>(`/bookings/${encodeURIComponent(id)}/pay`, {
      method: "POST",
      body: JSON.stringify({ paymentMethod }),
    });
    const existingRaw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    const existing: Booking[] = existingRaw ? JSON.parse(existingRaw) : [];
    const idx = existing.findIndex((b) => b.id === paid.id || b.bookingReference === paid.bookingReference);
    if (idx >= 0) {
      existing[idx] = paid;
    } else {
      existing.unshift(paid);
    }
    await AsyncStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(existing));
    return paid;
  } catch (err) {
    const existingRaw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    const existing: Booking[] = existingRaw ? JSON.parse(existingRaw) : [];
    const idx = existing.findIndex((b) => b.id === id);
    if (idx >= 0) {
      const updated: Booking = {
        ...existing[idx],
        status: "Confirmed",
        payment: existing[idx].payment || {
          paymentReference: "PAY-" + Math.random().toString(36).substring(2, 9).toUpperCase(),
          provider: paymentMethod,
          amount: existing[idx].totalAmount,
          currency: "INR",
          status: "Paid",
          createdAtUtc: new Date().toISOString(),
        },
      };
      existing[idx] = updated;
      await AsyncStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(existing));
      return updated;
    }
    throw err;
  }
}

export interface RazorpayOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  receipt?: string;
  bookingId?: string;
}

export async function createRazorpayOrder(params: {
  bookingId?: string;
  amount?: number;
  receipt?: string;
  description?: string;
}): Promise<RazorpayOrderResponse> {
  const isUuid =
    typeof params.bookingId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.bookingId);

  if (isUuid && params.bookingId) {
    return request<RazorpayOrderResponse>(
      `/bookings/${encodeURIComponent(params.bookingId)}/razorpay-order`,
      { method: "POST" },
      12000
    );
  }

  return request<RazorpayOrderResponse>(
    "/payments/razorpay/order",
    {
      method: "POST",
      body: JSON.stringify({
        amount: params.amount,
        currency: "INR",
        receipt: params.receipt,
        description: params.description,
      }),
    },
    12000
  );
}

export async function verifyRazorpayPayment(params: {
  bookingId?: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  paymentMethod?: string;
}): Promise<{ verified: boolean; booking?: Booking }> {
  const isUuid =
    typeof params.bookingId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.bookingId);

  if (isUuid && params.bookingId) {
    const paidBooking = await request<Booking>(
      `/bookings/${encodeURIComponent(params.bookingId)}/razorpay-verify`,
      {
        method: "POST",
        body: JSON.stringify({
          bookingId: params.bookingId,
          razorpayOrderId: params.razorpayOrderId,
          razorpayPaymentId: params.razorpayPaymentId,
          razorpaySignature: params.razorpaySignature,
          paymentMethod: params.paymentMethod,
        }),
      },
      12000
    );
    const existingRaw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    const existing: Booking[] = existingRaw ? JSON.parse(existingRaw) : [];
    const idx = existing.findIndex(
      (b) => b.id === paidBooking.id || b.bookingReference === paidBooking.bookingReference
    );
    if (idx >= 0) existing[idx] = paidBooking;
    else existing.unshift(paidBooking);
    await AsyncStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(existing));
    return { verified: true, booking: paidBooking };
  }

  await request<{ verified: boolean }>(
    "/payments/razorpay/verify",
    {
      method: "POST",
      body: JSON.stringify({
        razorpayOrderId: params.razorpayOrderId,
        razorpayPaymentId: params.razorpayPaymentId,
        razorpaySignature: params.razorpaySignature,
        paymentMethod: params.paymentMethod,
      }),
    },
    12000
  );

  if (params.bookingId) {
    const existingRaw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    const existing: Booking[] = existingRaw ? JSON.parse(existingRaw) : [];
    const idx = existing.findIndex((b) => b.id === params.bookingId);
    if (idx >= 0) {
      const updated: Booking = {
        ...existing[idx],
        status: "Confirmed",
        payment: {
          paymentReference: params.razorpayPaymentId,
          provider: params.paymentMethod || "Razorpay",
          amount: existing[idx].totalAmount,
          currency: "INR",
          status: "Paid",
          createdAtUtc: new Date().toISOString(),
        },
      };
      existing[idx] = updated;
      await AsyncStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(existing));
      return { verified: true, booking: updated };
    }
  }

  return { verified: true };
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
  activities?: { activityId: string; quantity: number }[];
  paymentProvider?: string;
  skipAutoPay?: boolean;
}): Promise<Booking> {
  try {
    const { skipAutoPay, ...payload } = data;
    let booking = await request<Booking>("/bookings", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (!skipAutoPay && booking.status === "PendingPayment") {
      try {
        booking = await payBooking(booking.id, data.paymentProvider || "UPI");
      } catch {
        // Keep created booking if payment call fails
      }
    }
    const existingRaw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    const existing: Booking[] = existingRaw ? JSON.parse(existingRaw) : [];
    const filtered = existing.filter((b) => b.id !== booking.id);
    filtered.unshift(booking);
    await AsyncStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(filtered));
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
    const feesAmount = Math.round(subtotal * 0.10);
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

export async function createActivityBooking(data: {
  activityId: string;
  activityTitle: string;
  destinationName: string;
  destinationSlug?: string;
  propertyId?: string;
  duration?: string;
  imageUrl?: string;
  preferredDate: string;
  guests: number;
  pricePerPerson: number;
  guestName: string;
  guestContact: string;
  notes?: string;
  paymentProvider: string;
  paymentReference?: string;
  skipAutoPay?: boolean;
}): Promise<Booking> {
  const isEmail = data.guestContact.includes("@");
  const cleanEmail = isEmail ? data.guestContact.trim() : "guest@karavaligo.in";
  const cleanPhone = !isEmail ? data.guestContact.trim() : "+91 90000 00000";
  const isoDate = /^\d{4}-\d{2}-\d{2}$/.test(data.preferredDate)
    ? data.preferredDate
    : new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  try {
    let booking = await request<Booking>(
      "/bookings/activity",
      {
        method: "POST",
        body: JSON.stringify({
          activityId: data.activityId,
          activityTitle: data.activityTitle,
          destinationSlug: data.destinationSlug || data.destinationName.toLowerCase(),
          propertyId: data.propertyId || null,
          preferredDate: isoDate,
          guests: data.guests,
          pricePerPerson: data.pricePerPerson,
          duration: data.duration || "2 Hours",
          primaryGuestName: data.guestName.trim(),
          primaryGuestEmail: cleanEmail,
          primaryGuestPhone: cleanPhone,
          specialRequests: data.notes?.trim() || null,
        }),
      },
      15000
    );

    if (!data.skipAutoPay && booking.status === "PendingPayment") {
      try {
        booking = await payBooking(booking.id, data.paymentProvider || "Wallet");
      } catch {
        // Keep created booking if payment step fails
      }
    }

    const existingRaw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    const existing: Booking[] = existingRaw ? JSON.parse(existingRaw) : [];
    const filtered = existing.filter((b) => b.id !== booking.id);
    filtered.unshift(booking);
    await AsyncStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(filtered));
    return booking;
  } catch {
    const refCode = `SAH-ACT-${Math.floor(1000 + Math.random() * 9000)}`;
    const baseAmount = Math.max(0, data.pricePerPerson * data.guests);
    const feesAmount = Math.round(baseAmount * 0.10);
    const totalAmount = baseAmount + feesAmount;
    const now = new Date().toISOString();

    const booking: Booking = {
      id: `act-${Date.now()}`,
      bookingReference: refCode,
      propertyId: data.propertyId || data.activityId,
      propertyName: data.activityTitle,
      propertySlug: data.activityId,
      primaryImageUrl:
        data.imageUrl ||
        "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80",
      unitName: `${data.destinationName} · Guided Activity`,
      checkInDate: isoDate,
      checkOutDate: isoDate,
      totalNights: 1,
      totalGuests: data.guests,
      primaryGuestName: data.guestName.trim(),
      primaryGuestEmail: cleanEmail,
      primaryGuestPhone: cleanPhone,
      specialRequests: data.notes?.trim() || undefined,
      baseAmount,
      taxesAmount: 0,
      feesAmount,
      totalAmount,
      currency: "INR",
      status: "Confirmed",
      bookingType: "Instant",
      createdAtUtc: now,
      payment: {
        paymentReference:
          data.paymentReference ||
          "PAY-ACT-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
        provider: data.paymentProvider,
        amount: totalAmount,
        currency: "INR",
        status: "Paid",
        createdAtUtc: now,
      },
    };

    try {
      const scoped = await getScopedActivityStorageKey();
      if (scoped) {
        const raw = await AsyncStorage.getItem(scoped.key);
        const existing: Booking[] = raw ? JSON.parse(raw) : [];
        existing.unshift(booking);
        await AsyncStorage.setItem(scoped.key, JSON.stringify(existing));
      }
    } catch {
      // Ignore storage error
    }

    return booking;
  }
}

export async function getCustomerBookings(): Promise<Booking[]> {
  const token = await getStoredToken();
  const scoped = await getScopedActivityStorageKey();
  if (!token && !scoped) {
    return [];
  }

  let activityList: Booking[] = [];
  if (scoped) {
    try {
      const actRaw = await AsyncStorage.getItem(scoped.key);
      activityList = actRaw ? (JSON.parse(actRaw) as Booking[]) : [];
    } catch {
      activityList = [];
    }
  }

  try {
    const res = await request<Booking[]>("/bookings/customer");
    if (Array.isArray(res)) {
      await AsyncStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(res));
      return [...activityList, ...res];
    }
  } catch {
    // Fallback below only for offline/transient network error, scoped to active user email
  }

  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.bookings);
    const stayList = raw ? (JSON.parse(raw) as Booking[]) : [];
    const filteredStayList = scoped?.email
      ? stayList.filter((b) => (b.primaryGuestEmail || "").trim().toLowerCase() === scoped.email)
      : [];
    return [...activityList, ...filteredStayList];
  } catch {
    return activityList;
  }
}

export async function getBookingByReference(reference: string): Promise<Booking> {
  try {
    const scoped = await getScopedActivityStorageKey();
    if (scoped) {
      const actRaw = await AsyncStorage.getItem(scoped.key);
      const actAll: Booking[] = actRaw ? JSON.parse(actRaw) : [];
      const actFound = actAll.find(
        (b) => b.bookingReference.toLowerCase() === reference.toLowerCase()
      );
      if (actFound) return actFound;
    }
  } catch {
    // Continue to API lookup
  }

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
  if (id.startsWith("act-")) {
    const scoped = await getScopedActivityStorageKey();
    if (scoped) {
      const actRaw = await AsyncStorage.getItem(scoped.key);
      const actAll: Booking[] = actRaw ? JSON.parse(actRaw) : [];
      const updated = actAll.map((b) => (b.id === id ? { ...b, status: "Cancelled" as const } : b));
      await AsyncStorage.setItem(scoped.key, JSON.stringify(updated));
    }
    return { message: "Activity reservation cancelled successfully." };
  }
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
export interface StoredUserReview {
  id: string;
  bookingId: string;
  bookingReference?: string;
  propertyId?: string;
  propertySlug?: string;
  propertyName?: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAtUtc: string;
}

export async function getStoredUserReviews(): Promise<StoredUserReview[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.userReviews);
    return raw ? (JSON.parse(raw) as StoredUserReview[]) : [];
  } catch {
    return [];
  }
}

export async function getReviewForBooking(
  bookingId: string,
  bookingReference?: string
): Promise<StoredUserReview | null> {
  const all = await getStoredUserReviews();
  return (
    all.find(
      (r) =>
        r.bookingId === bookingId ||
        (!!bookingReference && r.bookingReference === bookingReference)
    ) || null
  );
}

async function mergeUserReviewsIntoProperty(detail: PropertyDetail): Promise<PropertyDetail> {
  const userReviews = await getStoredUserReviews();
  const matching = userReviews.filter(
    (r) => r.propertySlug === detail.slug || r.propertyId === detail.id
  );
  if (matching.length === 0) return detail;

  const existing = detail.reviews || [];
  const merged = [...existing];
  for (const ur of matching) {
    const alreadyExists = merged.some(
      (r) =>
        r.id === ur.id ||
        (r.customerName === ur.customerName && r.comment.trim() === ur.comment.trim())
    );
    if (!alreadyExists) {
      merged.unshift({
        id: ur.id,
        customerName: ur.customerName,
        rating: ur.rating,
        comment: ur.comment,
        createdAtUtc: ur.createdAtUtc,
      });
    }
  }

  const totalCount = Math.max(detail.reviewCount, merged.length);
  const sumRatings = merged.reduce((acc, r) => acc + (r.rating || 0), 0);
  const avg = merged.length > 0 ? Math.round((sumRatings / merged.length) * 10) / 10 : detail.averageRating;

  return {
    ...detail,
    reviews: merged,
    reviewCount: totalCount,
    averageRating: avg,
  };
}

export async function submitReview(data: {
  bookingId: string;
  bookingReference?: string;
  propertyId?: string;
  propertySlug?: string;
  propertyName?: string;
  customerName?: string;
  rating: number;
  comment: string;
}): Promise<{ message: string; savedReview: StoredUserReview }> {
  const savedReview: StoredUserReview = {
    id: `rev-user-${Date.now()}`,
    bookingId: data.bookingId,
    bookingReference: data.bookingReference,
    propertyId: data.propertyId,
    propertySlug: data.propertySlug,
    propertyName: data.propertyName,
    customerName: data.customerName?.trim() || "Verified Traveler",
    rating: data.rating,
    comment: data.comment.trim(),
    createdAtUtc: new Date().toISOString(),
  };

  try {
    const all = await getStoredUserReviews();
    const filtered = all.filter(
      (r) =>
        r.bookingId !== data.bookingId &&
        (!data.bookingReference || r.bookingReference !== data.bookingReference)
    );
    filtered.unshift(savedReview);
    await AsyncStorage.setItem(STORAGE_KEYS.userReviews, JSON.stringify(filtered));
  } catch {
    // Ignore local storage error
  }

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    data.bookingId || ""
  );

  if (isUuid) {
    try {
      const res = await request<{ message: string }>("/customeractions/reviews", {
        method: "POST",
        body: JSON.stringify({
          bookingId: data.bookingId,
          rating: data.rating,
          comment: data.comment,
        }),
      });
      return { message: res.message, savedReview };
    } catch (err: any) {
      const msg = String(err?.message || "");
      if (msg.includes("API Error: 4")) {
        throw err;
      }
    }
  }

  return {
    message: "Review saved! You can view it on this voucher and on the sanctuary page.",
    savedReview,
  };
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Welcome to KaravaliGo Mobile",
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
    const balance = balRaw ? Number(balRaw) : 0;
    const transactions: WalletTransaction[] = txnRaw ? JSON.parse(txnRaw) : [];
    return { balance, transactions };
  } catch {
    return { balance: 0, transactions: [] };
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

// --- Super Admin APIs ---
export interface AdminDashboardStats {
  totalUsers: number;
  totalOrganizations: number;
  totalProperties: number;
  pendingModerationProperties: number;
  totalBookings: number;
  platformGrossBookingValue: number;
  totalReviews: number;
  platformFeeRevenue?: number;
  resortOwnerPayouts?: number;
}

export interface AdminPropertyItem {
  id: string;
  name: string;
  slug: string;
  status: string;
  isPublished: boolean;
  isFeatured: boolean;
  organizationName: string;
  destinationName: string;
  categoryName: string;
  createdAtUtc: string;
}

export interface AdminBookingItem {
  id: string;
  bookingReference: string;
  propertyName: string;
  organizationName: string;
  guestName: string;
  guestEmail: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  status: string;
  paymentStatus?: string | null;
  createdAtUtc: string;
  baseAmount?: number;
  taxesAmount?: number;
  feesAmount?: number;
  ownerPayoutAmount?: number;
}

export interface AdminUserItem {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string | null;
  role: string;
  preferredLanguage: string;
  createdAtUtc: string;
  bookingsCount: number;
}

export interface AdminOrgItem {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
  contactPhone?: string | null;
  taxId?: string | null;
  isVerified: boolean;
  propertiesCount: number;
  membersCount: number;
  createdAtUtc: string;
  primaryOwnerUserId?: string | null;
  primaryOwnerEmail?: string | null;
}

export interface AdminReviewItem {
  id: string;
  propertyName: string;
  customerName: string;
  rating: number;
  comment: string;
  status: string;
  createdAtUtc: string;
}

export interface AdminAuditLogItem {
  id: string;
  userId?: string;
  action: string;
  entityName: string;
  entityId: string;
  details: string;
  timestampUtc: string;
}

export async function getAdminDashboard(): Promise<AdminDashboardStats> {
  return request<AdminDashboardStats>("/admin/dashboard", {}, 12000);
}

export async function getAdminProperties(): Promise<AdminPropertyItem[]> {
  return request<AdminPropertyItem[]>("/admin/properties", {}, 12000);
}

export async function moderateAdminProperty(
  id: string,
  status: "Approved" | "Suspended" | "UnderReview",
  reason?: string
): Promise<{ message: string }> {
  return request<{ message: string }>(`/admin/properties/${encodeURIComponent(id)}/moderation`, {
    method: "PUT",
    body: JSON.stringify({ status, reason: reason || "" }),
  });
}

export async function toggleAdminPropertyFeatured(
  id: string
): Promise<{ isFeatured: boolean; message: string }> {
  return request<{ isFeatured: boolean; message: string }>(
    `/admin/properties/${encodeURIComponent(id)}/featured`,
    { method: "PUT" }
  );
}

export async function getAdminBookings(): Promise<AdminBookingItem[]> {
  return request<AdminBookingItem[]>("/admin/bookings", {}, 12000);
}

export async function updateAdminBookingStatus(
  id: string,
  status: string
): Promise<{ message: string }> {
  return request<{ message: string }>(`/admin/bookings/${encodeURIComponent(id)}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

export async function getAdminUsers(): Promise<AdminUserItem[]> {
  return request<AdminUserItem[]>("/admin/users", {}, 12000);
}

export async function updateAdminUserRole(
  id: string,
  role: string
): Promise<{ message: string }> {
  return request<{ message: string }>(`/admin/users/${encodeURIComponent(id)}/role`, {
    method: "PUT",
    body: JSON.stringify({ role }),
  });
}

export async function resetAdminUserPassword(
  id: string,
  newPassword: string,
  requirePasswordChange = true
): Promise<{ message: string; mustChangePassword?: boolean }> {
  return request<{ message: string; mustChangePassword?: boolean }>(
    `/admin/users/${encodeURIComponent(id)}/reset-password`,
    {
      method: "PUT",
      body: JSON.stringify({ newPassword, requirePasswordChange }),
    }
  );
}

export async function deleteAdminUser(
  id: string,
  force = false
): Promise<{ message: string }> {
  try {
    return await request<{ message: string }>(
      `/admin/users/${encodeURIComponent(id)}?force=${force ? "true" : "false"}`,
      { method: "DELETE" }
    );
  } catch (err: any) {
    if (String(err?.message || "").includes("404")) {
      throw new Error(
        "The Delete User API on Render is still finishing deployment (or the user was already removed). Please wait ~2 minutes, refresh, and try again."
      );
    }
    throw err;
  }
}

export async function getAdminOrganizations(): Promise<AdminOrgItem[]> {
  return request<AdminOrgItem[]>("/admin/organizations", {}, 12000);
}

export async function toggleAdminOrgVerification(
  id: string
): Promise<{ isVerified: boolean; message: string }> {
  return request<{ isVerified: boolean; message: string }>(
    `/admin/organizations/${encodeURIComponent(id)}/verification`,
    { method: "PUT" }
  );
}

export interface CreateAdminOwnerResponse {
  userId: string;
  fullName: string;
  email: string;
  organizationId: string;
  organizationName: string;
  assignedPropertyName?: string | null;
  mustChangePassword?: boolean;
}

export async function createAdminOwnerAccount(data: {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  organizationName?: string;
  assignPropertyId?: string;
}): Promise<CreateAdminOwnerResponse> {
  return request<CreateAdminOwnerResponse>(
    "/admin/owners",
    { method: "POST", body: JSON.stringify(data) },
    15000
  );
}

export async function getAdminReviews(): Promise<AdminReviewItem[]> {
  return request<AdminReviewItem[]>("/admin/reviews", {}, 12000);
}

export async function moderateAdminReview(
  id: string,
  status: "Approved" | "Hidden"
): Promise<{ message: string }> {
  return request<{ message: string }>(`/admin/reviews/${encodeURIComponent(id)}/moderation`, {
    method: "PUT",
    body: JSON.stringify({ status, reason: "" }),
  });
}

export async function deleteAdminReview(id: string): Promise<{ message: string }> {
  return request<{ message: string }>(`/admin/reviews/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function getAdminAuditLogs(limit = 50): Promise<AdminAuditLogItem[]> {
  return request<AdminAuditLogItem[]>(`/admin/audit-logs?limit=${limit}`, {}, 12000);
}

export interface AdminCacheStats {
  hits: number;
  misses: number;
  hitRatePercent: number;
  catalogVersion: number;
}

export async function getAdminCacheStats(): Promise<AdminCacheStats> {
  return request<AdminCacheStats>("/admin/cache/stats", {}, 8000);
}

export async function getAdminBackupSnapshot(): Promise<any> {
  return request<any>("/admin/backup/snapshot", {}, 30000);
}

export async function getAdminPropertyDetail(id: string): Promise<any> {
  return request<any>(`/admin/properties/${encodeURIComponent(id)}`, {}, 12000);
}

export async function createAdminProperty(data: {
  organizationId?: string;
  destinationId?: string;
  categoryId?: string;
  name: string;
  tagline?: string;
  description: string;
  addressLine: string;
  latitude: number;
  longitude: number;
  isInstantBookable?: boolean;
  isFeatured?: boolean;
  publishImmediately?: boolean;
  amenities?: string[];
  imageUrls?: string[];
  officialWebsiteUrl?: string;
  contactPhone?: string;
  unitName?: string;
  nightlyRate?: number;
  maxGuests?: number;
  bedConfiguration?: string;
}): Promise<any> {
  return request<any>(
    "/admin/properties",
    { method: "POST", body: JSON.stringify(data) },
    30000
  );
}

export async function updateAdminProperty(id: string, data: any): Promise<any> {
  return request<any>(
    `/admin/properties/${encodeURIComponent(id)}`,
    { method: "PUT", body: JSON.stringify(data) },
    30000
  );
}

export async function deleteAdminProperty(
  id: string,
  force = false
): Promise<{ message: string }> {
  const qs = force ? "?force=true" : "";
  return request<{ message: string }>(
    `/admin/properties/${encodeURIComponent(id)}${qs}`,
    { method: "DELETE" },
    15000
  );
}

export async function addAdminDestination(data: {
  name: string;
  slug?: string;
  district?: string;
  state?: string;
  description?: string;
  imageUrl?: string;
}): Promise<Destination> {
  return request<Destination>(
    "/admin/destinations",
    { method: "POST", body: JSON.stringify(data) },
    12000
  );
}

export async function deleteAdminDestination(
  idOrSlug: string,
  force = false
): Promise<{ message: string }> {
  const qs = force ? "?force=true" : "";
  return request<{ message: string }>(
    `/admin/destinations/${encodeURIComponent(idOrSlug)}${qs}`,
    { method: "DELETE" },
    15000
  );
}

// --- Resort Owner Portal APIs (Strict Org Isolation) ---
export interface OwnerDashboardStats {
  totalProperties: number;
  totalUnits: number;
  arrivalsToday: number;
  departuresToday: number;
  pendingEnquiries: number;
  upcomingBookings: number;
  totalRevenue: number;
  currentMonthOccupancyRate: number;
}

export interface OwnerReportData {
  totalRevenue: number;
  totalBookings: number;
  totalNightsSold: number;
  averageDailyRate: number;
  occupancyPercentage: number;
  revenuePerAvailableRoom: number;
  totalEnquiries: number;
  enquiryConversionRate: number;
  cancelledBookings: number;
  propertyBreakdown: {
    propertyId: string;
    propertyName: string;
    revenue: number;
    bookings: number;
    occupancyRate: number;
  }[];
  monthlyTrend: {
    month: string;
    revenue: number;
    bookings: number;
  }[];
}

export async function getOwnerDashboard(): Promise<OwnerDashboardStats> {
  return request<OwnerDashboardStats>("/owner/dashboard", {}, 12000);
}

export async function getOwnerProperties(): Promise<PropertySummary[]> {
  return request<PropertySummary[]>("/owner/properties", {}, 12000);
}

export async function getOwnerPropertyDetail(id: string): Promise<any> {
  return request<any>(`/owner/properties/${encodeURIComponent(id)}`, {}, 12000);
}

export async function createOwnerProperty(data: any): Promise<any> {
  return request<any>(
    "/owner/properties",
    { method: "POST", body: JSON.stringify(data) },
    15000
  );
}

export async function updateOwnerProperty(id: string, data: any): Promise<any> {
  return request<any>(
    `/owner/properties/${encodeURIComponent(id)}`,
    { method: "PUT", body: JSON.stringify(data) },
    15000
  );
}

export async function publishOwnerProperty(id: string): Promise<{ message: string }> {
  return request<{ message: string }>(
    `/owner/properties/${encodeURIComponent(id)}/publish`,
    { method: "POST" }
  );
}

export async function addOwnerUnit(propertyId: string, data: any): Promise<any> {
  return request<any>(
    `/owner/properties/${encodeURIComponent(propertyId)}/units`,
    { method: "POST", body: JSON.stringify(data) }
  );
}

export async function getOwnerReservations(): Promise<Booking[]> {
  return request<Booking[]>("/owner/reservations", {}, 12000);
}

export async function updateOwnerReservationStatus(
  id: string,
  status: string
): Promise<{ message: string }> {
  return request<{ message: string }>(
    `/owner/reservations/${encodeURIComponent(id)}/status`,
    { method: "PUT", body: JSON.stringify({ status }) }
  );
}

export async function getOwnerReports(timeframe = "90days"): Promise<OwnerReportData> {
  return request<OwnerReportData>(
    `/owner/reports?timeframe=${encodeURIComponent(timeframe)}`,
    {},
    12000
  );
}

export interface OwnerReviewItem {
  id: string;
  propertyId: string;
  propertyName: string;
  propertySlug: string;
  customerName: string;
  rating: number;
  comment: string;
  status: string;
  createdAtUtc: string;
}

export async function getOwnerReviews(): Promise<OwnerReviewItem[]> {
  return request<OwnerReviewItem[]>("/owner/reviews", {}, 12000);
}

export async function importPropertyPreviewMobile(data: {
  googleMapsUrl?: string;
  websiteUrl?: string;
  ownerAuthorized: boolean;
}): Promise<{
  name: string;
  tagline: string;
  description: string;
  addressLine: string;
  latitude?: number;
  longitude?: number;
  contactPhone?: string;
  officialWebsiteUrl?: string;
  amenities: string[];
  photos: { imageUrl: string; caption?: string; source: string }[];
  warnings: string[];
}> {
  return request<any>(
    "/owner/properties/import-preview",
    { method: "POST", body: JSON.stringify(data) },
    15000
  );
}

async function compressWebImageFile(file: File): Promise<File> {
  if (typeof document === "undefined" || typeof URL === "undefined") return file;
  if (file.size <= 400 * 1024 && ["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return file;
  }
  return new Promise((resolve) => {
    const img = new (globalThis as any).Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const maxDim = 1600;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) {
              resolve(file);
              return;
            }
            const cleanBase = file.name.replace(/\.[^.]+$/, "") || "resort-photo";
            resolve(new File([blob], `${cleanBase}.jpg`, { type: "image/jpeg" }));
          },
          "image/jpeg",
          0.84
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export async function uploadPropertyImageMobile(
  fileOrBlob: File | { uri: string; name?: string; type?: string }
): Promise<{ id: string; imageUrl: string }> {
  const token = await getStoredToken();
  const form = new FormData();
  if (typeof File !== "undefined" && fileOrBlob instanceof File) {
    const compressed = await compressWebImageFile(fileOrBlob);
    form.append("file", compressed);
  } else {
    const asset = fileOrBlob as { uri: string; name?: string; type?: string };
    form.append("file", {
      uri: asset.uri,
      name: asset.name || "resort-photo.jpg",
      type: asset.type || "image/jpeg",
    } as any);
  }

  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/owner/uploads/image`, {
    method: "POST",
    headers,
    body: form,
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(
        `Photo upload endpoint is not live on ${API_BASE_URL} yet (HTTP 404). Trigger "Deploy latest commit" in Render for aavora-api.`
      );
    }
    let errMsg = `Photo upload failed (${response.status})`;
    try {
      const json = await response.json();
      if (json?.message) errMsg = json.message;
    } catch {}
    throw new Error(errMsg);
  }

  return response.json();
}
