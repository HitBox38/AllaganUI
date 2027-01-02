import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Stage } from "@/app/_components/stage"
import { RegistryDemo } from "@/app/_registry/demos"
import { registryEntries } from "@/app/_registry/entries"

export function generateStaticParams() {
  return registryEntries.map((entry) => ({ name: entry.name }))
}

/* Its page at /components is the one to find in a search. */
export async function generateMetadata(
  props: PageProps<"/preview/[name]">
): Promise<Metadata> {
  const { name } = await props.params
  const entry = registryEntries.find((e) => e.name === name)
  return {
    title: entry ? `${entry.title} demo` : "Page not found",
    robots: { index: false },
  }
}

/* A bare stage per item, for screenshots and side-by-side comparison. */
export default async function PreviewPage(props: PageProps<"/preview/[name]">) {
  const { name } = await props.params
  const entry = registryEntries.find((e) => e.name === name)
  if (!entry) notFound()

  return (
    <Stage className="min-h-svh rounded-none" data-preview={entry.name}>
      <RegistryDemo name={entry.name} />
    </Stage>
  )
}
