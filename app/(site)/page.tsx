import type { Metadata } from "next"

import { Hero } from "@/app/_components/home/hero"
import {
  Components,
  Install,
  SameCode,
  Themes,
} from "@/app/_components/home/sections"
import { PageTransition } from "@/app/_components/page-transition"
import { registryEntries } from "@/app/_registry/entries"

export const metadata: Metadata = {
  title: { absolute: "AllaganUI: the Final Fantasy XIV interface for shadcn" },
  description: `${registryEntries.length} React components that recreate Final Fantasy XIV’s interface, in all eight in-game themes. Install them with the shadcn CLI.`,
}

export default function Home() {
  return (
    <PageTransition>
      <main id="content" tabIndex={-1} className="outline-none">
        <Hero />
        <Components />
        <SameCode />
        <Themes />
        <Install />
      </main>
    </PageTransition>
  )
}
