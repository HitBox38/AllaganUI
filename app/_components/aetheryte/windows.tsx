"use client"

import * as React from "react"
import Link from "next/link"
import { cn } from "cn"

import { pageLink } from "@/app/_components/aetheryte/page-link"
import { RegistryDemo } from "@/app/_registry/demos"
import { Tabs, TabsList, TabsTrigger } from "@/registry/allagan/ui/tabs"

/* Each demo at a size that fits beside the list; `zoom` scales the game's fixed window widths. */
const WINDOWS = [
  {
    name: "item-tooltip",
    label: "Item Comparison",
    size: "[zoom:0.8] xl:[zoom:0.9] 2xl:[zoom:1]",
  },
  { name: "inventory", label: "Inventory", size: "[zoom:0.9] lg:[zoom:1.1]" },
  {
    name: "duty-finder",
    label: "Duty Finder",
    size: "[zoom:0.75] xl:[zoom:0.84]",
  },
  { name: "talk-window", label: "Retainer", size: "lg:[zoom:1.15]" },
  {
    name: "character-window",
    label: "Character",
    size: "[zoom:0.8] xl:[zoom:0.9] 2xl:[zoom:1]",
  },
  {
    name: "market-board",
    label: "Market Board",
    size: "[zoom:0.8] lg:[zoom:0.9] xl:[zoom:1] 2xl:[zoom:1.1]",
  },
] as const

type WindowName = (typeof WINDOWS)[number]["name"]

/* The list opens one window at a time, as the main menu does in the game. */
function WindowViewer() {
  const [name, setName] = React.useState<WindowName>("item-tooltip")
  const current = WINDOWS.find((item) => item.name === name) ?? WINDOWS[0]
  return (
    <div className="mt-8 grid gap-x-10 gap-y-8 lg:min-h-[38rem] lg:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="flex flex-col items-start gap-5">
        <Tabs
          value={name}
          onValueChange={(next) => setName(next as WindowName)}
          orientation="vertical"
          className="w-full"
        >
          <TabsList
            variant="line"
            aria-label="Window"
            className="grid w-full grid-cols-2 gap-0 shadow-none sm:grid-cols-3 lg:grid-cols-1"
          >
            {WINDOWS.map((item) => (
              <TabsTrigger
                key={item.name}
                value={item.name}
                className="h-11 cursor-pointer justify-start px-3! font-xiv-serif text-[1.0625rem] text-white! xiv-hud-outline hover:bg-white/10 data-[selected]:bg-black/45 sm:text-[1.1875rem]"
              >
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Link
          href={`/components/${current.name}`}
          className={cn(
            pageLink,
            "px-3 text-[1.0625rem] text-white underline decoration-white/60 xiv-hud-outline"
          )}
        >
          Open the {current.label} docs
        </Link>
      </div>
      <div
        data-ui=""
        role="region"
        aria-label={`${current.label} window`}
        tabIndex={0}
        className="-mx-4 flex min-h-[26rem] [scrollbar-width:thin] items-center overflow-x-auto overscroll-x-contain px-4 py-6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#f1d99a] focus-visible:outline-solid sm:-mx-6 sm:px-6 lg:mx-0 lg:items-start lg:overflow-visible lg:p-0"
      >
        <div
          key={current.name}
          className={cn(
            "w-max shrink-0 motion-safe:animate-[xiv-window-open_160ms_ease-out]",
            current.size
          )}
        >
          <RegistryDemo name={current.name} />
        </div>
      </div>
    </div>
  )
}

export { WindowViewer }
