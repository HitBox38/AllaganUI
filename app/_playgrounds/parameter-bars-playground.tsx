"use client"

import { Playground, attrs, hiddenState } from "@/app/_components/playground"
import {
  ParameterBar,
  ParameterBars,
  ParameterBarsExp,
  ParameterBarsTag,
} from "@/registry/allagan/ui/parameter-bars"

/* The three forms the demo draws: a Lv6 Lancer, then a Miner and a Carpenter at the cap. */
const DISCIPLINES = {
  mp: { job: "LNC", level: 6, hp: 144, resource: 10000 },
  gp: { job: "MIN", level: 100, hp: 30472, resource: 952 },
  cp: { job: "CRP", level: 100, hp: 30472, resource: 708 },
} as const

export default function ParameterBarsPlayground() {
  return (
    <Playground
      states={{
        hp: {
          type: "number",
          prop: "value",
          of: "ParameterBar (HP)",
          min: 0,
          max: 100,
          default: 100,
          note: "The HP left, set here as a percentage of max. A hit leaves a pale trail that drains away.",
        },
        resource: {
          type: "number",
          prop: "value",
          of: "ParameterBar (MP)",
          min: 0,
          max: 100,
          default: 100,
          note: "The same for MP, or for the GP and CP of gatherers and crafters.",
        },
        exp: {
          type: "number",
          prop: "value",
          of: "ParameterBarsExp",
          min: 0,
          max: 1940,
          step: 10,
          default: 500,
          note: "The EXP earned so far. A gain lights up the stretch it fills.",
        },
        rested: {
          type: "boolean",
          of: "ParameterBarsExp",
          default: true,
          note: "Draws the crescent moon of the rested EXP bonus at the end of the bar.",
        },
        capped: {
          type: "boolean",
          of: "ParameterBarsExp",
          default: false,
          note: "At the level cap the EXP bar stays empty and reads EXP -/-.",
        },
        hidden: hiddenState,
      }}
      controls={{
        kind: {
          type: "select",
          label: "Discipline",
          options: [
            { value: "mp", label: "War & Magic (MP)" },
            { value: "gp", label: "Gatherer (GP)" },
            { value: "cp", label: "Crafter (CP)" },
          ],
          default: "mp",
        },
      }}
      stageClassName="min-h-56"
      render={({ hp, resource, exp, rested, capped, hidden, kind }) => {
        const form = DISCIPLINES[kind]
        return (
          <ParameterBars hidden={hidden}>
            <ParameterBarsTag>ALL</ParameterBarsTag>
            <ParameterBar
              kind="hp"
              value={Math.round((form.hp * hp) / 100)}
              max={form.hp}
            />
            <ParameterBar
              kind={kind}
              value={Math.round((form.resource * resource) / 100)}
              max={form.resource}
            />
            <ParameterBarsExp
              job={form.job}
              level={capped ? 100 : form.level}
              value={capped ? 0 : exp}
              max={capped ? undefined : 1940}
              rested={rested}
              capped={capped}
            />
          </ParameterBars>
        )
      }}
      code={({ hp, resource, exp, rested, capped, hidden, kind }) => {
        const form = DISCIPLINES[kind]
        const expProps = attrs(
          {
            job: form.job,
            level: capped ? 100 : form.level,
            value: capped ? 0 : exp,
            max: capped ? undefined : 1940,
            rested,
            capped,
          },
          { rested: false, capped: false }
        )
        return `<ParameterBars${attrs({ hidden })}>
  <ParameterBarsTag>ALL</ParameterBarsTag>
  <ParameterBar value={${Math.round((form.hp * hp) / 100)}} max={${form.hp}} />
  <ParameterBar kind="${kind}" value={${Math.round((form.resource * resource) / 100)}} max={${form.resource}} />
  <ParameterBarsExp${expProps} />
</ParameterBars>`
      }}
    />
  )
}
