"use client"

import Image from "next/image"
import { usePathname } from "next/navigation"

import { themeIcon } from "@/app/_components/theme-icon"
import { useXivTheme, type XivTheme } from "@/app/_components/xiv-theme"

/* `--site-ground` for each theme, as in site.css. */
const GROUNDS: Record<XivTheme, string> = {
  dark: "#111a2b",
  light: "#eef2f7",
  "classic-ff": "#12005a",
  "clear-blue": "#0f1d3d",
  "clear-white": "#ebecf0",
  "clear-green": "#152a0d",
  "clear-grey": "#23262b",
  "clear-pink": "#fae8f4",
}

/* The browser's own bar matches the page's ground. React moves the tag to the head. */
function ThemeColor() {
  const [value] = useXivTheme()
  const night = usePathname() === "/aetheryte"
  return (
    <>
      <meta name="theme-color" content={night ? "#0a0e0c" : GROUNDS[value]} />
      <link
        rel="icon"
        type="image/svg+xml"
        sizes="any"
        href={themeIcon(value, GROUNDS[value])}
      />
    </>
  )
}

function SiteIcon() {
  const [value] = useXivTheme()
  return (
    <Image
      src={themeIcon(value, GROUNDS[value])}
      alt=""
      width={32}
      height={32}
      unoptimized
      className="size-7 shrink-0 sm:size-8"
    />
  )
}

export { SiteIcon, ThemeColor }
