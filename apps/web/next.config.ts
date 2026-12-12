import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    VITE_RAZORPAY_KEY_ID:
      process.env.VITE_RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "",
    NEXT_PUBLIC_RAZORPAY_KEY_ID:
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || "",
  },
};

export default nextConfig;
