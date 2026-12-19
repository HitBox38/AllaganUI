import Image from "next/image"
import Link from "next/link"
import { cn } from "cn"

import {
  Clocks,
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
import { registryEntries } from "@/app/_registry/entries"
import meadow from "@/public/aetheryte/meadow.webp"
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
    <section
      aria-labelledby="home-title"
      className="relative isolate flex min-h-[max(100svh,40rem)] flex-col overflow-clip pt-16"
    >
      <Image
        src={meadow}
        alt=""
        fill
        preload
        fetchPriority="high"
        placeholder="blur"
        sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
        className="-z-10 [mask-image:linear-gradient(to_bottom,black_88%,transparent)] object-cover object-[64%_100%] md:object-bottom"
      />

      <div className="grid flex-1 grid-cols-1 px-5 pb-4 md:px-10 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-x-4 xl:pb-5">
        <div className="flex min-h-0 flex-col items-center lg:col-start-2 lg:row-start-1">
          <div
            data-ui=""
            className="[zoom:0.82] motion-safe:animate-[xiv-fade-in_500ms_ease-out_250ms_backwards] max-md:[zoom:0.75]"
          >
            <Target />
          </div>
          <div className="mt-[max(1rem,3.5svh)] flex flex-col items-center text-center motion-safe:animate-[xiv-banner-in_500ms_ease-out] motion-safe:[--xiv-banner-from:1.04]">
            <h1
              id="home-title"
              translate="no"
              className="font-xiv-serif text-[clamp(3.25rem,6.4vw,6.5rem)] leading-none"
            >
              <TitleCard>AllaganUI</TitleCard>
            </h1>
            <p className="mt-3 max-w-[34rem] text-[1.125rem] leading-7 font-medium text-balance text-white xiv-hud-outline md:text-[1.375rem] md:leading-8">
              The Final Fantasy XIV interface, rebuilt as shadcn components
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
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
            className="flex min-h-0 w-full flex-1 flex-col items-center justify-end pt-5"
          >
            <StrikingDummy className="max-h-[max(18.5rem,38svh)] min-h-[13rem] w-full flex-1 basis-0" />
            <div className="-mt-1 flex [zoom:0.84] flex-col items-center motion-safe:animate-[xiv-fade-in_500ms_ease-out_250ms_backwards] max-md:[zoom:1]">
              <PlayerCast className="max-md:mb-2" />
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
    </section>
  )
}

export { Hero }
