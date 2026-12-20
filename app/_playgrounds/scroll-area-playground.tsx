"use client"

import { Playground, attrs, hiddenState } from "@/app/_components/playground"
import { ScrollArea } from "@/registry/allagan/ui/scroll-area"

/* The HUD Layout element list, as the demo's dropdown shows it. */
const ELEMENTS = [
  ...Array.from({ length: 10 }, (_, index) => `Hotbar ${index + 1}`),
  "Cross Hotbar",
  "Pet Hotbar",
  "Duty Action",
  "Parameter Bar",
  "Limit Gauge",
  "Progress Bar",
  "Status Info (Enhancements)",
  "Status Info (Enfeeblements)",
  "Status Info (Other)",
  "Duty Gauge",
  "Party List",
  "Alliance List 1",
  "Alliance List 2",
  "Enemy List",
  "Target Info (HP)",
  "Focus Target Bar",
  "Duty List",
  "Minimap",
  "Main Menu",
  "Inventory Grid",
]

export default function ScrollAreaPlayground() {
  return (
    <Playground
      states={{
        type: {
          type: "select",
          options: ["auto", "always", "hover", "scroll"],
          default: "auto",
          note: "When the scrollbar shows: whenever the list overflows, always, under the pointer, or only while scrolling.",
        },
        stickToEnd: {
          type: "boolean",
          default: false,
          note: "Starts at the last row and stays there as rows are added, until you scroll up.",
        },
        hidden: hiddenState,
      }}
      controls={{
        rows: { type: "number", min: 1, max: ELEMENTS.length, default: 20 },
        scrollHideDelay: {
          type: "number",
          min: 0,
          max: 2000,
          step: 100,
          default: 600,
        },
      }}
      render={({ type, stickToEnd, hidden, rows, scrollHideDelay }) => (
        <ScrollArea
          /* Remount so the scroll position starts over; new rows don't, so you can see it stick. */
          key={String(stickToEnd)}
          type={type}
          scrollHideDelay={scrollHideDelay}
          stickToEnd={stickToEnd}
          hidden={hidden}
          className="h-[16.375rem] w-64 xiv-menu"
        >
          <ul className="flex flex-col px-1 pt-1.5 pb-1">
            {ELEMENTS.slice(0, rows).map((element) => (
              <li
                key={element}
                className="xiv-menu-item pl-3.5 text-[1.0625rem] leading-[1.6rem]"
              >
                {element}
              </li>
            ))}
          </ul>
        </ScrollArea>
      )}
      code={({ type, stickToEnd, hidden, rows, scrollHideDelay }) =>
        `const elements = [\n${ELEMENTS.slice(0, rows)
          .map((element) => `  ${JSON.stringify(element)},`)
          .join("\n")}\n]\n\n<ScrollArea${attrs(
          { type, scrollHideDelay, stickToEnd, hidden },
          { type: "auto", scrollHideDelay: 600, stickToEnd: false }
        )} className="h-[16.375rem] w-64 xiv-menu">\n  <ul className="flex flex-col px-1 pt-1.5 pb-1">\n    {elements.map((element) => (\n      <li\n        key={element}\n        className="xiv-menu-item pl-3.5 text-[1.0625rem] leading-[1.6rem]"\n      >\n        {element}\n      </li>\n    ))}\n  </ul>\n</ScrollArea>`
      }
    />
  )
}
