"use client"

import { Playground, attrs } from "@/app/_components/playground"
import { Button } from "@/registry/allagan/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/allagan/ui/sheet"

const SIDES = ["top", "right", "bottom", "left"] as const

/* The gear set in use, as the Portraits window lists it. */
const ROW =
  "flex h-[1.4375rem] items-center gap-2 rounded-[0.25rem] bg-xiv-select px-3 text-[0.9375rem] text-xiv-selected-text xiv-outline"

export default function SheetPlayground() {
  return (
    <Playground
      controls={{
        side: { type: "select", options: SIDES, default: "left" },
        title: { type: "text", default: "Portraits" },
        description: { type: "text", default: "" },
        footer: { type: "boolean", label: "Edit button", default: true },
        showCloseButton: {
          type: "boolean",
          label: "Close cross",
          default: true,
        },
      }}
      render={({ side, title, description, footer, showCloseButton }) => (
        <Sheet>
          <SheetTrigger render={<Button />}>{title}</SheetTrigger>
          <SheetContent side={side} showCloseButton={showCloseButton}>
            <SheetHeader>
              <SheetTitle>{title}</SheetTitle>
              {description ? (
                <SheetDescription>{description}</SheetDescription>
              ) : null}
            </SheetHeader>
            <ul aria-label="Gear sets" className="flex flex-col px-3.5">
              <li aria-current="true" className={ROW}>
                <span>1</span>
                <span className="flex-1">Gladiator</span>
                <span>12</span>
              </li>
            </ul>
            {footer ? (
              <SheetFooter>
                <Button className="min-w-32">Edit</Button>
              </SheetFooter>
            ) : null}
          </SheetContent>
        </Sheet>
      )}
      code={({ side, title, description, footer, showCloseButton }) =>
        [
          "<Sheet>",
          `  <SheetTrigger render={<Button />}>${title}</SheetTrigger>`,
          `  <SheetContent${attrs(
            { side, showCloseButton },
            { side: "right", showCloseButton: true }
          )}>`,
          "    <SheetHeader>",
          `      <SheetTitle>${title}</SheetTitle>`,
          ...(description
            ? [`      <SheetDescription>${description}</SheetDescription>`]
            : []),
          "    </SheetHeader>",
          '    <ul aria-label="Gear sets">',
          '      <li aria-current="true">1 Gladiator 12</li>',
          "    </ul>",
          ...(footer
            ? [
                "    <SheetFooter>",
                "      <Button>Edit</Button>",
                "    </SheetFooter>",
              ]
            : []),
          "  </SheetContent>",
          "</Sheet>",
        ].join("\n")
      }
    />
  )
}
