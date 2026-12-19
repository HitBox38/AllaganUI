import { cn } from "cn"

import { nightPanel } from "@/app/_components/aetheryte/page-link"
import { TourThemeWindow } from "@/app/_components/aetheryte/tour-theme-window"
import { LightTheme } from "@/app/_components/home/light-theme"
import { DiamondRule, Eyebrow } from "@/app/_components/home/ornament"
import { siteHeading } from "@/app/_components/site-link"

function Themes() {
  return (
    <section
      id="themes"
      aria-labelledby="themes-title"
      className="-scroll-mt-20 px-(--site-edge) pt-24 lg:-scroll-mt-28 lg:pt-32"
    >
      <LightTheme />
      <DiamondRule className="mb-12 lg:mb-16" />
      <Eyebrow className="mb-3">Eight themes</Eyebrow>
      <div className="flex flex-col gap-x-12 gap-y-4 lg:flex-row lg:items-end lg:justify-between">
        <h2
          id="themes-title"
          className={cn(
            siteHeading,
            "text-[clamp(1.5rem,1rem+2.2vw,2.75rem)] leading-[1.16] text-balance"
          )}
        >
          All eight <span className="whitespace-nowrap">in-game</span> themes
        </h2>
        <p className="max-w-[30rem] text-[1.125rem] leading-7 lg:pb-1.5">
          One window, cut into the eight themes players choose from. Pick a part
          and the whole site changes to it.
        </p>
      </div>
      <div
        className={cn(
          nightPanel,
          "mt-10 max-xl:border-0 max-xl:bg-transparent max-xl:shadow-none xl:p-6"
        )}
      >
        <TourThemeWindow />
      </div>
    </section>
  )
}

export { Themes }
