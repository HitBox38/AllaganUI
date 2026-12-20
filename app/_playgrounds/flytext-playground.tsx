"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
  source,
  stateLine,
} from "@/app/_components/playground"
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
const ANIMATED = ["false", "pop", "fly"] as const
const DAMAGE_TYPES = ["none", "physical", "magical"] as const

/* MP and EXP carry their unit after the number. */
const UNITS: Partial<Record<(typeof KINDS)[number], string>> = {
  mp: "MP",
  exp: "EXP",
}

export default function FlytextPlayground() {
  return (
    <Playground
      states={{
        critical: {
          type: "boolean",
          of: "FlytextValue",
          default: true,
          note: "A critical hit: a larger number with a slanted ! after it.",
        },
        directHit: {
          type: "boolean",
          of: "FlytextValue",
          default: false,
          note: "A direct hit: the same size with !!, in place of the single mark.",
        },
        animated: {
          type: "select",
          options: ANIMATED,
          default: "false",
          note: "pop lands the text a little large and stays. fly then drifts it up and fades it, and here goes back to false.",
        },
        hidden: hiddenState,
      }}
      controls={{
        kind: { type: "select", options: KINDS, default: "damage-dealt" },
        value: { type: "text", default: "417" },
        action: { type: "text", label: "Action name", default: "Bootshine" },
        damageType: {
          type: "select",
          options: DAMAGE_TYPES,
          default: "physical",
        },
      }}
      render={(values, set) => {
        const {
          critical,
          directHit,
          animated,
          hidden,
          kind,
          value,
          action,
          damageType,
        } = values
        const unit = UNITS[kind]
        return (
          /* Keyed on every value, so the pop-in plays again on each change. */
          <Flytext
            key={JSON.stringify(values)}
            kind={kind}
            animated={animated === "false" ? false : animated}
            onAnimationEnd={
              animated === "fly" ? () => set("animated", "false") : undefined
            }
            hidden={hidden}
          >
            {action ? <FlytextLabel>{action}</FlytextLabel> : null}
            {damageType === "none" ? null : (
              <FlytextDamageType type={damageType} />
            )}
            <FlytextValue critical={critical} directHit={directHit}>
              {value}
            </FlytextValue>
            {unit ? <FlytextUnit>{unit}</FlytextUnit> : null}
          </Flytext>
        )
      }}
      code={({
        critical,
        directHit,
        animated,
        hidden,
        kind,
        value,
        action,
        damageType,
      }) => {
        const unit = UNITS[kind]
        const lines = [
          action ? `  <FlytextLabel>${jsxText(action)}</FlytextLabel>` : null,
          damageType === "none"
            ? null
            : `  <FlytextDamageType${attrs(
                { type: damageType },
                { type: "physical" }
              )} />`,
          `  <FlytextValue${attrs({
            critical,
            directHit,
          })}>${jsxText(value)}</FlytextValue>`,
          unit ? `  <FlytextUnit>${unit}</FlytextUnit>` : null,
        ].filter(Boolean)
        const props = attrs(
          {
            kind,
            ...(animated === "fly"
              ? {
                  animated: source("animated"),
                  onAnimationEnd: source("() => setAnimated(false)"),
                }
              : { animated: animated === "false" ? undefined : animated }),
            hidden,
          },
          { kind: "damage-dealt" }
        )
        const state =
          animated === "fly"
            ? stateLine("animated", animated, '"fly" | false')
            : ""
        return `${state}<Flytext${props}>\n${lines.join("\n")}\n</Flytext>`
      }}
    />
  )
}
