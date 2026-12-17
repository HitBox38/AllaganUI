"use client"

import { SwordsIcon } from "lucide-react"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { ActionSlot } from "@/registry/allagan/ui/action-slot"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import { Separator } from "@/registry/allagan/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/allagan/ui/tooltip"

const ROLES = [
  "Tank: Increase party defense (area of effect: 50y).",
  "Melee: Single-target attack.",
  "Ranged: Attack to all targets in a straight line (range: 30y).",
  "Caster: Area of effect attack (8y/10y/15y).",
  "Healer: HP restoration. Raise at level 3 (area of effect: 50y).",
]

/* The keyword orange: #ff7c1b on dark panels, a burnt orange on light ones (theme token). */
const keyword = "text-xiv-keyword"

export default function TooltipDemo() {
  const [note, post, revision] = useStageNote()
  /* The slot sits low so the tooltip has room above it; the note goes under the slot. */
  return (
    <div className="flex min-h-[30rem] flex-col items-start justify-end">
      <Tooltip>
        <TooltipTrigger
          render={
            <ActionSlot
              size="lg"
              aria-label="Limit Break"
              onClick={() =>
                post(
                  "Limit Break would be used now. Actions don't run in this example."
                )
              }
            />
          }
        >
          <IconTile tone="fire" icon={<SwordsIcon aria-hidden="true" />} />
        </TooltipTrigger>
        <TooltipContent
          variant="panel"
          side="top"
          align="start"
          className="w-[22.875rem] pt-[0.5625rem]"
        >
          <div className="-mb-[3px] flex items-start gap-2">
            <span className="size-[2.625rem] shrink-0 overflow-hidden rounded-[0.375rem] border border-black/80 shadow-[inset_0_1px_0_rgb(255_255_255/30%),0_1px_2px_rgb(0_0_0/70%)]">
              <IconTile tone="fire" icon={<SwordsIcon aria-hidden="true" />} />
            </span>
            {/* The title glyphs stand 1.16x the body caps (25px vs 21.5px in the reference) but are set tighter, so the run is as long as at body size.
                Their cap tops sit 0.19 of the icon below its top edge (19px of 98 in the reference). */}
            <span className="pt-[0.4375rem] text-[0.984375rem] tracking-[-0.02em]">
              Limit Break
            </span>
          </div>
          <Separator />
          <p className="-mt-1">
            Spend energy stored in your party&apos;s limit gauge to execute a
            powerful battle technique. The technique executed is determined by
            the <span className={keyword}>role</span> of the party member who
            initiates it.
            {ROLES.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            <span className="block">
              ※If target is not weakened at the time of Raise, the target will
              be restored in a non-weakened state. If target is weakened at the
              time of Raise, the weakness counter will reset.
            </span>
          </p>
        </TooltipContent>
      </Tooltip>
      {/* Outside the game composition: shown only after the slot is used. */}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
