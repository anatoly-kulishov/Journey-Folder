/**
 * Journey Folder palette (trip.html / folder feel).
 * CSS mirrors these in `src/app/globals.css` (:root).
 *
 * Pine #285A46 = actions + navigation (Готово, active chip/tab, links).
 * Mint #EBEFEC = page background. Cards stay white.
 * Red = overdue + save error only, always with a text label.
 */

export const color = {
  brand: "#285A46",
  bg: "#EBEFEC",
  card: "#FFFFFF",
  ink: "#182620",
  muted: "#52635A",
  /** Separators; interactive controls also use a stronger edge */
  line: "#C5D0C8",
  lineStrong: "#182620",
  soft: "#E2ECE7",
  danger: "#8A1F1F",
  dangerBg: "#FDE8E8",
  warn: "#8A4518",
  warnBg: "#F5E9DD",
  ok: "#1A6844",
  okBg: "#E3F1EA",
  onBrand: "#FFFFFF",
} as const;

/** @deprecated use color.brand */
export const accent = color.brand;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const touch = 44;

export const radius = {
  control: 10,
  card: 12,
  tabbar: 16,
  pill: 999,
} as const;

export const type = {
  mark: 12,
  meta: 13,
  body: 16,
  time: 20,
  title: 24,
  section: 15,
} as const;

export const chrome = {
  tabbarH: 64,
  tabbarFloat: 10,
  appBarH: 52,
} as const;
