"use client"

import {
  CastleIcon,
  HandHeartIcon,
  MoveRightIcon,
  ShieldIcon,
  SunIcon,
  SwordIcon,
} from "lucide-react"

import { Playground, attrs, hiddenState } from "@/app/_components/playground"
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
  /* Keeps more than one use ready: the charges state says how many. */
  charges?: boolean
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
    charges: true,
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
    charges,
    proc,
    unavailable,
    disabled,
    hidden,
  }: {
    size: "sm" | "default" | "lg"
    keybind: string
    cooldown: number
    charges: number
    proc: boolean
    unavailable: boolean
    disabled: boolean
    hidden: boolean
  }
) {
  const action: Action = ACTIONS[name]
  const sweep = Math.round(cooldown * 100) / 100
  return {
    size,
    keybind: keybind || undefined,
    "aria-label": name,
    cost: action.cost,
    charges: action.charges ? charges : undefined,
    cooldown: sweep > 0 ? sweep : undefined,
    recast: sweep > 0 ? Math.ceil(sweep * action.recast) : undefined,
    proc,
    unavailable: unavailable || (action.charges && charges === 0),
    disabled,
    hidden,
  }
}

export default function ActionSlotPlayground() {
  return (
    <Playground
      states={{
        cooldown: {
          type: "number",
          min: 0,
          max: 1,
          step: 0.05,
          default: 0,
          note: "The share of the recast still to run: the dark sweep and the seconds over it.",
        },
        charges: {
          type: "number",
          min: 0,
          max: 2,
          default: 2,
          note: "The uses left of an action that stores them, here Intervene. With none left the slot is also unavailable.",
        },
        proc: {
          type: "boolean",
          default: false,
          note: "The marching border of a combo or a proc that is ready.",
        },
        unavailable: {
          type: "boolean",
          default: false,
          note: "The game's own dimming of an action you can't use now, such as out of range. It won't fire, but can still be focused.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Turns the slot off with a plain fade, and ignores clicks and the keyboard. For the game's look, use unavailable.",
        },
        hidden: hiddenState,
      }}
      controls={{
        action: {
          type: "select",
          options: Object.keys(ACTIONS) as ActionName[],
          default: "Intervene",
        },
        size: {
          type: "select",
          options: ["sm", "default", "lg"],
          default: "default",
        },
        keybind: { type: "text", default: "2" },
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
        })}>\n  <IconTile${attrs({ tone }, { tone: "steel" })} icon={${iconName}} />\n</ActionSlot>`
      }}
    />
  )
}
