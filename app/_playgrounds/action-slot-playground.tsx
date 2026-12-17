"use client"

import {
  CastleIcon,
  HandHeartIcon,
  MoveRightIcon,
  ShieldIcon,
  SunIcon,
  SwordIcon,
} from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
import { ActionSlot } from "@/registry/allagan/ui/action-slot"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"

/*
 * The demo's Paladin actions. `recast` is the action's full recast in seconds,
 * so the time drawn over the sweep follows the cooldown control.
 */
type Action = {
  tone: IconTone
  icon: typeof SwordIcon
  iconName: string
  recast: number
  cost?: number
  charges?: number
}

const ACTIONS = {
  "Fast Blade": {
    tone: "steel",
    icon: SwordIcon,
    iconName: "SwordIcon",
    recast: 2.5,
  },
  "Holy Spirit": {
    tone: "light",
    icon: SunIcon,
    iconName: "SunIcon",
    recast: 2.5,
    cost: 1000,
  },
  Clemency: {
    tone: "heal",
    icon: HandHeartIcon,
    iconName: "HandHeartIcon",
    recast: 2.5,
    cost: 2000,
  },
  Rampart: {
    tone: "tank",
    icon: CastleIcon,
    iconName: "CastleIcon",
    recast: 90,
  },
  Sentinel: {
    tone: "water",
    icon: ShieldIcon,
    iconName: "ShieldIcon",
    recast: 120,
  },
  Intervene: {
    tone: "gold",
    icon: MoveRightIcon,
    iconName: "MoveRightIcon",
    recast: 30,
    charges: 2,
  },
} satisfies Record<string, Action>
type ActionName = keyof typeof ACTIONS

/* Slot props for the current values: the recast is only drawn while the sweep runs. */
function slotProps(
  name: ActionName,
  {
    size,
    keybind,
    cooldown,
    proc,
    unavailable,
  }: {
    size: "sm" | "default" | "lg"
    keybind: string
    cooldown: number
    proc: boolean
    unavailable: boolean
  }
) {
  const action: Action = ACTIONS[name]
  const sweep = Math.round(cooldown * 100) / 100
  return {
    size,
    keybind: keybind || undefined,
    "aria-label": name,
    cost: action.cost,
    charges: action.charges,
    cooldown: sweep > 0 ? sweep : undefined,
    recast: sweep > 0 ? Math.ceil(sweep * action.recast) : undefined,
    proc,
    unavailable,
  }
}

export default function ActionSlotPlayground() {
  return (
    <Playground
      controls={{
        action: {
          type: "select",
          options: Object.keys(ACTIONS) as ActionName[],
          default: "Holy Spirit",
        },
        size: {
          type: "select",
          options: ["sm", "default", "lg"],
          default: "default",
        },
        keybind: { type: "text", default: "2" },
        cooldown: { type: "number", min: 0, max: 1, step: 0.05, default: 0 },
        proc: { type: "boolean", label: "Proc glow", default: false },
        unavailable: { type: "boolean", default: false },
      }}
      render={({ action, ...values }) => {
        const { tone, icon } = ACTIONS[action]
        return (
          <ActionSlot {...slotProps(action, values)}>
            <IconTile tone={tone} icon={icon} />
          </ActionSlot>
        )
      }}
      code={({ action, ...values }) => {
        const { tone, iconName } = ACTIONS[action]
        return `<ActionSlot${attrs(slotProps(action, values), {
          size: "default",
          proc: false,
          unavailable: false,
        })}>\n  <IconTile${attrs({ tone }, { tone: "steel" })} icon={${iconName}} />\n</ActionSlot>`
      }}
    />
  )
}
