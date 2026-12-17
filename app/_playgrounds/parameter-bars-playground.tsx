"use client"

import { Playground, attrs } from "@/app/_components/playground"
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
        hp: { type: "number", label: "HP %", min: 0, max: 100, default: 100 },
        resource: {
          type: "number",
          label: "MP / GP / CP %",
          min: 0,
          max: 100,
          default: 100,
        },
        exp: {
          type: "number",
          label: "EXP",
          min: 0,
          max: 1940,
          step: 10,
          default: 500,
        },
        rested: { type: "boolean", default: true },
        capped: { type: "boolean", label: "Level cap", default: false },
      }}
      stageClassName="min-h-56"
      render={({ kind, hp, resource, exp, rested, capped }) => {
        const form = DISCIPLINES[kind]
        return (
          <ParameterBars>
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
      code={({ kind, hp, resource, exp, rested, capped }) => {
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
        return `<ParameterBars>
  <ParameterBarsTag>ALL</ParameterBarsTag>
  <ParameterBar value={${Math.round((form.hp * hp) / 100)}} max={${form.hp}} />
  <ParameterBar kind="${kind}" value={${Math.round((form.resource * resource) / 100)}} max={${form.resource}} />
  <ParameterBarsExp${expProps} />
</ParameterBars>`
      }}
    />
  )
}
