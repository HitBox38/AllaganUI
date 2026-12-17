"use client"

import * as React from "react"
import { GemIcon, ShoppingBagIcon, ScrollTextIcon } from "lucide-react"

import { Button } from "@/registry/allagan/ui/button"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  Inventory,
  InventoryEmpty,
  InventoryGrid,
  InventoryItemLabel,
  InventoryPanel,
  InventorySlot,
  InventoryTab,
  InventoryTabs,
  InventoryTabsList,
} from "@/registry/allagan/ui/inventory"
import {
  GilIcon,
  ItemTooltipCard,
  ItemTooltipCategory,
  ItemTooltipDescription,
  ItemTooltipHeader,
  ItemTooltipIcon,
  ItemTooltipName,
  ItemTooltipObtainedBadge,
} from "@/registry/allagan/ui/item-tooltip"

const ROLL = {
  background:
    "radial-gradient(circle at 45% 35%, #f6f4e2, #b9b89e 55%, #55564a)",
}

const BAGS = ["bag-1", "bag-2", "bag-3", "bag-4"]
const SLOTS = Array.from({ length: 35 }, (_, index) => `slot-${index + 1}`)
/* Bag 1 holds two copies of the roll; the other bags are empty. */
const FILLED = 2
/* Slot pitch: a 40px slot and a 9px gap. */
const PITCH = 49

const ROLL_NAME = "I Am the Sea Orchestrion Roll"
const TOOLTIP_ID = "inventory-demo-tooltip"

/* The card's place in the reference: 10.25rem from the scene's left edge, 7.75rem down and 25rem wide, below the first row. */
const CARD_LEFT_REM = 10.25
const CARD_TOP_REM = 7.75
const CARD_WIDTH_REM = 25
/* Room kept between a squeezed card and the edge of what's visible. */
const EDGE = 8
/*
 * Pointer timing. Heading from a roll for its card can clip the slot under the card's corner: while the
 * pointer moves toward the card from where it left the roll, the card stays, and the slot it crosses
 * takes over only once the pointer rests there. Leaving the grid and the card hides the card after a
 * short delay, so the gap between them can be crossed.
 */
const AIM_DELAY = 300
const HIDE_DELAY = 200

type Point = { x: number; y: number }

function cross(a: Point, b: Point, c: Point) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
}

function inTriangle(p: Point, a: Point, b: Point, c: Point) {
  const d1 = cross(a, b, p)
  const d2 = cross(b, c, p)
  const d3 = cross(c, a, p)
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))
}

/* Whether `point` lies between `from` and the card: inside the shape the card's edges make with `from`. */
function towardCard(point: Point, from: Point, card: DOMRect) {
  const corners = [
    { x: card.left, y: card.top },
    { x: card.right, y: card.top },
    { x: card.right, y: card.bottom },
    { x: card.left, y: card.bottom },
  ]
  return corners.some((corner, index) =>
    inTriangle(point, from, corner, corners[(index + 1) % 4])
  )
}

/*
 * On a stage that shows only part of the scene, a control reached with the keyboard is scrolled fully into
 * view, also when the stage has panned it half out of sight.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (!event.currentTarget.contains(target)) return
  if (!target.matches(":focus-visible")) return
  target.scrollIntoView({ block: "nearest", inline: "nearest" })
}

/* What the page shows of an element: the viewport, cut down by every scrolling or clipping ancestor (the stage). */
function visibleArea(element: HTMLElement) {
  let area = {
    left: 0,
    top: 0,
    right: window.innerWidth,
    bottom: window.innerHeight,
  }
  for (let node = element.parentElement; node; node = node.parentElement) {
    const style = getComputedStyle(node)
    if (!/auto|scroll|hidden|clip/.test(style.overflowX + style.overflowY))
      continue
    const box = node.getBoundingClientRect()
    const left = box.left + node.clientLeft
    const top = box.top + node.clientTop
    area = {
      left: Math.max(area.left, left),
      top: Math.max(area.top, top),
      right: Math.min(area.right, left + node.clientWidth),
      bottom: Math.min(area.bottom, top + node.clientHeight),
    }
  }
  return area
}

/* A moved card: its place in the scene and its width, in px, and its height where it has to scroll. */
type Fit = { left: number; top: number; width: number; maxHeight?: number }

const sameFit = (a: Fit | null, b: Fit | null) =>
  a === b ||
  (a !== null &&
    b !== null &&
    a.left === b.left &&
    a.top === b.top &&
    a.width === b.width &&
    a.maxHeight === b.maxHeight)

/*
 * The item name and tooltip follow the hovered or focused roll, as in game. At rest the demo shows
 * them on the first roll, as the reference does; that picture is not a hover, and it goes away for
 * good on the first focus or pointer movement in the demo. After that, hover and focus are tracked
 * apart: leaving the grid and the card with the pointer clears the hover, and focus leaving the grid
 * (to the bag tabs, say) clears the focus, so the card never outlives both. Escape dismisses it from
 * anywhere; changing bags or closing the window clears both.
 *
 * The card takes the pointer, so its text can be reached and read; the name above the slots doesn't.
 * It stays inside what the stage shows, on both axes:
 * - Where it doesn't fit beside the slot (a narrow stage), it narrows to what's visible and moves left,
 *   just under the slot.
 * - Where it runs below the visible area (a short stage), it flips above the slot. Where it fits neither
 *   way, it takes the side with more room and scrolls inside itself; it is then a named region in the tab
 *   order after the grid, and focus in it keeps it open.
 */
export default function InventoryDemo() {
  const [open, setOpen] = React.useState(true)
  const [bag, setBag] = React.useState("bag-1")
  const [atRest, setAtRest] = React.useState(true)
  const [hovered, setHovered] = React.useState<number | null>(null)
  const [focused, setFocused] = React.useState<number | null>(null)
  const [fit, setFitState] = React.useState<Fit | null>(null)
  const setFit = React.useCallback(
    (next: Fit | null) =>
      setFitState((current) => (sameFit(current, next) ? current : next)),
    []
  )
  const rootRef = React.useRef<HTMLDivElement>(null)
  const cardRef = React.useRef<HTMLDivElement>(null)
  /* Where the pointer last was over the hovered slot: the corner of the path to its card. */
  const aim = React.useRef<Point | null>(null)
  const timer = React.useRef<number | undefined>(undefined)
  const reopened = React.useRef(false)

  /* Focus wins over hover, as the game's cursor does. */
  const source = focused ?? hovered ?? (atRest ? 0 : null)
  const shown =
    open && bag === "bag-1" && source !== null && source < FILLED
      ? source
      : null

  const cancelTimer = () => window.clearTimeout(timer.current)
  const later = (run: () => void, delay: number) => {
    cancelTimer()
    timer.current = window.setTimeout(run, delay)
  }
  const dismiss = React.useCallback(() => {
    window.clearTimeout(timer.current)
    setHovered(null)
    setFocused(null)
    setAtRest(false)
  }, [])

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  /* Reopening moves focus into the window, to its close button. */
  React.useEffect(() => {
    if (!open || !reopened.current) return
    reopened.current = false
    rootRef.current?.querySelector<HTMLElement>("[data-window-close]")?.focus()
  }, [open])

  /* Escape dismisses the card wherever focus and the pointer are, as a tooltip should. */
  React.useEffect(() => {
    if (shown === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [shown, dismiss])

  /* Keeps the card inside what the stage shows on both axes, and follows the stage as it pans. */
  React.useLayoutEffect(() => {
    const root = rootRef.current
    const card = cardRef.current
    if (shown === null || !root || !card) return
    const place = () => {
      const slot = root.querySelectorAll<HTMLElement>("[role=option]")[shown]
      if (!slot) return
      const rem = parseFloat(
        getComputedStyle(document.documentElement).fontSize
      )
      const area = visibleArea(root)
      const rootBox = root.getBoundingClientRect()
      const slotBox = slot.getBoundingClientRect()
      /* Across: the reference's place, or squeezed to what's visible and moved under the slot. */
      const width = CARD_WIDTH_REM * rem
      const left = rootBox.left + CARD_LEFT_REM * rem + shown * PITCH
      const across =
        left >= area.left + EDGE && left + width <= area.right - EDGE
      const cardWidth = across
        ? width
        : Math.min(width, area.right - area.left - 2 * EDGE)
      const x = across
        ? left
        : Math.min(
            Math.max(left, area.left + EDGE),
            area.right - EDGE - cardWidth
          )
      /* Down: below the slot if it fits, else above it, else on the roomier side, scrolling. */
      const height = card.scrollHeight + (card.offsetHeight - card.clientHeight)
      const below = across
        ? rootBox.top + CARD_TOP_REM * rem
        : slotBox.bottom + 4
      const roomBelow = area.bottom - EDGE - below
      const aboveEnd = slotBox.top - 4
      const roomAbove = aboveEnd - (area.top + EDGE)
      let y = below
      let maxHeight: number | undefined
      if (height > roomBelow) {
        if (height <= roomAbove) y = aboveEnd - height
        else if (roomBelow >= roomAbove) maxHeight = Math.max(0, roomBelow)
        else {
          y = area.top + EDGE
          maxHeight = roomAbove
        }
      }
      if (across && y === below && maxHeight === undefined) {
        setFit(null)
        return
      }
      setFit({
        left: Math.round(x - rootBox.left),
        top: Math.round(y - rootBox.top),
        width: Math.round(cardWidth),
        maxHeight: maxHeight === undefined ? undefined : Math.floor(maxHeight),
      })
    }
    place()
    /* A narrower card wraps taller: placing it again once its size settles. */
    const resized = new ResizeObserver(place)
    resized.observe(card)
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      resized.disconnect()
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [shown, setFit])

  const scrolls = fit?.maxHeight !== undefined

  const leaveRest = () => {
    if (atRest) setAtRest(false)
  }

  /*
   * The slot under the pointer becomes the hovered one at once, unless the pointer has just left a roll
   * whose card is up and is heading for that card: then the switch waits until it rests.
   */
  const trackPointer = (event: React.PointerEvent<HTMLElement>) => {
    const option = (event.target as Element).closest<HTMLElement>(
      "[data-slot-index]"
    )
    if (!option) return
    const index = Number(option.dataset.slotIndex)
    const point = { x: event.clientX, y: event.clientY }
    if (index === hovered) {
      cancelTimer()
      aim.current = point
      return
    }
    const card = cardRef.current?.getBoundingClientRect()
    if (
      hovered !== null &&
      hovered < FILLED &&
      card &&
      aim.current &&
      towardCard(point, aim.current, card)
    ) {
      later(() => setHovered(index), AIM_DELAY)
      return
    }
    cancelTimer()
    aim.current = point
    setHovered(index)
  }
  const hideSoon = () => later(() => setHovered(null), HIDE_DELAY)

  if (!open) {
    /* Mounted only after a close, so closing hands focus to it. */
    return (
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          setOpen(true)
        }}
      >
        Inventory
      </Button>
    )
  }

  return (
    <div
      ref={rootRef}
      className="relative w-max shrink-0 pt-2 pr-40 pb-10 pl-[5.25rem]"
      onFocusCapture={(event) => {
        leaveRest()
        revealFocus(event)
      }}
      onPointerMove={leaveRest}
    >
      <Inventory
        onClose={() => {
          dismiss()
          setOpen(false)
        }}
      >
        <InventoryTabs
          value={bag}
          onValueChange={(value) => {
            cancelTimer()
            setHovered(null)
            setFocused(null)
            setBag(String(value))
          }}
        >
          <InventoryTabsList aria-label="Bags">
            {BAGS.map((value, index) => (
              <InventoryTab key={value} value={value}>
                {index + 1}
              </InventoryTab>
            ))}
            <InventoryTab value="crystals" aria-label="Crystals">
              <GemIcon />
            </InventoryTab>
            <InventoryTab
              value="currency"
              shape="rounded"
              aria-label="Currency"
            >
              <ShoppingBagIcon />
            </InventoryTab>
          </InventoryTabsList>
          {BAGS.map((value, bagIndex) => (
            <InventoryPanel key={value} value={value}>
              <InventoryGrid
                aria-label={`Bag ${bagIndex + 1}`}
                defaultValue={bagIndex === 0 ? "slot-1" : undefined}
                onKeyDown={(event) => {
                  if (event.key === "Escape") dismiss()
                }}
                onPointerMove={trackPointer}
                onPointerLeave={hideSoon}
                onBlur={(event) => {
                  const to = event.relatedTarget
                  if (event.currentTarget.contains(to)) return
                  /* Focus moving into a scrolling card keeps it open. */
                  if (to && cardRef.current?.contains(to)) return
                  setFocused(null)
                }}
              >
                {SLOTS.map((slot, index) => {
                  const filled = bagIndex === 0 && index < FILLED
                  return (
                    <InventorySlot
                      key={slot}
                      value={slot}
                      data-slot-index={index}
                      count={filled ? 1 : undefined}
                      aria-label={
                        filled
                          ? `${ROLL_NAME}, quantity 1, slot ${index + 1}`
                          : `Slot ${index + 1}, empty`
                      }
                      aria-describedby={
                        filled && shown === index ? TOOLTIP_ID : undefined
                      }
                      onFocus={() => setFocused(index)}
                    >
                      {filled ? (
                        <IconTile icon={<ScrollTextIcon />} style={ROLL} />
                      ) : undefined}
                    </InventorySlot>
                  )
                })}
              </InventoryGrid>
            </InventoryPanel>
          ))}
          {/* no reference: from the game. The crystal and currency pages hold nothing in this example: each says so, in the bag's footprint, and its page is the keyboard stop. */}
          <InventoryPanel value="crystals">
            <InventoryEmpty>
              Crystals aren&apos;t part of this example.
            </InventoryEmpty>
          </InventoryPanel>
          <InventoryPanel value="currency">
            <InventoryEmpty>
              Currency isn&apos;t part of this example.
            </InventoryEmpty>
          </InventoryPanel>
        </InventoryTabs>
      </Inventory>
      {shown !== null ? (
        <>
          {/* As in the reference, the name runs up to the 4 tab: "Roll" ends about 2px short of its numeral. */}
          <InventoryItemLabel
            className="pointer-events-none absolute top-[2.3125rem] left-[0.8125rem]"
            style={{ translate: `${shown * PITCH}px 0` }}
          >
            {ROLL_NAME}
          </InventoryItemLabel>
          <ItemTooltipCard
            ref={cardRef}
            id={TOOLTIP_ID}
            /* A card that has to scroll is a named region in the tab order, so the keyboard can scroll it too. */
            {...(scrolls
              ? {
                  role: "region",
                  "aria-label": `${ROLL_NAME} details`,
                  tabIndex: 0,
                }
              : { role: "tooltip" })}
            className="absolute top-[7.75rem] left-[10.25rem] w-[25rem] max-w-none xiv-scrollbar outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]"
            style={
              fit
                ? {
                    left: fit.left,
                    top: fit.top,
                    width: fit.width,
                    maxHeight: fit.maxHeight,
                    overflowY: scrolls ? "auto" : undefined,
                  }
                : { translate: `${shown * PITCH}px 0` }
            }
            onPointerEnter={cancelTimer}
            onPointerLeave={hideSoon}
            onBlur={(event) => {
              const to = event.relatedTarget
              if (to && event.currentTarget.contains(to)) return
              if (
                to &&
                rootRef.current?.querySelector("[role=listbox]")?.contains(to)
              )
                return
              setFocused(null)
            }}
          >
            <ItemTooltipHeader>
              <ItemTooltipIcon badge={<ItemTooltipObtainedBadge />}>
                <IconTile icon={<ScrollTextIcon />} style={ROLL} />
              </ItemTooltipIcon>
              <ItemTooltipName>I Am the Sea Orchestrion Roll</ItemTooltipName>
              <ItemTooltipCategory>Orchestrion Roll</ItemTooltipCategory>
            </ItemTooltipHeader>
            <ItemTooltipDescription className="mt-1 border-t-2 border-t-transparent pt-0.5 leading-[1.1875rem] [border-image:linear-gradient(to_bottom,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)_1]">
              Music roll for <em>I Am the Sea</em>. Use to add to your
              orchestrion list.
              <br />
              [Obtained/Registered]
              <br />
              Shop Selling Price: 5,000
              <GilIcon />
            </ItemTooltipDescription>
          </ItemTooltipCard>
        </>
      ) : null}
    </div>
  )
}
