"use client"

import { ShirtIcon, SwordsIcon } from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  heldOpen,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
import { ActionSlot } from "@/registry/allagan/ui/action-slot"
import { Button } from "@/registry/allagan/ui/button"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import { Separator } from "@/registry/allagan/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/allagan/ui/tooltip"

const SIDES = ["top", "right", "bottom", "left"] as const
const ALIGNS = ["start", "center", "end"] as const

/* The Limit Break tooltip's effect text. */
const LIMIT_BREAK =
  "Spend energy stored in your party's limit gauge to execute a powerful battle technique. The technique executed is determined by the role of the party member who initiates it."

function LimitBreakArt() {
  return <IconTile tone="fire" icon={<SwordsIcon aria-hidden="true" />} />
}

export default function TooltipPlayground() {
  return (
    <Playground
      states={{
        open: {
          type: "boolean",
          default: false,
          note: "Shows the tooltip. Resting the pointer or keyboard focus on the icon sets it too.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Stops the tooltip from opening. The icon keeps working.",
        },
      }}
      controls={{
        variant: {
          type: "select",
          options: ["label", "panel"],
          default: "label",
        },
        side: { type: "select", options: SIDES, default: "top" },
        align: { type: "select", options: ALIGNS, default: "center" },
        sideOffset: { type: "number", min: 0, max: 24, default: 6 },
        delay: { type: "number", min: 0, max: 1000, step: 50, default: 0 },
        label: { type: "text", default: "Gear Set List" },
      }}
      render={(
        { open, disabled, variant, side, align, sideOffset, delay, label },
        set
      ) => (
        <Tooltip
          open={open}
          onOpenChange={(next, details) => {
            if (!heldOpen(next, details)) set("open", next)
          }}
          disabled={disabled}
          delay={delay}
        >
          {variant === "label" ? (
            <TooltipTrigger render={<Button size="icon" aria-label={label} />}>
              <ShirtIcon />
            </TooltipTrigger>
          ) : (
            <TooltipTrigger
              render={<ActionSlot size="lg" aria-label="Limit Break" />}
            >
              <LimitBreakArt />
            </TooltipTrigger>
          )}
          <TooltipContent
            variant={variant}
            side={side}
            align={align}
            sideOffset={sideOffset}
            className={variant === "panel" ? "w-[22.875rem]" : undefined}
          >
            {variant === "label" ? (
              label
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <span className="size-[2.625rem] shrink-0 overflow-hidden rounded-[0.375rem] border border-black/80">
                    <LimitBreakArt />
                  </span>
                  <span className="text-[0.984375rem]">Limit Break</span>
                </div>
                <Separator />
                <p className="-mt-1">{LIMIT_BREAK}</p>
              </>
            )}
          </TooltipContent>
        </Tooltip>
      )}
      code={({
        open,
        disabled,
        variant,
        side,
        align,
        sideOffset,
        delay,
        label,
      }) => {
        const content = `  <TooltipContent${attrs(
          { variant, side, align, sideOffset },
          { variant: "label", side: "top", align: "center", sideOffset: 6 }
        )}>`
        const lines =
          variant === "label"
            ? [
                `  <TooltipTrigger render={<Button size="icon"${attrs({ "aria-label": label })} />}>`,
                "    <ShirtIcon />",
                "  </TooltipTrigger>",
                content,
                `    ${jsxText(label)}`,
                "  </TooltipContent>",
              ]
            : [
                '  <TooltipTrigger render={<ActionSlot size="lg" aria-label="Limit Break" />}>',
                '    <IconTile tone="fire" icon={<SwordsIcon />} />',
                "  </TooltipTrigger>",
                content,
                "    <p>Limit Break</p>",
                "    <Separator />",
                `    <p>${LIMIT_BREAK}</p>`,
                "  </TooltipContent>",
              ]
        return [
          `${stateLine("open", open)}<Tooltip${attrs({ ...controlled("open", "onOpenChange"), disabled, delay }, { delay: 0 })}>`,
          ...lines,
          "</Tooltip>",
        ].join("\n")
      }}
    />
  )
}
