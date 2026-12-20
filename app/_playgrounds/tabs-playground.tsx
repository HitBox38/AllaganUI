"use client"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/allagan/ui/tabs"

/* The Character Configuration hotbar tabs. Only Display's page is in the reference. */
const TABS = ["Display", "Sharing", "Cross", "Custom"]
const panelText = (tab: string) =>
  tab === "Display"
    ? "Hotbar Display Settings"
    : "This page isn't part of this example."

/* The open tab, or the first when the list is too short to show it. */
const openTab = (value: string, shown: string[]) =>
  shown.some((tab) => tab.toLowerCase() === value) ? value : "display"

const PANEL = "pt-1 text-xiv-label xiv-outline"

export default function TabsPlayground() {
  return (
    <Playground
      framed
      states={{
        value: {
          type: "select",
          options: TABS.map((tab) => ({
            value: tab.toLowerCase(),
            label: tab,
          })),
          default: "display",
          note: "The open tab and the page below it. Open another and this follows.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Dims the closed tabs and keeps the open page where it is.",
        },
        lastDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "TabsTrigger",
          default: false,
          note: "Dims the last tab alone. It can be focused but won't open.",
        },
        hidden: hiddenState,
      }}
      controls={{
        variant: {
          type: "select",
          options: ["default", "line"],
          default: "default",
        },
        orientation: {
          type: "select",
          options: ["horizontal", "vertical"],
          default: "horizontal",
        },
        tabs: { type: "number", min: 2, max: 4, default: 4 },
      }}
      render={(
        { value, disabled, lastDisabled, hidden, variant, orientation, tabs },
        set
      ) => {
        const shown = TABS.slice(0, tabs)
        return (
          <Tabs
            value={openTab(value, shown)}
            onValueChange={(next) => next && set("value", next)}
            disabled={disabled}
            hidden={hidden}
            orientation={orientation}
            className="w-[28rem]"
          >
            <TabsList variant={variant} aria-label="Hotbar settings">
              {shown.map((tab, index) => (
                <TabsTrigger
                  key={tab}
                  value={tab.toLowerCase()}
                  disabled={lastDisabled && index === shown.length - 1}
                >
                  {tab}
                </TabsTrigger>
              ))}
            </TabsList>
            {shown.map((tab) => (
              <TabsContent
                key={tab}
                value={tab.toLowerCase()}
                className={PANEL}
              >
                {panelText(tab)}
              </TabsContent>
            ))}
          </Tabs>
        )
      }}
      code={({
        value,
        disabled,
        lastDisabled,
        hidden,
        variant,
        orientation,
        tabs,
      }) => {
        const shown = TABS.slice(0, tabs)
        const triggers = shown.map(
          (tab, index) =>
            `    <TabsTrigger${attrs(
              {
                value: tab.toLowerCase(),
                disabled: lastDisabled && index === shown.length - 1,
              },
              { disabled: false }
            )}>${tab}</TabsTrigger>`
        )
        const panels = shown.map(
          (tab) =>
            `  <TabsContent value="${tab.toLowerCase()}" className="${PANEL}">\n    ${panelText(tab)}\n  </TabsContent>`
        )
        return [
          `${stateLine("value", openTab(value, shown), "string | null")}<Tabs${attrs(
            {
              ...controlled("value", "onValueChange"),
              disabled,
              hidden,
              orientation,
              className: "w-[28rem]",
            },
            { orientation: "horizontal" }
          )}>`,
          `  <TabsList${attrs(
            { variant, "aria-label": "Hotbar settings" },
            { variant: "default" }
          )}>`,
          ...triggers,
          "  </TabsList>",
          ...panels,
          "</Tabs>",
        ].join("\n")
      }}
    />
  )
}
