"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/registry/allagan/ui/radio-group"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/allagan/ui/tabs"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* Each layout's glyph: the hotbar's 12 slots drawn as rows or columns of bars. */
const LAYOUTS = [
  { value: "12x1", bars: 1, horizontal: true, length: 30 },
  { value: "6x2", bars: 2, horizontal: true, length: 22 },
  { value: "4x3", bars: 3, horizontal: true, length: 18 },
  { value: "3x4", bars: 3, horizontal: false, length: 18 },
  { value: "2x6", bars: 2, horizontal: false, length: 26 },
  { value: "1x12", bars: 1, horizontal: false, length: 36 },
]

const HOTBARS = [
  { name: "Pet Hotbar", shown: true, layout: "12x1" },
  { name: "Hotbar 1", shown: true, layout: "12x1" },
  { name: "Hotbar 2", shown: true, layout: "12x1" },
  { name: "Hotbar 3", shown: false, layout: "12x1" },
  { name: "Hotbar 4", shown: false, layout: "12x1" },
  { name: "Hotbar 5", shown: false, layout: "12x1" },
  { name: "Hotbar 6", shown: false, layout: "12x1" },
  { name: "Hotbar 7", shown: false, layout: "1x12" },
]

function LayoutGlyph({
  bars,
  horizontal,
  length,
}: {
  bars: number
  horizontal: boolean
  length: number
}) {
  const thickness = 2.5
  const span = bars * thickness + (bars - 1)
  const width = horizontal ? length : span
  const height = horizontal ? span : length
  return (
    <svg
      aria-hidden="true"
      width={width + 1}
      height={height + 1}
      viewBox={`-0.5 -0.5 ${width + 1} ${height + 1}`}
    >
      {Array.from({ length: bars }, (_, i) => {
        const offset = i * (thickness + 1)
        return (
          <rect
            key={i}
            x={horizontal ? 0 : offset}
            y={horizontal ? offset : 0}
            width={horizontal ? length : thickness}
            height={horizontal ? thickness : length}
            fill="#8ec5e6"
            stroke="#10283a"
            strokeWidth="0.6"
          />
        )
      })}
    </svg>
  )
}

export default function RadioGroupDemo() {
  /* Close hides the window and focus moves to the main-menu entry that opens it again;
     reopening moves focus back into the window. */
  const [open, setOpen] = useState(true)
  const reopened = useRef(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])

  if (!open)
    return (
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          setOpen(true)
        }}
      >
        Character Configuration
      </Button>
    )
  return (
    <Window
      className="w-[40rem] shrink-0"
      // At narrow widths the stage pans: keep whatever takes focus in view.
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target))
          event.target.scrollIntoView({ block: "nearest", inline: "nearest" })
      }}
    >
      <WindowHeader>
        <WindowTitle>Character Configuration</WindowTitle>
        <WindowClose ref={closeRef} onClick={() => setOpen(false)} />
      </WindowHeader>
      <WindowContent className="gap-0 pt-1 pb-4">
        {/* The layout grid sits on the Display tab of the hotbar settings, below the display checkboxes. */}
        <Tabs defaultValue="display">
          <TabsList aria-label="Hotbar settings">
            <TabsTrigger value="display">Display</TabsTrigger>
            <TabsTrigger value="sharing">Sharing</TabsTrigger>
            <TabsTrigger value="cross">Cross</TabsTrigger>
            <TabsTrigger value="custom">Custom</TabsTrigger>
          </TabsList>
          {/* keepMounted: the boxes and layouts keep what was changed when you switch pages and come back. */}
          <TabsContent
            value="display"
            keepMounted
            className="flex flex-col pt-2"
          >
            <div className="grid grid-cols-[16rem_auto]">
              <span />
              {/* The tray is the window floor pressed in a little (the reference: #2c2b2c on #313031),
                  so it stays the theme's own colour on the pale themes. Its labels take the list ink,
                  a shade brighter than the row labels as in the reference (#ded2b8 against #d1c6ae),
                  which keeps them 6:1 or better on the tray in every theme. The tall 1x12 bar starts
                  4.5px below the tray's top edge (the reference: 5px of a 63px tray, 4px at our
                  scale), and the rows below keep their place. */}
              <div className="grid w-fit grid-cols-[repeat(6,2.625rem)] items-stretch justify-items-center rounded-[0.5rem] bg-[color-mix(in_oklab,var(--xiv-window-bottom),black_6%)] px-1 pt-1 pb-0.5 shadow-[inset_0_2px_2px_rgb(0_0_0/28%),inset_1px_0_0_rgb(0_0_0/30%),0_1px_0_rgb(255_255_255/6%)]">
                {LAYOUTS.map(({ value, ...glyph }) => (
                  <div
                    key={value}
                    className="-mb-px flex flex-col items-center"
                  >
                    <span className="flex flex-1 items-center">
                      <LayoutGlyph {...glyph} />
                    </span>
                    <span className="text-[0.875rem] leading-none text-xiv-menu-text xiv-outline">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            {HOTBARS.map((hotbar) => (
              <div
                key={hotbar.name}
                className="grid h-[1.525rem] grid-cols-[16rem_auto] items-center"
              >
                <label className="flex items-center gap-2.5 pl-5 text-[0.9375rem] xiv-outline">
                  <Checkbox defaultChecked={hotbar.shown} />
                  {hotbar.name}
                </label>
                <RadioGroup
                  defaultValue={hotbar.layout}
                  aria-label={`${hotbar.name} layout`}
                  className="grid-flow-col grid-cols-[repeat(6,2.625rem)] justify-items-center gap-0 px-1"
                >
                  {LAYOUTS.map(({ value }) => (
                    <RadioGroupItem
                      key={value}
                      value={value}
                      aria-label={value}
                    />
                  ))}
                </RadioGroup>
              </div>
            ))}
          </TabsContent>
          {/* These pages aren't in the reference, so they hold no made-up settings, only a line that
              says so; the panel takes focus with its ring and that line as its content. */}
          {["sharing", "cross", "custom"].map((page) => (
            <TabsContent
              key={page}
              value={page}
              className="min-h-[14rem] pt-2 pl-5"
            >
              <p className="text-[0.9375rem] leading-[1.4rem] text-xiv-label xiv-outline">
                This page isn&apos;t part of this example.
              </p>
            </TabsContent>
          ))}
        </Tabs>
      </WindowContent>
    </Window>
  )
}
