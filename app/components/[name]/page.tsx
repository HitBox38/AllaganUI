import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { SiteShell } from "@/app/_components/site-shell"
import { Stage } from "@/app/_components/stage"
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

export default async function ComponentPage(
  props: PageProps<"/components/[name]">
) {
  const { name } = await props.params
  const entry = registryEntries.find((e) => e.name === name)
  if (!entry) notFound()
  const { Demo, Playground } = entry

  return (
    <SiteShell current={entry.name}>
      <header className="flex flex-col gap-2">
        <h1 className="xiv-heading text-4xl text-xiv-gold">{entry.title}</h1>
        <p className="max-w-3xl text-[0.9375rem] xiv-outline">
          {entry.description}
        </p>
        <dl className="mt-1 grid max-w-3xl grid-cols-[8rem_1fr] gap-x-4 gap-y-1 text-[0.8125rem]">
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
      <Stage className="min-h-80">
        {Demo ? <Demo /> : <p>Demo coming soon.</p>}
      </Stage>
      {Playground ? <Playground /> : null}
      <section className="flex flex-col gap-2">
        <h2 className="xiv-heading text-xl">Installation</h2>
        <pre className="overflow-x-auto xiv-panel px-4 py-3 font-mono text-[0.8125rem] text-xiv-text-strong">
          npx shadcn@latest add @allagan/{entry.name}
        </pre>
      </section>
    </SiteShell>
  )
}
