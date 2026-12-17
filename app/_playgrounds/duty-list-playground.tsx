"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  DutyList,
  DutyListObjective,
  DutyListQuest,
  DutyListTitle,
} from "@/registry/allagan/ui/duty-list"

const KINDS = [
  { value: "msq", label: "Main scenario" },
  { value: "side", label: "Side quest" },
  { value: "feature", label: "Feature quest" },
  { value: "report", label: "Ready to turn in" },
] as const

/* Close to Home's steps, from the Gridania HUD guide. */
const OBJECTIVES = [
  "Attune yourself to the aetheryte found inside the city.",
  "Visit the Conjurers' Guild.",
  "Listen to Parsemontret's explanation of the markets.",
]

const jsx = (text: string) => text.replaceAll("'", "&apos;")

export default function DutyListPlayground() {
  return (
    <Playground
      controls={{
        title: { type: "text", label: "Quest", default: "Close to Home" },
        kind: { type: "select", options: KINDS, default: "msq" },
        tone: { type: "select", options: ["white", "gold"], default: "white" },
        objectives: { type: "number", min: 1, max: 3, default: 3 },
        complete: {
          type: "number",
          label: "Completed",
          min: 0,
          max: 3,
          default: 1,
        },
      }}
      render={({ title, kind, tone, objectives, complete }) => (
        <DutyList className="w-[28.375rem]">
          <DutyListQuest>
            <DutyListTitle kind={kind} tone={tone}>
              {title}
            </DutyListTitle>
            {OBJECTIVES.slice(0, objectives).map((objective, index) => (
              <DutyListObjective key={objective} complete={index < complete}>
                {objective}
              </DutyListObjective>
            ))}
          </DutyListQuest>
        </DutyList>
      )}
      code={({ title, kind, tone, objectives, complete }) => {
        const steps = OBJECTIVES.slice(0, objectives)
          .map(
            (objective, index) =>
              `\n    <DutyListObjective${attrs(
                { complete: index < complete },
                { complete: false }
              )}>\n      ${jsx(objective)}\n    </DutyListObjective>`
          )
          .join("")
        return `<DutyList className="w-[28.375rem]">\n  <DutyListQuest>\n    <DutyListTitle${attrs(
          { kind, tone },
          { kind: "side", tone: "white" }
        )}>${title}</DutyListTitle>${steps}\n  </DutyListQuest>\n</DutyList>`
      }}
    />
  )
}
