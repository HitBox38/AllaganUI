import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CopyCommand } from "@/app/_components/copy-command"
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
  return entry ? { title: entry.title, description: entry.description } : {}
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

  return (
    <>
      <header className="flex flex-col gap-2">
        <h1 className="xiv-heading text-4xl text-xiv-gold">{entry.title}</h1>
        <p className="max-w-3xl text-[0.9375rem] xiv-outline">
          {entry.description}
        </p>
        <dl className="mt-1 grid max-w-3xl grid-cols-[minmax(5rem,8rem)_1fr] gap-x-4 gap-y-1 text-[0.8125rem]">
          <dt className="text-xiv-text-dim">In game</dt>
          <dd>{entry.ffxiv}</dd>
          {entry.shadcn ? (
            <>
              <dt className="text-xiv-text-dim">shadcn</dt>
              <dd className="font-mono text-xs leading-5">{entry.shadcn}</dd>
            </>
          ) : null}
        </dl>
      </header>
      <section className="flex flex-col gap-1.5">
        <Stage className="min-h-80" label={`${entry.title} demo`}>
          {entry.hasDemo ? (
            <RegistryDemo name={entry.name} />
          ) : (
            <p>Demo coming soon.</p>
          )}
        </Stage>
        <Link
          href={`/preview/${entry.name}`}
          className="self-end rounded-[2px] text-[0.8125rem] text-xiv-text-dim underline-offset-2 outline-none hover:text-xiv-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"
        >
          Open the demo on its own
        </Link>
      </section>
      {entry.hasPlayground ? <RegistryPlayground name={entry.name} /> : null}
      <section className="flex flex-col gap-2">
        <h2 className="xiv-heading text-xl">Installation</h2>
        <CopyCommand command={`npx shadcn@latest add @allagan/${entry.name}`} />
      </section>
      <nav
        aria-label="Previous and next components"
        className="mt-2 grid grid-cols-2 gap-3 border-t border-white/10 pt-4"
      >
        {previous ? (
          <Link
            href={`/components/${previous.name}`}
            className="flex flex-col xiv-panel px-3.5 py-2.5 outline-none hover:brightness-115 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"
          >
            <span className="text-xs text-xiv-text-dim">Previous</span>
            <span className="xiv-heading text-lg">{previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/components/${next.name}`}
            className="flex flex-col items-end xiv-panel px-3.5 py-2.5 text-right outline-none hover:brightness-115 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"
          >
            <span className="text-xs text-xiv-text-dim">Next</span>
            <span className="xiv-heading text-lg">{next.title}</span>
          </Link>
        ) : null}
      </nav>
    </>
  )
}
