import type * as React from "react"
import Link from "next/link"
import { cn } from "cn"

import {
  ComponentBrowser,
  type BrowserGroup,
} from "@/app/_components/home/component-browser"
import { CodeCard } from "@/app/_components/home/code-card"
import { LightTheme } from "@/app/_components/home/light-theme"
import { DiamondRule, Eyebrow } from "@/app/_components/home/ornament"
import { siteHeading } from "@/app/_components/site-link"
import {
  SameCodePanels,
  SameCodeSource,
} from "@/app/_components/home/same-code"
import { ThemeWindow } from "@/app/_components/home/theme-window"
import { installCommand } from "@/app/_components/install-command"
import { registryEntries } from "@/app/_registry/entries"
import { buttonVariants } from "@/registry/allagan/ui/button"

function Section({
  id,
  number,
  eyebrow,
  title,
  lead,
  children,
}: {
  id: string
  number: string
  eyebrow: string
  title: React.ReactNode
  lead?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="-scroll-mt-20 px-(--site-edge) pt-24 lg:-scroll-mt-28 lg:pt-32"
    >
      <DiamondRule className="mb-12 lg:mb-16" />
      <Eyebrow number={number} className="mb-3">
        {eyebrow}
      </Eyebrow>
      <div className="mb-10 grid items-end gap-x-10 gap-y-5 lg:mb-12 xl:grid-cols-2">
        <h2
          id={`${id}-title`}
          className={cn(
            siteHeading,
            "max-w-[44rem] text-[clamp(1.375rem,0.9rem+2.1vw,2.75rem)] leading-[1.16] text-balance"
          )}
        >
          {title}
        </h2>
        {lead && (
          <p className="max-w-[40rem] text-[1.125rem] leading-7 text-pretty">
            {lead}
          </p>
        )}
      </div>
      {children}
    </section>
  )
}

const BROWSER: BrowserGroup[] = [
  {
    label: "Only in AllaganUI",
    items: [
      {
        name: "duty-finder",
        title: "Duty Finder",
        source: "Duty Roulette",
        text: "A list to pick from, its selection box and the parchment card that describes the current row. Tick a few duties.",
        size: [933, 654],
      },
      {
        name: "hotbar",
        title: "Hotbar",
        source: "Hotbars, cross hotbar",
        text: "Twelve slots with keybinds, costs and recast sweeps, in all six layouts from 12 by 1 to 1 by 12, and the gamepad’s cross hotbar.",
        size: [733, 375],
      },
      {
        name: "party-list",
        title: "Party List",
        source: "Light party, solo",
        text: "Job icon, name, HP and MP for each member. The leader is marked and anyone out of range is dimmed.",
        size: [329, 408],
      },
      {
        name: "minimap",
        title: "Minimap",
        source: "Minimap, area map",
        text: "The round map with its compass, weather and coordinates, and the larger area map it opens into.",
        size: [774, 425],
      },
      {
        name: "item-tooltip",
        title: "Item Tooltip",
        source: "Item Comparison",
        text: "Item level, stats, bonuses and prices in one tooltip, or two side by side with the gains in green.",
        size: [872, 476],
      },
    ],
  },
  {
    label: "Same names as shadcn",
    items: [
      {
        name: "textarea",
        title: "Textarea",
        source: "Recruitment Criteria",
        text: "A whole form: tabs, radios, checkboxes, number fields and a comment box that counts its characters.",
        size: [856, 629],
      },
      {
        name: "table",
        title: "Table",
        source: "Social",
        text: "Rows that light up under the pointer, long names cut to fit and the Social window’s actions below.",
        size: [720, 584],
      },
      {
        name: "switch",
        title: "Switch",
        source: "Character Configuration",
        text: "Switches beside the selects and checkboxes they share a settings window with.",
        size: [696, 548],
      },
      {
        name: "slider",
        title: "Slider",
        source: "Group Pose",
        text: "Thin green tracks with the value beside each one, from the camera settings.",
        size: [389, 469],
      },
      {
        name: "radio-group",
        title: "Radio Group",
        source: "Hotbar layouts",
        text: "Small pearls that light gold when chosen, laid out as a grid of hotbars and shapes.",
        size: [640, 343],
      },
    ],
  },
]

function Components() {
  const own = registryEntries.filter((entry) => entry.shadcn === null).length
  return (
    <Section
      id="components"
      number="01"
      eyebrow="Components"
      title="Game windows and everyday controls"
      lead={
        <>
          {own} of the {registryEntries.length} have no shadcn equivalent, like
          the hotbar and the party list. The other{" "}
          {registryEntries.length - own} are shadcn components, restyled after
          their counterparts in the game.
        </>
      }
    >
      <ComponentBrowser groups={BROWSER} />
      <Link
        href="/components"
        className={cn(buttonVariants(), "mt-12 h-12 px-8 text-base lg:mt-16")}
      >
        Browse all {registryEntries.length} components
      </Link>
    </Section>
  )
}

function SameCode() {
  return (
    <Section
      id="code"
      number="02"
      eyebrow="Drop-in API"
      title="Your shadcn code stays the same"
      lead="Each part keeps the name shadcn gave it, so your JSX doesn’t change. Both panels run this code and share one state: move something in either."
    >
      <div className="grid gap-x-10 gap-y-8 xl:grid-cols-2">
        <SameCodePanels stacked />
        <SameCodeSource />
      </div>
    </Section>
  )
}

function Themes() {
  return (
    <Section
      id="themes"
      number="03"
      eyebrow="Eight themes"
      title={
        <>
          All eight <span className="whitespace-nowrap">in-game</span> themes
        </>
      }
      lead="One window, cut into the eight themes players choose from. Every component follows all of them. Pick a part and this page does too."
    >
      <LightTheme />
      <ThemeWindow />
    </Section>
  )
}

const STEPS = [
  {
    title: "Start from shadcn’s UI SDK base",
    text: "AllaganUI is built on Vercel’s UI SDK, so choose that base when you set up shadcn.",
    code: "npx shadcn@latest init --base ui-sdk",
    label: "Copy the init command",
  },
  {
    title: "Add the AllaganUI registry",
    text: "This goes in components.json. It tells the shadcn CLI where names that start with @allagan come from.",
    code: `"registries": {
  "@allagan": "https://allagan-ui.vercel.app/r/{name}.json"
}`,
    file: "components.json",
    label: "Copy the registry entry",
  },
  {
    title: "Add the components you need",
    text: "The fonts and any parts a component is built on come with it. Keep the theme in the command, so its colors replace shadcn’s. The files land in your project, so you can edit them.",
    code: installCommand(["hotbar", "party-list"]),
    label: "Copy the add command",
  },
]

function Install() {
  return (
    <Section
      id="install"
      number="04"
      eyebrow="Installation"
      title="Installed in three steps"
    >
      <ol className="flex flex-col gap-5">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="grid gap-x-10 gap-y-6 rounded-xl border border-(--site-line) p-5 sm:p-7 lg:grid-cols-[5fr_7fr] lg:p-8"
          >
            <div className="flex gap-5 sm:gap-7">
              <span
                aria-hidden="true"
                className={cn(
                  siteHeading,
                  "w-9 shrink-0 border-r border-(--site-line) text-[2.25rem] leading-none sm:w-12 sm:text-[3rem]"
                )}
              >
                {index + 1}
              </span>
              <div>
                <h3
                  className={cn(
                    siteHeading,
                    "text-[1.3125rem] leading-7 text-balance"
                  )}
                >
                  {step.title}
                </h3>
                <p className="mt-2 max-w-[30rem] text-[1.0625rem] leading-7 text-pretty">
                  {step.text}
                </p>
              </div>
            </div>
            <CodeCard
              code={step.code}
              copyLabel={step.label}
              file={step.file}
              className="self-center"
            />
          </li>
        ))}
      </ol>
    </Section>
  )
}

export { Components, Install, SameCode, Themes }
