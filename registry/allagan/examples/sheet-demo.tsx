"use client"

import * as React from "react"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/allagan/ui/sheet"

/*
 * The marker FFXIV puts beside the gear set in use: a pale ϵ with a gold glow.
 * It sits left of the selection band, on the window floor, so a dark brown
 * edge keeps it readable on the pale themes too.
 */
function EquippedMarker() {
  const glyph = (
    <>
      <path d="M12.6 3.3A5.4 5.4 0 1 0 12.6 12.7" />
      <path d="M6 8h6" />
    </>
  )
  return (
    <svg
      viewBox="0 0 16 16"
      aria-label="Equipped"
      role="img"
      className="size-4 shrink-0 fill-none drop-shadow-[0_0_1.5px_#e3a52a] [stroke-linecap:round]"
    >
      <g stroke="#5a3a10" strokeWidth="3.8">
        {glyph}
      </g>
      <g stroke="#fff3dc" strokeWidth="2.3">
        {glyph}
      </g>
    </svg>
  )
}

/* The item level mark: a heavy six-armed star, 0.8x as wide as the "12" after it. */
function ItemLevelMark() {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-label="Item level"
      role="img"
      className="size-3.5 shrink-0 fill-none stroke-current [stroke-linecap:round]"
    >
      <path d="M6 1.4v9.2M2 3.7l8 4.6M2 8.3l8-4.6" strokeWidth="2.5" />
    </svg>
  )
}

/* The Gladiator class mark: two crossed long swords, hilts down. */
function CrossedSwords() {
  const blades = "M17 2.5 3.5 16M3 2.5 16.5 16"
  const guards = "M3.4 12.6 7 16.2M13 16.2 16.6 12.6"
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="size-5 shrink-0 fill-none [stroke-linecap:round]"
    >
      <path d={blades + guards} stroke="#241a0c" strokeWidth="3" />
      <path d={blades} stroke="#d8c48e" strokeWidth="1.5" />
      <path d={guards} stroke="#b79a58" strokeWidth="1.6" />
    </svg>
  )
}

/*
 * Stand-in for the 3D portrait, the same dark scene in every theme (#2c2c2c at
 * the top to #3e3e3e at the bottom in the reference): a head-and-shoulders bust, lit from the upper
 * left and fading into the dark backdrop, under a soft spotlight.
 */
function PortraitBust() {
  const id = React.useId()
  return (
    <svg
      viewBox="0 26 60 74"
      aria-hidden="true"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-x-0 bottom-0 h-[76%] w-full"
    >
      <defs>
        <radialGradient id={`${id}-shade`} cx="0.4" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#9a9a9a" />
          <stop offset="0.45" stopColor="#5e5e5e" />
          <stop offset="1" stopColor="#262626" />
        </radialGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.55" />
        </linearGradient>
        <mask id={`${id}-mask`}>
          <rect x="0" y="26" width="60" height="74" fill={`url(#${id}-fade)`} />
        </mask>
      </defs>
      <path
        d="M30 30c6.6 0 11 5.2 11 12.4 0 5.6-2.6 10.6-6.4 13v4.4c0 1.4.9 2.6 2.2 3.1l9.8 3.6c4.8 1.8 8 6.4 8.4 11.5L56 100H4l1-22c.4-5.1 3.6-9.7 8.4-11.5l9.8-3.6c1.3-.5 2.2-1.7 2.2-3.1v-4.4C21.6 53 19 48 19 42.4 19 35.2 23.4 30 30 30Z"
        fill={`url(#${id}-shade)`}
        stroke="rgb(255 255 255 / 16%)"
        strokeWidth="0.4"
        mask={`url(#${id}-mask)`}
      />
    </svg>
  )
}

export default function SheetDemo() {
  const [note, post, revision] = useStageNote()

  return (
    <div className="flex flex-col items-center">
      {/* A note posted from inside the window ends with it: opening or closing Portraits clears it. */}
      <Sheet onOpenChange={() => post("")}>
        <SheetTrigger render={<Button />}>Portraits</SheetTrigger>
        <SheetContent
          side="left"
          className="gap-0 pb-0 data-[side=left]:sm:max-w-[43rem]"
        >
          <SheetHeader>
            <SheetTitle>Portraits</SheetTitle>
          </SheetHeader>
          {/* Side by side from md up; on a phone the preview drops under the list and the body scrolls. */}
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain md:flex-row">
            <ul
              aria-label="Gear sets"
              className="flex w-full shrink-0 flex-col py-2 pr-4 pl-[1.375rem] md:w-[25.75rem]"
            >
              <li className="flex items-center">
                <EquippedMarker />
                <span
                  aria-current="true"
                  className="flex h-[1.4375rem] min-w-0 flex-1 items-center rounded-[0.25rem] bg-xiv-select pr-2 pl-3.5 text-[0.9375rem] text-xiv-selected-text xiv-outline forced-colors:outline-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid"
                >
                  <span className="w-2.5 shrink-0 text-center text-[1.375rem] leading-none font-light">
                    1
                  </span>
                  <span className="ml-1.5 shrink-0">
                    <CrossedSwords />
                  </span>
                  <span className="ml-2 min-w-0 flex-1 truncate md:w-[10.1875rem] md:flex-none">
                    Gladiator
                  </span>
                  <span className="flex shrink-0 items-center">
                    <ItemLevelMark />
                    12
                  </span>
                </span>
              </li>
            </ul>
            <div
              aria-hidden="true"
              className="mx-2 xiv-rule shrink-0 md:hidden"
            />
            {/* The pane divider stands up from the floor: a lit edge, then a deep groove (#4d4c4c, #434343, #2a2a2a,
              #161616 across it in the reference, 4px at its 1.24x scale). The groove darkens the rule's dark stop by
              how dark the rule already is: L × (1 − 0.6323 × (1 − L)²), the same 35% as before on Dark (#0f0f0f),
              but only 2.4% on Light (#d2b38e beside the title rule's #d9b993; it was #796650). */}
            <div
              aria-hidden="true"
              className="w-[3px] shrink-0 self-stretch bg-[linear-gradient(to_right,var(--xiv-rule-light)_1px,color-mix(in_oklab,var(--xiv-rule-light),var(--xiv-rule-dark))_1px_2px,oklch(from_var(--xiv-rule-dark)_calc(l*(1_-_0.6323*(1_-_l)*(1_-_l)))_calc(c*(1_-_0.6323*(1_-_l)*(1_-_l)))_h)_2px)] max-md:hidden"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-2 px-[1.125rem] pt-2 pb-2.5">
              {/* The pill is 0.87 of the gear-set row's height (27 of 31px in the reference), centred on it.
                In game it opens the portrait editor; the example leaves Portraits open on the gear set and says so. */}
              <Button
                className="mt-[0.09375rem] h-5 w-full shrink-0"
                onClick={() =>
                  post("Opens the portrait editor. Not part of this example.")
                }
              >
                Edit
              </Button>
              {/* The preview sits in a recess: an inset edge and a soft inner shadow, so the dark scene reads as set into
                the pale floors of the light themes too. */}
              <div
                role="img"
                aria-label="Portrait preview"
                className="relative min-h-72 flex-1 overflow-hidden rounded-[0.25rem] bg-[radial-gradient(ellipse_45%_32%_at_50%_52%,rgb(255_255_255/10%),transparent),linear-gradient(to_bottom,#2b2b2b,#2e2e2e_55%,#3a3a3a)] shadow-[inset_0_1px_4px_rgb(0_0_0/55%)] ring-1 ring-(--xiv-inset-edge)"
              >
                <PortraitBust />
              </div>
            </div>
          </div>
          {/* Portraits is modal, so the page behind it is inert: the note sits in the window, under the panes, only
            after Edit, where it is seen and announced. */}
          <StageNote revision={revision} className="mx-[1.375rem] mb-2">
            {note}
          </StageNote>
        </SheetContent>
      </Sheet>
    </div>
  )
}
