"use client"

import * as React from "react"
import {
  BirdIcon,
  BookOpenIcon,
  CrosshairIcon,
  FeatherIcon,
  FlameIcon,
  FlaskConicalIcon,
  GemIcon,
  GlobeIcon,
  HandHeartIcon,
  LeafIcon,
  LoaderPinwheelIcon,
  PersonArmsSpreadIcon,
  PersonRunningIcon,
  PersonStandingIcon,
  RabbitIcon,
  SnowflakeIcon,
  SoupIcon,
  SparkleIcon,
  SparklesIcon,
  SunIcon,
  WavesIcon,
} from "lucide-react"
import { cn } from "cn"

import {
  CrossHotbar,
  CrossHotbarCluster,
  CrossHotbarDivider,
  CrossHotbarSet,
  CrossHotbarSide,
  CrossHotbarSlot,
  Hotbar,
  HotbarCycle,
  HotbarLock,
  HotbarSlot,
  HotbarSlots,
  type CrossHotbarPosition,
} from "@/registry/allagan/ui/hotbar"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "^"]
const HOTBAR_COUNT = 10

type SlotAction = {
  name: string
  tone: IconTone
  icon: React.ReactElement
  cost?: number
  /* A spell on the global cooldown: casting one sets them all recasting. */
  gcd?: boolean
}

const GCD_MS = 2500

/* The global cooldown: the share of its 2.5s still to go, and a starter. */
function useGlobalCooldown() {
  const [startedAt, setStartedAt] = React.useState<number | null>(null)
  const [left, setLeft] = React.useState(0)
  React.useEffect(() => {
    if (startedAt === null) return
    let frame = requestAnimationFrame(function tick(now) {
      const share = Math.min(1, Math.max(0, 1 - (now - startedAt) / GCD_MS))
      setLeft(share)
      if (share > 0) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [startedAt])
  // The cooldown counts as running from the click, so a second click before the next frame waits.
  const start = () => {
    setLeft(1)
    setStartedAt(performance.now())
  }
  return [left, start] as const
}

/*
 * Hotbar 1 as the manual shows it: slots 3 to 8 are empty wells. Its Limit
 * Break (slot 9) is a gold globe ringed with bands, so the bar keeps the
 * globe; the Actions & Traits window's crossed blades follow that window's
 * own reference.
 */
const MANUAL_HOTBAR: (SlotAction | null)[] = [
  {
    name: "Blizzard",
    tone: "ice",
    icon: <SnowflakeIcon />,
    cost: 400,
    gcd: true,
  },
  { name: "Fire", tone: "fire", icon: <FlameIcon />, cost: 800, gcd: true },
  null,
  null,
  null,
  null,
  null,
  null,
  { name: "Limit Break", tone: "gold", icon: <GlobeIcon /> },
  { name: "Teleport", tone: "water", icon: <PersonArmsSpreadIcon /> },
  { name: "Return", tone: "lightning", icon: <GemIcon /> },
  { name: "Sprint", tone: "steel", icon: <PersonRunningIcon /> },
]

const EMPTY_HOTBAR: (SlotAction | null)[] = keys.map(() => null)

/*
 * The cross hotbar crop names none of its actions, so the slots are named by
 * their position, and the "x 68" counts (items held) and MP costs it prints
 * are read out with them.
 */
type CrossSlot = {
  tone: IconTone
  icon: React.ReactElement
  cost?: number
  count?: number
}

/* The row above the cross hotbar; slots 5 to 7 are empty and hidden. */
const UPPER_ROW: (CrossSlot | null)[] = [
  { tone: "ice", icon: <FlaskConicalIcon />, count: 68 },
  { tone: "earth", icon: <SoupIcon />, count: 59 },
  { tone: "light", icon: <LoaderPinwheelIcon /> },
  { tone: "wind", icon: <SparkleIcon /> },
  null,
  null,
  null,
  { tone: "water", icon: <SparklesIcon />, cost: 400 },
  { tone: "water", icon: <CrosshairIcon /> },
  { tone: "dps", icon: <BookOpenIcon /> },
  { tone: "dps", icon: <BookOpenIcon /> },
  { tone: "wind", icon: <SparkleIcon />, cost: 400 },
]

const DPAD = ["Up", "Left", "Right", "Down"] as const
const FACE = ["Triangle", "Square", "Circle", "Cross"] as const
const POSITIONS: CrossHotbarPosition[] = ["up", "left", "right", "down"]

/*
 * Each half: the d-pad diamond, then the face-button diamond, in the order
 * up, left, right, down. The crop is one Arcanist-line set, so the stand-ins
 * follow its art: the green long-eared summon under the cog, the blue wings,
 * the fairies, the grimoire held in fire, the 400 MP pillar of light, and the
 * potion and food it carries as items.
 */
const CROSS_SET: Record<"L2" | "R2", [CrossSlot[], CrossSlot[]]> = {
  L2: [
    [
      { tone: "wind", icon: <RabbitIcon /> },
      { tone: "gold", icon: <PersonStandingIcon /> },
      { tone: "water", icon: <BirdIcon /> },
      { tone: "ice", icon: <SparklesIcon />, cost: 200 },
    ],
    [
      { tone: "light", icon: <SunIcon /> },
      { tone: "heal", icon: <LeafIcon /> },
      { tone: "water", icon: <CrosshairIcon /> },
      { tone: "water", icon: <WavesIcon />, cost: 400 },
    ],
  ],
  R2: [
    [
      { tone: "dark", icon: <HandHeartIcon /> },
      { tone: "gold", icon: <PersonStandingIcon /> },
      { tone: "steel", icon: <FlaskConicalIcon />, count: 68 },
      { tone: "heal", icon: <FeatherIcon /> },
    ],
    [
      { tone: "heal", icon: <SparklesIcon /> },
      { tone: "fire", icon: <BookOpenIcon /> },
      { tone: "water", icon: <CrosshairIcon /> },
      { tone: "water", icon: <WavesIcon />, cost: 400 },
    ],
  ],
}

/* The slot's position, plus the item count the game prints on it. */
function slotLabel(position: string, slot: CrossSlot) {
  return slot.count != null ? `${position}, ${slot.count} held` : position
}

/*
 * The item count as the crop prints it, "x 68": a small x, then the figures.
 * Measured there, the x is 0.54 of the figures' height and stands 0.46 of
 * their height clear of them, tighter than a word space in our numeric face.
 * The x is drawn only; the slot reads the count.
 */
function StackCount({ count }: { count: number }) {
  return (
    <>
      <span aria-hidden="true" className="mr-[0.1875rem] text-[0.8em]">
        x
      </span>
      {count}
    </>
  )
}

/*
 * The small cream cog the crop draws on the L2 and Up slot's top right
 * corner: 16px across, poking 2.5px over the slot's top and 1px past its
 * side, cream (#fff3d6) edged in orange-brown. Decorative: the crop doesn't
 * say what it marks.
 */
function SlotCog({ className }: { className?: string }) {
  const teeth = Array.from({ length: 8 }, (_, index) => index * 45)
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute z-10 size-4 overflow-visible drop-shadow-[0_0_1px_rgb(0_0_0/60%)]",
        className
      )}
    >
      <g fill="#a8650c" stroke="#a8650c" strokeWidth="2.2">
        {teeth.map((angle) => (
          <rect
            key={angle}
            x="6.5"
            y="0.9"
            width="3"
            height="4"
            rx="0.6"
            transform={`rotate(${angle} 8 8)`}
          />
        ))}
        <circle cx="8" cy="8" r="5.2" />
      </g>
      <g fill="#fff3d6">
        {teeth.map((angle) => (
          <rect
            key={angle}
            x="6.5"
            y="0.9"
            width="3"
            height="4"
            rx="0.6"
            transform={`rotate(${angle} 8 8)`}
          />
        ))}
        <circle cx="8" cy="8" r="5.2" />
      </g>
      <circle
        cx="8"
        cy="8"
        r="2.1"
        fill="rgb(70 60 40 / 70%)"
        stroke="#b57414"
        strokeWidth="1.1"
      />
    </svg>
  )
}

export default function HotbarDemo() {
  const [hotbar, setHotbar] = React.useState(1)
  // Only hotbar 1 appears in the manual; the others are drawn as a new
  // character has them, empty.
  const [bars, setBars] = React.useState<Record<number, (SlotAction | null)[]>>(
    { 1: MANUAL_HOTBAR }
  )
  const [locked, setLocked] = React.useState(false)
  /* Outside the game composition: what a slot would do. Actions don't run here. */
  const [note, setNote, revision] = useStageNote()
  const dragFrom = React.useRef<number | null>(null)
  const slots = bars[hotbar] ?? EMPTY_HOTBAR
  const [gcd, startGcd] = useGlobalCooldown()

  const announce = (name: string) =>
    setNote(`${name} would be used now. Actions don't run in this example.`)

  /* Blizzard and Fire wait out the global cooldown, then start it. */
  const spend = (action: SlotAction) => {
    if (!action.gcd) return announce(action.name)
    if (gcd > 0)
      return setNote(
        `${action.name} is not ready: the global cooldown is still running.`
      )
    startGcd()
    announce(action.name)
  }

  /* An unlocked bar lets an action be dragged onto any slot; the two swap. */
  function move(from: number, to: number) {
    if (from === to) return
    setBars((current) => {
      const next = [...(current[hotbar] ?? EMPTY_HOTBAR)]
      ;[next[from], next[to]] = [next[to], next[from]]
      return { ...current, [hotbar]: next }
    })
  }

  function crossSlots(side: "L2" | "R2", cluster: 0 | 1) {
    const buttons = cluster === 0 ? DPAD : FACE
    return CROSS_SET[side][cluster].map((slot, index) => {
      const position = `${side} and ${buttons[index]}`
      return (
        <CrossHotbarSlot
          key={position}
          position={POSITIONS[index]}
          cost={slot.cost}
          charges={
            slot.count != null ? <StackCount count={slot.count} /> : undefined
          }
          chargesUnit={slot.count != null ? "held" : undefined}
          aria-label={slotLabel(position, slot)}
          onClick={() =>
            announce(
              slot.count != null
                ? `The item on ${position}`
                : `The action on ${position}`
            )
          }
        >
          <IconTile tone={slot.tone} icon={slot.icon} />
        </CrossHotbarSlot>
      )
    })
  }

  return (
    <div className="flex flex-col">
      <div className="flex flex-col items-center gap-14">
        {/* The arrows page through hotbars 1 to 10. */}
        <Hotbar aria-label={`Hotbar ${hotbar}`}>
          <HotbarCycle
            onCycle={(direction) => {
              // A note about a slot belongs to the bar that was showing.
              setNote("")
              setHotbar((current) =>
                direction === "up"
                  ? (current % HOTBAR_COUNT) + 1
                  : ((current + HOTBAR_COUNT - 2) % HOTBAR_COUNT) + 1
              )
            }}
          >
            {hotbar}
          </HotbarCycle>
          <HotbarSlots aria-label="Actions">
            {slots.map((action, index) => (
              <HotbarSlot
                key={keys[index]}
                keybind={keys[index]}
                cost={action?.cost}
                cooldown={action?.gcd ? gcd : 0}
                aria-label={action ? action.name : `Empty slot ${keys[index]}`}
                draggable={Boolean(action) && !locked}
                aria-keyshortcuts={
                  action && !locked ? "Alt+ArrowLeft Alt+ArrowRight" : undefined
                }
                onDragStart={(event) => {
                  dragFrom.current = index
                  event.dataTransfer.effectAllowed = "move"
                  event.dataTransfer.setData("text/plain", action?.name ?? "")
                }}
                onDragEnd={() => {
                  dragFrom.current = null
                }}
                // The keyboard's drag: Alt with an arrow swaps the action with
                // the slot beside it, and focus goes with the action. The key
                // is this bar's in every slot, so it never reaches the browser
                // (Alt+Left would go Back), and where nothing can move the
                // note says why.
                onKeyDown={(event) => {
                  if (
                    !event.altKey ||
                    event.ctrlKey ||
                    event.metaKey ||
                    event.shiftKey
                  )
                    return
                  const step =
                    event.key === "ArrowRight"
                      ? 1
                      : event.key === "ArrowLeft"
                        ? -1
                        : 0
                  if (!step) return
                  event.preventDefault()
                  event.stopPropagation()
                  const to = index + step
                  if (locked) {
                    setNote("The hotbar is locked. Unlock it to move actions.")
                  } else if (!action) {
                    setNote(
                      `Slot ${keys[index]} is empty, so there is nothing to move.`
                    )
                  } else if (to < 0 || to >= slots.length) {
                    setNote(
                      `${action.name} is already in the ${step < 0 ? "first" : "last"} slot.`
                    )
                  } else {
                    move(index, to)
                    setNote(`${action.name} moved to slot ${keys[to]}.`)
                    const next = event.currentTarget.parentElement?.children[to]
                    if (next instanceof HTMLElement) next.focus()
                  }
                }}
                onDragOver={(event) => {
                  if (dragFrom.current !== null) event.preventDefault()
                }}
                onDrop={(event) => {
                  event.preventDefault()
                  if (dragFrom.current !== null) move(dragFrom.current, index)
                  dragFrom.current = null
                }}
                onClick={() =>
                  action
                    ? spend(action)
                    : setNote(
                        locked
                          ? `Slot ${keys[index]} is empty. Unlock the hotbar, then drag an action onto it.`
                          : `Slot ${keys[index]} is empty. Drag an action onto it, or move one here with Alt and the arrow keys.`
                      )
                }
              >
                {action ? (
                  <IconTile tone={action.tone} icon={action.icon} />
                ) : null}
              </HotbarSlot>
            ))}
          </HotbarSlots>
          <HotbarLock
            pressed={locked}
            onPressedChange={(pressed) => {
              setLocked(pressed)
              setNote(
                pressed
                  ? `Hotbar ${hotbar} locked: its actions can't be dragged until it is unlocked.`
                  : `Hotbar ${hotbar} unlocked: drag an action to another slot, or use Alt and the arrow keys.`
              )
            }}
          />
        </Hotbar>

        <div className="flex flex-col items-start gap-[3.8125rem]">
          {/* The bar above the cross hotbar: twelve slots with the empty ones
              hidden, as the game draws a hotbar set to hide empty slots. */}
          <Hotbar aria-label="Hotbar above the cross hotbar" className="ml-1">
            {/* Sized from the cross crop, not the keyboard bar: 55px slots on a 61px pitch. */}
            <HotbarSlots aria-label="Actions" className="gap-x-1.5 pt-0">
              {UPPER_ROW.map((slot, index) => {
                const position = `Slot ${index + 1}`
                return slot ? (
                  <HotbarSlot
                    key={position}
                    size="lg"
                    cost={slot.cost}
                    charges={
                      slot.count != null ? (
                        <StackCount count={slot.count} />
                      ) : undefined
                    }
                    chargesUnit={slot.count != null ? "held" : undefined}
                    aria-label={slotLabel(position, slot)}
                    className="size-[3.4375rem] [--slot-label:0.75rem]"
                    onClick={() =>
                      announce(
                        slot.count != null
                          ? `The item in slot ${index + 1}`
                          : `The action in slot ${index + 1}`
                      )
                    }
                  >
                    <IconTile tone={slot.tone} icon={slot.icon} />
                  </HotbarSlot>
                ) : (
                  <HotbarSlot
                    key={position}
                    size="lg"
                    aria-label={`Empty slot ${index + 1}`}
                    disabled
                    className="invisible size-[3.4375rem] [--slot-label:0.75rem]"
                  />
                )
              })}
            </HotbarSlots>
          </Hotbar>

          <CrossHotbar aria-label="Cross hotbar, set 2">
            <CrossHotbarSide label="L2" aria-label="L2">
              <CrossHotbarCluster>
                {crossSlots("L2", 0)}
                <SlotCog className="-top-[0.15625rem] left-24" />
              </CrossHotbarCluster>
              <CrossHotbarCluster>{crossSlots("L2", 1)}</CrossHotbarCluster>
            </CrossHotbarSide>
            <CrossHotbarDivider>
              <HotbarLock
                aria-label="Lock cross hotbar"
                onPressedChange={(pressed) =>
                  setNote(
                    pressed
                      ? "Cross hotbar locked: its actions can't be moved until it is unlocked."
                      : "Cross hotbar unlocked. Moving its actions isn't part of this example."
                  )
                }
              />
            </CrossHotbarDivider>
            <CrossHotbarSide label="R2" aria-label="R2">
              <CrossHotbarCluster>{crossSlots("R2", 0)}</CrossHotbarCluster>
              <CrossHotbarCluster>{crossSlots("R2", 1)}</CrossHotbarCluster>
            </CrossHotbarSide>
            <CrossHotbarSet set={2} />
          </CrossHotbar>
        </div>
      </div>
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
