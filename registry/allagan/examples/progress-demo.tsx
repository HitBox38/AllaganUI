"use client"

import * as React from "react"
import { Apple, Wheat } from "lucide-react"

import { Button } from "@/registry/allagan/ui/button"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/registry/allagan/ui/progress"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const ITEMS: {
  name: string
  level: number
  tone: IconTone
  icon: typeof Apple
}[] = [
  { name: "Ruby Tomato", level: 15, tone: "fire", icon: Apple },
  { name: "Sunset Wheat", level: 11, tone: "earth", icon: Wheat },
  { name: "Straw", level: 12, tone: "gold", icon: Wheat },
]

/* The yield mark: a pile of five pale beads with gold edges. */
function YieldIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="size-4 shrink-0 fill-[#f8f2e2] stroke-[#a07a28] stroke-[0.8] drop-shadow-[0_0_1.5px_rgb(200_150_50/70%)]"
    >
      <circle cx="10.7" cy="2.6" r="1.8" />
      <circle cx="5.8" cy="5.3" r="2" />
      <circle cx="8.8" cy="8.1" r="2.2" />
      <circle cx="3.6" cy="11.6" r="3" />
      <circle cx="10.9" cy="12.6" r="2.8" />
    </svg>
  )
}

/*
 * At narrow widths the stage pans, and the browser scrolls a focused control
 * into view only when it is wholly hidden. Bring keyboard focus fully on
 * screen, inside the stage and the page.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (target instanceof HTMLElement && target.matches(":focus-visible")) {
    target.scrollIntoView({ block: "nearest", inline: "nearest" })
  }
}

export default function ProgressDemo() {
  const [open, setOpen] = React.useState(true)
  const closeButton = React.useRef<HTMLButtonElement>(null)
  const reopened = React.useRef(false)

  /* Reopening puts focus on the window's close button. */
  React.useEffect(() => {
    if (open && reopened.current) {
      reopened.current = false
      closeButton.current?.focus()
    }
  }, [open])

  if (!open) {
    /* Mounts only after the window closes, so focus lands here rather than on the page. */
    return (
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          setOpen(true)
        }}
      >
        Harvesting
      </Button>
    )
  }

  return (
    <Window className="w-[31rem] shrink-0" onFocusCapture={revealFocus}>
      <WindowHeader>
        <WindowTitle>Harvesting</WindowTitle>
        <WindowClose ref={closeButton} onClick={() => setOpen(false)} />
      </WindowHeader>
      <WindowContent className="gap-1.5 px-5 pt-1">
        {/* It reads as the screen shows it, "3 of 4", not as a percentage. */}
        <Progress
          value={3}
          max={4}
          getValueLabel={(value, { max }) =>
            value == null ? "Unknown" : `${value} of ${max}`
          }
          className="w-[14.375rem] has-data-[slot=progress-label]:gap-y-px has-data-[slot=progress-value]:gap-x-1"
        >
          <ProgressLabel className="leading-[0.875rem]">
            Integrity
          </ProgressLabel>
          <ProgressValue className="text-[0.8125rem] leading-3 tracking-[0.12em]">
            {(state) => (
              <>
                <span className="text-xiv-text">{state.value}</span>
                {/* Grey after the cream count, at full label strength so the maximum stays readable. */}
                <span className="text-xiv-label">/4</span>
              </>
            )}
          </ProgressValue>
        </Progress>
        <ul className="mt-0.5 flex flex-col gap-1">
          <li className="mb-1 flex h-[2.125rem] items-center gap-2">
            <span className="ml-[2.5px] size-[2.125rem] shrink-0 rounded-[5px] bg-[color-mix(in_oklab,var(--xiv-window-bottom),white_5%)] shadow-[inset_0_0_0_1px_rgb(255_255_255/7%),0_0_0_1px_rgb(0_0_0/35%)]" />
            <span
              aria-hidden="true"
              className="h-px w-[3.8125rem] bg-(--xiv-rule-dark)"
            />
            {/* Engraved into the floor: fill near the window colour, a light upper edge (#464746) and a dark lower edge (#181818), as sampled. The edges take the theme's etched-rule colours, so the pale themes get a soft tan deboss rather than a black one. */}
            <span className="xiv-wide text-[0.8125rem] text-[color-mix(in_oklab,var(--xiv-window-bottom),white_5%)] [text-shadow:-0.5px_1px_0_color-mix(in_oklab,var(--xiv-rule-dark),black_25%),0.5px_-1px_0_color-mix(in_oklab,var(--xiv-rule-light),white_6%),0_0_1px_color-mix(in_oklab,var(--xiv-rule-dark)_70%,transparent)]">
              Nothing
            </span>
          </li>
          {ITEMS.map((item) => (
            <li key={item.name} className="flex h-10 items-center">
              <span className="size-10 shrink-0 rounded-[5px] bg-[linear-gradient(to_bottom,#9a9a9a,#5a5a5a)] p-[3px] shadow-[0_0_0_1px_rgb(0_0_0/70%)]">
                <IconTile
                  tone={item.tone}
                  icon={item.icon}
                  className="rounded-[3px]"
                />
              </span>
              <div className="ml-1 flex w-[4.0625rem] shrink-0 flex-col items-center self-start">
                <span className="flex items-baseline gap-1 border-b border-(--xiv-rule-light) px-1 font-xiv-body text-xl leading-[1.375rem] font-light text-[color-mix(in_oklab,var(--xiv-label),var(--xiv-message)_40%)] xiv-outline">
                  {"100 "}
                  <span className="text-xs">%</span>
                </span>
                <span className="flex items-center gap-0.5 text-[0.8125rem] leading-[0.9375rem] text-[color-mix(in_oklab,var(--xiv-label),var(--xiv-message)_25%)] xiv-outline">
                  <YieldIcon />
                  100%
                  <svg
                    viewBox="0 0 8 6"
                    aria-hidden="true"
                    className="size-2.5 fill-[color-mix(in_oklab,var(--xiv-positive),#6f9a00_55%)]"
                  >
                    <path d="M4 0.5 7.5 5.5h-7z" />
                  </svg>
                </span>
              </div>
              <span
                aria-hidden="true"
                className="ml-0.5 h-9 w-px bg-xiv-label/60"
              />
              <div className="ml-1.5 flex flex-col leading-tight xiv-outline">
                <span className="text-[0.9375rem] text-xiv-message">
                  {item.name}
                </span>
                <span className="text-[0.8125rem] text-xiv-label">
                  Lv.{item.level}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </WindowContent>
    </Window>
  )
}
