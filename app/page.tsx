import Link from "next/link"

import { SiteShell } from "@/app/_components/site-shell"
import { registryEntries } from "@/app/_registry/entries"

const GROUPS = [
  {
    key: "foundation",
    label: "Foundation",
    blurb: "The theme, fonts and window frame everything else is built on.",
  },
  {
    key: "controls",
    label: "Controls",
    blurb:
      "shadcn components, restyled one-to-one after their in-game counterparts.",
  },
  {
    key: "hud",
    label: "HUD",
    blurb:
      "FFXIV elements with no shadcn equivalent: hotbars, party list, cast bars and more.",
  },
] as const

export default function Home() {
  return (
    <SiteShell>
      <header className="flex flex-col gap-3">
        <h1 className="xiv-heading text-5xl text-xiv-gold">AllaganUI</h1>
        <p className="max-w-3xl text-base xiv-outline">
          A shadcn registry that recreates the Final Fantasy XIV interface in
          CSS and SVG, built on Vercel&apos;s UI SDK. Every item installs with
          the shadcn CLI and follows all eight in-game themes.
        </p>
        <pre className="max-w-3xl overflow-x-auto xiv-panel px-4 py-3 font-mono text-[0.8125rem] text-xiv-text-strong">
          npx shadcn@latest add @allagan/theme-allagan @allagan/window
          @allagan/button
        </pre>
      </header>
      {GROUPS.map((group) => {
        const entries = registryEntries.filter(
          (entry) => entry.group === group.key
        )
        if (entries.length === 0) return null
        return (
          <section key={group.key} className="flex flex-col gap-3">
            <div>
              <h2 className="xiv-heading text-2xl">{group.label}</h2>
              <p className="text-sm text-xiv-text-dim">{group.blurb}</p>
            </div>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
              {entries.map((entry) => (
                <li key={entry.name}>
                  <Link
                    href={`/components/${entry.name}`}
                    className="flex h-full flex-col gap-1 xiv-panel px-3.5 py-3 hover:brightness-115"
                  >
                    <span className="xiv-heading text-lg">{entry.title}</span>
                    <span className="line-clamp-3 text-[0.8125rem] xiv-outline">
                      {entry.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </SiteShell>
  )
}
