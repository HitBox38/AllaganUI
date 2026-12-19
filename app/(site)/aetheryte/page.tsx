import type { Metadata } from "next"

import { Hero } from "@/app/_components/aetheryte/hero"
import { QuestComplete } from "@/app/_components/aetheryte/hud"
import { Install } from "@/app/_components/aetheryte/install"
import { SameCode } from "@/app/_components/aetheryte/same-code"
import { Themes } from "@/app/_components/aetheryte/themes"
import { WindowScene } from "@/app/_components/aetheryte/window-scene"
import { PageTransition } from "@/app/_components/page-transition"

/* The site's easter egg: unlisted, and kept out of search. The way in is the crystal in the footer (site-footer.tsx). */
export const metadata: Metadata = {
  title: "Aetheryte",
  robots: { index: false, follow: false },
}

/* `data-night` sets the site's ground to night (site.css). The scene runs up behind the bar. */
export default function Aetheryte() {
  return (
    <PageTransition>
      <main
        id="content"
        tabIndex={-1}
        data-night=""
        className="-mt-16 outline-none"
      >
        <Hero />
        <SameCode />
        <WindowScene />
        <Themes />
        <Install />
        <QuestComplete />
      </main>
    </PageTransition>
  )
}
