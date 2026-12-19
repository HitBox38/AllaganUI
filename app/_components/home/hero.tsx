import Link from "next/link"
import { cn } from "cn"

import { CodeCard } from "@/app/_components/home/code-card"
import {
  Diamond,
  DiamondRule,
  StageFrame,
} from "@/app/_components/home/ornament"
import { siteHeading, siteLink } from "@/app/_components/site-link"
import { registryEntries } from "@/app/_registry/entries"
import { RegistryDemo } from "@/app/_registry/demos"
import { buttonVariants } from "@/registry/allagan/ui/button"

const FACTS = [
  `${registryEntries.length} components`,
  "8 in-game themes",
  "Built on Vercel’s UI SDK",
]

function Hero() {
  return (
    <section aria-labelledby="home-title" className="relative">
      <div className="px-(--site-edge) pt-7 lg:pt-8">
        <ul className="flex flex-wrap items-center gap-x-7 gap-y-1 text-[0.9375rem] leading-6 font-medium text-(--site-soft)">
          {FACTS.map((fact) => (
            <li key={fact} className="flex items-center gap-2.5">
              <Diamond className="size-1.5 text-(--site-heading)" />
              {fact}
            </li>
          ))}
        </ul>
        <h1
          id="home-title"
          className={cn(
            siteHeading,
            "mt-4 text-[clamp(1.5rem,7.4vw,4rem)] leading-[1.08] tracking-[-0.015em] lg:mt-5 lg:text-[clamp(4rem,6.4vw,6.5rem)]"
          )}
        >
          The Final Fantasy XIV
          <br /> interface for shadcn
        </h1>
        <DiamondRule className="mt-6 lg:mt-8" />
      </div>
      <div className="mt-7 grid gap-y-12 lg:mt-9 lg:grid-cols-[calc(var(--site-edge)+17rem)_minmax(0,1fr)] lg:gap-x-12 xl:grid-cols-[calc(var(--site-edge)+24rem)_minmax(0,1fr)]">
        <div className="px-(--site-edge) lg:pt-2 lg:pr-0">
          <p className="max-w-[30rem] text-[1.125rem] leading-7 text-pretty">
            Everything from a checkbox to the whole Duty Finder, drawn in CSS
            and SVG as React components. Install them with the shadcn CLI and
            the code is yours.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link
              href="/components"
              className={cn(buttonVariants(), "h-12 px-8 text-base")}
            >
              Browse components
            </Link>
            <a
              href="#install"
              className={cn(siteLink, "text-base font-medium underline")}
            >
              Install
            </a>
          </div>
          <div className="mt-9 max-w-[30rem]">
            <p className="mb-2.5 text-[0.9375rem] leading-6 text-(--site-soft)">
              New project? Start with shadcn’s UI SDK base.
            </p>
            <CodeCard
              code="npx shadcn@latest init --base ui-sdk"
              copyLabel="Copy the init command"
            />
          </div>
        </div>
        <figure className="min-w-0">
          <StageFrame className="motion-safe:animate-[site-shutter_900ms_cubic-bezier(0.22,1,0.36,1)]">
            <div className="site-stage-depth @container bg-(--site-stage)">
              <div
                data-ui=""
                role="region"
                aria-label="Actions & Traits window"
                tabIndex={0}
                className="[scrollbar-width:thin] overflow-x-auto overscroll-x-contain py-10 pr-5 pl-5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--site-focus) focus-visible:outline-solid md:px-10 md:py-12"
              >
                {/* The window is 860px wide. It fills the stage, within readable sizes. */}
                <div className="mx-auto min-h-[444px] w-max min-w-[860px] lg:[zoom:clamp(0.8,tan(atan2(100cqw-5rem,860px)),1.3)]">
                  <RegistryDemo name="window" />
                </div>
              </div>
            </div>
          </StageFrame>
          <figcaption className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 px-(--site-edge) pt-3 text-[0.9375rem] leading-6 lg:pl-4">
            <span>
              <span
                className={cn(siteHeading, "text-[1.0625rem] font-semibold")}
              >
                Actions &amp; Traits
              </span>
              <span className="ml-3 text-(--site-soft)">
                The live component. Pick another category.
              </span>
            </span>
            <Link
              href="/components/window"
              className={cn(siteLink, "font-medium underline")}
            >
              Window docs
            </Link>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

export { Hero }
