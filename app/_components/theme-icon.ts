import type { XivTheme } from "@/app/_components/xiv-theme"

// The crystal needs stronger shadows on the three pale themes at 16px.
const COLORS: Record<XivTheme, [string, string, string, string, string]> = {
  dark: ["#53ffff", "#0071ae", "#fff5bb", "#f3c56f", "#bb7633"],
  light: ["#14b6d3", "#003e79", "#c48032", "#97431d", "#50270e"],
  "classic-ff": ["#a699ff", "#4c38d8", "#ffffff", "#b0e5ff", "#719bee"],
  "clear-blue": ["#5cb4ff", "#1845cf", "#fffbd8", "#e2cf99", "#c6904d"],
  "clear-white": ["#98aabd", "#384660", "#b97646", "#7b3a1c", "#502812"],
  "clear-green": ["#a6f56c", "#218456", "#fffbcb", "#ece2b8", "#baa050"],
  "clear-grey": ["#c1d4e6", "#526782", "#fff4cd", "#e6d7a6", "#b09052"],
  "clear-pink": ["#ff70b4", "#a21b66", "#c27b44", "#7a371a", "#512334"],
}

/* A favicon sits on a tile of the page's ground. Without `ground`, the crystal stands alone. */
export function themeIcon(theme: XivTheme, ground?: string) {
  const [glass, shadow, highlight, metal, rim] = COLORS[theme]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <defs>
      <linearGradient id="g" x2="0" y2="1">
        <stop stop-color="${highlight}"/>
        <stop offset=".5" stop-color="${metal}"/>
        <stop offset="1" stop-color="${rim}"/>
      </linearGradient>
      <linearGradient id="c" x2=".35" y2="1">
        <stop stop-color="#fff"/>
        <stop offset=".5" stop-color="${glass}"/>
        <stop offset="1" stop-color="${shadow}"/>
      </linearGradient>
    </defs>
    ${ground ? `<rect width="64" height="64" rx="13" fill="${ground}"/>` : ""}
    <path fill="url(#g)" d="M5 37Q10 22 42 16L45 19Q19 24 5 37"/>
    <path fill="url(#c)" d="M32 2 50 23 32 62 14 23Z"/>
    <path fill="#fff" d="M32 2 25 27 14 23Z"/>
    <path fill="${shadow}" d="M25 27 50 23 32 62Z"/>
    <path fill="${glass}" d="M25 27 35 25 32 62Z"/>
    <path fill="url(#g)" d="M16 20C-24 62 77 20 52 17L45 16C87 5 42 45 12 46C-3 47 0 31 16 20Z"/>
  </svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
