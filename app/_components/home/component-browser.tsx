"use client"

import * as React from "react"
import Link from "next/link"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { cn } from "cn"

import { CopyButton } from "@/app/_components/home/copy-button"
import { siteLink, stage } from "@/app/_components/site-link"
import { RegistryDemo } from "@/app/_registry/demos"

/* `size` is the demo's own width and height in px, so the stage can fit it. */
type BrowserItem = {
  name: string
  title: string
  source: string
  text: string
  size: [number, number]
}
type BrowserGroup = { label: string; items: BrowserItem[] }

/*
 * Scales a demo down to its stage and never up. Dividing two lengths needs the atan2 detour in CSS.
 * On a phone it stops at a readable size: the stage is then as tall as the demo and scrolls sideways.
 */
function fit([width, height]: BrowserItem["size"]) {
  return `max(var(--smallest), min(1, tan(atan2(100cqw - 4rem, ${width}px)), tan(atan2(100cqh - 4rem, ${height}px))))`
}

function ComponentBrowser({ groups }: { groups: BrowserGroup[] }) {
  return (
    <Tabs
      defaultValue={groups[0].items[0].name}
      orientation="vertical"
      className="grid gap-x-10 gap-y-8 xl:grid-cols-[21rem_minmax(0,1fr)]"
    >
      <TabsList
        aria-label="Component"
        className="flex flex-col gap-y-6 xl:gap-y-8"
      >
        {groups.map((group) => (
          <span
            key={group.label}
            className="flex flex-wrap gap-2 xl:flex-col xl:flex-nowrap xl:gap-1"
          >
            <span className="basis-full text-[0.9375rem] text-(--site-soft) xl:mb-2 xl:basis-auto xl:px-4">
              {group.label}
            </span>
            {group.items.map((item) => (
              <TabsTab
                key={item.name}
                value={item.name}
                className="flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-lg px-4 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--site-focus) focus-visible:outline-solid data-[selected]:bg-(--site-heading) data-[selected]:text-(--site-ground) max-xl:bg-(--site-raise) xl:min-h-12 xl:hover:bg-(--site-raise)"
              >
                <span className="font-xiv-serif text-[1.125rem] font-semibold">
                  {item.title}
                </span>
                <span className="truncate text-[0.9375rem] max-xl:hidden">
                  {item.source}
                </span>
              </TabsTab>
            ))}
          </span>
        ))}
      </TabsList>
      {groups.flatMap((group) =>
        group.items.map((item) => (
          <TabsPanel
            key={item.name}
            value={item.name}
            className="min-w-0 rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--site-focus) focus-visible:outline-solid"
          >
            <div
              className={cn(
                stage,
                "[container-type:size] h-[max(24rem,calc(var(--demo-h)*var(--smallest)+4rem))] [--smallest:0.72] sm:h-[34rem] sm:[--smallest:0.66] xl:h-[39rem]"
              )}
              style={
                {
                  "--demo-h": `${item.size[1]}px`,
                } as React.CSSProperties
              }
            >
              <div
                data-ui=""
                className="flex size-full [scrollbar-width:thin] overflow-x-auto overscroll-x-contain p-8"
              >
                <div
                  style={{ zoom: fit(item.size) }}
                  className="m-auto w-max shrink-0 motion-safe:animate-[xiv-window-open_160ms_ease-out]"
                >
                  <RegistryDemo name={item.name} />
                </div>
              </div>
            </div>
            <div className="mt-6 grid items-start gap-x-10 gap-y-5 md:grid-cols-[minmax(0,1fr)_auto]">
              <p className="max-w-[38rem] text-[1.0625rem] leading-7 text-pretty">
                {item.text}
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href={`/components/${item.name}`}
                  className={cn(siteLink, "font-medium underline")}
                >
                  <span>
                    Docs
                    <span className="max-sm:sr-only"> for {item.title}</span>
                  </span>
                </Link>
                <CopyButton
                  text={`npx shadcn@latest add @allagan/${item.name}`}
                  label="Copy install command"
                  className="h-10 min-w-[13.5rem] text-[0.9375rem]"
                />
              </div>
            </div>
          </TabsPanel>
        ))
      )}
    </Tabs>
  )
}

export { ComponentBrowser, type BrowserGroup }
