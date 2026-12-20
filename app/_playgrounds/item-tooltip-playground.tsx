"use client"

import { SwordIcon } from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  heldOpen,
  hiddenState,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
import { ActionSlot } from "@/registry/allagan/ui/action-slot"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  GilIcon,
  HighQualityIcon,
  ItemTooltip,
  ItemTooltipBonus,
  ItemTooltipBonuses,
  ItemTooltipCard,
  ItemTooltipCategory,
  ItemTooltipContent,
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
  ItemTooltipTrigger,
} from "@/registry/allagan/ui/item-tooltip"

/* The selected sword from neon-item-tooltip-compare-uiguide-01. */
const UNDYED: [string, string] = ["#7a1f1a", "#2f7fe0"]
const WEAPON_PLATE = {
  background: "linear-gradient(to bottom, #8a8a84, #6a6a62 50%, #74766d)",
}

/* The equipped sword of the same comparison, in a slot that opens its tooltip. */
function EquippedSword({
  open,
  onOpenChange,
  disabled,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  disabled: boolean
}) {
  const art = (
    <IconTile
      icon={SwordIcon}
      style={WEAPON_PLATE}
      className="text-[#d0b08a] [&>svg]:size-[82%] [&>svg]:-scale-x-100"
    />
  )
  return (
    <ItemTooltip
      open={open}
      onOpenChange={(next, details) => {
        if (!heldOpen(next, details)) onOpenChange(next)
      }}
      disabled={disabled}
    >
      <ItemTooltipTrigger render={<ActionSlot aria-label="Bronze Spatha" />}>
        {art}
      </ItemTooltipTrigger>
      <ItemTooltipContent>
        <ItemTooltipHeader>
          <ItemTooltipIcon dyes={UNDYED}>{art}</ItemTooltipIcon>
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
      </ItemTooltipContent>
    </ItemTooltip>
  )
}

export default function ItemTooltipPlayground() {
  return (
    <Playground
      states={{
        open: {
          type: "boolean",
          of: "ItemTooltip",
          default: false,
          note: "Shows the equipped sword's card beside its slot. Pointing at the slot or focusing it sets this too.",
        },
        disabled: {
          type: "boolean",
          of: "ItemTooltip",
          default: false,
          note: "Stops the pointer and focus from opening the card. The open prop still can.",
        },
        worse: {
          type: "boolean",
          of: "ItemTooltipStat",
          default: false,
          note: "Turns the change against the equipped item red, for a loss.",
        },
        unmet: {
          type: "boolean",
          of: "ItemTooltipRequirement",
          default: false,
          note: "Turns the classes and level red and reads them out as not met.",
        },
        hidden: { ...hiddenState, of: "ItemTooltipCard" },
      }}
      controls={{
        name: { type: "text", default: "Brass Bastard Sword" },
        itemLevel: { type: "number", min: 1, max: 730, default: 15 },
        level: {
          type: "number",
          label: "Required level",
          min: 1,
          max: 100,
          default: 15,
        },
        hq: { type: "boolean", label: "High quality", default: false },
        delta: {
          type: "boolean",
          label: "Compare with equipped",
          default: true,
        },
        materia: {
          type: "number",
          label: "Materia slots",
          min: 0,
          max: 5,
          default: 1,
        },
      }}
      stageClassName="min-h-[34rem]"
      render={(
        {
          open,
          disabled,
          worse,
          unmet,
          hidden,
          name,
          itemLevel,
          level,
          hq,
          delta,
          materia,
        },
        set
      ) => (
        <div className="flex items-start gap-5">
          <EquippedSword
            open={open}
            onOpenChange={(next) => set("open", next)}
            disabled={disabled}
          />
          <ItemTooltipCard hidden={hidden}>
            <ItemTooltipHeader>
              <ItemTooltipIcon dyes={UNDYED}>
                <IconTile
                  icon={SwordIcon}
                  style={WEAPON_PLATE}
                  className="text-[#bdbb9c] [&>svg]:size-[82%] [&>svg]:-scale-x-100"
                />
              </ItemTooltipIcon>
              <ItemTooltipName>
                {name}
                {hq ? (
                  <>
                    {" "}
                    <HighQualityIcon label="High quality" />
                  </>
                ) : null}
              </ItemTooltipName>
              <ItemTooltipCategory>
                <span>Gladiator&apos;s Arm</span>
                <span>
                  (Total: 0 / <HighQualityIcon label="HQ" /> 0)
                </span>
              </ItemTooltipCategory>
            </ItemTooltipHeader>
            <ItemTooltipStats>
              <ItemTooltipStat
                label="Physical Damage"
                value="20"
                delta={delta ? (worse ? "-2" : "+2") : undefined}
                worse={worse}
              />
              <ItemTooltipStat label="Auto-attack" value="12.80" />
              <ItemTooltipStat label="Delay" value="1.92" />
            </ItemTooltipStats>
            <ItemTooltipItemLevel>{itemLevel}</ItemTooltipItemLevel>
            <div>
              <ItemTooltipRequirement unmet={unmet}>
                GLA PLD
              </ItemTooltipRequirement>
              <ItemTooltipRequirement unmet={unmet}>
                Lv. {level}
              </ItemTooltipRequirement>
            </div>
            <ItemTooltipSection>
              <ItemTooltipSectionTitle>Bonuses</ItemTooltipSectionTitle>
              <ItemTooltipBonuses>
                <ItemTooltipBonus>Strength +2</ItemTooltipBonus>
                <ItemTooltipBonus>Vitality +2</ItemTooltipBonus>
                <ItemTooltipBonus>Skill Speed +2</ItemTooltipBonus>
              </ItemTooltipBonuses>
            </ItemTooltipSection>
            {materia > 0 ? (
              <ItemTooltipSection>
                <ItemTooltipSectionTitle>Materia</ItemTooltipSectionTitle>
                <ItemTooltipMateria>
                  {Array.from({ length: materia }, (_, index) => (
                    <ItemTooltipMateriaSlot
                      key={index}
                      aria-label="Empty materia slot"
                    />
                  ))}
                </ItemTooltipMateria>
              </ItemTooltipSection>
            ) : null}
            <ItemTooltipDetails>
              <p>Extractable: Y Projectable: Y Desynthesizable: 15.00</p>
              <p>
                Shop Selling Price: 504
                <GilIcon />
              </p>
              <p className="mt-1.5">Sells for 8 gil</p>
            </ItemTooltipDetails>
          </ItemTooltipCard>
        </div>
      )}
      code={({
        open,
        disabled,
        worse,
        unmet,
        hidden,
        name,
        itemLevel,
        level,
        hq,
        delta,
        materia,
      }) => {
        const requirement = attrs({ unmet }, { unmet: false })
        const body = [
          `<ItemTooltip${attrs({ ...controlled("open", "onOpenChange"), disabled })}>`,
          '  <ItemTooltipTrigger render={<ActionSlot aria-label="Bronze Spatha" />}>',
          "    <IconTile icon={SwordIcon} />",
          "  </ItemTooltipTrigger>",
          "  <ItemTooltipContent>",
          "    {/* The same parts as the card below */}",
          "  </ItemTooltipContent>",
          "</ItemTooltip>",
          `<ItemTooltipCard${attrs({ hidden })}>`,
          "  <ItemTooltipHeader>",
          `    <ItemTooltipIcon dyes={${JSON.stringify(UNDYED)}}>`,
          "      <IconTile icon={SwordIcon} />",
          "    </ItemTooltipIcon>",
          hq
            ? `    <ItemTooltipName>\n      ${jsxText(name)} <HighQualityIcon label="High quality" />\n    </ItemTooltipName>`
            : `    <ItemTooltipName>${jsxText(name)}</ItemTooltipName>`,
          "    <ItemTooltipCategory>",
          "      <span>Gladiator's Arm</span>",
          '      <span>(Total: 0 / <HighQualityIcon label="HQ" /> 0)</span>',
          "    </ItemTooltipCategory>",
          "  </ItemTooltipHeader>",
          "  <ItemTooltipStats>",
          `    <ItemTooltipStat${attrs({
            label: "Physical Damage",
            value: "20",
            delta: delta ? (worse ? "-2" : "+2") : undefined,
            worse,
          })} />`,
          '    <ItemTooltipStat label="Auto-attack" value="12.80" />',
          '    <ItemTooltipStat label="Delay" value="1.92" />',
          "  </ItemTooltipStats>",
          `  <ItemTooltipItemLevel>${itemLevel}</ItemTooltipItemLevel>`,
          "  <div>",
          `    <ItemTooltipRequirement${requirement}>GLA PLD</ItemTooltipRequirement>`,
          `    <ItemTooltipRequirement${requirement}>Lv. ${level}</ItemTooltipRequirement>`,
          "  </div>",
          "  <ItemTooltipSection>",
          "    <ItemTooltipSectionTitle>Bonuses</ItemTooltipSectionTitle>",
          "    <ItemTooltipBonuses>",
          "      <ItemTooltipBonus>Strength +2</ItemTooltipBonus>",
          "      <ItemTooltipBonus>Vitality +2</ItemTooltipBonus>",
          "      <ItemTooltipBonus>Skill Speed +2</ItemTooltipBonus>",
          "    </ItemTooltipBonuses>",
          "  </ItemTooltipSection>",
          materia > 0
            ? [
                "  <ItemTooltipSection>",
                "    <ItemTooltipSectionTitle>Materia</ItemTooltipSectionTitle>",
                "    <ItemTooltipMateria>",
                ...Array.from(
                  { length: materia },
                  () =>
                    '      <ItemTooltipMateriaSlot aria-label="Empty materia slot" />'
                ),
                "    </ItemTooltipMateria>",
                "  </ItemTooltipSection>",
              ].join("\n")
            : null,
          "  <ItemTooltipDetails>",
          "    <p>Extractable: Y Projectable: Y Desynthesizable: 15.00</p>",
          "    <p>Shop Selling Price: 504<GilIcon /></p>",
          '    <p className="mt-1.5">Sells for 8 gil</p>',
          "  </ItemTooltipDetails>",
          "</ItemTooltipCard>",
        ]
          .filter((line) => line !== null)
          .join("\n")
          .replaceAll("\n", "\n  ")
        return `${stateLine("open", open)}<>\n  ${body}\n</>`
      }}
    />
  )
}
