"use client"

import {
  AnvilIcon,
  CoinsIcon,
  GemIcon,
  PersonStandingIcon,
  SwordsIcon,
} from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
import {
  Currency,
  CurrencyAmount,
  CurrencyCategories,
  CurrencyCategory,
  CurrencyGil,
  CurrencyHeading,
  CurrencyItem,
  CurrencyItemIcon,
  CurrencyPanel,
  CurrencySection,
  CurrencySectionNote,
  CurrencySectionTitle,
} from "@/registry/allagan/ui/currency"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* Stand-in category art: the window's five category icons. */
const CATEGORIES = [
  { value: "common", label: "Common", tone: "earth", icon: CoinsIcon },
  { value: "battle", label: "Battle", tone: "gold", icon: SwordsIcon },
  {
    value: "crafting",
    label: "Crafting & Gathering",
    tone: "dark",
    icon: AnvilIcon,
  },
  {
    value: "allied-1",
    label: "Allied Societies 1",
    tone: "wind",
    icon: PersonStandingIcon,
    badge: "1",
  },
  {
    value: "allied-2",
    label: "Allied Societies 2",
    tone: "wind",
    icon: PersonStandingIcon,
    badge: "2",
  },
] as const satisfies readonly {
  value: string
  label: string
  tone: IconTone
  icon: typeof CoinsIcon
  badge?: string
}[]

/* The three tomestones on neon-currency-window-uiguide-01, as stand-in tiles. */
const STONES: IconTone[] = ["steel", "light", "fire"]

const amount = (value: number, cap: number) =>
  `${value.toLocaleString("en-US")}/${cap.toLocaleString("en-US")}`

export default function CurrencyPlayground() {
  return (
    <Playground
      controls={{
        total: {
          type: "number",
          label: "Tomestones total",
          min: 0,
          max: 2000,
          step: 10,
          default: 450,
        },
        week: {
          type: "number",
          label: "This week",
          min: 0,
          max: 450,
          step: 5,
          default: 450,
        },
        weekly: { type: "boolean", label: "Weekly cap", default: true },
        note: {
          type: "text",
          label: "Reset note",
          default: "Reset in 128h 57m [11/25 17:00]",
        },
        gil: {
          type: "number",
          label: "Gil",
          min: 0,
          max: 10_000_000,
          default: 460_030,
        },
      }}
      stageClassName="min-h-[30rem]"
      render={({ total, week, weekly, note, gil }) => (
        <div className="flex items-end gap-8">
          <Window className="w-[34rem] shrink-0">
            <WindowHeader>
              <WindowTitle className="text-[2.5rem]">Currency</WindowTitle>
              <WindowClose className="size-8 [&_svg]:size-7" />
            </WindowHeader>
            <WindowContent className="gap-0">
              <Currency defaultValue="battle">
                <CurrencyCategories>
                  {CATEGORIES.map((item) => (
                    <CurrencyCategory
                      key={item.value}
                      value={item.value}
                      aria-label={item.label}
                      badge={"badge" in item ? item.badge : undefined}
                    >
                      <IconTile tone={item.tone} icon={item.icon} />
                    </CurrencyCategory>
                  ))}
                </CurrencyCategories>
                <CurrencyPanel value="battle">
                  <CurrencyHeading>Battle</CurrencyHeading>
                  <CurrencySection>
                    <CurrencySectionTitle>
                      Allagan Tomestones
                    </CurrencySectionTitle>
                    {note ? (
                      <CurrencySectionNote>{note}</CurrencySectionNote>
                    ) : null}
                    {STONES.map((tone, index) => (
                      <CurrencyItem key={tone}>
                        <CurrencyItemIcon>
                          <IconTile tone={tone} icon={GemIcon} />
                        </CurrencyItemIcon>
                        <CurrencyAmount label="Total">
                          {index === 2 ? amount(total, 2000) : "2,000/2,000"}
                        </CurrencyAmount>
                        {index === 2 && weekly ? (
                          <CurrencyAmount label="This Week">
                            {amount(week, 450)}
                          </CurrencyAmount>
                        ) : null}
                      </CurrencyItem>
                    ))}
                  </CurrencySection>
                </CurrencyPanel>
                {CATEGORIES.filter((item) => item.value !== "battle").map(
                  (item) => (
                    <CurrencyPanel key={item.value} value={item.value}>
                      <CurrencyHeading>{item.label}</CurrencyHeading>
                    </CurrencyPanel>
                  )
                )}
              </Currency>
            </WindowContent>
          </Window>
          <CurrencyGil>{gil.toLocaleString("en-US")}</CurrencyGil>
        </div>
      )}
      code={({ total, week, weekly, note, gil }) =>
        `<Currency defaultValue="battle">\n  <CurrencyCategories>\n    {categories.map((item) => (\n      <CurrencyCategory key={item.value} value={item.value} aria-label={item.label}>\n        <IconTile tone={item.tone} icon={item.icon} />\n      </CurrencyCategory>\n    ))}\n  </CurrencyCategories>\n  <CurrencyPanel value="battle">\n    <CurrencyHeading>Battle</CurrencyHeading>\n    <CurrencySection>\n      <CurrencySectionTitle>Allagan Tomestones</CurrencySectionTitle>${
          note
            ? `\n      <CurrencySectionNote>${note}</CurrencySectionNote>`
            : ""
        }\n      <CurrencyItem>\n        <CurrencyItemIcon>\n          <IconTile${attrs({ tone: "fire" })} icon={GemIcon} />\n        </CurrencyItemIcon>\n        <CurrencyAmount label="Total">${amount(total, 2000)}</CurrencyAmount>${
          weekly
            ? `\n        <CurrencyAmount label="This Week">${amount(week, 450)}</CurrencyAmount>`
            : ""
        }\n      </CurrencyItem>\n    </CurrencySection>\n  </CurrencyPanel>\n</Currency>\n\n<CurrencyGil>${gil.toLocaleString("en-US")}</CurrencyGil>`
      }
    />
  )
}
