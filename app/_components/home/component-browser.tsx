"use client"

import * as React from "react"
import Link from "next/link"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { cn } from "cn"

import { CopyButton } from "@/app/_components/home/copy-button"
import { StageFrame } from "@/app/_components/home/ornament"
import { installCommand } from "@/app/_components/install-command"
import { siteHeading, siteLink } from "@/app/_components/site-link"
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
            role="presentation"
            className="flex flex-wrap gap-2 xl:flex-col xl:flex-nowrap xl:gap-1"
          >
            <span
              aria-hidden="true"
              className="basis-full text-[0.9375rem] leading-6 font-medium text-(--site-soft) xl:mb-2 xl:basis-auto xl:border-b xl:border-(--site-line) xl:px-4 xl:pb-2.5"
            >
              {group.label}
            </span>
            {group.items.map((item) => (
              <TabsTab
                key={item.name}
                value={item.name}
                className="flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-lg px-4 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--site-focus) focus-visible:outline-solid max-xl:bg-(--site-raise) max-xl:data-[selected]:bg-(--site-heading) max-xl:data-[selected]:text-(--site-ground) xl:min-h-12 xl:rounded-l-none xl:hover:bg-(--site-raise) xl:data-[selected]:bg-(--site-raise) xl:data-[selected]:text-(--site-heading) xl:data-[selected]:shadow-[inset_3px_0_0_var(--site-heading)]"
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
            <StageFrame>
              {/* The bar starts past the frame's cut corner. */}
              <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-(--site-raise) py-2.5 pr-3 pl-[calc(var(--cut)+0.75rem)] sm:pr-4">
                <p className="min-w-0 leading-6">
                  <span
                    className={cn(siteHeading, "text-[1.25rem] font-semibold")}
                  >
                    {item.title}
                  </span>
                  <span className="ml-3 inline-block text-[0.9375rem] text-(--site-soft)">
                    In game: {item.source}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Link
                    href={`/components/${item.name}`}
                    className={cn(
                      siteLink,
                      "text-[0.9375rem] font-medium underline"
                    )}
                  >
                    <span>
                      Docs<span className="sr-only"> for {item.title}</span>
                    </span>
                  </Link>
                  <CopyButton
                    text={installCommand([item.name])}
                    label="Copy install command"
                    className="h-10 min-w-[12.5rem] text-[0.9375rem]"
                  />
                </div>
              </div>
              <div
                className="site-stage-depth [container-type:size] h-[max(24rem,calc(var(--demo-h)*var(--smallest)+4rem))] bg-(--site-stage) [--smallest:0.72] sm:h-[34rem] sm:[--smallest:0.66] xl:h-[39rem]"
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
            </StageFrame>
            <p className="mt-5 max-w-[42rem] text-[1.0625rem] leading-7 text-pretty">
              {item.text}
            </p>
          </TabsPanel>
        ))
      )}
    </Tabs>
  )
}

export { ComponentBrowser, type BrowserGroup }
