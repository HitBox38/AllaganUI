"use client"

import * as React from "react"
import {
  FlameIcon,
  GemIcon,
  GlobeIcon,
  PersonArmsSpreadIcon,
  PersonRunningIcon,
  SnowflakeIcon,
} from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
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
  /* Spells share the global cooldown. */
  gcd?: boolean
}

/* Hotbar 1 as the manual shows it: slots 3 to 8 are empty wells. */
const MANUAL_HOTBAR: (Action | null)[] = [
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

/* The cycle arrows page through hotbars 1 to 10, starting from the control's number. */
function CyclingNumber({ start }: { start: number }) {
  const [hotbar, setHotbar] = React.useState(start)
  return (
    <HotbarCycle
      onCycle={(direction) =>
        setHotbar((current) =>
          direction === "up" ? (current % 10) + 1 : ((current + 8) % 10) + 1
        )
      }
    >
      {hotbar}
    </HotbarCycle>
  )
}

export default function HotbarPlayground() {
  return (
    <Playground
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
        cooldown: {
          type: "number",
          label: "Global cooldown %",
          min: 0,
          max: 100,
          step: 5,
          default: 0,
        },
        keybinds: { type: "boolean", default: true },
        cycle: { type: "boolean", label: "Cycle arrows", default: true },
        locked: { type: "boolean", default: false },
      }}
      stageClassName="min-h-64"
      render={({ layout, hotbar, size, cooldown, keybinds, cycle, locked }) => (
        <Hotbar layout={layout} aria-label={`Hotbar ${hotbar}`}>
          {cycle ? (
            <CyclingNumber key={hotbar} start={hotbar} />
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
                cooldown={action?.gcd ? cooldown / 100 : undefined}
                aria-label={action ? action.name : `Empty slot ${KEYS[index]}`}
              >
                {action ? (
                  <IconTile tone={action.tone} icon={action.icon} />
                ) : null}
              </HotbarSlot>
            ))}
          </HotbarSlots>
          {/* Keyed so the toggle starts over when the control changes. */}
          <HotbarLock key={String(locked)} defaultPressed={locked} />
        </Hotbar>
      )}
      code={({ layout, hotbar, size, cooldown, keybinds, cycle, locked }) => {
        const root = attrs({ layout }, { layout: "12x1" })
        const number = cycle
          ? `<HotbarCycle onCycle={cycleHotbar}>${hotbar}</HotbarCycle>`
          : `<HotbarNumber>${hotbar}</HotbarNumber>`
        const slot = [
          "        key={index}",
          size === "default" ? null : `        size="${size}"`,
          keybinds ? "        keybind={KEYS[index]}" : null,
          "        cost={action?.cost}",
          cooldown > 0
            ? `        cooldown={action?.gcd ? ${cooldown / 100} : undefined}`
            : null,
          '        aria-label={action?.name ?? "Empty slot"}',
        ]
          .filter(Boolean)
          .join("\n")
        return `const actions = [
  { name: "Blizzard", tone: "ice", icon: <SnowflakeIcon />, cost: 400, gcd: true },
  { name: "Fire", tone: "fire", icon: <FlameIcon />, cost: 800, gcd: true },
  null, null, null, null, null, null,
  { name: "Limit Break", tone: "gold", icon: <GlobeIcon /> },
  { name: "Teleport", tone: "water", icon: <PersonArmsSpreadIcon /> },
  { name: "Return", tone: "lightning", icon: <GemIcon /> },
  { name: "Sprint", tone: "steel", icon: <PersonRunningIcon /> },
]

<Hotbar${root} aria-label="Hotbar ${hotbar}">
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
  <HotbarLock${attrs({ defaultPressed: locked }, { defaultPressed: false })} />
</Hotbar>`
      }}
    />
  )
}
