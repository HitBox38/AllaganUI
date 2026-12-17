"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  JobGauge,
  JobGaugeBar,
  JobGaugeBlackMage,
  JobGaugeSamurai,
  JobGaugeStacks,
  JobGaugeWhiteMage,
} from "@/registry/allagan/ui/job-gauge"

const JOBS = [
  { value: "white-mage", label: "White Mage" },
  { value: "white-mage-simple", label: "White Mage (Simple Mode)" },
  { value: "samurai", label: "Samurai" },
  { value: "black-mage", label: "Black Mage" },
] as const

const ELEMENTS = [
  { value: "none", label: "None" },
  { value: "fire", label: "Astral Fire" },
  { value: "ice", label: "Umbral Ice" },
] as const

/* Samurai's sen in the gauge's order; the extra control lights the first n. */
const SEN = ["setsu", "getsu", "ka"] as const

type Job = (typeof JOBS)[number]["value"]
type Element = (typeof ELEMENTS)[number]["value"]
type Values = {
  job: Job
  stacks: number
  gauge: number
  extra: number
  element: Element
}

/*
 * Each job's gauge has its own resources, so the three sliders mean what
 * their labels list, in job order: White Mage, Samurai, Black Mage.
 */
function JobGaugePreview({ job, stacks, gauge, extra, element }: Values) {
  switch (job) {
    case "white-mage":
      return (
        <JobGaugeWhiteMage lilies={stacks} bloodLily={extra} timer={gauge} />
      )
    case "white-mage-simple":
      return (
        <JobGauge aria-label="Healing Gauge (Simple Mode)">
          <JobGaugeStacks
            shape="diamond"
            tone="blue"
            value={stacks}
            max={3}
            aria-label="Lilies"
          />
          <JobGaugeBar tone="blue" value={gauge} aria-label="Lily timer" />
          <JobGaugeStacks
            shape="chevron"
            tone="pink"
            value={extra}
            max={3}
            aria-label="Blood Lily"
          />
        </JobGauge>
      )
    case "samurai":
      return (
        <JobGaugeSamurai
          sen={Object.fromEntries(
            SEN.slice(0, extra).map((key) => [key, true])
          )}
          kenki={gauge}
          meditation={stacks}
        />
      )
    case "black-mage":
      return (
        <JobGaugeBlackMage
          element={element === "none" ? undefined : element}
          stacks={stacks}
          polyglotTimer={gauge}
          polyglot={extra}
        />
      )
  }
}

function jobGaugeCode({ job, stacks, gauge, extra, element }: Values) {
  switch (job) {
    case "white-mage":
      return `<JobGaugeWhiteMage lilies={${stacks}} bloodLily={${extra}} timer={${gauge}} />`
    case "white-mage-simple":
      return `<JobGauge aria-label="Healing Gauge (Simple Mode)">\n  <JobGaugeStacks shape="diamond" tone="blue" value={${stacks}} max={3} aria-label="Lilies" />\n  <JobGaugeBar tone="blue" value={${gauge}} aria-label="Lily timer" />\n  <JobGaugeStacks shape="chevron" tone="pink" value={${extra}} max={3} aria-label="Blood Lily" />\n</JobGauge>`
    case "samurai": {
      const sen = SEN.slice(0, extra)
        .map((key) => `${key}: true`)
        .join(", ")
      return `<JobGaugeSamurai${
        sen ? ` sen={{ ${sen} }}` : ""
      } kenki={${gauge}} meditation={${stacks}} />`
    }
    case "black-mage":
      return `<JobGaugeBlackMage${attrs(
        {
          element: element === "none" ? undefined : element,
          stacks: element === "none" ? undefined : stacks,
          polyglotTimer: gauge,
          polyglot: extra,
        },
        { stacks: 0, polyglotTimer: 0, polyglot: 0 }
      )} />`
  }
}

export default function JobGaugePlayground() {
  return (
    <Playground
      controls={{
        job: { type: "select", options: JOBS, default: "white-mage" },
        stacks: {
          type: "number",
          label: "Lilies · Meditation · Fire/Ice stacks",
          min: 0,
          max: 3,
          default: 2,
        },
        gauge: {
          type: "number",
          label: "Lily timer · Kenki · Polyglot timer",
          min: 0,
          max: 100,
          default: 63,
        },
        extra: {
          type: "number",
          label: "Blood Lily · Sen · Polyglots",
          min: 0,
          max: 3,
          default: 3,
        },
        element: {
          type: "select",
          label: "Element (Black Mage)",
          options: ELEMENTS,
          default: "fire",
        },
      }}
      stageClassName="min-h-96"
      render={(values) => <JobGaugePreview {...values} />}
      code={jobGaugeCode}
    />
  )
}
