"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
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
      states={{
        value: {
          type: "number",
          min: 0,
          max: MAX,
          step: 10,
          default: 500,
          note: "The EXP earned so far. A gain lights up the stretch it fills.",
        },
        capped: {
          type: "boolean",
          default: false,
          note: "At the level cap the bar stays empty and reads EXP -/-. It takes the place of value and max.",
        },
        hidden: hiddenState,
      }}
      controls={{
        job: { type: "text", default: "LNC" },
        level: { type: "number", min: 1, max: 100, default: 6 },
        rested: { type: "boolean", label: "Resting (moon)", default: true },
      }}
      render={({ value, capped, hidden, job, level, rested }) => (
        <ExpBar
          {...(capped ? { capped: true as const } : { value, max: MAX })}
          hidden={hidden}
          className="w-[35rem]"
        >
          <ExpBarJob>{job}</ExpBarJob>
          <ExpBarLevel>{level}</ExpBarLevel>
          <ExpBarValue />
          {rested ? <ExpBarRested /> : null}
        </ExpBar>
      )}
      code={({ value, capped, hidden, job, level, rested }) =>
        `<ExpBar${attrs(
          capped ? { capped, hidden } : { value, max: MAX, hidden }
        )} className="w-[35rem]">\n  <ExpBarJob>${jsxText(job)}</ExpBarJob>\n  <ExpBarLevel>${level}</ExpBarLevel>\n  <ExpBarValue />${
          rested ? "\n  <ExpBarRested />" : ""
        }\n</ExpBar>`
      }
    />
  )
}
