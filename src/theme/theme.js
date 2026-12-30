/**
 * EatProtein Centralized Website Theme Configuration
 * --------------------------------------------------
 * Edit this file to change the color theme, brand logo, or favicon
 * for the entire website in one place.
 *
 * All Tailwind `theme-*` / `protein-*` utility classes and global CSS
 * variables automatically sync with the values defined here via `applyTheme()`.
 */

export const ACTIVE_THEME = {
  name: "EatProtein brand kit: Deep Teal, Orange, Lime & Cream (Poppins)",

  brand: {
    name: "EatProtein",
    tagline: "You are what you eat",
    logo: "/assets/aistudio/icon1_4cdb8f33.png",
    favicon: "/favicon1-180.png",
  },

  colors: {
    // Primary Brand — Deep Teal Green
    primary: "#036B66",
    primaryHover: "#025A56",
    primaryDark: "#024C48",
    primaryDeep: "#03322F",
    primaryBright: "#0BB3A4",

    // Primary CTA & Protein Emphasis — Protein Orange
    accent: "#FD5225",
    accentHover: "#E4461C",
    accentGold: "#FC8722",
    accentSoft: "#FFE6DA",
    accentBorder: "#FFC7B2",

    // Success / Nutrition Intelligence — Fresh Lime Green
    sparkle: "#A2D106",
    sparkleSoft: "#E3F2EF",
    sparkleBorder: "#C3E2DC",

    // Surfaces & Borders (Warm Cream & White)
    background: "#FFFFFF",
    surface: "#FBF7EF",
    surfaceAlt: "#E3F2EF",
    surfaceWarm: "#FBF7EF",
    border: "#E8E1D3",
    borderStrong: "#7DB5AF",

    // Typography — Deep Charcoal
    text: "#121817",
    textMuted: "#4A5654",

    // Footer & Dark Overlays
    footerBg: "#025450", // logo teal #036B66, a little darker
    footerText: "#E6F4F2",

    // Selection & Scrollbar
    selectionBg: "#E3F2EF",
    selectionText: "#121817",
    scrollbarThumb: "#70A8A3",
    scrollbarTrack: "#FBF7EF",
  },
};

function hexToRgbTriplet(hex) {
  if (typeof hex !== "string") return "0 0 0";
  const cleaned = hex.replace("#", "").trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : cleaned;

  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return "0 0 0";

  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r} ${g} ${b}`;
}

const CSS_VAR_MAP = {
  primary: "--theme-primary",
  primaryHover: "--theme-primary-hover",
  primaryDark: "--theme-primary-dark",
  primaryDeep: "--theme-primary-deep",
  primaryBright: "--theme-primary-bright",
  accent: "--theme-accent",
  accentHover: "--theme-accent-hover",
  accentGold: "--theme-accent-gold",
  accentSoft: "--theme-accent-soft",
  accentBorder: "--theme-accent-border",
  sparkle: "--theme-sparkle",
  sparkleSoft: "--theme-sparkle-soft",
  sparkleBorder: "--theme-sparkle-border",
  background: "--theme-background",
  surface: "--theme-surface",
  surfaceAlt: "--theme-surface-alt",
  surfaceWarm: "--theme-surface-warm",
  border: "--theme-border",
  borderStrong: "--theme-border-strong",
  text: "--theme-text",
  textMuted: "--theme-text-muted",
  footerBg: "--theme-footer-bg",
  footerText: "--theme-footer-text",
  selectionBg: "--theme-selection-bg",
  selectionText: "--theme-selection-text",
  scrollbarThumb: "--theme-scrollbar-thumb",
  scrollbarTrack: "--theme-scrollbar-track",
};

const EP_CSS_VAR_MAP = {
  primary: "--ep-teal",
  accent: "--ep-orange",
  sparkle: "--ep-lime",
  surface: "--ep-cream",
  background: "--ep-white",
  text: "--ep-text",
};

/**
 * Applies the theme tokens to :root CSS custom properties and updates
 * browser metadata (theme-color, favicon, apple-touch-icon).
 */
export function applyTheme(theme = ACTIVE_THEME) {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  const { colors = {}, brand = {} } = theme;

  Object.entries(CSS_VAR_MAP).forEach(([key, cssVar]) => {
    const hex = colors[key];
    if (!hex) return;
    root.style.setProperty(cssVar, hexToRgbTriplet(hex));
    root.style.setProperty(`${cssVar}-hex`, hex);
  });

  Object.entries(EP_CSS_VAR_MAP).forEach(([key, epVar]) => {
    const hex = colors[key];
    if (hex) {
      root.style.setProperty(epVar, hex);
    }
  });

  if (colors.primary) {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", colors.primary);
    }
  }

  if (brand.favicon) {
    const iconLink = document.querySelector('link[rel="icon"]');
    if (iconLink) {
      iconLink.setAttribute("href", brand.favicon);
    }
    const appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
    if (appleIcon) {
      appleIcon.setAttribute("href", brand.favicon);
    }
  }
}

export default ACTIVE_THEME;
