import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cn } from "cn"

import { CopyCommand } from "@/app/_components/copy-command"
import { installCommand } from "@/app/_components/install-command"
import {
  PageTransition,
  PictureTransition,
} from "@/app/_components/page-transition"
import { siteHeading, siteLink } from "@/app/_components/site-link"
import { Stage } from "@/app/_components/stage"
import { RegistryDemo, RegistryPlayground } from "@/app/_registry/demos"
import { registryEntries } from "@/app/_registry/entries"

export function generateStaticParams() {
  return registryEntries.map((entry) => ({ name: entry.name }))
}

export async function generateMetadata(
  props: PageProps<"/components/[name]">
): Promise<Metadata> {
  const { name } = await props.params
  const entry = registryEntries.find((e) => e.name === name)
  return entry
    ? { title: entry.title, description: entry.description }
    : { title: "Page not found" }
}

/* Demos that start closed, and how to open them. */
const OPENS: Record<string, string> = {
  "alert-dialog": "Press the button to open it.",
  dialog: "Press the button to open it.",
  sheet: "Press the button to open it.",
  popover: "Press the button to open it.",
  tooltip: "Point at the icon, or move focus to it, to open it.",
  "dropdown-menu": "Press one of the round buttons to open its menu.",
  "main-menu": "Press one of the round buttons to open its menu.",
}

/* Pages run in sidebar order: Foundation, Controls, then HUD. */
const ORDER = (["foundation", "controls", "hud"] as const).flatMap((group) =>
  registryEntries.filter((entry) => entry.group === group)
)

export default async function ComponentPage(
  props: PageProps<"/components/[name]">
) {
  const { name } = await props.params
  const index = ORDER.findIndex((e) => e.name === name)
  const entry = ORDER[index]
  if (!entry) notFound()
  const previous = ORDER[index - 1]
  const next = ORDER[index + 1]

  const neighbour =
    "flex flex-col rounded-lg bg-(--site-raise) px-5 py-4 underline-offset-4 outline-none hover:underline hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--site-focus) focus-visible:outline-solid"

  return (
    <PageTransition>
      <div key={name} className="flex flex-col gap-8">
        <header className="flex flex-col gap-3">
          <h1
            className={cn(
              siteHeading,
              "text-[clamp(1.75rem,1.25rem+2vw,2.75rem)] leading-[1.12]"
            )}
          >
            {entry.title}
          </h1>
          <p className="max-w-3xl text-[1.0625rem] leading-7 text-pretty">
            {entry.description}
          </p>
          <dl className="mt-1 grid max-w-3xl grid-cols-[minmax(5rem,8rem)_1fr] gap-x-4 gap-y-1 text-[0.9375rem] leading-6">
            <dt className="text-(--site-soft)">In game</dt>
            <dd>{entry.ffxiv}</dd>
            {entry.shadcn ? (
              <>
                <dt className="text-(--site-soft)">shadcn</dt>
                <dd>{entry.shadcn}</dd>
              </>
            ) : null}
          </dl>
        </header>
        <section className="flex flex-col gap-1.5">
          {name in OPENS ? (
            <p className="text-[0.9375rem] leading-6 text-(--site-soft)">
              {OPENS[name]}
            </p>
          ) : null}
          <PictureTransition name={entry.name}>
            <div>
              <Stage
                className={name in OPENS ? "min-h-40" : "min-h-80"}
                label={`${entry.title} demo`}
              >
                <RegistryDemo name={entry.name} />
              </Stage>
            </div>
          </PictureTransition>
          <Link
            href={`/preview/${entry.name}`}
            className={cn(siteLink, "self-end text-[0.9375rem] underline")}
          >
            Open the demo on its own
          </Link>
        </section>
        <RegistryPlayground name={entry.name} />
        <section
          id="installation"
          aria-labelledby="installation-title"
          className="flex flex-col gap-3"
        >
          <h2
            id="installation-title"
            className={cn(siteHeading, "text-[1.625rem] leading-9")}
          >
            Installation
          </h2>
          <CopyCommand command={installCommand([entry.name])} />
          <p className="text-[0.9375rem] leading-6">
            First time?{" "}
            <Link
              href="/#install"
              className={cn(siteLink, "font-medium underline")}
            >
              Set up the registry
            </Link>
          </p>
        </section>
        <nav
          aria-label="Previous and next components"
          className="mt-6 grid grid-cols-2 gap-4"
        >
          {previous ? (
            <Link href={`/components/${previous.name}`} className={neighbour}>
              <span className="text-[0.9375rem] text-(--site-soft)">
                Previous
              </span>
              <span
                className={cn(
                  siteHeading,
                  "text-[1.1875rem] leading-7 font-semibold"
                )}
              >
                {previous.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/components/${next.name}`}
              className={cn(neighbour, "items-end text-right")}
            >
              <span className="text-[0.9375rem] text-(--site-soft)">Next</span>
              <span
                className={cn(
                  siteHeading,
                  "text-[1.1875rem] leading-7 font-semibold"
                )}
              >
                {next.title}
              </span>
            </Link>
          ) : null}
        </nav>
      </div>
    </PageTransition>
  )
}
