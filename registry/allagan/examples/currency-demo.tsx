"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
} from "react"

import {
  AnvilIcon,
  FeatherIcon,
  PersonStandingIcon,
  SettingsIcon,
  SwordsIcon,
} from "lucide-react"

import { Button } from "@/registry/allagan/ui/button"
import {
  Currency,
  CurrencyAmount,
  CurrencyCategories,
  CurrencyCategory,
  CurrencyHeading,
  CurrencyItem,
  CurrencyItemIcon,
  CurrencyPanel,
  CurrencySection,
  CurrencySectionNote,
  CurrencySectionTitle,
} from "@/registry/allagan/ui/currency"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/allagan/ui/dropdown-menu"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* A bronze coin, the Common category's art. */
const coin = (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[88%]!">
    <defs>
      <radialGradient id="currency-demo-coin" cx="0.42" cy="0.38" r="0.7">
        <stop offset="0" stopColor="#e2c27a" />
        <stop offset="0.55" stopColor="#a8853e" />
        <stop offset="1" stopColor="#6a4e1e" />
      </radialGradient>
    </defs>
    <circle cx="12" cy="12" r="11" fill="#4a3412" />
    <circle cx="12" cy="12" r="10.2" fill="url(#currency-demo-coin)" />
    <circle
      cx="12"
      cy="12"
      r="8.2"
      fill="none"
      stroke="#6e5220"
      strokeWidth="0.6"
      opacity="0.8"
    />
    <path
      d="M13.2 6.4c-2 .4-3 2.2-2.7 4 .2 1.2-.4 1.9-1.2 2.5 1 .2 1.5 1 1.3 2-.1 1 .2 1.9 1 2.5"
      fill="none"
      stroke="#6a4c1a"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
  </svg>
)

/* Sampled from the reference: rust-red coin plate, muted gold, indigo with a gold corner, teal. */
const CATEGORIES: {
  value: string
  label: string
  art: CSSProperties
  icon: ReactElement
  badge?: string
}[] = [
  {
    value: "common",
    label: "Common",
    art: {
      background: "linear-gradient(160deg, #7a3328, #8f4a2c 45%, #b46a28)",
    },
    icon: coin,
  },
  {
    value: "battle",
    label: "Battle",
    art: {
      background:
        "radial-gradient(circle at 50% 50%, #b3ad7a, #8c7d43 45%, #6a5c2c)",
      color: "#e4dfb8",
    },
    icon: <SwordsIcon strokeWidth={2} />,
  },
  {
    value: "crafting",
    label: "Crafting & Gathering",
    art: {
      background:
        "linear-gradient(210deg, #b08a20 0 12%, transparent 30%), linear-gradient(to bottom, #5a5075, #3e365d 70%, #2c2742)",
      color: "#c8d2d6",
    },
    icon: (
      <span className="relative size-[90%]">
        <FeatherIcon
          strokeWidth={2}
          className="absolute top-0 right-0 size-[66%] text-[#dfe6e8]"
        />
        <AnvilIcon
          strokeWidth={2.25}
          className="absolute bottom-0 left-0 size-[74%]"
        />
      </span>
    ),
  },
  {
    value: "allied-1",
    label: "Allied Societies 1",
    art: {
      background: "linear-gradient(to bottom, #6fc49c, #4a9cb4 50%, #3a6ea2)",
      color: "#f2f88a",
    },
    icon: <PersonStandingIcon strokeWidth={3.5} className="size-[76%]!" />,
    badge: "1",
  },
  {
    value: "allied-2",
    label: "Allied Societies 2",
    art: {
      background: "linear-gradient(to bottom, #6fc49c, #4a9cb4 50%, #3a6ea2)",
      color: "#f2f88a",
    },
    icon: <PersonStandingIcon strokeWidth={3.5} className="size-[76%]!" />,
    badge: "2",
  },
]

/*
 * Stand-in tomestone art. The game draws them frameless, straight on the
 * window floor: a dark slab with red and cyan inlay, then two half-dome
 * stones, silver and red, engraved in green with gold studs.
 */
/*
 * The slab is seen in perspective, as on neon-currency-window-uiguide-01: a
 * sheared tablet whose dark face carries four close red bands and a cyan one,
 * with its grey edge showing down the right side.
 */
const slab = (
  <svg viewBox="0 0 48 48" aria-hidden="true" className="size-[3.25rem]">
    <defs>
      <linearGradient id="currency-demo-slab" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3c3e44" />
        <stop offset="1" stopColor="#23242a" />
      </linearGradient>
      <linearGradient id="currency-demo-slab-edge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8a8d92" />
        <stop offset="1" stopColor="#4a4c51" />
      </linearGradient>
    </defs>
    <path
      d="M24.5 6 43.3 7.9 22.3 42 5 39.8z"
      fill="#0b0c0e"
      stroke="#050506"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M24.5 6 40.5 7.6 19.6 41.7 5 39.8z"
      fill="url(#currency-demo-slab)"
    />
    <path
      d="M40.5 7.6 43.3 7.9 22.3 42 19.6 41.7z"
      fill="url(#currency-demo-slab-edge)"
    />
    <path
      d="M25.9 7.6 7.8 38.7M28.8 7.9 10.5 39M31.7 8.2 13.1 39.4M34.6 8.5 15.8 39.7"
      stroke="#e3263f"
      strokeWidth="1.6"
    />
    <path d="M37.4 8.7 18.4 40.1" stroke="#43dcf2" strokeWidth="1.8" />
  </svg>
)

/*
 * A half-dome stone seen from above, its flat base bevelled in gold. The body
 * is shaded metal, lit from the top: on the silver stone of
 * neon-currency-window-uiguide-01 it runs #dbdbd8 on top through #cecbc6 to a
 * cool #8f939a low on the left; the red stone runs #993420 to #5b1f15. A
 * green circuit (#2bd13d) rings the crown and frames two bronze-set studs.
 */
function domeStone(id: string, body: [string, string, string]) {
  const dome =
    "M12.5 44.5C5.4 37 3.2 25 8 15.6 12.8 6.4 25.6 2.6 35.4 6.4 41.6 8.8 45 14.4 45 20.6v2.2z"
  const stud = (cx: number, cy: number, r: number) => (
    <>
      <circle cx={cx} cy={cy} r={r} fill="#4a3412" />
      <circle cx={cx} cy={cy} r={r - 0.7} fill="#b8924c" />
      <circle cx={cx} cy={cy} r={r * 0.45} fill="#2bd13d" />
    </>
  )
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-[3.25rem]">
      <defs>
        <radialGradient
          id={id}
          cx="0.56"
          cy="0.18"
          r="0.86"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0" stopColor={body[0]} />
          <stop offset="0.5" stopColor={body[1]} />
          <stop offset="1" stopColor={body[2]} />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={dome} />
        </clipPath>
      </defs>
      <path d={dome} fill={`url(#${id})`} />
      <g
        clipPath={`url(#${id}-clip)`}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g stroke="#127a22" strokeWidth="3">
          <path d="M8.6 16.6C13.6 9.8 22 6.6 30.6 7 36.4 7.3 40.8 9.8 43.4 13.6" />
          <path d="M14.4 10.2C11.8 16.6 11.6 22.6 12.6 28.4 13.4 33 14.8 37.6 16.6 41.4" />
          <path d="M16.4 24.6C18.6 17.6 23.4 12.8 30.4 12.2 36 11.8 40.6 13.8 44 17.4" />
          <path d="M16.4 24.6C22.4 25 28.8 23.4 34.6 20.6 38.4 18.8 41.4 18 45 18.6" />
          <path d="M4.4 30.2 12.8 26.4M6.8 37.4 19.6 31.4" />
        </g>
        <g stroke="#2fd842" strokeWidth="1.6">
          <path d="M8.6 16.6C13.6 9.8 22 6.6 30.6 7 36.4 7.3 40.8 9.8 43.4 13.6" />
          <path d="M14.4 10.2C11.8 16.6 11.6 22.6 12.6 28.4 13.4 33 14.8 37.6 16.6 41.4" />
          <path d="M16.4 24.6C18.6 17.6 23.4 12.8 30.4 12.2 36 11.8 40.6 13.8 44 17.4" />
          <path d="M16.4 24.6C22.4 25 28.8 23.4 34.6 20.6 38.4 18.8 41.4 18 45 18.6" />
          <path d="M4.4 30.2 12.8 26.4M6.8 37.4 19.6 31.4" />
        </g>
        {stud(29.2, 16.8, 3.9)}
        {stud(16.4, 24.6, 3.1)}
      </g>
      <path
        d={dome}
        fill="none"
        stroke="#14110c"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M44.4 22.4 13.4 44.2"
        stroke="#3e2b10"
        strokeWidth="5.4"
        strokeLinecap="round"
      />
      <path
        d="M44.4 22.4 13.4 44.2"
        stroke="#c9a660"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M43.4 21.8 13.2 43"
        stroke="#f0d898"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  )
}

const TOMESTONES: {
  key: string
  art: ReactElement
  total: string
  week?: string
}[] = [
  { key: "slab", art: slab, total: "2,000/2,000" },
  {
    key: "silver",
    art: domeStone("currency-demo-silver", ["#e2e2df", "#c4c5c3", "#838891"]),
    total: "2,000/2,000",
  },
  {
    key: "red",
    art: domeStone("currency-demo-red", ["#b4442a", "#8e301c", "#4e1810"]),
    total: "450/2,000",
    week: "450/450",
  },
]

export default function CurrencyDemo() {
  /* Close hides the window; the Character menu's Currency entry opens it again. */
  const [open, setOpen] = useState(true)
  const [category, setCategory] = useState("battle")
  /* Reopening moves focus back into the window, to its close button. */
  const closeRef = useRef<HTMLButtonElement>(null)
  const reopened = useRef(false)
  useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])
  if (!open)
    return (
      // Mounts only after Close, so focus lands here instead of on the page.
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          setOpen(true)
        }}
      >
        Currency
      </Button>
    )
  return (
    <Window
      className="w-[37rem] shrink-0"
      /*
       * At narrow widths the stage pans: keep whatever takes focus in view.
       * The tab panel is wider than a phone's stage, and the browser centres
       * it on focus, so pan to its start, where its heading is.
       */
      onFocus={(event) => {
        const target = event.target
        target.scrollIntoView({
          block: "nearest",
          inline: target.matches("[role=tabpanel]") ? "start" : "nearest",
        })
      }}
    >
      <WindowHeader>
        <WindowTitle className="text-[2.5rem]">Currency</WindowTitle>
        <WindowClose
          ref={closeRef}
          className="size-8 [&_svg]:size-7"
          onClick={() => setOpen(false)}
        />
      </WindowHeader>
      <WindowContent className="gap-0 pt-4.5">
        <Currency
          value={category}
          onValueChange={(value) => setCategory(String(value))}
        >
          <div className="mb-1 flex items-center justify-between pl-1">
            <CurrencyCategories>
              {CATEGORIES.map((item) => (
                <CurrencyCategory
                  key={item.value}
                  value={item.value}
                  aria-label={item.label}
                  badge={item.badge}
                >
                  <IconTile icon={item.icon} style={item.art} />
                </CurrencyCategory>
              ))}
            </CurrencyCategories>
            {/* The game's cog opens display settings the demo doesn't have; here it lists the categories. */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    size="icon-lg"
                    className="size-9 min-w-0"
                    aria-label="Currency settings"
                  />
                }
              >
                <SettingsIcon className="size-6" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" aria-label="Currency categories">
                <DropdownMenuRadioGroup
                  value={category}
                  onValueChange={(value) => setCategory(String(value))}
                >
                  {CATEGORIES.map((item) => (
                    <DropdownMenuRadioItem key={item.value} value={item.value}>
                      {item.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <CurrencyPanel value="battle" className="h-[19.5rem]">
            <CurrencyHeading>Battle</CurrencyHeading>
            <CurrencySection>
              <CurrencySectionTitle>Allagan Tomestones</CurrencySectionTitle>
              <CurrencySectionNote>
                Reset in 128h 57m [11/25 17:00]
              </CurrencySectionNote>
              {TOMESTONES.map((stone) => (
                <CurrencyItem key={stone.key}>
                  <CurrencyItemIcon>{stone.art}</CurrencyItemIcon>
                  <CurrencyAmount label="Total">{stone.total}</CurrencyAmount>
                  {stone.week ? (
                    <CurrencyAmount label="This Week">
                      {stone.week}
                    </CurrencyAmount>
                  ) : null}
                </CurrencyItem>
              ))}
            </CurrencySection>
            <CurrencySection className="pl-5">
              <CurrencySectionTitle>Discontinued</CurrencySectionTitle>
            </CurrencySection>
          </CurrencyPanel>
          {/* no reference: from the game. Each category opens on its own heading; the reference shows only Battle's list. */}
          {CATEGORIES.filter((item) => item.value !== "battle").map((item) => (
            <CurrencyPanel
              key={item.value}
              value={item.value}
              className="h-[19.5rem]"
            >
              <CurrencyHeading>{item.label}</CurrencyHeading>
              <p className="px-6 pt-2 text-[1.125rem] text-xiv-label">
                This category isn&apos;t part of this example.
              </p>
            </CurrencyPanel>
          ))}
        </Currency>
      </WindowContent>
    </Window>
  )
}
