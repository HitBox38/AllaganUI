import Link from "next/link"

import { registryEntries } from "@/app/_registry/entries"

const GROUPS = [
  { key: "foundation", label: "Foundation" },
  { key: "controls", label: "Controls" },
  { key: "hud", label: "HUD" },
] as const

function SiteNav({ current }: { current?: string }) {
  return (
    <nav aria-label="Components" className="flex flex-col gap-4">
      {GROUPS.map((group) => {
        const entries = registryEntries.filter(
          (entry) => entry.group === group.key
        )
        if (entries.length === 0) return null
        return (
          <div key={group.key} className="flex flex-col">
            <span className="px-2.5 pb-1 xiv-wide text-[0.625rem] text-xiv-text-strong xiv-outline">
              {group.label}
            </span>
            {entries.map((entry) => (
              <Link
                key={entry.name}
                href={`/components/${entry.name}`}
                aria-current={entry.name === current ? "page" : undefined}
                className="px-2.5 xiv-heading text-[0.9375rem] leading-6 hover:brightness-125 aria-[current=page]:xiv-selected aria-[current=page]:brightness-125"
              >
                {entry.title}
              </Link>
            ))}
          </div>
        )
      })}
    </nav>
  )
}

export { SiteNav }
