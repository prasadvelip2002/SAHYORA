import { Platform } from "react-native";

export const RAZORPAY_PUBLIC_KEY =
  process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID ||
  process.env.VITE_RAZORPAY_KEY_ID ||
  "";

export interface RazorpaySuccessPayload {
  razorpay_order_id?: string;
  razorpay_payment_id: string;
  razorpay_signature?: string;
}

export type UpiAppPreference = "google_pay" | "phonepe" | "paytm";

export interface RazorpayLaunchOptions {
  keyId: string;
  orderId?: string;
  amountPaise: number;
  currency?: string;
  name?: string;
  description?: string;
  prefillName?: string;
  prefillEmail?: string;
  prefillPhone?: string;
  prefillMethod?: "upi" | "card" | "netbanking" | "wallet";
  upiApp?: UpiAppPreference;
  notes?: Record<string, string>;
}

const UPI_SCHEMES = [
  "upi://",
  "tez://",
  "gpay://",
  "phonepe://",
  "paytmmp://",
  "bhim://",
  "credpay://",
];

/**
 * Converts Android intent:// or raw UPI app links (tez://, phonepe://, upi://)
 * into a scheme URI that Linking.openURL can launch cleanly on Android/iOS.
 */
export function resolveAndroidUpiUrl(rawUrl: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  const lower = trimmed.toLowerCase();

  if (UPI_SCHEMES.some((s) => lower.startsWith(s))) {
    return trimmed;
  }

  if (lower.startsWith("intent://")) {
    const schemeMatch = trimmed.match(/;scheme=([^;]+);/i);
    const scheme = schemeMatch?.[1]?.trim();
    const pathAndQuery = trimmed
      .replace(/^intent:\/\//i, "")
      .replace(/#Intent;.*$/i, "");

    if (scheme) {
      return `${scheme}://${pathAndQuery}`;
    }
    if (pathAndQuery.startsWith("pay?")) {
      return `upi://${pathAndQuery}`;
    }
  }

  return null;
}

function buildCheckoutPayload(options: RazorpayLaunchOptions) {
  const prefill: Record<string, string> = {
    name: options.prefillName || "",
    email: options.prefillEmail || "",
    contact: options.prefillPhone || "",
  };
  if (options.prefillMethod) {
    prefill.method = options.prefillMethod;
  }

  const payload: Record<string, any> = {
    key: options.keyId || RAZORPAY_PUBLIC_KEY,
    amount: options.amountPaise,
    currency: options.currency || "INR",
    name: options.name || "Karavali Go",
    description: options.description || "Sanctuary Reservation",
    ...(options.orderId ? { order_id: options.orderId } : {}),
    prefill,
    notes: options.notes || {},
    theme: { color: "#173D32" },
  };

  if (options.prefillMethod === "upi") {
    const upiFlows =
      Platform.OS === "web"
        ? ["collect", "qr", "intent"]
        : ["intent", "qr", "collect"];
    payload.config = {
      display: {
        blocks: {
          upi: {
            name: "Pay via UPI (GPay / PhonePe / UPI ID)",
            instruments: [
              {
                method: "upi",
                flows: upiFlows,
                ...(options.upiApp && Platform.OS !== "web"
                  ? { apps: [options.upiApp] }
                  : {}),
              },
            ],
          },
        },
        sequence: ["block.upi"],
        preferences: { show_default_blocks: true },
      },
    };
  }

  return payload;
}

function loadWebRazorpayScript(): Promise<boolean> {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return Promise.resolve(false);
  }
  const win = window as any;
  if (win.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function openWebRazorpayCheckout(
  options: RazorpayLaunchOptions
): Promise<RazorpaySuccessPayload> {
  const loaded = await loadWebRazorpayScript();
  const win = typeof window !== "undefined" ? (window as any) : null;
  if (!loaded || !win?.Razorpay) {
    throw new Error("Unable to load Razorpay Checkout script. Please check your network.");
  }

  return new Promise((resolve, reject) => {
    let settled = false;

    const rzp = new win.Razorpay({
      ...buildCheckoutPayload(options),
      handler: (response: RazorpaySuccessPayload) => {
        if (!settled) {
          settled = true;
          resolve(response);
        }
      },
      modal: {
        ondismiss: () => {
          if (!settled) {
            settled = true;
            reject(new Error("Payment was cancelled."));
          }
        },
      },
    });

    rzp.on("payment.failed", (failure: any) => {
      if (!settled) {
        settled = true;
        reject(new Error(failure?.error?.description || "Payment failed in Razorpay."));
      }
    });

    rzp.open();
  });
}

export function buildRazorpayCheckoutHtml(options: RazorpayLaunchOptions): string {
  const safeConfig = JSON.stringify(buildCheckoutPayload(options));

  return `<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
    <style>
      body {
        margin: 0;
        background: #F8F6F0;
        color: #173D32;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
      }
      .loader {
        text-align: center;
        padding: 24px;
      }
      .pill {
        display: inline-block;
        background: #E2ECE6;
        color: #173D32;
        font-size: 12px;
        font-weight: 700;
        padding: 6px 12px;
        border-radius: 999px;
        margin-bottom: 10px;
      }
    </style>
  </head>
  <body>
    <div class="loader">
      <div class="pill">RAZORPAY SECURE CHECKOUT</div>
      <div>Opening Razorpay payment window...</div>
    </div>
    <script>
      (function () {
        function post(msg) {
          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
            window.ReactNativeWebView.postMessage(JSON.stringify(msg));
          }
        }
        try {
          var cfg = ${safeConfig};
          cfg.handler = function (resp) {
            post({
              type: "success",
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature
            });
          };
          cfg.modal = {
            ondismiss: function () {
              post({ type: "dismiss" });
            }
          };
          var rzp = new Razorpay(cfg);
          rzp.on("payment.failed", function (err) {
            post({
              type: "failed",
              message: (err && err.error && err.error.description) || "Payment failed."
            });
          });
          rzp.open();
        } catch (e) {
          post({ type: "failed", message: (e && e.message) || "Failed to initialize Razorpay." });
        }
      })();
    </script>
  </body>
</html>`;
}
