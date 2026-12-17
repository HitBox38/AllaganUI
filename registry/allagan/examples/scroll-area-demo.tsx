"use client"

import { useEffect, useRef, useState } from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { ScrollArea } from "@/registry/allagan/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/allagan/ui/select"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/*
 * The HUD Layout element names. Hotbar 1 to 10 are the reference's open list;
 * the rest are the names the layout editor labels its boxes with in the HUD
 * Layout shots (no reference for their order in this list). Duty Gauge is
 * labelled in hud-layout/grok-hud-layout-editor-01 (the Black Mage HUD) and
 * grok-hud-layout-controller-03; Death Gauge and Soul Gauge (the Reaper's) in
 * ui-themes/grok-ui-themes-classic-ff-layout-03 and grok-hud-layout-grid-06;
 * New Game+ Guide in classic-ff-layout-03 and grok-hud-layout-labeled-05.
 */
const ELEMENTS = [
  ...Array.from({ length: 10 }, (_, index) => `Hotbar ${index + 1}`),
  "Cross Hotbar",
  "Pet Hotbar",
  "Duty Action",
  "Parameter Bar",
  "Limit Gauge",
  "Progress Bar",
  "Status Info (Enhancements)",
  "Status Info (Enfeeblements)",
  "Status Info (Other)",
  "Duty Gauge",
  "Death Gauge",
  "Soul Gauge",
  "Party List",
  "Alliance List 1",
  "Alliance List 2",
  "Enemy List",
  "Target Info (HP)",
  "Target Info (Status)",
  "Target Info (Progress Bar)",
  "Focus Target Bar",
  "Duty List",
  "Minimap",
  "Main Menu",
  "Inventory Grid",
  "Experience Bar",
  "Gil",
  "Server Info",
  "Scenario Guide",
  "New Game+ Guide",
  "Notices",
  "Status Info (Conditional Enhancements)",
].map((label) => ({
  value: label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, ""),
  label,
}))

/*
 * The three categories the layout editor can show or hide on its screen. The
 * screen with the element boxes isn't part of this example, so a change is
 * reported in a note.
 */
const CATEGORIES = ["System", "Hotbars", "Duty"] as const
type Category = (typeof CATEGORIES)[number]

/*
 * The layout number buttons, in the theme's button colours: glossy, with a lit
 * upper half that breaks at 48% into a darker lower half rising toward the
 * bottom. In Dark these come to the reference's #686669 > #4a484b | #383639 >
 * #4b4d4a, with cream numerals (#efe1c6) 1.3x as wide as they are tall.
 *
 * Every colour comes from the active theme's tokens, so a named theme looks
 * the same whatever the root's light or dark class says. The numerals mix the
 * button text with the selected text (cream in Dark, dark brown on the pale
 * themes, 3.4:1 or better across every face, rest and hover; they are large
 * text). The chosen layout takes the theme's selection colour, lit toward a
 * warm gold with the theme's selected text. The reference lights it to
 * #b4a681 > #7d7159 | #5d5644 > #7f7359 with cream numerals, which reads
 * 1.8:1 on the upper half. So the light it mixes in is keyed to the
 * numeral's lightness: near-white for the pale themes' dark numerals, a
 * dim gold under the dark themes' cream ones (Dark tops out at #83744d).
 * That keeps 3.15:1 or better at the brightest stop in all eight themes. A
 * pressed button doesn't brighten on hover.
 */
const layoutButton =
  "grid h-7 flex-1 place-items-center rounded-[0.375rem] border border-(--xiv-button-edge) font-xiv-wide text-[1.625rem] leading-none text-(--layout-ink) shadow-[inset_0_1px_0_rgb(255_255_255/22%),0_1px_2px_rgb(0_0_0/55%)] outline-none [text-shadow:1px_1px_1px_var(--xiv-outline)] hover:brightness-110 aria-pressed:hover:brightness-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:text-[ButtonText] forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText]"

const layoutFace =
  "[--layout-ink:color-mix(in_srgb,var(--xiv-button-text),var(--xiv-selected-text)_60%)] bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--xiv-button-top),white_12%),color-mix(in_srgb,var(--xiv-button-top),var(--xiv-button-bottom)_45%)_48%,var(--xiv-button-bottom)_50%,color-mix(in_srgb,var(--xiv-button-bottom),white_7%))]"

const layoutFaceCurrent =
  "[--layout-ink:var(--xiv-selected-text)] [--layout-lift:oklch(from_var(--xiv-selected-text)_calc(1.136_-_l*0.517)_0.08_95)] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-select),var(--layout-lift)_56%),color-mix(in_oklab,var(--xiv-select),var(--layout-lift)_20%)_48%,var(--xiv-select)_50%,color-mix(in_oklab,var(--xiv-select),var(--layout-lift)_20%))]"

/*
 * The heavy numerals: a stroke in the numeral colour thickens the light
 * numerals of the dark themes, as in the reference. Its opacity follows the
 * numeral's lightness, so the dark numerals of the pale themes keep their
 * natural weight and stay crisp.
 * In forced colors the numeral skips the browser's text backplate, which would
 * cut through the button's edge and hide the numeral on the Highlight fill of
 * the current layout. It still takes the button's forced text colour.
 */
const numeralStroke = {
  WebkitTextStroke:
    "0.6px oklch(from var(--layout-ink) l c h / clamp(0, (l - 0.6) * 6, 1))",
} as const

/*
 * The settings cog: a solid eight-toothed silver gear (#b5b7b6 in the
 * reference) with a dark hub, filling 0.8 of its disc. The disc is 0.9 of a
 * layout button's height (36 of 40px in the reference).
 */
function GearGlyph() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5">
      <g fill="currentColor">
        <circle cx="10" cy="10" r="6.6" />
        {Array.from({ length: 8 }, (_, index) => (
          <rect
            key={index}
            x="8.3"
            y="0.6"
            width="3.4"
            height="4.6"
            rx="0.6"
            transform={`rotate(${index * 45} 10 10)`}
          />
        ))}
      </g>
      <circle cx="10" cy="10" r="2.9" fill="var(--xiv-button-bottom)" />
      <circle
        cx="10"
        cy="10"
        r="1.9"
        fill="color-mix(in srgb, var(--xiv-button-bottom), black 25%)"
      />
    </svg>
  )
}

const gearButton =
  "grid size-[1.5625rem] shrink-0 place-items-center rounded-full border border-(--xiv-button-edge) bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklab,var(--xiv-button-top),white_22%),var(--xiv-button-bottom))] text-[color-mix(in_srgb,var(--xiv-button-text),var(--xiv-button-bottom)_32%)] shadow-[inset_0_1px_0_rgb(255_255_255/25%)] outline-none hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"

export default function ScrollAreaDemo() {
  /* Close hides the window; the button opens it again. */
  const [open, setOpen] = useState(true)
  const [layout, setLayout] = useState("3")
  const [shown, setShown] = useState<Record<Category, boolean>>({
    System: true,
    Hotbars: true,
    Duty: false,
  })
  const [note, post, revision] = useStageNote()
  const closeRef = useRef<HTMLButtonElement>(null)
  const reopened = useRef(false)

  /* Reopening moves focus back into the window, to its close button. */
  useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])

  return (
    <div className="flex w-full max-w-[36rem] flex-col items-center">
      {open ? (
        /* 36rem wide, as in the reference; on a narrow stage the window narrows to fit
           and its rows share the width, so the element field stays whole on screen. */
        <div className="flex min-h-[34rem] w-full items-start pt-4">
          <Window className="w-full">
            <WindowHeader>
              <WindowTitle>HUD Layout</WindowTitle>
              <WindowClose
                ref={closeRef}
                onClick={() => {
                  post("")
                  setOpen(false)
                }}
              />
            </WindowHeader>
            <WindowContent className="gap-3 px-4 pb-14">
              <div className="flex items-center gap-[1.125rem]">
                <div
                  role="group"
                  aria-label="HUD layout"
                  className="flex flex-1 items-center gap-[1.125rem]"
                >
                  {["1", "2", "3", "4"].map((slot) => (
                    <ButtonPrimitive
                      key={slot}
                      aria-label={`Layout ${slot}`}
                      aria-pressed={layout === slot}
                      onClick={() => {
                        /* A note is about the layout it was posted in: switching layouts clears it. */
                        if (slot !== layout) post("")
                        setLayout(slot)
                      }}
                      className={`${layoutButton} ${layout === slot ? layoutFaceCurrent : layoutFace}`}
                    >
                      <span
                        className="inline-block scale-x-[1.4] forced-colors:[forced-color-adjust:none] forced-colors:[-webkit-text-stroke:0]! forced-colors:[text-shadow:none]"
                        style={numeralStroke}
                      >
                        {slot}
                      </span>
                    </ButtonPrimitive>
                  ))}
                </div>
                <ButtonPrimitive
                  aria-label="HUD Layout Settings"
                  onClick={() =>
                    post("Opens HUD Layout Settings. Not part of this example.")
                  }
                  className={gearButton}
                >
                  <GearGlyph />
                </ButtonPrimitive>
              </div>
              <div className="grid grid-cols-[minmax(0,11.5625rem)_minmax(0,11.5625rem)_1fr]">
                {CATEGORIES.map((category) => (
                  <label
                    key={category}
                    className="flex items-center gap-2.5 text-[1.0625rem] xiv-outline"
                  >
                    <Checkbox
                      checked={shown[category]}
                      onCheckedChange={(checked) => {
                        setShown((current) => ({
                          ...current,
                          [category]: checked,
                        }))
                        post(
                          `${category} elements are now ${checked ? "shown" : "hidden"} on the layout screen. That screen isn't part of this example.`
                        )
                      }}
                    />
                    {category}
                  </label>
                ))}
              </div>
              <div className="mt-4 flex flex-col gap-0.5">
                <span className="text-base text-xiv-label xiv-outline">
                  Current UI Element
                </span>
                <div className="flex items-center gap-5">
                  {/* Open at rest, as in the reference: the list hangs below the window. */}
                  <Select
                    defaultValue="hotbar-1"
                    defaultOpen
                    items={ELEMENTS}
                    /* The element settings note is about the element it was posted for: choosing another clears it. */
                    onValueChange={() => post("")}
                  >
                    <SelectTrigger
                      aria-label="Current UI Element"
                      className="flex-1 text-[0.9375rem]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-w-(--available-width) overflow-hidden p-0 [--list-height:var(--available-height)]">
                      {/* Ten rows tall, like the game list, which also always shows its scrollbar. The first row's
                          caps sit 0.022 of the window's width under the list's top edge (19 of 857px in the reference). */}
                      <ScrollArea
                        type="always"
                        className="h-[min(16.375rem,var(--list-height))]"
                      >
                        <SelectGroup className="px-1 pt-1.5 pb-1">
                          {ELEMENTS.map((element) => (
                            <SelectItem
                              key={element.value}
                              value={element.value}
                              className="pl-3.5 text-[1.0625rem] leading-[1.6rem] data-[selected]:xiv-selected"
                            >
                              {element.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </ScrollArea>
                    </SelectContent>
                  </Select>
                  <ButtonPrimitive
                    aria-label="UI Element Settings"
                    onClick={() =>
                      post(
                        "Opens UI Element Settings. Not part of this example."
                      )
                    }
                    className={gearButton}
                  >
                    <GearGlyph />
                  </ButtonPrimitive>
                </div>
              </div>
            </WindowContent>
          </Window>
        </div>
      ) : (
        <Button
          autoFocus
          onClick={() => {
            reopened.current = true
            setOpen(true)
          }}
        >
          HUD Layout
        </Button>
      )}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
