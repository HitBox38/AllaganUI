"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  ExpBar,
  ExpBarJob,
  ExpBarLevel,
  ExpBarRested,
  ExpBarValue,
} from "@/registry/allagan/ui/exp-bar"

/* The EXP a Lv6 Lancer needs for level 7, from the manual's bar. */
const MAX = 1940

export default function ExpBarPlayground() {
  return (
    <Playground
      controls={{
        job: { type: "text", default: "LNC" },
        level: { type: "number", min: 1, max: 100, default: 6 },
        value: {
          type: "number",
          label: "EXP",
          min: 0,
          max: MAX,
          step: 10,
          default: 500,
        },
        rested: { type: "boolean", label: "Resting (moon)", default: true },
        capped: { type: "boolean", label: "Level cap", default: false },
      }}
      render={({ job, level, value, rested, capped }) => (
        <ExpBar
          {...(capped ? { capped: true as const } : { value, max: MAX })}
          className="w-[35rem]"
        >
          <ExpBarJob>{job}</ExpBarJob>
          <ExpBarLevel>{level}</ExpBarLevel>
          <ExpBarValue />
          {rested ? <ExpBarRested /> : null}
        </ExpBar>
      )}
      code={({ job, level, value, rested, capped }) =>
        `<ExpBar${attrs(
          capped ? { capped } : { value, max: MAX },
          {}
        )} className="w-[35rem]">\n  <ExpBarJob>${job}</ExpBarJob>\n  <ExpBarLevel>${level}</ExpBarLevel>\n  <ExpBarValue />${
          rested ? "\n  <ExpBarRested />" : ""
        }\n</ExpBar>`
      }
    />
  )
}
