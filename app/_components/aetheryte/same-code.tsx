import { cn } from "cn"

import {
  SameCodePanels,
  SameCodeSource,
} from "@/app/_components/home/same-code"
import { siteHeading } from "@/app/_components/site-link"

function SameCode() {
  return (
    <section
      aria-labelledby="code-title"
      className="px-(--site-edge) pt-28 lg:pt-40"
    >
      <div className="grid gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="flex flex-col">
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
        <SameCodeSource className="rounded-lg bg-[#151b18] p-5 text-[#e4e0d4] [--code-name:#ecd08c] [--code-string:#9cc9ef] focus-visible:outline-[#f1d99a] sm:p-8 xl:self-stretch" />
      </div>
    </section>
  )
}

export { SameCode }
