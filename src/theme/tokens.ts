export const colors = {
  brand: "#CC9E62",
  brandTint: "#FAF4EA",
  brandTint2: "#F3E6D0",
  brandPressed: "#8A6531",
  textPrimary: "#2B1D12",
  textSecondary: "#7A6A5A",
  border: "#E8DCC8",
  white: "#FFFFFF",
  success: "#3B9E63",
  danger: "#E24B4A",
  darkSurface: "#1C1410",
  darkSurfaceElevated: "#2A1F18",
} as const;

export const spacing = {
  4: 4,
  8: 8,
  12: 12,
  16: 16,
  20: 20,
  24: 24,
  32: 32,
  40: 40,
  48: 48,
} as const;

export const typography = {
  largeTitle: 34,
  title1: 28,
  title2: 22,
  title3: 20,
  headline: 17,
  body: 17,
  callout: 16,
  subhead: 15,
  footnote: 13,
  caption: 12,
  captionSmall: 11,
} as const;

export const radii = {
  sm: 12,
  md: 14,
  lg: 16,
  pill: 999,
} as const;

export const layout = {
  headerHeight: 56,
  headerHeightLarge: 96,
  /** iOS tab bar content height (49pt); add safe-area inset separately */
  tabBarHeight: 49,
  /** 49 + ~34 home-indicator safe area */
  tabBarHeightSafe: 83,
  bottomSheetHandle: 4,
  maxContentWidth: 480,
} as const;

export const shadows = {
  soft: "0 4px 16px rgba(43, 29, 18, 0.08)",
  medium: "0 8px 24px rgba(43, 29, 18, 0.12)",
  elevated: "0 12px 32px rgba(43, 29, 18, 0.16)",
  brandGlow: "0 4px 20px rgba(204, 158, 98, 0.35)",
} as const;

export const tokens = {
  colors,
  spacing,
  typography,
  radii,
  layout,
  shadows,
} as const;

export type ColorToken = keyof typeof colors;
export type SpacingToken = keyof typeof spacing;
export type TypographyToken = keyof typeof typography;
export type RadiiToken = keyof typeof radii;

export default tokens;
