import Link from "next/link"
import { cn } from "cn"

import { siteHeading, siteLink, stage } from "@/app/_components/site-link"
import { registryEntries } from "@/app/_registry/entries"
import { RegistryDemo } from "@/app/_registry/demos"
import { buttonVariants } from "@/registry/allagan/ui/button"

function Hero() {
  return (
    <section aria-labelledby="home-title" className="relative">
      <h1
        id="home-title"
        className={cn(
          siteHeading,
          "px-(--site-edge) pt-9 text-[clamp(1.5rem,7.4vw,4rem)] leading-[1.08] tracking-[-0.015em] lg:pt-10 lg:text-[clamp(4rem,6.4vw,6.5rem)]"
        )}
      >
        The Final Fantasy XIV
        <br /> interface for shadcn
      </h1>
      <div className="mt-6 grid gap-y-12 lg:mt-12 lg:grid-cols-[calc(var(--site-edge)+17rem)_minmax(0,1fr)] lg:gap-x-12 xl:grid-cols-[calc(var(--site-edge)+24rem)_minmax(0,1fr)]">
        <div className="px-(--site-edge) lg:pr-0">
          <p className="max-w-[30rem] text-[1.125rem] leading-7 text-pretty">
            {registryEntries.length} React components, from a checkbox to the
            whole Duty Finder, drawn in CSS and SVG. Install them with the
            shadcn CLI and the code is yours.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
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
        </div>
        <div
          className={cn(
            stage,
            "@container min-w-0 motion-safe:animate-[site-shutter_900ms_cubic-bezier(0.22,1,0.36,1)]"
          )}
        >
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
      </div>
    </section>
  )
}

export { Hero }
