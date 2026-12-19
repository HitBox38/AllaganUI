import { SiteFooter } from "@/app/_components/site-footer"
import { SiteHeader } from "@/app/_components/site-header"
import { ThemeColor } from "@/app/_components/theme-color"

import "./site.css"

/* One bar, one footer and one ground for every page. They stay in place while the page between them changes. */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="site touch-manipulation font-xiv-body [-webkit-tap-highlight-color:transparent]">
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-16 rounded-full bg-(--site-ink) px-4 py-2 text-base text-(--site-ground) outline-none focus-visible:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--site-focus) focus-visible:outline-solid"
      >
        Skip to content
      </a>
      <SiteHeader />
      {children}
      <SiteFooter />
      <ThemeColor />
    </div>
  )
}
