"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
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
      states={{
        kind: {
          type: "select",
          of: "DutyListTitle",
          options: KINDS,
          default: "msq",
          note: "The marker after the name. It turns into a green check when the quest is ready to turn in.",
        },
        first: {
          type: "boolean",
          prop: "complete",
          of: "DutyListObjective",
          default: true,
          note: "Dims the first step and checks it off.",
        },
        second: {
          type: "boolean",
          prop: "complete",
          of: "DutyListObjective",
          default: false,
          note: "Does the same for the second step.",
        },
        third: {
          type: "boolean",
          prop: "complete",
          of: "DutyListObjective",
          default: false,
          note: "Does the same for the third step.",
        },
        hidden: hiddenState,
      }}
      controls={{
        title: { type: "text", label: "Quest", default: "Close to Home" },
        tone: { type: "select", options: ["white", "gold"], default: "white" },
        objectives: { type: "number", min: 1, max: 3, default: 3 },
      }}
      render={({
        kind,
        first,
        second,
        third,
        hidden,
        title,
        tone,
        objectives,
      }) => (
        <DutyList hidden={hidden} className="w-[28.375rem]">
          <DutyListQuest>
            <DutyListTitle kind={kind} tone={tone}>
              {title}
            </DutyListTitle>
            {OBJECTIVES.slice(0, objectives).map((objective, index) => (
              <DutyListObjective
                key={objective}
                complete={[first, second, third][index]}
              >
                {objective}
              </DutyListObjective>
            ))}
          </DutyListQuest>
        </DutyList>
      )}
      code={({
        kind,
        first,
        second,
        third,
        hidden,
        title,
        tone,
        objectives,
      }) => {
        const steps = OBJECTIVES.slice(0, objectives)
          .map(
            (objective, index) =>
              `\n    <DutyListObjective${attrs(
                { complete: [first, second, third][index] },
                { complete: false }
              )}>\n      ${jsx(objective)}\n    </DutyListObjective>`
          )
          .join("")
        return `<DutyList${attrs({ hidden })} className="w-[28.375rem]">\n  <DutyListQuest>\n    <DutyListTitle${attrs(
          { kind, tone },
          { kind: "side", tone: "white" }
        )}>${jsxText(title)}</DutyListTitle>${steps}\n  </DutyListQuest>\n</DutyList>`
      }}
    />
  )
}
