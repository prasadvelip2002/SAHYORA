import { Platform } from "react-native";

export const Theme = {
  colors: {
    forestDeep: "#173D32",
    forestEvergreen: "#244D3E",
    forestGreen: "#1B3B2B",
    forestDark: "#0E241A",
    forestMidnight: "#0A1B14",

    mintFresh: "#65E6B5",
    mintMuted: "#A3F3D3",
    goldChampagne: "#C5A880",
    goldWarm: "#E8C98F",
    amberGold: "#D97706",

    warmIvory: "#F8F6F0",
    warmSand: "#E8E1D5",
    sandLight: "#F3EFE8",
    mutedSage: "#E8EFEA",
    sageBorder: "#D8DFD9",
    charcoal: "#202722",
    slateMuted: "#596A61",

    white: "#FFFFFF",
    danger: "#DC2626",
    dangerBg: "#FEE2E2",
    success: "#15803D",
    successBg: "#DCFCE7",
    warning: "#B45309",
    warningBg: "#FEF3C7",
  },
  fonts: {
    serif: Platform.select({
      web: '"Cormorant Garamond", Georgia, serif',
      ios: "Georgia",
      android: "serif",
      default: "serif",
    }),
    sans: Platform.select({
      web: '"Outfit", "Noto Sans Kannada", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      default: undefined,
    }),
    kannada: Platform.select({
      web: '"Noto Sans Kannada", "Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      default: undefined,
    }),
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 22,
    full: 999,
  },
};
