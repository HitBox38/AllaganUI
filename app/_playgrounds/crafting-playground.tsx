"use client"

import type * as React from "react"
import {
  GemIcon,
  LayersIcon,
  LeafIcon,
  MountainIcon,
  PackageIcon,
  ShieldIcon,
  SparklesIcon,
} from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import {
  CraftingMaterialsList,
  CraftingMaterialsListItem,
  CraftingMaterialsListItemHeader,
  CraftingMaterialsListLock,
  CraftingMaterialsListQuantity,
  CraftingMaterialsListSection,
} from "@/registry/allagan/ui/crafting"
import { IconTile } from "@/registry/allagan/ui/icon-tile"

/* The Titanium Hoplon's Raw Materials List from grok-crafting-log-recipe-menu-01. */
const RECIPE = "Titanium Hoplon"
const MATERIALS = [
  { amount: 12, name: "Cloud Mica", tint: "#d6d6cc", icon: <GemIcon /> },
  { amount: 20, name: "Titanium Ore", tint: "#a9a9a3", icon: <MountainIcon /> },
  { amount: 4, name: "Iron Ore", tint: "#c0703f", icon: <MountainIcon /> },
  { amount: 4, name: "Grenade Ash", tint: "#e2dfd4", icon: <SparklesIcon /> },
  {
    amount: 5,
    name: "Dark Chestnut Log",
    tint: "#cdb27e",
    icon: <LayersIcon />,
  },
  {
    amount: 2,
    name: "Abalathian Spring Water",
    tint: "#a9d6f2",
    icon: <PackageIcon />,
  },
  {
    amount: 2,
    name: "Abalathian Mistletoe",
    tint: "#a8b86c",
    icon: <LeafIcon />,
  },
] as const
const CRYSTALS = [
  { amount: 40, name: "Ice Crystal", tint: "#52c6f2", carried: 4015 },
  { amount: 4, name: "Earth Crystal", tint: "#f29a2c", carried: 6213 },
  { amount: 9, name: "Wind Crystal", tint: "#52cf5e", carried: 1768 },
  { amount: 5, name: "Water Crystal", tint: "#4c92f2", carried: 6863 },
] as const

/* Every material and crystal sits on the same dark plate; the art carries the colour. */
const art = (icon: React.ReactElement, tint: string) => (
  <IconTile
    icon={icon}
    tone="plate"
    className="[&>svg]:size-[70%]"
    style={{ color: tint }}
  />
)

type ListProps = {
  surface: "translucent" | "solid"
  materials: number
  crystals: boolean
  quantity: number
  carried: number
  onQuantityChange: (quantity: number) => void
  quantityDisabled: boolean
  quantityReadOnly: boolean
  locked: boolean
  onLockedChange: (locked: boolean) => void
  lockDisabled: boolean
  hidden: boolean
  onClose: () => void
}

/* The quantity and the lock are handed in: the stepper and the padlock report back, and the rows follow the count. */
function RawMaterialsList({
  surface,
  materials,
  crystals,
  quantity,
  carried,
  onQuantityChange,
  quantityDisabled,
  quantityReadOnly,
  locked,
  onLockedChange,
  lockDisabled,
  hidden,
  onClose,
}: ListProps) {
  return (
    <CraftingMaterialsList
      surface={surface}
      locked={locked}
      hidden={hidden}
      onClose={onClose}
      actions={
        <CraftingMaterialsListLock
          pressed={locked}
          onPressedChange={(next) => onLockedChange(next === true)}
          disabled={lockDisabled}
        />
      }
    >
      <CraftingMaterialsListItemHeader
        icon={art(<ShieldIcon />, "#b9c7b6")}
        quantity={
          <CraftingMaterialsListQuantity
            item={RECIPE}
            value={quantity}
            onValueChange={(value) => onQuantityChange(value ?? 1)}
            disabled={quantityDisabled}
            readOnly={quantityReadOnly}
            min={1}
            max={99}
          />
        }
      >
        {RECIPE}
      </CraftingMaterialsListItemHeader>
      <CraftingMaterialsListSection title="Materials">
        {MATERIALS.slice(0, materials).map((material, index) => (
          <CraftingMaterialsListItem
            key={material.name}
            amount={material.amount * quantity}
            icon={art(material.icon, material.tint)}
            carried={{ nq: index === 0 ? carried : 0, hq: 0 }}
            stored={{ nq: 0, hq: 0 }}
          >
            {material.name}
          </CraftingMaterialsListItem>
        ))}
      </CraftingMaterialsListSection>
      {crystals ? (
        <CraftingMaterialsListSection title="Crystals" className="pt-3">
          {CRYSTALS.map((crystal) => (
            <CraftingMaterialsListItem
              key={crystal.name}
              amount={crystal.amount * quantity}
              icon={art(<GemIcon />, crystal.tint)}
              carried={{ nq: crystal.carried }}
              stored={{ nq: 0 }}
            >
              {crystal.name}
            </CraftingMaterialsListItem>
          ))}
        </CraftingMaterialsListSection>
      ) : null}
    </CraftingMaterialsList>
  )
}

export default function CraftingPlayground() {
  return (
    <Playground
      states={{
        locked: {
          type: "boolean",
          default: false,
          note: "Keeps the window open: the padlock turns gold and the close cross dims. The padlock sets it.",
        },
        quantity: {
          type: "number",
          prop: "value",
          of: "CraftingMaterialsListQuantity",
          min: 1,
          max: 99,
          default: 1,
          note: "How many to make. Every amount below is multiplied by it.",
        },
        carried: {
          type: "number",
          of: "CraftingMaterialsListItem",
          min: 0,
          max: 99,
          default: 0,
          note: "How many you hold, here of the Cloud Mica. The counts are grey while you have none.",
        },
        quantityDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "CraftingMaterialsListQuantity",
          default: false,
          note: "Dims the count and its buttons, and ignores clicks and typing. The fade is ours, not the game's.",
        },
        quantityReadOnly: {
          type: "boolean",
          prop: "readOnly",
          of: "CraftingMaterialsListQuantity",
          default: false,
          note: "The count can be focused and copied but not changed.",
        },
        lockDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "CraftingMaterialsListLock",
          default: false,
          note: "Dims the padlock and ignores clicks on it. The fade is ours, not the game's.",
        },
        hidden: {
          ...hiddenState,
          note: "Takes the window off the screen. Its close cross sets this, unless the window is locked.",
        },
      }}
      controls={{
        surface: {
          type: "select",
          options: ["translucent", "solid"],
          default: "translucent",
        },
        materials: { type: "number", min: 1, max: 7, default: 7 },
        crystals: { type: "boolean", default: true },
      }}
      stageClassName="min-h-[42rem]"
      render={(values, set) => (
        <RawMaterialsList
          {...values}
          onQuantityChange={(quantity) => set("quantity", quantity)}
          onLockedChange={(locked) => set("locked", locked)}
          onClose={() => set("hidden", true)}
        />
      )}
      code={({
        locked,
        quantity,
        carried,
        quantityDisabled,
        quantityReadOnly,
        lockDisabled,
        hidden,
        surface,
        materials,
        crystals,
      }) => {
        const first = MATERIALS[0]
        const crystal = CRYSTALS[0]
        return [
          stateLine("locked", locked).trimEnd(),
          stateLine("quantity", quantity, "number | null").trimEnd(),
          stateLine("hidden", hidden).trimEnd(),
          "",
          `<CraftingMaterialsList${attrs({ surface }, { surface: "translucent" })}`,
          "  locked={locked}",
          "  hidden={hidden}",
          "  onClose={() => setHidden(true)}",
          `  actions={<CraftingMaterialsListLock${attrs({ ...controlled("pressed", "onPressedChange", "locked"), disabled: lockDisabled })} />}`,
          ">",
          "  <CraftingMaterialsListItemHeader",
          '    icon={<IconTile icon={<ShieldIcon />} tone="plate" />}',
          `    quantity={<CraftingMaterialsListQuantity item="${RECIPE}"${attrs({ ...controlled("value", "onValueChange", "quantity"), disabled: quantityDisabled, readOnly: quantityReadOnly })} min={1} max={99} />}`,
          "  >",
          `    ${RECIPE}`,
          "  </CraftingMaterialsListItemHeader>",
          '  <CraftingMaterialsListSection title="Materials">',
          "    <CraftingMaterialsListItem",
          `      amount={${first.amount} * (quantity ?? 1)}`,
          '      icon={<IconTile icon={<GemIcon />} tone="plate" />}',
          `      carried={{ nq: ${carried}, hq: 0 }}`,
          "      stored={{ nq: 0, hq: 0 }}",
          "    >",
          `      ${first.name}`,
          "    </CraftingMaterialsListItem>",
          materials > 1 ? `    {/* …${materials - 1} more materials */}` : null,
          "  </CraftingMaterialsListSection>",
          crystals
            ? [
                '  <CraftingMaterialsListSection title="Crystals">',
                "    <CraftingMaterialsListItem",
                `      amount={${crystal.amount} * (quantity ?? 1)}`,
                '      icon={<IconTile icon={<GemIcon />} tone="plate" />}',
                `      carried={{ nq: ${crystal.carried} }}`,
                "      stored={{ nq: 0 }}",
                "    >",
                `      ${crystal.name}`,
                "    </CraftingMaterialsListItem>",
                `    {/* …${CRYSTALS.length - 1} more crystals */}`,
                "  </CraftingMaterialsListSection>",
              ].join("\n")
            : null,
          "</CraftingMaterialsList>",
        ]
          .filter((line) => line !== null)
          .join("\n")
      }}
    />
  )
}
