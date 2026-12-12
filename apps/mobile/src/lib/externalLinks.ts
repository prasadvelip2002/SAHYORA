import { Linking, Platform } from "react-native";

export function isValidCoordinates(
  latitude?: number | null,
  longitude?: number | null
): boolean {
  if (typeof latitude !== "number" || typeof longitude !== "number") return false;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;
  if (latitude === 0 && longitude === 0) return false;
  return latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
}

export function buildGoogleMapsUrl(
  latitude?: number | null,
  longitude?: number | null,
  googleMapsUri?: string | null
): string | null {
  if (isValidCoordinates(latitude, longitude)) {
    const lat = Number(latitude!.toFixed(6));
    const lng = Number(longitude!.toFixed(6));
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  const safeUri = sanitizeWebsiteUrl(googleMapsUri);
  if (safeUri && safeUri.includes("google.com/maps")) {
    return safeUri;
  }
  return null;
}

export function sanitizeWebsiteUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const candidate =
    trimmed.startsWith("http://") || trimmed.startsWith("https://")
      ? trimmed
      : trimmed.includes(".") && !trimmed.includes(" ") && !trimmed.includes(":")
        ? `https://${trimmed}`
        : trimmed;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function openExternalUrl(url: string): Promise<boolean> {
  const safe = sanitizeWebsiteUrl(url);
  if (!safe) return false;

  if (Platform.OS === "web" && typeof window !== "undefined") {
    const win = window.open(safe, "_blank", "noopener,noreferrer");
    if (win) return true;
  }

  try {
    await Linking.openURL(safe);
    return true;
  } catch {
    return false;
  }
}
