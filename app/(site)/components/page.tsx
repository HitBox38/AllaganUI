import type { Metadata } from "next"
import Link from "next/link"
import { cn } from "cn"

import { Gallery } from "@/app/_components/gallery/gallery"
import { PageTransition } from "@/app/_components/page-transition"
import { siteHeading, siteLink } from "@/app/_components/site-link"
import { registryEntries } from "@/app/_registry/entries"
import { buttonVariants } from "@/registry/allagan/ui/button"

export const metadata: Metadata = {
  title: "Components",
  description: `All ${registryEntries.length} AllaganUI components, live and searchable: the window frame, shadcn controls and the Final Fantasy XIV HUD.`,
}

export default function Components() {
  return (
    <PageTransition>
      <main id="content" tabIndex={-1} className="outline-none">
        <div className="grid items-end gap-x-10 gap-y-5 px-(--site-edge) pt-9 pb-8 lg:pt-12 lg:pb-10 xl:grid-cols-2">
          <h1
            className={cn(
              siteHeading,
              "text-[clamp(1.75rem,1rem+3.6vw,4rem)] leading-[1.08] tracking-[-0.01em]"
            )}
          >
            All {registryEntries.length} components
          </h1>
          <p className="max-w-[40rem] text-[1.125rem] leading-7 text-pretty">
            Each one is live below, in the theme you picked. Open it for a
            playground and its install command, or tick a few and copy a single
            command for all of them.
          </p>
        </div>
        <Gallery
          items={registryEntries.map(
            ({ name, title, group, ffxiv, shadcn, description }) => ({
              name,
              title,
              group,
              ffxiv,
              shadcn,
              description,
            })
          )}
        />
        <section
          aria-labelledby="start-title"
          className="mx-(--site-edge) mt-24 grid items-center gap-x-10 gap-y-6 rounded-lg bg-(--site-raise) p-6 sm:p-10 lg:mt-32 lg:grid-cols-[minmax(0,1fr)_auto]"
        >
          <div>
            <h2
              id="start-title"
              className={cn(
                siteHeading,
                "text-[1.625rem] leading-9 text-balance"
              )}
            >
              First time here?
            </h2>
            <p className="mt-2 max-w-[40rem] text-[1.0625rem] leading-7 text-pretty">
              Tell the shadcn CLI about the registry once, and every install
              command on this site works in your project.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link
              href="/#install"
              className={cn(buttonVariants(), "h-12 px-8 text-base")}
            >
              Set up the registry
            </Link>
            <Link
              href="/#themes"
              className={cn(
                siteLink,
                "min-h-11 text-base font-medium underline"
              )}
            >
              See the eight themes
            </Link>
          </div>
        </section>
      </main>
    </PageTransition>
  )
}
