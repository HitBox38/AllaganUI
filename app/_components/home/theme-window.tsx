"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { CheckIcon, SwordIcon } from "lucide-react"
import { cn } from "cn"

import { Diamond } from "@/app/_components/home/ornament"
import { THEMES, useXivTheme, type XivTheme } from "@/app/_components/xiv-theme"
import { buttonVariants } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { Gauge } from "@/registry/allagan/ui/gauge"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import { Slider } from "@/registry/allagan/ui/slider"
import {
  Window,
  WindowCloseIcon,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* The chosen theme's share of the window, next to 1 for each of the others. */
const OPEN = 2.6
const TOTAL = THEMES.length - 1 + OPEN
/* The phone's bands, in rem: the title bar, then one row for each theme. */
const HEADER = 2.25
const ROW = 4

function slices(active: number) {
  return THEMES.map((_, index) => {
    const before = index + (index > active ? OPEN - 1 : 0)
    const size = index === active ? OPEN : 1
    return { start: (before / TOTAL) * 100, size: (size / TOTAL) * 100 }
  })
}

/* What each theme draws inside its part of the window. */
function Cell({ label, active }: { label: string; active: boolean }) {
  return (
    <div className="flex h-full items-center justify-between gap-3 px-3.5 lg:flex-col lg:items-stretch lg:justify-start lg:gap-5 lg:px-3 lg:pt-5 lg:pb-4">
      <p className="truncate xiv-heading text-lg lg:h-12 lg:text-[1.1875rem] lg:leading-6 lg:whitespace-normal">
        {label}
      </p>
      <p className="text-[0.9375rem] leading-5 xiv-outline max-lg:hidden">
        Hotbar
      </p>
      <div className="flex items-center gap-2 text-[0.875rem] xiv-outline max-lg:hidden">
        <Checkbox checked />
        Lock
      </div>
      <div className="flex items-center gap-2 text-[0.875rem] xiv-outline max-lg:hidden">
        <Checkbox checked={false} />
        Hide
      </div>
      <Slider value={[60]} aria-label="Size" className="max-lg:hidden" />
      <div className="flex gap-2 max-lg:hidden">
        <span className="size-10 overflow-hidden rounded-[0.3125rem] xiv-inset">
          <IconTile tone="steel" icon={<SwordIcon />} />
        </span>
        <span className="size-10 rounded-[0.3125rem] xiv-inset" />
      </div>
      <Gauge tone="hp" value={72} aria-label="HP" className="max-lg:hidden" />
      {active ? (
        <span className="flex h-8 shrink-0 items-center justify-center gap-1.5 text-[0.9375rem] xiv-outline max-lg:w-24 lg:mt-auto">
          <CheckIcon aria-hidden="true" className="size-4" />
          In use
        </span>
      ) : (
        <span
          className={cn(
            buttonVariants(),
            "h-8 shrink-0 max-lg:w-24 lg:mt-auto lg:w-full lg:min-w-0 lg:px-2"
          )}
        >
          Use
        </span>
      )}
    </div>
  )
}

/*
 * One window, cut into eight: every theme draws the same frame at full size and is clipped to its own
 * part, so the frame, title bar and rules run on through all of them. The drawings are pictures; the
 * radio buttons laid over them are the control.
 */
function ThemeWindow({ onChoose }: { onChoose?: () => void }) {
  const radioName = React.useId()
  const [value, choose] = useXivTheme()
  const active = Math.max(
    0,
    THEMES.findIndex((theme) => theme.value === value)
  )
  const parts = slices(active)

  /* The whole page cross-fades into the new theme, where the browser can and motion is welcome. */
  function pick(next: XivTheme) {
    const apply = () => {
      choose(next)
      onChoose?.()
    }
    if (
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      apply()
      return
    }
    document.startViewTransition(() => flushSync(apply))
  }

  return (
    <div>
      {/* The radio buttons already announce the choice. */}
      <p
        aria-hidden="true"
        className="mb-5 flex w-fit items-center gap-2.5 rounded-full border border-(--site-line) bg-(--site-raise) py-1.5 pr-4 pl-3.5 text-[0.9375rem] leading-6"
      >
        <Diamond className="text-(--site-heading)" />
        <span className="text-(--site-soft)">Theme in use</span>
        <span className="font-semibold">{THEMES[active].label}</span>
      </p>
      <fieldset className="relative h-[34.25rem] lg:h-[28rem]">
        <legend className="sr-only">In-game theme</legend>
        <div aria-hidden="true" inert data-ui="" className="absolute inset-0">
          {THEMES.map((theme, index) => {
            const first = index === 0
            const last = index === THEMES.length - 1
            const { start, size } = parts[index]
            const band = {
              "--start": `${start}%`,
              "--size": `${size}%`,
              "--top": `${HEADER + index * ROW}rem`,
              "--clip-x": `inset(-1rem ${last ? "-1rem" : `${100 - start - size}%`} -1rem ${first ? "-1rem" : `${start}%`})`,
              "--clip-y": `inset(${first ? "-1rem" : `${HEADER + index * ROW}rem`} -1rem ${last ? "-1rem" : `${(THEMES.length - 1 - index) * ROW}rem`} -1rem)`,
            } as React.CSSProperties
            return (
              <div
                key={theme.value}
                style={band}
                className="home-light absolute inset-0 [clip-path:var(--clip-y)] lg:[clip-path:var(--clip-x)]"
              >
                <div
                  className={cn("size-full", theme.mode === "dark" && "dark")}
                  data-xiv-theme={theme.value}
                >
                  <Window className="relative size-full animate-none!">
                    <div className="flex h-9 items-center px-2.5">
                      <WindowTitle>Theme Settings</WindowTitle>
                      <WindowCloseIcon />
                    </div>
                    <div className="-mt-1 xiv-rule" />
                    <div className="absolute inset-x-0 top-(--top) h-16 lg:top-9 lg:bottom-0 lg:left-(--start) lg:h-auto lg:w-(--size)">
                      <Cell label={theme.label} active={index === active} />
                    </div>
                  </Window>
                </div>
              </div>
            )
          })}
        </div>
        {THEMES.map((theme, index) => (
          <label
            key={theme.value}
            style={
              {
                "--start": `${parts[index].start}%`,
                "--size": `${parts[index].size}%`,
                "--top": `${HEADER + index * ROW}rem`,
              } as React.CSSProperties
            }
            className={cn(
              "absolute inset-x-0 top-(--top) h-16 cursor-pointer rounded-md outline-none has-checked:cursor-default has-checked:hover:bg-transparent has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-solid lg:inset-y-0 lg:right-auto lg:left-(--start) lg:h-auto lg:w-(--size)",
              theme.mode === "dark"
                ? "hover:bg-white/8 has-focus-visible:outline-[#f1d99a]"
                : "hover:bg-black/6 has-focus-visible:outline-[#1d5fd0]"
            )}
          >
            <input
              type="radio"
              name={radioName}
              value={theme.value}
              checked={index === active}
              onChange={() => pick(theme.value)}
              className="sr-only"
            />
            <span className="sr-only">{theme.label}</span>
          </label>
        ))}
      </fieldset>
    </div>
  )
}

export { ThemeWindow }
