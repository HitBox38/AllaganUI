"use client"

import {
  Playground,
  attrs,
  controlled,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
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
      states={{
        open: {
          type: "boolean",
          default: false,
          note: "Shows the window at the edge of the screen. The trigger, the cross and Escape set it too.",
        },
        triggerDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "SheetTrigger",
          default: false,
          note: "Greys out the button that opens it.",
        },
      }}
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
      render={(
        {
          open,
          triggerDisabled,
          side,
          title,
          description,
          footer,
          showCloseButton,
        },
        set
      ) => (
        <Sheet open={open} onOpenChange={(next) => set("open", next)}>
          <SheetTrigger disabled={triggerDisabled} render={<Button />}>
            {title}
          </SheetTrigger>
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
      code={({
        open,
        triggerDisabled,
        side,
        title,
        description,
        footer,
        showCloseButton,
      }) =>
        [
          `${stateLine("open", open)}<Sheet${attrs(controlled("open", "onOpenChange"))}>`,
          `  <SheetTrigger${attrs({ disabled: triggerDisabled })} render={<Button />}>${jsxText(title)}</SheetTrigger>`,
          `  <SheetContent${attrs(
            { side, showCloseButton },
            { side: "right", showCloseButton: true }
          )}>`,
          "    <SheetHeader>",
          `      <SheetTitle>${jsxText(title)}</SheetTitle>`,
          ...(description
            ? [
                `      <SheetDescription>${jsxText(description)}</SheetDescription>`,
              ]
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
