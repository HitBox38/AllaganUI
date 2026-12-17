"use client"

import { useState } from "react"
import {
  CastleIcon,
  CircleIcon,
  CrownIcon,
  FootprintsIcon,
  GemIcon,
  GlobeIcon,
  HandHeartIcon,
  MoveRightIcon,
  PersonArmsSpreadIcon,
  ShieldIcon,
  SunIcon,
  SwordIcon,
  SwordsIcon,
} from "lucide-react"

import { ActionSlot } from "@/registry/allagan/ui/action-slot"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

/* The ctrl modifier the game prints as a small "c" before the key. */
function Ctrl({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span aria-hidden="true" className="text-[0.75em]">
        c
      </span>
      <span className="sr-only">Ctrl+</span>
      {children}
    </>
  )
}

/* The shift modifier: a small up arrow before the key, as on the Blue Mage bars. */
function Shift({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span aria-hidden="true" className="text-[0.75em]">
        ⇧
      </span>
      <span className="sr-only">Shift+</span>
      {children}
    </>
  )
}

/*
 * One Paladin's hotbar, so every slot belongs to the job you are on, with each
 * state the slot draws: plain, an MP cost, not enough MP, a long and a short
 * recast, charges, an empty slot, then the manual's Limit Break (its gold globe),
 * Teleport, Return and Sprint in 9 to ^. Neither reference lights a slot at rest:
 * using Fast Blade lights Riot Blade as the next step of the combo, as the game
 * does, and using Riot Blade puts it out.
 */
export default function ActionSlotDemo() {
  /* Outside the game composition: what activating a slot would do. Actions don't run here. */
  const [note, post, revision] = useStageNote()
  const [combo, setCombo] = useState(false)
  const use = (name: string) =>
    post(`${name} would be used now. Actions don't run in this example.`)
  return (
    <div
      className="flex flex-col gap-3"
      // At narrow widths the stage pans: keep whichever slot takes focus in view.
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target))
          event.target.scrollIntoView({ block: "nearest", inline: "nearest" })
      }}
    >
      <div className="flex gap-1.5">
        <ActionSlot
          keybind="1"
          aria-label="Fast Blade"
          onClick={() => {
            setCombo(true)
            post(
              "Fast Blade would be used now, so Riot Blade lights up as the next step of the combo. Actions don't run in this example."
            )
          }}
        >
          <IconTile tone="steel" icon={SwordIcon} />
        </ActionSlot>
        <ActionSlot
          keybind="2"
          aria-label="Holy Spirit"
          cost={1000}
          onClick={() => use("Holy Spirit")}
        >
          <IconTile tone="light" icon={SunIcon} />
        </ActionSlot>
        <ActionSlot
          keybind="3"
          aria-label="Clemency, not enough MP"
          cost={2000}
          unavailable
        >
          <IconTile tone="heal" icon={HandHeartIcon} />
        </ActionSlot>
        <ActionSlot
          keybind="4"
          aria-label="Rampart"
          cooldown={0.85}
          recast={77}
          onClick={() => post("Rampart is not ready: 77 seconds to recast.")}
        >
          <IconTile tone="tank" icon={CastleIcon} />
        </ActionSlot>
        <ActionSlot
          keybind="5"
          aria-label={combo ? "Riot Blade, combo ready" : "Riot Blade"}
          proc={combo}
          onClick={() => {
            setCombo(false)
            use("Riot Blade")
          }}
        >
          <IconTile tone="steel" icon={SwordsIcon} />
        </ActionSlot>
        <ActionSlot
          keybind="6"
          aria-label="Sentinel"
          cooldown={0.3}
          recast={36}
          onClick={() => post("Sentinel is not ready: 36 seconds to recast.")}
        >
          <IconTile tone="water" icon={ShieldIcon} />
        </ActionSlot>
        <ActionSlot
          keybind="7"
          aria-label="Intervene"
          charges={2}
          onClick={() => use("Intervene")}
        >
          <IconTile tone="gold" icon={MoveRightIcon} />
        </ActionSlot>
        <ActionSlot
          keybind="8"
          aria-label="Empty slot 8"
          onClick={() =>
            post(
              "Slot 8 is empty. Assigning an action to it isn't part of this example."
            )
          }
        />
        <ActionSlot
          keybind="9"
          aria-label="Limit Break"
          onClick={() => use("Limit Break")}
        >
          <IconTile tone="gold" icon={GlobeIcon} />
        </ActionSlot>
        <ActionSlot
          keybind="0"
          aria-label="Teleport"
          onClick={() => use("Teleport")}
        >
          <IconTile tone="water" icon={PersonArmsSpreadIcon} />
        </ActionSlot>
        <ActionSlot
          keybind="-"
          aria-label="Return"
          onClick={() => use("Return")}
        >
          <IconTile tone="lightning" icon={GemIcon} />
        </ActionSlot>
        <ActionSlot
          keybind="^"
          aria-label="Sprint"
          onClick={() => use("Sprint")}
        >
          <IconTile tone="steel" icon={FootprintsIcon} />
        </ActionSlot>
      </div>
      <div className="flex items-end gap-2">
        <ActionSlot
          size="sm"
          keybind={<Ctrl>1</Ctrl>}
          aria-label="Total Eclipse"
          onClick={() => use("Total Eclipse")}
        >
          <IconTile tone="dark" icon={CircleIcon} />
        </ActionSlot>
        <ActionSlot
          size="lg"
          keybind={<Shift>2</Shift>}
          aria-label="Royal Authority"
          onClick={() => use("Royal Authority")}
        >
          <IconTile tone="gold" icon={CrownIcon} />
        </ActionSlot>
      </div>
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
