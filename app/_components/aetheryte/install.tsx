import type * as React from "react"
import { cn } from "cn"

import { InstallFinder } from "@/app/_components/aetheryte/install-finder"
import { CodeCard } from "@/app/_components/home/code-card"
import { DiamondRule, Eyebrow } from "@/app/_components/home/ornament"
import { registryEntries } from "@/app/_registry/entries"
import { siteHeading } from "@/app/_components/site-link"

const REGISTRY = `"registries": {
  "@allagan": "https://allagan-ui.vercel.app/r/{name}.json"
}`

const STEPS = [
  {
    title: "Start from shadcn’s UI SDK base",
    code: "npx shadcn@latest init --base ui-sdk",
    label: "Copy the init command",
  },
  {
    title: "Add the registry to components.json",
    code: REGISTRY,
    file: "components.json",
    label: "Copy the registry entry",
  },
]

function StepTitle({
  number,
  children,
}: {
  number: number
  children: React.ReactNode
}) {
  return (
    <h3 className={cn(siteHeading, "flex gap-3 text-[1.3125rem] leading-7")}>
      <span aria-hidden="true" className="w-5 shrink-0">
        {number}
      </span>
      {children}
    </h3>
  )
}

function Install() {
  return (
    <section
      id="install"
      aria-labelledby="install-title"
      className="-scroll-mt-20 px-(--site-edge) pt-24 lg:-scroll-mt-28 lg:pt-32"
    >
      <DiamondRule className="mb-12 lg:mb-16" />
      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <Eyebrow className="mb-3">Installation</Eyebrow>
          <h2
            id="install-title"
            className={cn(
              siteHeading,
              "text-[clamp(1.5rem,1rem+2.2vw,2.75rem)] leading-[1.16] text-balance"
            )}
          >
            Install the parts you need
          </h2>
          <ol className="mt-10 flex flex-col gap-9">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <StepTitle number={index + 1}>{step.title}</StepTitle>
                <CodeCard
                  code={step.code}
                  copyLabel={step.label}
                  file={step.file}
                  className="mt-3 bg-[#111815] sm:ml-8"
                />
              </li>
            ))}
            <li>
              <StepTitle number={3}>
                Tick what you need and copy the command
              </StepTitle>
              <p className="mt-2 max-w-[34rem] text-[1.0625rem] leading-7 sm:pl-8">
                The theme, the fonts and any parts a component is built on come
                with it. The files land in your project, so you can edit them.
              </p>
            </li>
          </ol>
        </div>
        <InstallFinder
          items={registryEntries.map(
            ({ name, title, description, group, shadcn, ffxiv }) => ({
              name,
              title,
              description,
              group,
              shadcn,
              ffxiv,
            })
          )}
        />
      </div>
    </section>
  )
}

export { Install }
