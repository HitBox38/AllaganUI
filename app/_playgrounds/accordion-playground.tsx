"use client"

import { Playground, attrs } from "@/app/_components/playground"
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

const OPEN = [
  { value: "none", label: "None" },
  ...EXPANSIONS.map(({ value, name }) => ({ value, label: name })),
]

export default function AccordionPlayground() {
  return (
    <Playground
      controls={{
        sections: {
          type: "number",
          min: 1,
          max: EXPANSIONS.length,
          default: 3,
        },
        defaultOpen: { type: "select", options: OPEN, default: "arr" },
        multiple: { type: "boolean", default: false },
        collapsible: { type: "boolean", default: true },
        disabled: { type: "boolean", default: false },
      }}
      render={({ sections, defaultOpen, multiple, collapsible, disabled }) => (
        <Accordion
          /* Remount so a new default open item shows. */
          key={`${defaultOpen}-${multiple}`}
          defaultValue={defaultOpen === "none" ? [] : [defaultOpen]}
          multiple={multiple}
          collapsible={collapsible}
          disabled={disabled}
          className="w-96"
        >
          {EXPANSIONS.slice(0, sections).map(({ value, name, range }) => (
            <AccordionItem key={value} value={value}>
              <AccordionTrigger>
                {name}
                <span className="ml-auto">{range}</span>
              </AccordionTrigger>
              <AccordionContent className="pl-2.5 xiv-outline">
                ダンジョン ({name})
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
      code={({ sections, defaultOpen, multiple, collapsible, disabled }) => {
        const props = attrs(
          {
            defaultValue: defaultOpen === "none" ? undefined : [defaultOpen],
            multiple,
            collapsible,
            disabled,
            className: "w-96",
          },
          { multiple: false, collapsible: true, disabled: false }
        )
        const items = EXPANSIONS.slice(0, sections)
          .map(
            ({ value, name, range }) =>
              `  <AccordionItem value="${value}">\n    <AccordionTrigger>\n      ${name}\n      <span className="ml-auto">${range}</span>\n    </AccordionTrigger>\n    <AccordionContent className="pl-2.5 xiv-outline">\n      ダンジョン (${name})\n    </AccordionContent>\n  </AccordionItem>`
          )
          .join("\n")
        return `<Accordion${props}>\n${items}\n</Accordion>`
      }}
    />
  )
}
