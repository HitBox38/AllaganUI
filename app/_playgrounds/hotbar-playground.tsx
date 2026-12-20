"use client"

import type * as React from "react"
import {
  FlameIcon,
  GemIcon,
  GlobeIcon,
  Layers3Icon,
  PersonArmsSpreadIcon,
  PersonRunningIcon,
  SnowflakeIcon,
} from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import {
  HOTBAR_LAYOUTS,
  Hotbar,
  HotbarCycle,
  HotbarLock,
  HotbarNumber,
  HotbarSlot,
  HotbarSlots,
  type HotbarLayout,
} from "@/registry/allagan/ui/hotbar"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"

const LAYOUTS = Object.keys(HOTBAR_LAYOUTS) as HotbarLayout[]
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "^"]

type Action = {
  name: string
  tone: IconTone
  icon: React.ReactElement
  cost?: number
  /* Keeps more than one use ready: the charges state says how many. */
  charges?: boolean
  /* Spells share the global cooldown. */
  gcd?: boolean
}

/* Hotbar 1 as the manual shows it, with slots 4 to 8 empty wells, and Triplecast in slot 3 for the charges state. */
const MANUAL_HOTBAR: (Action | null)[] = [
  {
    name: "Blizzard",
    tone: "ice",
    icon: <SnowflakeIcon />,
    cost: 400,
    gcd: true,
  },
  { name: "Fire", tone: "fire", icon: <FlameIcon />, cost: 800, gcd: true },
  {
    name: "Triplecast",
    tone: "lightning",
    icon: <Layers3Icon />,
    charges: true,
  },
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

/* The cycle arrows page through hotbars 1 to 10. */
const cycled = (hotbar: number, direction: "up" | "down") =>
  direction === "up" ? (hotbar % 10) + 1 : ((hotbar + 8) % 10) + 1

/* The global cooldown, in seconds, for the time left drawn over the sweep. */
const GCD = 2.5
const recastOf = (cooldown: number) =>
  cooldown > 0 ? Math.ceil(Number(cooldown.toFixed(2)) * GCD) : undefined

/* The slots the per-slot states act on. */
const CHARGED = "Triplecast"
const PROC = "Fire"
const UNAVAILABLE = "Teleport"
const DISABLED = "Return"

export default function HotbarPlayground() {
  return (
    <Playground
      states={{
        locked: {
          type: "boolean",
          prop: "pressed",
          of: "HotbarLock",
          default: false,
          note: "Closes the padlock. Click it and this follows.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Fades every action, the cycle arrows and the lock, and ignores presses, for when your app turns the bar off. Arrow keys still move along it.",
        },
        cooldown: {
          type: "number",
          of: "HotbarSlot",
          min: 0,
          max: 1,
          step: 0.05,
          default: 0,
          note: "The share of the recast still to run, here on the two spells that share the global cooldown. The seconds left, from recast, take the place of the MP cost.",
        },
        charges: {
          type: "number",
          of: "HotbarSlot",
          min: 0,
          max: 2,
          default: 2,
          note: `The uses left of an action that stores them, here ${CHARGED}. With none left the slot is also unavailable.`,
        },
        proc: {
          type: "boolean",
          of: "HotbarSlot",
          default: false,
          note: `The marching border of an action that is ready, here ${PROC}.`,
        },
        unavailable: {
          type: "boolean",
          of: "HotbarSlot",
          default: false,
          note: `The game's own dimming of an action you can't use now, here ${UNAVAILABLE}. Arrow keys still reach it.`,
        },
        slotDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "HotbarSlot",
          default: false,
          note: `Turns a slot off, here ${DISABLED}, with a plain fade the game doesn't have. Arrow keys skip it.`,
        },
        hidden: hiddenState,
      }}
      controls={{
        layout: { type: "select", options: LAYOUTS, default: "12x1" },
        hotbar: {
          type: "number",
          label: "Hotbar number",
          min: 1,
          max: 10,
          default: 1,
        },
        size: {
          type: "select",
          label: "Slot size",
          options: ["sm", "default", "lg"],
          default: "default",
        },
        keybinds: { type: "boolean", default: true },
        cycle: { type: "boolean", label: "Cycle arrows", default: true },
      }}
      stageClassName="min-h-64"
      render={(
        {
          locked,
          disabled,
          cooldown,
          charges,
          proc,
          unavailable,
          slotDisabled,
          hidden,
          layout,
          hotbar,
          size,
          keybinds,
          cycle,
        },
        set
      ) => (
        <Hotbar
          layout={layout}
          disabled={disabled}
          hidden={hidden}
          aria-label={`Hotbar ${hotbar}`}
        >
          {cycle ? (
            <HotbarCycle
              onCycle={(direction) => set("hotbar", cycled(hotbar, direction))}
            >
              {hotbar}
            </HotbarCycle>
          ) : (
            <HotbarNumber>{hotbar}</HotbarNumber>
          )}
          <HotbarSlots aria-label="Actions">
            {MANUAL_HOTBAR.map((action, index) => (
              <HotbarSlot
                key={KEYS[index]}
                size={size}
                keybind={keybinds ? KEYS[index] : undefined}
                cost={action?.cost}
                cooldown={action?.gcd ? cooldown : undefined}
                recast={action?.gcd ? recastOf(cooldown) : undefined}
                charges={action?.charges ? charges : undefined}
                proc={proc && action?.name === PROC}
                unavailable={
                  (unavailable && action?.name === UNAVAILABLE) ||
                  (action?.charges && charges === 0)
                }
                disabled={slotDisabled && action?.name === DISABLED}
                aria-label={action ? action.name : `Empty slot ${KEYS[index]}`}
              >
                {action ? (
                  <IconTile tone={action.tone} icon={action.icon} />
                ) : null}
              </HotbarSlot>
            ))}
          </HotbarSlots>
          <HotbarLock
            pressed={locked}
            onPressedChange={(next) => set("locked", next)}
          />
        </Hotbar>
      )}
      code={({
        locked,
        disabled,
        cooldown,
        charges,
        proc,
        unavailable,
        slotDisabled,
        hidden,
        layout,
        hotbar,
        size,
        keybinds,
        cycle,
      }) => {
        const root = attrs({ layout, disabled, hidden }, { layout: "12x1" })
        const only = (prop: string, on: boolean, name: string) =>
          on
            ? `        ${prop}={action?.name === ${JSON.stringify(name)}}`
            : null
        const number = cycle
          ? '<HotbarCycle\n    onCycle={(direction) =>\n      setHotbar(direction === "up" ? (hotbar % 10) + 1 : ((hotbar + 8) % 10) + 1)\n    }\n  >\n    {hotbar}\n  </HotbarCycle>'
          : "<HotbarNumber>{hotbar}</HotbarNumber>"
        const slot = [
          "        key={index}",
          size === "lg" ? null : `        size="${size}"`,
          keybinds ? "        keybind={KEYS[index]}" : null,
          "        cost={action?.cost}",
          cooldown > 0
            ? `        cooldown={action?.gcd ? ${Number(cooldown.toFixed(2))} : undefined}`
            : null,
          cooldown > 0
            ? `        recast={action?.gcd ? ${recastOf(cooldown)} : undefined}`
            : null,
          "        charges={action?.charges}",
          only("proc", proc, PROC),
          unavailable
            ? `        unavailable={action?.name === ${JSON.stringify(UNAVAILABLE)} || action?.charges === 0}`
            : "        unavailable={action?.charges === 0}",
          only("disabled", slotDisabled, DISABLED),
          '        aria-label={action?.name ?? "Empty slot"}',
        ]
          .filter(Boolean)
          .join("\n")
        return `${keybinds ? `const KEYS = ${JSON.stringify(KEYS)}\n\n` : ""}type Action = {
  name: string
  tone: IconTone
  icon: React.ReactElement
  cost?: number
  charges?: number
  gcd?: boolean
}

const actions: (Action | null)[] = [
  { name: "Blizzard", tone: "ice", icon: <SnowflakeIcon />, cost: 400, gcd: true },
  { name: "Fire", tone: "fire", icon: <FlameIcon />, cost: 800, gcd: true },
  { name: "Triplecast", tone: "lightning", icon: <Layers3Icon />, charges: ${charges} },
  null, null, null, null, null,
  { name: "Limit Break", tone: "gold", icon: <GlobeIcon /> },
  { name: "Teleport", tone: "water", icon: <PersonArmsSpreadIcon /> },
  { name: "Return", tone: "lightning", icon: <GemIcon /> },
  { name: "Sprint", tone: "steel", icon: <PersonRunningIcon /> },
]

${cycle ? stateLine("hotbar", hotbar).trimEnd() : `const hotbar = ${hotbar}`}
${stateLine("locked", locked).trimEnd()}

<Hotbar${root} aria-label={\`Hotbar \${hotbar}\`}>
  ${number}
  <HotbarSlots aria-label="Actions">
    {actions.map((action, index) => (
      <HotbarSlot
${slot}
      >
        {action ? <IconTile tone={action.tone} icon={action.icon} /> : null}
      </HotbarSlot>
    ))}
  </HotbarSlots>
  <HotbarLock${attrs(controlled("pressed", "onPressedChange", "locked"))} />
</Hotbar>`
      }}
    />
  )
}
