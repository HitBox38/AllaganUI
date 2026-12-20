"use client"

import { ScrollTextIcon } from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  heldOpen,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
import { ActionSlot } from "@/registry/allagan/ui/action-slot"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/registry/allagan/ui/hover-card"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import { GilIcon } from "@/registry/allagan/ui/item-tooltip"
import { Separator } from "@/registry/allagan/ui/separator"

/* The orchestrion roll's art: a pale silver-grey scroll. */
const ROLL = {
  background:
    "radial-gradient(circle at 45% 35%, #f6f4e2, #b9b89e 55%, #55564a)",
}

const SIDES = ["top", "right", "bottom", "left"] as const
const ALIGNS = ["start", "center", "end"] as const

function RollArt() {
  return <IconTile icon={<ScrollTextIcon aria-hidden="true" />} style={ROLL} />
}

export default function HoverCardPlayground() {
  return (
    <Playground
      states={{
        open: {
          type: "boolean",
          default: false,
          note: "Shows the card. Resting the pointer or keyboard focus on the icon sets it too.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Stops the card from opening. The icon keeps working.",
        },
      }}
      controls={{
        side: { type: "select", options: SIDES, default: "bottom" },
        align: { type: "select", options: ALIGNS, default: "start" },
        sideOffset: { type: "number", min: 0, max: 24, default: 6 },
        delay: { type: "number", min: 0, max: 1000, step: 50, default: 300 },
        name: { type: "text", default: "I Am the Sea Orchestrion Roll" },
        price: { type: "boolean", label: "Sell price", default: true },
      }}
      render={(
        { open, disabled, side, align, sideOffset, delay, name, price },
        set
      ) => (
        <HoverCard
          open={open}
          onOpenChange={(next, details) => {
            if (!heldOpen(next, details)) set("open", next)
          }}
          disabled={disabled}
          delay={delay}
        >
          <HoverCardTrigger render={<ActionSlot aria-label={name} />}>
            <RollArt />
          </HoverCardTrigger>
          <HoverCardContent
            side={side}
            align={align}
            sideOffset={sideOffset}
            className="w-[22.875rem]"
          >
            <div className="grid grid-cols-[2.625rem_1fr] items-center gap-x-2.5 gap-y-1">
              <span className="size-[2.625rem] overflow-hidden rounded-[0.375rem] border border-black/85">
                <RollArt />
              </span>
              <span className="text-[1.03125rem] leading-tight">{name}</span>
              <span className="col-span-2 text-[0.8125rem]">
                Orchestrion Roll
              </span>
            </div>
            <Separator />
            <p className="-mt-1">
              Music roll for <i>I Am the Sea</i>. Use to add to your orchestrion
              list.
              <span className="block">[Obtained/Registered]</span>
              {price ? (
                <span className="block">
                  Shop Selling Price: 5,000
                  <GilIcon className="ml-px" />
                  <span className="sr-only"> gil</span>
                </span>
              ) : null}
            </p>
          </HoverCardContent>
        </HoverCard>
      )}
      code={({ open, disabled, side, align, sideOffset, delay, name, price }) =>
        [
          `${stateLine("open", open)}<HoverCard${attrs({ ...controlled("open", "onOpenChange"), disabled, delay }, { delay: 300 })}>`,
          `  <HoverCardTrigger render={<ActionSlot${attrs({ "aria-label": name })} />}>`,
          "    <IconTile icon={<ScrollTextIcon />} />",
          "  </HoverCardTrigger>",
          `  <HoverCardContent${attrs(
            { side, align, sideOffset },
            { side: "bottom", align: "start", sideOffset: 6 }
          )}>`,
          `    <p>${jsxText(name)}</p>`,
          "    <p>Orchestrion Roll</p>",
          "    <Separator />",
          "    <p>",
          "      Music roll for <i>I Am the Sea</i>. Use to add to your orchestrion list.",
          '      <span className="block">[Obtained/Registered]</span>',
          ...(price
            ? [
                '      <span className="block">Shop Selling Price: 5,000<GilIcon /></span>',
              ]
            : []),
          "    </p>",
          "  </HoverCardContent>",
          "</HoverCard>",
        ].join("\n")
      }
    />
  )
}
