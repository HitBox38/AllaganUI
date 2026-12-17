"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  Flytext,
  FlytextDamageType,
  FlytextLabel,
  FlytextUnit,
  FlytextValue,
} from "@/registry/allagan/ui/flytext"

const KINDS = [
  "damage-dealt",
  "damage-taken",
  "heal",
  "mp",
  "exp",
  "progress",
  "status",
] as const
const HITS = [
  { value: "normal", label: "Normal" },
  { value: "critical", label: "Critical (!)" },
  { value: "directHit", label: "Direct hit (!!)" },
] as const
const DAMAGE_TYPES = ["none", "physical", "magical"] as const

/* MP and EXP carry their unit after the number. */
const UNITS: Partial<Record<(typeof KINDS)[number], string>> = {
  mp: "MP",
  exp: "EXP",
}

export default function FlytextPlayground() {
  return (
    <Playground
      controls={{
        kind: { type: "select", options: KINDS, default: "damage-dealt" },
        value: { type: "text", default: "417" },
        hit: { type: "select", options: HITS, default: "critical" },
        action: { type: "text", label: "Action name", default: "Bootshine" },
        damageType: {
          type: "select",
          options: DAMAGE_TYPES,
          default: "physical",
        },
        animated: { type: "boolean", label: "Pop in", default: false },
      }}
      render={(values) => {
        const { kind, value, hit, action, damageType, animated } = values
        const unit = UNITS[kind]
        return (
          /* Keyed on every value, so the pop-in plays again on each change. */
          <Flytext key={JSON.stringify(values)} kind={kind} animated={animated}>
            {action ? <FlytextLabel>{action}</FlytextLabel> : null}
            {damageType === "none" ? null : (
              <FlytextDamageType type={damageType} />
            )}
            <FlytextValue
              critical={hit === "critical"}
              directHit={hit === "directHit"}
            >
              {value}
            </FlytextValue>
            {unit ? <FlytextUnit>{unit}</FlytextUnit> : null}
          </Flytext>
        )
      }}
      code={({ kind, value, hit, action, damageType, animated }) => {
        const unit = UNITS[kind]
        const lines = [
          action ? `  <FlytextLabel>${action}</FlytextLabel>` : null,
          damageType === "none"
            ? null
            : `  <FlytextDamageType${attrs(
                { type: damageType },
                { type: "physical" }
              )} />`,
          `  <FlytextValue${attrs(
            {
              critical: hit === "critical",
              directHit: hit === "directHit",
            },
            { critical: false, directHit: false }
          )}>${value}</FlytextValue>`,
          unit ? `  <FlytextUnit>${unit}</FlytextUnit>` : null,
        ].filter(Boolean)
        return `<Flytext${attrs(
          { kind, animated },
          { kind: "damage-dealt", animated: false }
        )}>\n${lines.join("\n")}\n</Flytext>`
      }}
    />
  )
}
