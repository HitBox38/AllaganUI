"use client"

import { useEffect, useRef, useState } from "react"
import { GemIcon, ScrollTextIcon, ShoppingBagIcon } from "lucide-react"

import { Button } from "@/registry/allagan/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/registry/allagan/ui/hover-card"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import { GilIcon } from "@/registry/allagan/ui/item-tooltip"
import { Separator } from "@/registry/allagan/ui/separator"
import {
  Window,
  WindowClose,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const ROLL_NAME = "I Am the Sea Orchestrion Roll"

/* The orchestrion roll's art: a pale silver-grey scroll, the same tile the Inventory demo uses. */
const ROLL = {
  background:
    "radial-gradient(circle at 45% 35%, #f6f4e2, #b9b89e 55%, #55564a)",
}

/*
 * A bag tab: a small hexagon in the theme's tab colours, a shade darker than
 * the window's angled tabs; the open bag is darker still, with white text.
 * The currency tab at the end of the row is rounded instead.
 */
const tab =
  "relative isolate inline-grid h-[1.3125rem] w-[2.375rem] place-items-center font-xiv-numeric text-[0.6875rem] text-[color-mix(in_srgb,var(--xiv-tab-text)_85%,var(--xiv-tab-bottom))] [--tab-shape:polygon(0.5rem_0,calc(100%-0.5rem)_0,100%_50%,calc(100%-0.5rem)_100%,0.5rem_100%,0_50%)] [text-shadow:0_1px_1px_var(--xiv-outline)] [&_svg]:size-3.5 [&_svg]:drop-shadow-[0_1px_1px_var(--xiv-outline)] before:absolute before:inset-0 before:-z-20 before:bg-black/85 before:[clip-path:var(--tab-shape)] after:absolute after:inset-px after:-z-10 after:bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--xiv-tab-top),black_14%),color-mix(in_srgb,var(--xiv-tab-mid),black_14%)_45%,color-mix(in_srgb,var(--xiv-tab-bottom),black_14%))] after:[clip-path:var(--tab-shape)] data-[selected]:text-white data-[selected]:[text-shadow:0_1px_1px_rgb(0_0_0/90%)] data-[selected]:after:bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--xiv-tab-bottom),black_8%),color-mix(in_srgb,var(--xiv-tab-bottom),black_56%)_55%,color-mix(in_srgb,var(--xiv-tab-bottom),black_81%))]"

const roundedTab =
  "ml-[0.3125rem] w-[2.625rem] before:rounded-[0.4rem] after:rounded-[0.35rem] data-[shape=rounded]:before:[clip-path:none] data-[shape=rounded]:after:[clip-path:none]"

/* An empty bag slot: a recess in the window floor, in every theme. */
const slot =
  "relative size-10 rounded-[0.375rem] bg-[color-mix(in_oklab,var(--xiv-inset)_90%,black)] shadow-[inset_0_0_0_1px_rgb(0_0_0/45%),inset_0_1px_0_1px_rgb(255_255_255/5%),0_1px_0_rgb(255_255_255/4%)]"

/* The item art in a slot: a dark-rimmed tile with a glassy sheen. */
function ItemArt() {
  return (
    <span className="absolute inset-0 overflow-hidden rounded-[0.375rem] border border-black/85 bg-[#1b1b1b] shadow-[0_1px_2px_rgb(0_0_0/70%)]">
      <IconTile icon={<ScrollTextIcon aria-hidden="true" />} style={ROLL} />
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(to_bottom,rgb(255_255_255/30%),transparent_38%,transparent_70%,rgb(0_0_0/30%))] shadow-[inset_0_0_0_1px_rgb(255_255_255/18%)]" />
    </span>
  )
}

/* The stack count: white figures with a dark edge, drawn the same over the art in every theme. */
function StackCount({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute -right-0.5 -bottom-1 font-xiv-numeric text-[0.6875rem] leading-none text-white xiv-hud-outline">
      {children}
    </span>
  )
}

export default function HoverCardDemo() {
  /* Close hides the window; the button opens it again. */
  const [open, setOpen] = useState(true)
  /* While the roll's details are up, its name floats over the bag tabs, as in game. */
  const [cardOpen, setCardOpen] = useState(false)
  /*
   * Pressing the roll (a click, a tap, Enter or Space) pins its details open,
   * as selecting an item with a controller does in game, so touch and keyboard
   * reach them without hovering. Pinned details stay when the pointer leaves;
   * pressing again, Escape, a press outside or focus moving on closes them.
   * The button reports expanded whenever the details are on screen, also
   * while hover or focus shows them unpinned; a press then pins them.
   */
  const [pinned, setPinned] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const reopened = useRef(false)

  /* Closing focuses the reopen button (autoFocus); reopening returns focus to the window's close button. */
  useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])

  return (
    <div className="flex shrink-0 flex-col items-start">
      {open ? (
        <div className="relative flex min-h-[26rem] shrink-0 items-start pl-[4.5rem]">
          <Window className="w-fit shrink-0">
            <WindowHeader>
              <WindowTitle>Inventory</WindowTitle>
              <WindowClose
                ref={closeRef}
                onClick={() => {
                  setCardOpen(false)
                  setPinned(false)
                  setOpen(false)
                }}
              />
            </WindowHeader>
            <div className="flex flex-col gap-[0.6875rem] px-[0.9375rem] pt-1 pb-3.5">
              <div aria-hidden="true" className="flex items-center">
                {[1, 2, 3, 4].map((bag) => (
                  <span
                    key={bag}
                    data-selected={bag === 1 ? "" : undefined}
                    className={tab}
                  >
                    {bag}
                  </span>
                ))}
                <span className={tab}>
                  <GemIcon />
                </span>
                <span data-shape="rounded" className={`${tab} ${roundedTab}`}>
                  <ShoppingBagIcon />
                </span>
              </div>
              <ul
                aria-label="Inventory"
                className="grid w-fit grid-cols-[repeat(5,2.5rem)] gap-[0.5625rem]"
              >
                <li className="relative size-10">
                  <HoverCard
                    open={cardOpen}
                    onOpenChange={(next, details) => {
                      if (
                        !next &&
                        pinned &&
                        details.reason === "trigger-hover"
                      ) {
                        details.cancel()
                        return
                      }
                      if (!next) setPinned(false)
                      setCardOpen(next)
                    }}
                  >
                    {/* A disclosure button, not a link: the details are local, and pressing it shows them. */}
                    <HoverCardTrigger
                      render={<button type="button" />}
                      aria-label={ROLL_NAME}
                      aria-expanded={cardOpen}
                      onClick={() => {
                        setPinned(!pinned)
                        setCardOpen(!pinned)
                      }}
                      className="absolute inset-0 rounded-[0.375rem] outline-none focus-visible:outline-2 focus-visible:outline-offset-[0.375rem] focus-visible:outline-(--ring) focus-visible:outline-solid data-open:after:absolute data-open:after:-inset-[3px] data-open:after:rounded-[0.55rem] data-open:after:shadow-[0_0_0_2px_#efe6b8,0_0_7px_2px_rgb(255_236_160/65%),inset_0_0_4px_rgb(255_236_160/55%)] forced-colors:data-open:after:outline-2 forced-colors:data-open:after:outline-[Highlight] forced-colors:data-open:after:outline-solid"
                    >
                      <ItemArt />
                      <StackCount>1</StackCount>
                    </HoverCardTrigger>
                    <HoverCardContent
                      alignOffset={62}
                      sideOffset={7}
                      className="w-[22.875rem]"
                    >
                      <div className="grid grid-cols-[2.625rem_1fr] items-center gap-x-2.5 gap-y-1">
                        <span className="relative size-[2.625rem]">
                          <ItemArt />
                          {/* Obtained/registered: a gold tick in a small dark see-through box. */}
                          <svg
                            viewBox="0 0 16 16"
                            role="img"
                            aria-label="Registered"
                            className="absolute -right-1 -bottom-1 size-[0.8125rem]"
                          >
                            <rect
                              x="0.5"
                              y="0.5"
                              width="15"
                              height="15"
                              rx="2.5"
                              fill="rgb(52 38 34 / 60%)"
                              stroke="rgb(0 0 0 / 55%)"
                            />
                            <path
                              d="M3.6 8.2 7 11.4 12.6 4.6"
                              fill="none"
                              stroke="#3a1c04"
                              strokeWidth="4.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M3.6 8.2 7 11.4 12.6 4.6"
                              fill="none"
                              stroke="#f7b432"
                              strokeWidth="2.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        <span className="text-[1.03125rem] leading-tight">
                          {ROLL_NAME}
                        </span>
                        <span className="col-span-2 text-[0.8125rem] tracking-[-0.05em]">
                          Orchestrion Roll
                        </span>
                      </div>
                      <Separator />
                      <p className="-mt-1">
                        Music roll for <i>I Am the Sea</i>. Use to add to your
                        orchestrion list.
                        <span className="block">[Obtained/Registered]</span>
                        <span className="block">
                          Shop Selling Price: 5,000
                          <GilIcon className="ml-px" />
                          <span className="sr-only"> gil</span>
                        </span>
                      </p>
                    </HoverCardContent>
                  </HoverCard>
                </li>
                <li className="relative size-10">
                  <ItemArt />
                  <StackCount>1</StackCount>
                </li>
                {Array.from({ length: 23 }, (_, index) => (
                  <li key={index} className={slot} />
                ))}
              </ul>
            </div>
          </Window>
          {/* The name ends 4px before tab 4's numeral, as in the reference (471 and 475px there), and its plate runs on
          past the text, so the numeral under the end shows dimmed (#7f7f7f in the reference) rather than reading as
          part of the name. */}
          {cardOpen ? (
            <p
              aria-hidden="true"
              className="pointer-events-none absolute top-[1.8125rem] left-[calc(6.9375rem+0.25rem)] w-fit -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(0_0_0/62%),rgb(0_0_0/56%)_88%,transparent)] py-0.5 pr-6 pl-4 text-[1.03125rem] whitespace-nowrap text-[#f0f0f0] [text-shadow:0_0_2px_#000,0_0_4px_#000,0_1px_1px_#000]"
            >
              {ROLL_NAME}
            </p>
          ) : null}
        </div>
      ) : (
        <Button
          autoFocus
          onClick={() => {
            reopened.current = true
            setOpen(true)
          }}
        >
          Inventory
        </Button>
      )}
    </div>
  )
}
