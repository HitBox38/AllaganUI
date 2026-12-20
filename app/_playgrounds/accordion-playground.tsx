"use client"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/allagan/ui/accordion"

/* The Duty Finder's expansion bars, as the demo's Japanese client shows them. */
const EXPANSIONS = [
  { value: "arr", name: "新生エオルゼア", range: "Lv 01 - 50" },
  { value: "heavensward", name: "蒼天のイシュガルド", range: "Lv 50 - 60" },
  { value: "stormblood", name: "紅蓮のリベレーター", range: "Lv 60 - 70" },
  { value: "shadowbringers", name: "漆黒のヴィランズ", range: "Lv 70 - 80" },
  { value: "endwalker", name: "暁月のフィナーレ", range: "Lv 80 - 90" },
  { value: "dawntrail", name: "黄金のレガシー", range: "Lv 90 - 100" },
] as const

/* The open sections as Accordion takes them, from the State window's comma-separated list. */
const openItems = (value: string, multiple: boolean) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, multiple ? undefined : 1)

export default function AccordionPlayground() {
  return (
    <Playground
      framed
      states={{
        value: {
          type: "text",
          default: "arr",
          note: "The open sections. Open one by its bar and this follows; with multiple on it lists several, parted by commas.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Greys every bar out and keeps each section as it is.",
        },
        itemDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "AccordionItem",
          default: false,
          note: "Greys out the last section only.",
        },
        hidden: hiddenState,
      }}
      controls={{
        sections: {
          type: "number",
          min: 1,
          max: EXPANSIONS.length,
          default: 3,
        },
        multiple: { type: "boolean", default: false },
        collapsible: { type: "boolean", default: true },
      }}
      render={(
        {
          value: open,
          disabled,
          itemDisabled,
          hidden,
          sections,
          multiple,
          collapsible,
        },
        set
      ) => (
        <Accordion
          value={openItems(open, multiple)}
          onValueChange={(next) => set("value", next.join(","))}
          multiple={multiple}
          collapsible={collapsible}
          disabled={disabled}
          hidden={hidden}
          className="w-96 max-w-full"
        >
          {EXPANSIONS.slice(0, sections).map(
            ({ value, name, range }, index) => (
              <AccordionItem
                key={value}
                value={value}
                disabled={itemDisabled && index === sections - 1}
              >
                <AccordionTrigger>
                  {name}
                  <span className="ml-auto">{range}</span>
                </AccordionTrigger>
                <AccordionContent className="pl-2.5 xiv-outline">
                  ダンジョン ({name})
                </AccordionContent>
              </AccordionItem>
            )
          )}
        </Accordion>
      )}
      code={({
        value: open,
        disabled,
        itemDisabled,
        hidden,
        sections,
        multiple,
        collapsible,
      }) => {
        const props = attrs(
          {
            ...controlled("value", "onValueChange"),
            multiple,
            collapsible,
            disabled,
            hidden,
            className: "w-96 max-w-full",
          },
          { multiple: false, collapsible: true, disabled: false }
        )
        const items = EXPANSIONS.slice(0, sections)
          .map(
            ({ value, name, range }, index) =>
              `  <AccordionItem value="${value}"${attrs({ disabled: itemDisabled && index === sections - 1 })}>\n    <AccordionTrigger>\n      ${name}\n      <span className="ml-auto">${range}</span>\n    </AccordionTrigger>\n    <AccordionContent className="pl-2.5 xiv-outline">\n      ダンジョン (${name})\n    </AccordionContent>\n  </AccordionItem>`
          )
          .join("\n")
        return `${stateLine("value", openItems(open, multiple), "string[]")}<Accordion${props}>\n${items}\n</Accordion>`
      }}
    />
  )
}
