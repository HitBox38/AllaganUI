"use client"

import {
  FlameIcon,
  ShieldIcon,
  SparklesIcon,
  SwordIcon,
  SwordsIcon,
  WandIcon,
} from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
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
  { value: "mentor", name: "Mentor", level: 100, count: "-", role: "tank" },
] as const

const MENTOR = ROULETTES.length - 1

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
  selected: string[]
  onSelectedChange: (selected: string[]) => void
  current: boolean
  locked: boolean
  dutyDisabled: boolean
  listDisabled: boolean
  hidden: boolean
  onClose: () => void
}

/* "leveling, trials" as the list's value, and back: duties in the list, each once, up to five. */
const parseValue = (text: string, roulettes: number) =>
  [...new Set(text.split(",").map((part) => part.trim()))]
    .filter((part) =>
      ROULETTES.slice(0, roulettes).some((duty) => duty.value === part)
    )
    .slice(0, 5)
const formatValue = (value: string[]) => value.join(", ")

/* Up to five ticks, as in game. Clear Selection empties them. */
function RouletteFinder({
  job,
  level,
  itemLevel,
  roulettes,
  bonus,
  selected,
  onSelectedChange,
  current,
  locked,
  dutyDisabled,
  listDisabled,
  hidden,
  onClose,
}: FinderProps) {
  const duties = ROULETTES.slice(0, roulettes)
  const {
    role,
    tone,
    job: [JobIcon],
    mark: [RoleIcon],
  } = JOBS[job]
  return (
    <DutyFinder hidden={hidden} onClose={onClose}>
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
          if (value.length <= 5) onSelectedChange(value)
        }}
        disabled={listDisabled}
      >
        <DutyFinderGroup>
          <DutyFinderGroupLabel>Duty Roulette</DutyFinderGroupLabel>
          {duties.map((duty, index) => (
            <DutyFinderDuty
              key={duty.value}
              value={duty.value}
              level={duty.level}
              count={duty.count}
              current={current && index === 0}
              locked={locked && index === MENTOR}
              disabled={dutyDisabled && index === 1}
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
          onClick={() => onSelectedChange([])}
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
      states={{
        value: {
          type: "text",
          of: "DutyFinderList",
          default: "",
          note: "The ticked duties, up to five, such as leveling, trials. Tick a duty and this follows.",
        },
        current: {
          type: "boolean",
          of: "DutyFinderDuty",
          default: false,
          note: "Keeps the warm band, which the game draws on the duty under your cursor, on the first duty. Use it for the one whose details you show.",
        },
        dutyDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "DutyFinderDuty",
          default: false,
          note: "Dims the second duty and keeps it from being ticked. For a duty not unlocked yet, use locked.",
        },
        locked: {
          type: "boolean",
          of: "DutyFinderDuty",
          default: true,
          note: "Puts a padlock in place of Mentor's checkbox: it isn't unlocked yet.",
        },
        listDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "DutyFinderList",
          default: false,
          note: "Dims every duty and keeps them all from being ticked.",
        },
        hidden: {
          ...hiddenState,
          note: "Takes the window off the screen. Its close cross sets this.",
        },
      }}
      controls={{
        job: {
          type: "select",
          options: Object.keys(JOBS) as Job[],
          default: "Dark Knight",
        },
        level: { type: "number", min: 1, max: 100, default: 100 },
        itemLevel: { type: "number", min: 1, max: 730, default: 726 },
        roulettes: { type: "number", min: 1, max: 9, default: 9 },
        bonus: { type: "boolean", label: "Adventurer in Need", default: true },
      }}
      stageClassName="min-h-[38rem]"
      render={({ value, ...values }, set) => (
        <RouletteFinder
          {...values}
          selected={parseValue(value, values.roulettes)}
          onSelectedChange={(selected) => set("value", formatValue(selected))}
          onClose={() => set("hidden", true)}
        />
      )}
      code={({
        value,
        current,
        dutyDisabled,
        locked,
        listDisabled,
        hidden,
        job,
        level,
        itemLevel,
        roulettes,
        bonus,
      }) => {
        const { role, tone, job: jobIcon, mark } = JOBS[job]
        const duties = ROULETTES.slice(0, roulettes)
        const ticked = parseValue(value, roulettes)
        const row = (duty: (typeof ROULETTES)[number], state = {}) => [
          `      <DutyFinderDuty${attrs({ value: duty.value, level: duty.level, count: duty.count, ...state })}${
            bonus
              ? `\n        bonus={<DutyFinderRoleBonus role="${duty.role}" />}\n      `
              : ""
          }>`,
          `        ${duty.name}`,
          "      </DutyFinderDuty>",
        ]
        return [
          stateLine("selected", ticked, "string[]").trimEnd(),
          stateLine("hidden", hidden).trimEnd(),
          "",
          "<DutyFinder hidden={hidden} onClose={() => setHidden(true)}>",
          `  <DutyFinderProfile${attrs({ level: String(level), itemLevel: String(itemLevel), job, role })}`,
          `    jobIcon={<${jobIcon[1]} />}`,
          `    roleIcon={<IconTile tone="${tone}" icon={<${mark[1]} />} />}`,
          "  />",
          `  <DutyFinderList aria-label="Duty Roulette"${attrs({ ...controlled("value", "onValueChange", "selected"), disabled: listDisabled })}>`,
          "    <DutyFinderGroup>",
          "      <DutyFinderGroupLabel>Duty Roulette</DutyFinderGroupLabel>",
          ...row(duties[0], { current }),
          ...(dutyDisabled && duties[1]
            ? row(duties[1], { disabled: true })
            : []),
          duties.length > 1 ? "      {/* …the other roulettes */}" : null,
          ...(locked && duties[MENTOR]
            ? row(duties[MENTOR], { locked: true })
            : []),
          "    </DutyFinderGroup>",
          "  </DutyFinderList>",
          '  <DutyFinderStat label="Other Parties Recruiting">25</DutyFinderStat>',
          "  <DutyFinderSelection label={`${selected.length}/5 Selected`}>",
          "    {selected.map((name) => (",
          "      <p key={name}>{name}</p>",
          "    ))}",
          "  </DutyFinderSelection>",
          "  <DutyFinderFooter>",
          "    <Button disabled={selected.length === 0} onClick={() => setSelected([])}>Clear Selection</Button>",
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
