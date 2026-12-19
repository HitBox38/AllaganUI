import Link from "next/link"
import { cn } from "cn"

import {
  Clocks,
  CombatCues,
  CombatPrompt,
  Log,
  Map,
  Party,
  PlayerBars,
  PlayerCast,
  PlayerHotbar,
  SiteMainMenu,
  StrikingDummy,
  Target,
  Tour,
  type SiteMenu,
} from "@/app/_components/aetheryte/hud"
import { AetheryteHeroStage } from "@/app/_components/aetheryte/loading-screen"
import { registryEntries } from "@/app/_registry/entries"
import { buttonVariants } from "@/registry/allagan/ui/button"

/* The game's menus, each holding the components that live behind it in the game. */
const MENUS: { name: SiteMenu["name"]; label: string; items: string[] }[] = [
  {
    name: "character",
    label: "Character",
    items: ["character-window", "inventory", "item-tooltip", "currency"],
  },
  {
    name: "duty",
    label: "Duty",
    items: ["duty-finder", "duty-list", "banners"],
  },
  {
    name: "logs",
    label: "Logs",
    items: ["crafting", "chat-log", "flytext"],
  },
  {
    name: "travel",
    label: "Travel",
    items: ["minimap", "server-info"],
  },
  {
    name: "party",
    label: "Party",
    items: ["party-list", "limit-break", "target-bar", "enemy-list"],
  },
  {
    name: "social",
    label: "Social",
    items: ["market-board", "talk-window", "nameplates"],
  },
]

function siteMenus(): SiteMenu[] {
  const titles = new globalThis.Map(
    registryEntries.map((entry) => [entry.name, entry.title])
  )
  return [
    ...MENUS.map((menu) => ({
      ...menu,
      items: menu.items.map((name) => ({
        label: titles.get(name) ?? name,
        href: `/components/${name}`,
      })),
    })),
    {
      name: "system",
      label: "System",
      items: [
        { label: "All components", href: "/components" },
        { label: "Themes", href: "/aetheryte#themes" },
        { label: "Install", href: "/aetheryte#install" },
      ],
    },
  ]
}

/* The gold of a zone's title card: a bronze edge and bloom behind a champagne face. */
function TitleCard({ children }: { children: string }) {
  return (
    <span data-ui="" className="relative inline-block whitespace-nowrap">
      <span
        aria-hidden="true"
        className="absolute inset-0 text-[#5e3c10] [filter:drop-shadow(0_0_0.03em_rgb(60_32_6/85%))_drop-shadow(0_0.03em_0.06em_rgb(0_0_0/65%))] [-webkit-text-stroke:0.03em_#5e3c10]"
      >
        {children}
      </span>
      <span className="relative bg-[linear-gradient(to_bottom,#fffbe8_8%,#f2e2bc_16%,#f8ebc8_24%,#c8ae7c_29.5%,#e6cc98_36.5%,#d8be86_46%,#c9ae73_54%,#baa065_64%,#ae9358_73.5%,#d5bf72_77%,#fde894_79%,#bca35f_83%)] bg-clip-text text-transparent forced-colors:text-[CanvasText]">
        {children}
      </span>
    </span>
  )
}

function Hero() {
  return (
    <AetheryteHeroStage>
      <div className="relative z-10 grid flex-1 grid-cols-1 px-5 pb-4 md:px-10 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-x-4 xl:pb-5">
        <div className="flex min-h-0 flex-col items-center lg:col-start-2 lg:row-start-1">
          <div
            data-ui=""
            className="[zoom:0.82] motion-safe:animate-[xiv-fade-in_500ms_ease-out_250ms_backwards] max-md:[zoom:0.75]"
          >
            <Target />
          </div>
          <div className="mt-[max(0.75rem,2.5svh)] flex flex-col items-center text-center motion-safe:animate-[xiv-banner-in_500ms_ease-out] motion-safe:[--xiv-banner-from:1.04]">
            <h1
              id="home-title"
              translate="no"
              className="font-xiv-serif text-[clamp(3rem,5.4vw,5.75rem)] leading-none"
            >
              <TitleCard>AllaganUI</TitleCard>
            </h1>
            <p className="mt-2 max-w-[34rem] text-[1.0625rem] leading-6 font-medium text-balance text-white xiv-hud-outline md:text-[1.25rem] md:leading-7">
              The Final Fantasy XIV interface, rebuilt as shadcn components
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link
                href="/components"
                className={cn(
                  buttonVariants({ variant: "lobby" }),
                  "h-11 px-7 text-base"
                )}
              >
                Browse components
              </Link>
              <a
                href="#install"
                className={cn(buttonVariants(), "h-11 px-7 text-base")}
              >
                Install
              </a>
            </div>
          </div>

          <div
            data-ui=""
            className="flex min-h-0 w-full flex-1 flex-col items-center justify-end pt-3 md:pt-5"
          >
            <StrikingDummy className="max-h-[max(18.5rem,42svh)] min-h-[10rem] w-full flex-1 basis-0 md:min-h-[11.5rem]" />
            <div className="relative mt-1 flex [zoom:0.84] flex-col items-center motion-safe:animate-[xiv-fade-in_500ms_ease-out_250ms_backwards] max-md:[zoom:1]">
              <CombatCues className="absolute right-0 bottom-full mb-1 max-md:right-auto max-md:left-1/2 max-md:-translate-x-1/2 max-md:flex-row max-md:items-center" />
              {/* Before the fight the cast bar is empty, so the hint sits in its place. */}
              <div className="relative max-md:mb-2">
                <PlayerCast className="max-w-[calc(100vw-2.5rem)]" />
                <CombatPrompt className="absolute top-1/2 left-1/2 -translate-1/2" />
              </div>
              <PlayerBars className="max-md:hidden" />
              <PlayerHotbar className="mt-1" />
            </div>
          </div>
        </div>

        <div
          data-ui=""
          className="flex flex-col justify-between motion-safe:animate-[xiv-fade-in_500ms_ease-out_250ms_backwards] max-lg:hidden lg:col-start-1 lg:row-start-1"
        >
          <Party className="mt-6 origin-top-left [zoom:0.82]" />
          <Log
            count={registryEntries.length}
            className="h-[13.5rem] w-full max-w-[27rem] [zoom:0.86] max-xl:hidden"
          />
        </div>

        <div
          data-ui=""
          className="flex flex-col items-end motion-safe:animate-[xiv-fade-in_500ms_ease-out_250ms_backwards] max-lg:hidden lg:col-start-3 lg:row-start-1"
        >
          <Clocks className="mt-4 [zoom:0.95]" />
          <Map className="mt-5 [zoom:0.9] [--minimap-size:11rem]" />
          <Tour className="mt-6 w-full max-w-[20rem]" />
          <SiteMainMenu menus={siteMenus()} className="mt-auto max-xl:hidden" />
        </div>
      </div>
    </AetheryteHeroStage>
  )
}

export { Hero }
