"use client"

import { FunnelIcon } from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  heldOpen,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/allagan/ui/popover"

/* The Crafting Log's Filter Conditions. */
const FILTERS = [
  { label: "Display Only Recordable Recipes", checked: true },
  { label: "Hide Completed Recipes", checked: true },
  { label: "Display Only Recent Recipes", checked: false },
]

const SIDES = ["top", "right", "bottom", "left"] as const
const ALIGNS = ["start", "center", "end"] as const

export default function PopoverPlayground() {
  return (
    <Playground
      states={{
        open: {
          type: "boolean",
          default: false,
          note: "Shows the panel. The trigger, both footer buttons, a click outside and Escape set it too.",
        },
        triggerDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "PopoverTrigger",
          default: false,
          note: "Greys out the button that opens it.",
        },
        closeDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "PopoverClose",
          default: false,
          note: "Greys out Apply, as when nothing has changed.",
        },
      }}
      controls={{
        side: { type: "select", options: SIDES, default: "bottom" },
        align: { type: "select", options: ALIGNS, default: "start" },
        sideOffset: { type: "number", min: 0, max: 24, default: 4 },
        title: { type: "text", default: "Filter Conditions" },
        description: { type: "text", default: "" },
        filters: { type: "number", min: 0, max: FILTERS.length, default: 3 },
        footer: { type: "boolean", label: "Apply and Cancel", default: true },
      }}
      render={(
        {
          open,
          triggerDisabled,
          closeDisabled,
          side,
          align,
          sideOffset,
          title,
          description,
          filters,
          footer,
        },
        set
      ) => (
        <Popover
          open={open}
          onOpenChange={(next, details) => {
            if (!heldOpen(next, details)) set("open", next)
          }}
        >
          <PopoverTrigger
            disabled={triggerDisabled}
            render={<Button size="icon" aria-label={title} />}
          >
            <FunnelIcon />
          </PopoverTrigger>
          <PopoverContent
            side={side}
            align={align}
            sideOffset={sideOffset}
            className="w-[27.25rem]"
          >
            <PopoverHeader>
              <PopoverTitle>{title}</PopoverTitle>
              {description ? (
                <PopoverDescription>{description}</PopoverDescription>
              ) : null}
            </PopoverHeader>
            {filters > 0 ? (
              <div className="flex flex-col gap-[0.6875rem] pt-2">
                {FILTERS.slice(0, filters).map((filter) => (
                  <label
                    key={filter.label}
                    className="flex items-center gap-2 text-[0.9375rem] text-xiv-text-strong xiv-outline"
                  >
                    <Checkbox defaultChecked={filter.checked} />
                    {filter.label}
                  </label>
                ))}
              </div>
            ) : null}
            {footer ? (
              <div className="flex justify-center gap-x-4 pt-3">
                <PopoverClose
                  disabled={closeDisabled}
                  render={<Button className="min-w-36" />}
                >
                  Apply
                </PopoverClose>
                <PopoverClose render={<Button className="min-w-36" />}>
                  Cancel
                </PopoverClose>
              </div>
            ) : null}
          </PopoverContent>
        </Popover>
      )}
      code={({
        open,
        triggerDisabled,
        closeDisabled,
        side,
        align,
        sideOffset,
        title,
        description,
        filters,
        footer,
      }) =>
        [
          `${stateLine("open", open)}<Popover${attrs(controlled("open", "onOpenChange"))}>`,
          `  <PopoverTrigger${attrs({ disabled: triggerDisabled })} render={<Button size="icon"${attrs({ "aria-label": title })} />}>`,
          "    <FunnelIcon />",
          "  </PopoverTrigger>",
          `  <PopoverContent${attrs(
            { side, align, sideOffset },
            { side: "bottom", align: "start", sideOffset: 4 }
          )}>`,
          "    <PopoverHeader>",
          `      <PopoverTitle>${jsxText(title)}</PopoverTitle>`,
          ...(description
            ? [
                `      <PopoverDescription>${jsxText(description)}</PopoverDescription>`,
              ]
            : []),
          "    </PopoverHeader>",
          ...FILTERS.slice(0, filters).flatMap((filter) => [
            "    <label>",
            `      <Checkbox${attrs({ defaultChecked: filter.checked }, { defaultChecked: false })} />`,
            `      ${filter.label}`,
            "    </label>",
          ]),
          ...(footer
            ? [
                `    <PopoverClose${attrs({ disabled: closeDisabled })} render={<Button />}>Apply</PopoverClose>`,
                "    <PopoverClose render={<Button />}>Cancel</PopoverClose>",
              ]
            : []),
          "  </PopoverContent>",
          "</Popover>",
        ].join("\n")
      }
    />
  )
}
