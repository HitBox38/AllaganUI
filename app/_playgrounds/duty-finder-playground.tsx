"use client"

import * as React from "react"
import {
  FlameIcon,
  ShieldIcon,
  SparklesIcon,
  SwordIcon,
  SwordsIcon,
  WandIcon,
} from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
import { Button } from "@/registry/allagan/ui/button"
import {
  DutyFinder,
  DutyFinderDuty,
  DutyFinderFooter,
  DutyFinderGroup,
  DutyFinderGroupLabel,
  DutyFinderList,
  DutyFinderProfile,
  DutyFinderRoleBonus,
  DutyFinderSelection,
  DutyFinderStat,
} from "@/registry/allagan/ui/duty-finder"
import { IconTile } from "@/registry/allagan/ui/icon-tile"

/* The roulettes of neon-duty-finder-roulette-wiki-01, with the role each one is short of. */
const ROULETTES = [
  { value: "expert", name: "Expert", level: 100, count: 0, role: "tank" },
  {
    value: "high-level",
    name: "High-level Dungeons",
    level: 50,
    count: 1,
    role: "tank",
  },
  { value: "leveling", name: "Leveling", level: 16, count: 0, role: "tank" },
  { value: "trials", name: "Trials", level: 50, count: 0, role: "tank" },
  { value: "msq", name: "Main Scenario", level: 50, count: 0, role: "tank" },
  {
    value: "guildhests",
    name: "Guildhests",
    level: 10,
    count: 0,
    role: "tank",
  },
  {
    value: "alliance",
    name: "Alliance Raids",
    level: 50,
    count: 0,
    role: "healer",
  },
  {
    value: "normal-raids",
    name: "Normal Raids",
    level: 60,
    count: 0,
    role: "tank",
  },
] as const

/* A job per role; the reference's character is a Dark Knight. */
const JOBS = {
  "Dark Knight": {
    role: "Tank",
    tone: "tank",
    job: [SwordIcon, "SwordIcon"],
    mark: [ShieldIcon, "ShieldIcon"],
  },
  Paladin: {
    role: "Tank",
    tone: "tank",
    job: [SwordsIcon, "SwordsIcon"],
    mark: [ShieldIcon, "ShieldIcon"],
  },
  "White Mage": {
    role: "Healer",
    tone: "healer",
    job: [WandIcon, "WandIcon"],
    mark: [SparklesIcon, "SparklesIcon"],
  },
  "Black Mage": {
    role: "DPS",
    tone: "dps",
    job: [FlameIcon, "FlameIcon"],
    mark: [SwordIcon, "SwordIcon"],
  },
} as const
type Job = keyof typeof JOBS

type FinderProps = {
  job: Job
  level: number
  itemLevel: number
  roulettes: number
  bonus: boolean
  initial: number
}

/* The window keeps its own ticks: up to five, as in game. Clear Selection empties them. */
function RouletteFinder({
  job,
  level,
  itemLevel,
  roulettes,
  bonus,
  initial,
}: FinderProps) {
  const duties = ROULETTES.slice(0, roulettes)
  const [selected, setSelected] = React.useState<string[]>(() =>
    duties.slice(0, initial).map((duty) => duty.value)
  )
  const {
    role,
    tone,
    job: [JobIcon],
    mark: [RoleIcon],
  } = JOBS[job]
  return (
    <DutyFinder>
      <DutyFinderProfile
        level={level}
        itemLevel={itemLevel}
        job={job}
        jobIcon={<JobIcon />}
        role={role}
        roleIcon={
          <IconTile
            tone={tone}
            icon={<RoleIcon />}
            className="size-6 rounded-[0.2rem]"
          />
        }
      />
      <DutyFinderList
        aria-label="Duty Roulette"
        value={selected}
        onValueChange={(value) => {
          if (value.length <= 5) setSelected(value)
        }}
      >
        <DutyFinderGroup>
          <DutyFinderGroupLabel>Duty Roulette</DutyFinderGroupLabel>
          {duties.map((duty) => (
            <DutyFinderDuty
              key={duty.value}
              value={duty.value}
              level={duty.level}
              count={duty.count}
              bonus={bonus ? <DutyFinderRoleBonus role={duty.role} /> : null}
            >
              {duty.name}
            </DutyFinderDuty>
          ))}
        </DutyFinderGroup>
      </DutyFinderList>
      <DutyFinderStat label="Other Parties Recruiting">25</DutyFinderStat>
      <DutyFinderSelection label={`${selected.length}/5 Selected`}>
        {duties
          .filter((duty) => selected.includes(duty.value))
          .map((duty) => (
            <p key={duty.value}>{duty.name}</p>
          ))}
      </DutyFinderSelection>
      <DutyFinderFooter>
        <Button
          disabled={selected.length === 0}
          onClick={() => setSelected([])}
          className="ml-auto min-w-[8.6875rem]"
        >
          Clear Selection
        </Button>
        <Button className="min-w-[8.6875rem]">Join</Button>
      </DutyFinderFooter>
    </DutyFinder>
  )
}

export default function DutyFinderPlayground() {
  return (
    <Playground
      controls={{
        job: {
          type: "select",
          options: Object.keys(JOBS) as Job[],
          default: "Dark Knight",
        },
        level: { type: "number", min: 1, max: 100, default: 100 },
        itemLevel: { type: "number", min: 1, max: 730, default: 726 },
        roulettes: { type: "number", min: 1, max: 8, default: 8 },
        selected: {
          type: "number",
          label: "Ticked at start",
          min: 0,
          max: 5,
          default: 0,
        },
        bonus: { type: "boolean", label: "Adventurer in Need", default: true },
      }}
      stageClassName="min-h-[38rem]"
      render={({ job, level, itemLevel, roulettes, selected, bonus }) => (
        <RouletteFinder
          key={`${roulettes}-${selected}`}
          job={job}
          level={level}
          itemLevel={itemLevel}
          roulettes={roulettes}
          bonus={bonus}
          initial={selected}
        />
      )}
      code={({ job, level, itemLevel, roulettes, selected, bonus }) => {
        const { role, tone, job: jobIcon, mark } = JOBS[job]
        const duties = ROULETTES.slice(0, roulettes)
        const ticked = duties.slice(0, selected).map((duty) => duty.value)
        const first = duties[0]
        return [
          "<DutyFinder>",
          `  <DutyFinderProfile${attrs({ level: String(level), itemLevel: String(itemLevel), job, role })}`,
          `    jobIcon={<${jobIcon[1]} />}`,
          `    roleIcon={<IconTile tone="${tone}" icon={<${mark[1]} />} />}`,
          "  />",
          `  <DutyFinderList aria-label="Duty Roulette" defaultValue={${JSON.stringify(ticked)}}>`,
          "    <DutyFinderGroup>",
          "      <DutyFinderGroupLabel>Duty Roulette</DutyFinderGroupLabel>",
          `      <DutyFinderDuty${attrs({ value: first.value, level: first.level, count: first.count })}${
            bonus
              ? `\n        bonus={<DutyFinderRoleBonus role="${first.role}" />}\n      `
              : ""
          }>`,
          `        ${first.name}`,
          "      </DutyFinderDuty>",
          duties.length > 1
            ? `      {/* …${duties.length - 1} more roulettes */}`
            : null,
          "    </DutyFinderGroup>",
          "  </DutyFinderList>",
          '  <DutyFinderStat label="Other Parties Recruiting">25</DutyFinderStat>',
          `  <DutyFinderSelection label="${ticked.length}/5 Selected">`,
          ...duties.slice(0, selected).map((duty) => `    <p>${duty.name}</p>`),
          "  </DutyFinderSelection>",
          "  <DutyFinderFooter>",
          `    <Button${attrs({ disabled: ticked.length === 0 }, { disabled: false })}>Clear Selection</Button>`,
          "    <Button>Join</Button>",
          "  </DutyFinderFooter>",
          "</DutyFinder>",
        ]
          .filter((line) => line !== null)
          .join("\n")
      }}
    />
  )
}
