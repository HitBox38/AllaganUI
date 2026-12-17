"use client"

import { Playground, attrs } from "@/app/_components/playground"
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

const PANEL = "pt-1 text-xiv-label xiv-outline"

export default function TabsPlayground() {
  return (
    <Playground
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
        disableLast: {
          type: "boolean",
          label: "Disable last tab",
          default: false,
        },
      }}
      render={({ variant, orientation, tabs, disableLast }) => {
        const shown = TABS.slice(0, tabs)
        return (
          <Tabs
            defaultValue="display"
            orientation={orientation}
            className="w-[28rem]"
          >
            <TabsList variant={variant} aria-label="Hotbar settings">
              {shown.map((tab, index) => (
                <TabsTrigger
                  key={tab}
                  value={tab.toLowerCase()}
                  disabled={disableLast && index === shown.length - 1}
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
      code={({ variant, orientation, tabs, disableLast }) => {
        const shown = TABS.slice(0, tabs)
        const triggers = shown.map(
          (tab, index) =>
            `    <TabsTrigger${attrs(
              {
                value: tab.toLowerCase(),
                disabled: disableLast && index === shown.length - 1,
              },
              { disabled: false }
            )}>${tab}</TabsTrigger>`
        )
        const panels = shown.map(
          (tab) =>
            `  <TabsContent value="${tab.toLowerCase()}" className="${PANEL}">\n    ${panelText(tab)}\n  </TabsContent>`
        )
        return [
          `<Tabs${attrs(
            {
              defaultValue: "display",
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
