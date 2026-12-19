import { cn } from "cn"

import {
  SameCodePanels,
  SameCodeSource,
} from "@/app/_components/home/same-code"
import { DiamondRule, Eyebrow } from "@/app/_components/home/ornament"
import { siteHeading } from "@/app/_components/site-link"

function SameCode() {
  return (
    <section
      aria-labelledby="code-title"
      className="px-(--site-edge) pt-20 lg:pt-28"
    >
      <DiamondRule className="mb-12 lg:mb-16" />
      <div className="grid gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="flex flex-col">
          <Eyebrow className="mb-3">Drop-in API</Eyebrow>
          <h2
            id="code-title"
            className={cn(
              siteHeading,
              "text-[clamp(1.5rem,1rem+2.2vw,2.75rem)] leading-[1.16] text-balance"
            )}
          >
            Keep your shadcn code
          </h2>
          <p className="mt-4 max-w-[34rem] text-[1.125rem] leading-7">
            Each part keeps the name shadcn gave it, so your JSX doesn’t change.
            Both panels run this code and share one state: move something in
            either.
          </p>
          <SameCodePanels className="mt-8 flex-1" />
        </div>
        <SameCodeSource className="rounded-xl bg-[#111815] shadow-[0_1.5rem_3rem_-1rem_rgb(0_0_0/60%)] xl:self-stretch" />
      </div>
    </section>
  )
}

export { SameCode }
