"use client"

import type * as React from "react"
import {
  DropletIcon,
  FootprintsIcon,
  GlassesIcon,
  MicOffIcon,
  ShieldCheckIcon,
  ShieldEllipsisIcon,
  ShieldIcon,
  ShieldPlusIcon,
  SparklesIcon,
  SunIcon,
  SwordsIcon,
  TornadoIcon,
  WeightIcon,
  ZapIcon,
} from "lucide-react"

import { Playground, attrs, hiddenState } from "@/app/_components/playground"
import type { IconTone } from "@/registry/allagan/ui/icon-tile"
import {
  StatusEffect,
  StatusEffectIcon,
  StatusEffects,
  StatusEffectStacks,
  StatusEffectTimer,
} from "@/registry/allagan/ui/status-effects"

type Effect = {
  name: string
  icon: React.ReactElement
  iconName: string
  dispellable?: boolean
  tone?: IconTone
  timer: string
}

/* The Solo crop's seven debuffs: Silence onward can be cleansed with Esuna. */
const DEBUFFS: Effect[] = [
  { name: "Heavy", icon: <WeightIcon />, iconName: "WeightIcon", timer: "14" },
  {
    name: "Bind",
    icon: <FootprintsIcon />,
    iconName: "FootprintsIcon",
    timer: "9",
  },
  {
    name: "Confused",
    icon: <TornadoIcon />,
    iconName: "TornadoIcon",
    timer: "6",
  },
  {
    name: "Silence",
    icon: <MicOffIcon />,
    iconName: "MicOffIcon",
    dispellable: true,
    timer: "11",
  },
  {
    name: "Paralysis",
    icon: <ZapIcon />,
    iconName: "ZapIcon",
    dispellable: true,
    timer: "21",
  },
  {
    name: "Blind",
    icon: <GlassesIcon />,
    iconName: "GlassesIcon",
    dispellable: true,
    timer: "17",
  },
  {
    name: "Poison",
    icon: <DropletIcon />,
    iconName: "DropletIcon",
    dispellable: true,
    timer: "2m",
  },
]

/* Paladin buffs, named as the Actions & Traits window lists their actions. */
const BUFFS: Effect[] = [
  {
    name: "Fight or Flight",
    icon: <SwordsIcon />,
    iconName: "SwordsIcon",
    tone: "fire",
    timer: "20",
  },
  {
    name: "Iron Will",
    icon: <ShieldIcon />,
    iconName: "ShieldIcon",
    tone: "tank",
    timer: "",
  },
  {
    name: "Divine Veil",
    icon: <SparklesIcon />,
    iconName: "SparklesIcon",
    tone: "light",
    timer: "30",
  },
  {
    name: "Passage of Arms",
    icon: <SunIcon />,
    iconName: "SunIcon",
    tone: "light",
    timer: "18",
  },
  {
    name: "Holy Sheltron",
    icon: <ShieldEllipsisIcon />,
    iconName: "ShieldEllipsisIcon",
    tone: "tank",
    timer: "8",
  },
  {
    name: "Bulwark",
    icon: <ShieldPlusIcon />,
    iconName: "ShieldPlusIcon",
    tone: "tank",
    timer: "10",
  },
  {
    name: "Hallowed Ground",
    icon: <ShieldCheckIcon />,
    iconName: "ShieldCheckIcon",
    tone: "light",
    timer: "10",
  },
]

export default function StatusEffectsPlayground() {
  return (
    <Playground
      states={{
        dispellable: {
          type: "boolean",
          of: "StatusEffect",
          default: true,
          note: "Lights a pale blue bar over an effect that Esuna can remove, here the debuffs from Silence on.",
        },
        expiring: {
          type: "boolean",
          of: "StatusEffect",
          default: false,
          note: "Blinks the icon's edge white when an effect is about to wear off, here the first one.",
        },
        hidden: hiddenState,
      }}
      controls={{
        kind: {
          type: "select",
          options: ["debuff", "buff"],
          default: "debuff",
        },
        count: { type: "number", label: "Effects", min: 1, max: 7, default: 7 },
        timers: { type: "boolean", label: "Time left", default: false },
        stacks: { type: "boolean", label: "Stacks on first", default: false },
      }}
      stageClassName="min-h-48"
      render={({
        dispellable,
        expiring,
        hidden,
        kind,
        count,
        timers,
        stacks,
      }) => {
        const effects = (kind === "debuff" ? DEBUFFS : BUFFS).slice(0, count)
        return (
          // Drawn half again as large as the HUD's, to show the detail.
          <div className="origin-center scale-150">
            <StatusEffects aria-label="Status effects" hidden={hidden}>
              {effects.map((effect, index) => (
                <StatusEffect
                  key={effect.name}
                  kind={kind}
                  dispellable={dispellable && effect.dispellable}
                  expiring={expiring && index === 0}
                  aria-label={effect.name}
                >
                  <StatusEffectIcon icon={effect.icon} tone={effect.tone}>
                    {stacks && index === 0 ? (
                      <StatusEffectStacks>3</StatusEffectStacks>
                    ) : null}
                  </StatusEffectIcon>
                  {timers && effect.timer ? (
                    <StatusEffectTimer>{effect.timer}</StatusEffectTimer>
                  ) : null}
                </StatusEffect>
              ))}
            </StatusEffects>
          </div>
        )
      }}
      code={({
        dispellable,
        expiring,
        hidden,
        kind,
        count,
        timers,
        stacks,
      }) => {
        const effects = (kind === "debuff" ? DEBUFFS : BUFFS).slice(0, count)
        const rows = effects.map((effect) => {
          const fields = [
            `name: ${JSON.stringify(effect.name)}`,
            `icon: <${effect.iconName} />`,
            effect.tone ? `tone: ${JSON.stringify(effect.tone)}` : null,
            dispellable && effect.dispellable ? "dispellable: true" : null,
            timers && effect.timer
              ? `timer: ${JSON.stringify(effect.timer)}`
              : null,
          ].filter(Boolean)
          return `  { ${fields.join(", ")} },`
        })
        const props = attrs({ kind }, { kind: "buff" })
        const dispel =
          dispellable && effects.some((effect) => effect.dispellable)
            ? "\n      dispellable={effect.dispellable}"
            : ""
        const expire = expiring ? "\n      expiring={index === 0}" : ""
        const icon = effects.some((effect) => effect.tone)
          ? "<StatusEffectIcon icon={effect.icon} tone={effect.tone}"
          : "<StatusEffectIcon icon={effect.icon}"
        const iconLine = stacks
          ? `      ${icon}>\n        {index === 0 ? <StatusEffectStacks>3</StatusEffectStacks> : null}\n      </StatusEffectIcon>`
          : `      ${icon} />`
        const timer = timers
          ? "\n      {effect.timer ? (\n        <StatusEffectTimer>{effect.timer}</StatusEffectTimer>\n      ) : null}"
          : ""
        const params = expiring || stacks ? "(effect, index)" : "(effect)"
        return `type Effect = {
  name: string
  icon: React.ReactElement
  tone?: IconTone
  dispellable?: boolean
  timer?: string
}

const effects: Effect[] = [
${rows.join("\n")}
]

<StatusEffects aria-label="Status effects"${attrs({ hidden })}>
  {effects.map(${params} => (
    <StatusEffect
      key={effect.name}${props ? "\n     " + props : ""}${dispel}${expire}
      aria-label={effect.name}
    >
${iconLine}${timer}
    </StatusEffect>
  ))}
</StatusEffects>`
      }}
    />
  )
}
