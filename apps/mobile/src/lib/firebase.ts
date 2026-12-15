import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut,
  type Auth,
  type ConfirmationResult,
} from "firebase/auth";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey:
    process.env.EXPO_PUBLIC_FIREBASE_API_KEY ||
    "AIzaSyB-hg5LtEyc8XL_GEN2QEsq1L1o1k4VYtg",
  authDomain:
    process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    "karavali-go-103ed.firebaseapp.com",
  projectId:
    process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "karavali-go-103ed",
  storageBucket:
    process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    "karavali-go-103ed.firebasestorage.app",
  messagingSenderId:
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "634510879338",
  appId:
    process.env.EXPO_PUBLIC_FIREBASE_APP_ID ||
    "1:634510879338:web:d26704303371e13fe17813",
};

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let activeVerifier: RecaptchaVerifier | null = null;
let activeConfirmation: ConfirmationResult | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!cachedApp) {
    cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  return cachedApp;
}

export function getFirebaseAuth(): Auth {
  if (!cachedAuth) {
    cachedAuth = getAuth(getFirebaseApp());
  }
  return cachedAuth;
}

export function normalizeIndianE164Phone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  return `+${digits}`;
}

export function maskE164Phone(rawPhone: string): string {
  const e164 = normalizeIndianE164Phone(rawPhone);
  if (e164.length <= 4) return e164;
  return `${e164.slice(0, 3)}****${e164.slice(-4)}`;
}

export function clearFirebasePhoneSession(): void {
  activeConfirmation = null;
  const staleVerifier = activeVerifier;
  activeVerifier = null;
  if (staleVerifier) {
    // Defer cleanup so in-flight Google recaptcha__en.js style callbacks never touch a removed node
    setTimeout(() => {
      try {
        staleVerifier.clear();
      } catch {
        // Ignore clear errors
      }
    }, 3000);
  }
}

export function isWebFirebasePhoneSupported(): boolean {
  return Platform.OS === "web" && typeof window !== "undefined" && typeof document !== "undefined";
}

function getFriendlyFirebasePhoneError(err: any): string {
  const code = String(err?.code || "");
  if (code.includes("invalid-phone-number")) {
    return "Please enter a valid 10-digit mobile number with country code (e.g. +91 9876543210).";
  }
  if (code.includes("too-many-requests")) {
    return "Too many OTP requests right now. Please wait a minute or try another number.";
  }
  if (code.includes("quota-exceeded")) {
    return "Daily SMS OTP quota reached on Firebase Spark tier. Use a test phone number in Firebase Console or check back tomorrow.";
  }
  if (code.includes("operation-not-allowed")) {
    return "SMS for this country (+91 India) is disabled in Firebase Console. Open Firebase Console → Authentication → Settings → SMS region policy and add India (+91) to Allowed regions (or use Email OTP below).";
  }
  if (code.includes("billing-not-enabled")) {
    return "Firebase SMS requires Billing enabled for live India SMS, OR add your number under Firebase Console → Authentication → Sign-in method → Phone → Phone numbers for testing.";
  }
  if (code.includes("captcha-check-failed") || code.includes("invalid-app-credential")) {
    return "reCAPTCHA verification failed for this domain. Make sure this domain is added under Firebase Console → Authentication → Settings → Authorized domains.";
  }
  if (code.includes("invalid-verification-code")) {
    return "Incorrect 6-digit OTP code. Please check the SMS and try again.";
  }
  if (code.includes("code-expired")) {
    return "This OTP code has expired. Tap Resend OTP to get a new code.";
  }
  return err?.message || "Unable to send mobile SMS OTP via Firebase.";
}

export async function sendFirebasePhoneOtp(rawPhone: string): Promise<{ maskedPhone: string }> {
  if (!isWebFirebasePhoneSupported()) {
    throw new Error("Firebase web reCAPTCHA is unavailable on this platform.");
  }

  const e164Phone = normalizeIndianE164Phone(rawPhone);
  const auth = getFirebaseAuth();

  clearFirebasePhoneSession();

  let host = document.getElementById("kg-firebase-recaptcha-host");
  if (!host) {
    host = document.createElement("div");
    host.id = "kg-firebase-recaptcha-host";
    host.style.position = "fixed";
    host.style.bottom = "0";
    host.style.left = "0";
    host.style.zIndex = "9999";
    document.body.appendChild(host);
  }
  const slotId = `kg-recaptcha-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const slot = document.createElement("div");
  slot.id = slotId;
  slot.style.width = "0px";
  slot.style.height = "0px";
  slot.style.overflow = "hidden";
  host.appendChild(slot);

  try {
    activeVerifier = new RecaptchaVerifier(auth, slotId, {
      size: "invisible",
    });
    activeConfirmation = await signInWithPhoneNumber(auth, e164Phone, activeVerifier);
    return { maskedPhone: maskE164Phone(e164Phone) };
  } catch (err: any) {
    clearFirebasePhoneSession();
    throw new Error(getFriendlyFirebasePhoneError(err));
  }
}

export async function confirmFirebasePhoneOtp(otpCode: string): Promise<string> {
  if (!activeConfirmation) {
    throw new Error("No active SMS OTP session. Please tap Resend OTP.");
  }
  try {
    const credential = await activeConfirmation.confirm(otpCode.trim());
    const idToken = await credential.user.getIdToken();
    const auth = getFirebaseAuth();
    await signOut(auth).catch(() => {});
    clearFirebasePhoneSession();
    return idToken;
  } catch (err: any) {
    throw new Error(getFriendlyFirebasePhoneError(err));
  }
}
