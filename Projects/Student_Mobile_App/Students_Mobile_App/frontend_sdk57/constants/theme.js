/**
 * Palette A: Electric Indigo & Blazing Crimson Design System
 * Official Theme Tokens for the Student Mobile App
 */
import { Platform } from 'react-native';

export const Theme = {
  // 1. Signature Brand (Electric Indigo)
  primary: "#4F46E5",        // Electric Indigo (Core Brand, Active Nav, Action Buttons)
  primaryLight: "#EEF2FF",   // Soft Indigo Surface Tint
  primaryBorder: "#C7D2FE",  // Hairline borders
  primaryDark: "#4338CA",    // Active pressed states

  // 2. High-Urgency Safety & Emergency (Blazing Crimson)
  emergency: "#E11D48",      // Blazing Crimson (SOS Center Tab, Panic Button)
  emergencyLight: "#FFF1F2", // Soft Crimson Tint
  emergencyBorder: "#FECDD3",
  emergencyDark: "#BE123C",

  // 3. Lost & Found & Official Notices (Warm Amber)
  amber: "#D97706",          // Warm Gold / Amber
  amberLight: "#FFFBEB",     // Amber Surface Tint
  amberBorder: "#FDE68A",
  amberDark: "#B45309",

  // 4. Safe Walk & Success States (Mint Emerald)
  emerald: "#10B981",        // Mint Emerald
  emeraldLight: "#F0FDF4",   // Emerald Surface Tint
  emeraldBorder: "#BBF7D0",
  emeraldDark: "#059669",

  // 5. High-End Neutrals (Typography & Backgrounds)
  slateDark: "#0F172A",      // Deep Obsidian Black (Headings, Titles)
  slateBody: "#334155",      // Dark Slate (Primary readable text)
  slateMuted: "#64748B",     // Cool Slate (Subtitles, Metadata)
  slateLight: "#F8FAFC",     // Premium Screen Background (Slate 50)
  cardWhite: "#FFFFFF",      // Crisp Card Surface
  divider: "#F1F5F9",        // Hairline separator
};

export const Colors = {
  light: {
    text: Theme.slateDark,
    background: Theme.slateLight,
    tint: Theme.primary,
    icon: Theme.slateMuted,
    tabIconDefault: Theme.slateMuted,
    tabIconSelected: Theme.primary,
  },
  dark: {
    text: "#F8FAFC",
    background: "#0F172A",
    tint: Theme.primary,
    icon: "#94A3B8",
    tabIconDefault: "#94A3B8",
    tabIconSelected: "#FFFFFF",
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
});
