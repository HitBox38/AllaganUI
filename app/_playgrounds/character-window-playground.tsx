"use client"

import type * as React from "react"
import {
  BowArrowIcon,
  FlameIcon,
  FootprintsIcon,
  GemIcon,
  HandFistIcon,
  HandIcon,
  HardHatIcon,
  ShieldIcon,
  ShirtIcon,
  SwordIcon,
  SwordsIcon,
  WandIcon,
  WatchIcon,
} from "lucide-react"

import {
  Playground,
  attrs,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import {
  CharacterAttribute,
  CharacterAttributes,
  CharacterAttributesHeading,
  CharacterClass,
  CharacterEquipment,
  CharacterEquipmentColumn,
  CharacterEquipmentSlot,
  CharacterModel,
  CharacterParameter,
  CharacterParameters,
  CharacterProfile,
  CharacterWindow,
} from "@/registry/allagan/ui/character-window"
import { IconTile } from "@/registry/allagan/ui/icon-tile"

/* Starting classes from the Classes/Jobs page, each with the weapon its main-hand slot holds. */
const CLASSES = {
  Gladiator: { crest: SwordsIcon, crestName: "SwordsIcon", weapon: SwordIcon },
  Pugilist: {
    crest: HandFistIcon,
    crestName: "HandFistIcon",
    weapon: HandFistIcon,
  },
  Archer: {
    crest: BowArrowIcon,
    crestName: "BowArrowIcon",
    weapon: BowArrowIcon,
  },
  Conjurer: { crest: WandIcon, crestName: "WandIcon", weapon: WandIcon },
  Thaumaturge: { crest: FlameIcon, crestName: "FlameIcon", weapon: FlameIcon },
} as const
type ClassName = keyof typeof CLASSES

/* Gear art stand-ins on the game's olive-grey item plate. */
const GEAR_PLATE = {
  background:
    "linear-gradient(to bottom, #84837f, #5a5d52 30%, #5a5d52 85%, #52524a)",
}
const LEFT_GEAR = [
  { label: "Head", icon: HardHatIcon },
  { label: "Body", icon: ShirtIcon },
  { label: "Hands", icon: HandIcon },
  { label: "Feet", icon: FootprintsIcon },
]
const RIGHT_GEAR = [
  { label: "Off Hand", icon: ShieldIcon },
  { label: "Earrings", icon: GemIcon },
  { label: "Bracelets", icon: WatchIcon },
]

function Gear({
  icon: Icon,
}: {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
}) {
  return <IconTile icon={Icon} style={GEAR_PLATE} className="text-[#ddd3bb]" />
}

export default function CharacterWindowPlayground() {
  return (
    <Playground
      states={{
        condition: {
          type: "number",
          of: "CharacterEquipmentSlot",
          min: 0,
          max: 1,
          step: 0.05,
          default: 1,
          note: "How far the blue wear bar beside each piece of gear is filled.",
        },
        slotDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "CharacterEquipmentSlot",
          default: false,
          note: "Dims the gear slots and ignores clicks on them, with a plain fade the game doesn't have.",
        },
        highlight: {
          type: "boolean",
          of: "CharacterAttribute",
          default: true,
          note: "Turns the name of a boosted stat pink, here Intelligence.",
        },
        hidden: {
          ...hiddenState,
          note: "Takes the window off the screen. Its close cross sets this.",
        },
      }}
      controls={{
        name: { type: "text", default: "Warrior Light" },
        job: {
          type: "select",
          label: "Class",
          options: Object.keys(CLASSES) as ClassName[],
          default: "Gladiator",
        },
        level: { type: "number", min: 1, max: 100, default: 15 },
        itemLevel: { type: "number", min: 1, max: 730, default: 12 },
      }}
      stageClassName="min-h-[34rem]"
      render={(
        {
          condition,
          slotDisabled,
          highlight,
          hidden,
          name,
          job,
          level,
          itemLevel,
        },
        set
      ) => {
        const { crest: Crest, weapon } = CLASSES[job]
        return (
          <CharacterWindow
            name={name}
            hidden={hidden}
            className="w-[46rem]"
            onClose={() => set("hidden", true)}
          >
            <CharacterProfile className="px-3">
              <div className="flex min-w-0 flex-col">
                <CharacterParameters className="grid-cols-1 pr-[2.375rem]">
                  <CharacterParameter
                    label="MP"
                    tone="mp"
                    value="10000"
                    max="10000"
                  />
                </CharacterParameters>
                <CharacterAttributes className="mt-3">
                  <CharacterAttribute
                    label="Intelligence"
                    value="25"
                    highlight={highlight}
                  />
                  <CharacterAttribute label="Mind" value="43" />
                  <CharacterAttributesHeading>
                    Defensive Properties
                  </CharacterAttributesHeading>
                  <CharacterAttribute label="Defense" value="173" />
                  <CharacterAttribute label="Magic Defense" value="173" />
                </CharacterAttributes>
              </div>
              <div className="flex flex-col gap-2.5">
                <CharacterClass
                  level={level}
                  icon={<Crest />}
                  weapon={
                    <CharacterEquipmentSlot
                      dot={false}
                      disabled={slotDisabled}
                      aria-label="Main Hand"
                    >
                      <Gear icon={weapon} />
                    </CharacterEquipmentSlot>
                  }
                >
                  {job}
                </CharacterClass>
                <CharacterEquipment>
                  <CharacterEquipmentColumn>
                    {LEFT_GEAR.map((gear) => (
                      <CharacterEquipmentSlot
                        key={gear.label}
                        aria-label={gear.label}
                        condition={condition}
                        disabled={slotDisabled}
                      >
                        <Gear icon={gear.icon} />
                      </CharacterEquipmentSlot>
                    ))}
                  </CharacterEquipmentColumn>
                  <CharacterModel
                    itemLevel={String(itemLevel).padStart(4, "0")}
                  />
                  <CharacterEquipmentColumn>
                    {RIGHT_GEAR.map((gear) => (
                      <CharacterEquipmentSlot
                        key={gear.label}
                        side="right"
                        aria-label={gear.label}
                        condition={condition}
                        disabled={slotDisabled}
                      >
                        <Gear icon={gear.icon} />
                      </CharacterEquipmentSlot>
                    ))}
                    <CharacterEquipmentSlot
                      side="right"
                      aria-label="Soul Crystal"
                      condition={null}
                      disabled={slotDisabled}
                    />
                  </CharacterEquipmentColumn>
                </CharacterEquipment>
              </div>
            </CharacterProfile>
          </CharacterWindow>
        )
      }}
      code={({
        condition,
        slotDisabled,
        highlight,
        hidden,
        name,
        job,
        level,
        itemLevel,
      }) => {
        const { crestName } = CLASSES[job]
        const slot = attrs(
          {
            condition: Math.round(condition * 100) / 100,
            disabled: slotDisabled,
          },
          { condition: 1 }
        )
        return [
          `${stateLine("hidden", hidden)}<CharacterWindow${attrs({ name })} hidden={hidden} onClose={() => setHidden(true)}>`,
          "  <CharacterProfile>",
          "    <div>",
          "      <CharacterParameters>",
          '        <CharacterParameter label="MP" tone="mp" value="10000" max="10000" />',
          "      </CharacterParameters>",
          "      <CharacterAttributes>",
          `        <CharacterAttribute label="Intelligence" value="25"${highlight ? " highlight" : ""} />`,
          '        <CharacterAttribute label="Mind" value="43" />',
          "        <CharacterAttributesHeading>Defensive Properties</CharacterAttributesHeading>",
          '        <CharacterAttribute label="Defense" value="173" />',
          '        <CharacterAttribute label="Magic Defense" value="173" />',
          "      </CharacterAttributes>",
          "    </div>",
          "    <div>",
          `      <CharacterClass level={${level}} icon={<${crestName} />} weapon={<CharacterEquipmentSlot dot={false} aria-label="Main Hand"${attrs({ disabled: slotDisabled })}>…</CharacterEquipmentSlot>}>`,
          `        ${job}`,
          "      </CharacterClass>",
          "      <CharacterEquipment>",
          "        <CharacterEquipmentColumn>",
          `          <CharacterEquipmentSlot aria-label="Head"${slot}>`,
          "            <IconTile icon={HardHatIcon} />",
          "          </CharacterEquipmentSlot>",
          "          {/* Body, Hands, Feet */}",
          "        </CharacterEquipmentColumn>",
          `        <CharacterModel itemLevel="${String(itemLevel).padStart(4, "0")}" />`,
          "        <CharacterEquipmentColumn>",
          `          <CharacterEquipmentSlot side="right" aria-label="Off Hand"${slot}>`,
          "            <IconTile icon={ShieldIcon} />",
          "          </CharacterEquipmentSlot>",
          "          {/* Earrings, Bracelets */}",
          `          <CharacterEquipmentSlot side="right" aria-label="Soul Crystal" condition={null}${attrs({ disabled: slotDisabled })} />`,
          "        </CharacterEquipmentColumn>",
          "      </CharacterEquipment>",
          "    </div>",
          "  </CharacterProfile>",
          "</CharacterWindow>",
        ].join("\n")
      }}
    />
  )
}
