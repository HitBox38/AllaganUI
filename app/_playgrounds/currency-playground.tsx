"use client"

import {
  AnvilIcon,
  CoinsIcon,
  GemIcon,
  PersonStandingIcon,
  SwordsIcon,
} from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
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

const ICON_NAMES = {
  common: "CoinsIcon",
  battle: "SwordsIcon",
  crafting: "AnvilIcon",
  "allied-1": "PersonStandingIcon",
  "allied-2": "PersonStandingIcon",
}

/* The three tomestones on neon-currency-window-uiguide-01, as stand-in tiles. */
const STONES: IconTone[] = ["steel", "light", "fire"]

const amount = (value: number, cap: number) =>
  `${value.toLocaleString("en-US")}/${cap.toLocaleString("en-US")}`

export default function CurrencyPlayground() {
  return (
    <Playground
      states={{
        value: {
          type: "select",
          options: CATEGORIES.map(({ value, label }) => ({ value, label })),
          default: "battle",
          note: "The open category: its icon gets the gold frame and its page shows. Pick an icon and this follows.",
        },
        categoryDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "CurrencyCategory",
          default: false,
          note: "Dims the last icon, Allied Societies 2, and keeps it from opening.",
        },
        hidden: {
          ...hiddenState,
          of: "Window",
          note: "Takes the window off the screen. Its close cross sets this.",
        },
      }}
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
      render={(
        { value, categoryDisabled, hidden, total, week, weekly, note, gil },
        set
      ) => (
        <div className="flex items-end gap-8">
          <Window hidden={hidden} className="w-[34rem] shrink-0">
            <WindowHeader>
              <WindowTitle className="text-[2.5rem]">Currency</WindowTitle>
              <WindowClose
                className="size-8 [&_svg]:size-7"
                onClick={() => set("hidden", true)}
              />
            </WindowHeader>
            <WindowContent className="gap-0">
              <Currency
                value={value}
                onValueChange={(next) =>
                  set("value", (next ?? "battle") as typeof value)
                }
              >
                <CurrencyCategories>
                  {CATEGORIES.map((item) => (
                    <CurrencyCategory
                      key={item.value}
                      value={item.value}
                      aria-label={item.label}
                      disabled={categoryDisabled && item.value === "allied-2"}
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
      code={({
        value,
        categoryDisabled,
        hidden,
        total,
        week,
        weekly,
        note,
        gil,
      }) => {
        const dimmed = categoryDisabled
          ? '\n        disabled={item.value === "allied-2"}'
          : ""
        const currency = [
          `<Currency${attrs(controlled("value", "onValueChange"))}>`,
          "  <CurrencyCategories>",
          "    {categories.map((item) => (",
          `      <CurrencyCategory\n        key={item.value}\n        value={item.value}\n        aria-label={item.label}\n        badge={"badge" in item ? item.badge : undefined}${dimmed}\n      >`,
          "        <IconTile tone={item.tone} icon={item.icon} />",
          "      </CurrencyCategory>",
          "    ))}",
          "  </CurrencyCategories>",
          '  <CurrencyPanel value="battle">',
          "    <CurrencyHeading>Battle</CurrencyHeading>",
          "    <CurrencySection>",
          "      <CurrencySectionTitle>Allagan Tomestones</CurrencySectionTitle>",
          note
            ? `      <CurrencySectionNote>${jsxText(note)}</CurrencySectionNote>`
            : null,
          "      <CurrencyItem>",
          "        <CurrencyItemIcon>",
          `          <IconTile${attrs({ tone: "fire" })} icon={GemIcon} />`,
          "        </CurrencyItemIcon>",
          `        <CurrencyAmount label="Total">${amount(total, 2000)}</CurrencyAmount>`,
          weekly
            ? `        <CurrencyAmount label="This Week">${amount(week, 450)}</CurrencyAmount>`
            : null,
          "      </CurrencyItem>",
          "    </CurrencySection>",
          "  </CurrencyPanel>",
          "</Currency>",
        ]
          .filter((line) => line !== null)
          .join("\n")
        return [
          stateLine("value", value, "string | null").trimEnd(),
          stateLine("hidden", hidden).trimEnd(),
          "",
          "const categories = [",
          ...CATEGORIES.map(
            (item) =>
              `  { value: "${item.value}", label: "${item.label}", tone: "${item.tone}", icon: ${ICON_NAMES[item.value]}${"badge" in item ? `, badge: "${item.badge}"` : ""} },`
          ),
          "] as const",
          "",
          "<>",
          "  <Window hidden={hidden}>",
          "    <WindowHeader>",
          "      <WindowTitle>Currency</WindowTitle>",
          "      <WindowClose onClick={() => setHidden(true)} />",
          "    </WindowHeader>",
          "    <WindowContent>",
          `      ${currency.replaceAll("\n", "\n      ")}`,
          "    </WindowContent>",
          "  </Window>",
          `  <CurrencyGil>${gil.toLocaleString("en-US")}</CurrencyGil>`,
          "</>",
        ].join("\n")
      }}
    />
  )
}
