"use client"

import { SwordIcon } from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  GilIcon,
  HighQualityIcon,
  ItemTooltipBonus,
  ItemTooltipBonuses,
  ItemTooltipCard,
  ItemTooltipCategory,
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

/* The selected sword from neon-item-tooltip-compare-uiguide-01. */
const UNDYED: [string, string] = ["#7a1f1a", "#2f7fe0"]
const WEAPON_PLATE = {
  background: "linear-gradient(to bottom, #8a8a84, #6a6a62 50%, #74766d)",
}

export default function ItemTooltipPlayground() {
  return (
    <Playground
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
          label: "Compare with equipped (+2)",
          default: true,
        },
        unmet: {
          type: "boolean",
          label: "Requirements not met",
          default: false,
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
      render={({ name, itemLevel, level, hq, delta, unmet, materia }) => (
        <ItemTooltipCard>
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
              delta={delta ? "+2" : undefined}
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
      )}
      code={({ name, itemLevel, level, hq, delta, unmet, materia }) => {
        const requirement = attrs({ unmet }, { unmet: false })
        return [
          "<ItemTooltipCard>",
          "  <ItemTooltipHeader>",
          `    <ItemTooltipIcon dyes={${JSON.stringify(UNDYED)}}>`,
          "      <IconTile icon={SwordIcon} />",
          "    </ItemTooltipIcon>",
          hq
            ? `    <ItemTooltipName>\n      ${name} <HighQualityIcon label="High quality" />\n    </ItemTooltipName>`
            : `    <ItemTooltipName>${name}</ItemTooltipName>`,
          "    <ItemTooltipCategory>",
          "      <span>Gladiator's Arm</span>",
          '      <span>(Total: 0 / <HighQualityIcon label="HQ" /> 0)</span>',
          "    </ItemTooltipCategory>",
          "  </ItemTooltipHeader>",
          "  <ItemTooltipStats>",
          `    <ItemTooltipStat${attrs({
            label: "Physical Damage",
            value: "20",
            delta: delta ? "+2" : undefined,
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
      }}
    />
  )
}
