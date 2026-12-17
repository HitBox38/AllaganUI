"use client"

import * as React from "react"
import { SwordIcon } from "lucide-react"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  GilIcon,
  HighQualityIcon,
  ItemComparison,
  ItemComparisonArrow,
  ItemComparisonFooter,
  ItemComparisonHint,
  ItemComparisonPane,
  ItemComparisonPanes,
  ItemTooltipBonus,
  ItemTooltipBonuses,
  ItemTooltipCategory,
  ItemTooltipCrafter,
  ItemTooltipDetails,
  ItemTooltipHeader,
  ItemTooltipIcon,
  ItemTooltipItemLevel,
  ItemTooltipMateria,
  ItemTooltipMateriaSlot,
  ItemTooltipName,
  ItemTooltipRequirement,
  ItemTooltipSection,
  ItemTooltipSectionTitle,
  ItemTooltipStat,
  ItemTooltipStats,
} from "@/registry/allagan/ui/item-tooltip"

const UNDYED: [string, string] = ["#7a1f1a", "#2f7fe0"]

const CTRL_NOTE =
  "Ctrl shows an item's high-quality details. Neither sword has a high-quality copy, so there is nothing to show in this example."

/* Weapon icons sit on a plain grey plate; the blade carries the metal's colour. */
const WEAPON_PLATE = {
  background: "linear-gradient(to bottom, #8a8a84, #6a6a62 50%, #74766d)",
}

/*
 * On a stage that shows only part of the scene, a control reached with the keyboard is scrolled fully into
 * view, also when the stage has panned it half out of sight.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (!event.currentTarget.contains(target)) return
  if (!target.matches(":focus-visible")) return
  target.scrollIntoView({ block: "nearest", inline: "nearest" })
}

export default function ItemTooltipDemo() {
  const [open, setOpen] = React.useState(true)
  const reopenRef = React.useRef<HTMLButtonElement>(null)
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const restored = React.useRef(false)
  const rootRef = React.useRef<HTMLDivElement>(null)
  /* Ctrl only shows a note here: neither sword has a high-quality copy, so there are no HQ figures to swap in. */
  const [note, post, revision] = useStageNote()

  /*
   * Ctrl is read while the window is open and focus is on the page itself or inside the window, as in
   * game, where the hint works without clicking anything. Only a lone press counts: Ctrl released with
   * no other key in between, so a shortcut such as Ctrl+C never posts the note.
   */
  React.useEffect(() => {
    if (!open) return
    let lone = false
    const inScope = () => {
      const active = document.activeElement
      return (
        !active ||
        active === document.body ||
        Boolean(rootRef.current?.contains(active))
      )
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Control") lone = false
      else if (!event.repeat) lone = inScope()
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Control" && lone) post(CTRL_NOTE)
      lone = false
    }
    const reset = () => {
      lone = false
    }
    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("keyup", onKeyUp)
    window.addEventListener("blur", reset)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("blur", reset)
    }
  }, [open, post])

  React.useEffect(() => {
    if (!restored.current) return
    ;(open ? closeRef : reopenRef).current?.focus()
  }, [open])

  if (!open) {
    /* Closing the window leaves a way back, so the demo can be reopened. */
    return (
      <Button
        ref={reopenRef}
        onClick={() => {
          restored.current = true
          post("")
          setOpen(true)
        }}
      >
        Item Comparison
      </Button>
    )
  }

  return (
    <div
      ref={rootRef}
      className="flex w-max shrink-0 flex-col"
      onFocusCapture={revealFocus}
    >
      <ItemComparison>
        <ItemComparisonPanes>
          <ItemComparisonPane label="Slot: Main Hand">
            <ItemTooltipHeader>
              <ItemTooltipIcon dyes={UNDYED}>
                <IconTile
                  icon={SwordIcon}
                  style={WEAPON_PLATE}
                  className="text-[#d0b08a] [&>svg]:size-[82%] [&>svg]:-scale-x-100"
                />
              </ItemTooltipIcon>
              <ItemTooltipName>Bronze Spatha</ItemTooltipName>
              <ItemTooltipCategory>
                <span>Gladiator&apos;s Arm</span>
                <span>
                  (Total: 1 / <HighQualityIcon label="HQ" /> 0)
                </span>
              </ItemTooltipCategory>
            </ItemTooltipHeader>
            <ItemTooltipStats>
              <ItemTooltipStat label="Physical Damage" value="18" />
              <ItemTooltipStat label="Auto-attack" value="12.00" />
              <ItemTooltipStat label="Delay" value="2.00" />
            </ItemTooltipStats>
            <ItemTooltipItemLevel>13</ItemTooltipItemLevel>
            <div>
              <ItemTooltipRequirement>GLA PLD</ItemTooltipRequirement>
              <ItemTooltipRequirement>Lv. 13</ItemTooltipRequirement>
            </div>
            <ItemTooltipSection>
              <ItemTooltipSectionTitle>Bonuses</ItemTooltipSectionTitle>
              <ItemTooltipBonuses>
                <ItemTooltipBonus>Strength +2</ItemTooltipBonus>
                <ItemTooltipBonus>Vitality +1</ItemTooltipBonus>
                <ItemTooltipBonus>Tenacity +2</ItemTooltipBonus>
              </ItemTooltipBonuses>
            </ItemTooltipSection>
            <ItemTooltipDetails className="mt-auto">
              <p>Extractable: Y Projectable: Y Desynthesizable: 13.00</p>
              <p>
                Shop Selling Price: 416
                <GilIcon />
              </p>
              <p className="mt-1.5">Sells for 6 gil</p>
            </ItemTooltipDetails>
            <ItemTooltipCrafter>Warrior Light</ItemTooltipCrafter>
          </ItemComparisonPane>
          <ItemComparisonArrow />
          <ItemComparisonPane label="Selected Item">
            <ItemTooltipHeader>
              <ItemTooltipIcon dyes={UNDYED}>
                <IconTile
                  icon={SwordIcon}
                  style={WEAPON_PLATE}
                  className="text-[#bdbb9c] [&>svg]:size-[82%] [&>svg]:-scale-x-100"
                />
              </ItemTooltipIcon>
              <ItemTooltipName>Brass Bastard Sword</ItemTooltipName>
              <ItemTooltipCategory>
                <span>Gladiator&apos;s Arm</span>
                <span>
                  (Total: 0 / <HighQualityIcon label="HQ" /> 0)
                </span>
              </ItemTooltipCategory>
            </ItemTooltipHeader>
            <ItemTooltipStats>
              <ItemTooltipStat label="Physical Damage" value="20" delta="+2" />
              <ItemTooltipStat label="Auto-attack" value="12.80" />
              <ItemTooltipStat label="Delay" value="1.92" />
            </ItemTooltipStats>
            <ItemTooltipItemLevel>15</ItemTooltipItemLevel>
            <div>
              <ItemTooltipRequirement>GLA PLD</ItemTooltipRequirement>
              <ItemTooltipRequirement>Lv. 15</ItemTooltipRequirement>
            </div>
            <ItemTooltipSection>
              <ItemTooltipSectionTitle>Bonuses</ItemTooltipSectionTitle>
              <ItemTooltipBonuses>
                <ItemTooltipBonus>Strength +2</ItemTooltipBonus>
                <ItemTooltipBonus>Vitality +2</ItemTooltipBonus>
                <ItemTooltipBonus>Skill Speed +2</ItemTooltipBonus>
              </ItemTooltipBonuses>
            </ItemTooltipSection>
            <ItemTooltipSection>
              <ItemTooltipSectionTitle>Materia</ItemTooltipSectionTitle>
              <ItemTooltipMateria>
                <ItemTooltipMateriaSlot aria-label="Empty materia slot" />
              </ItemTooltipMateria>
            </ItemTooltipSection>
            <ItemTooltipDetails className="mt-auto">
              <p>Extractable: Y Projectable: Y Desynthesizable: 15.00</p>
              <p>
                Shop Selling Price: 504
                <GilIcon />
              </p>
              <p className="mt-1.5">Sells for 8 gil</p>
            </ItemTooltipDetails>
            <ItemTooltipCrafter aria-hidden="true">&nbsp;</ItemTooltipCrafter>
          </ItemComparisonPane>
        </ItemComparisonPanes>
        <ItemComparisonFooter>
          {/* The game swaps in the HQ version's numbers while Ctrl is held. Neither sword has an HQ copy here (HQ 0) and the shot shows no HQ figures, so Ctrl only explains that, below the window. */}
          <ItemComparisonHint keys="Ctrl Key">
            Display high-quality item details
            <span className="sr-only">
              {" "}
              (not available in this example: neither sword has a high-quality
              copy)
            </span>
          </ItemComparisonHint>
          <Button
            ref={closeRef}
            className="h-[1.3125rem] min-w-[9.2rem] text-[0.875rem]"
            onClick={() => {
              restored.current = true
              /* The Ctrl note belongs to the comparison: it goes when the comparison closes. */
              post("")
              setOpen(false)
            }}
          >
            Close
          </Button>
        </ItemComparisonFooter>
      </ItemComparison>
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
