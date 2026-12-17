"use client"

import * as React from "react"
import {
  GemIcon,
  LayersIcon,
  LeafIcon,
  MountainIcon,
  PackageIcon,
  ShieldIcon,
  SparklesIcon,
} from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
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
  initialQuantity: number
  initialLocked: boolean
  materials: number
  crystals: boolean
}

/* The window keeps its own quantity and lock, so the stepper and padlock work; the controls set where they start. */
function RawMaterialsList({
  surface,
  initialQuantity,
  initialLocked,
  materials,
  crystals,
}: ListProps) {
  const [quantity, setQuantity] = React.useState(initialQuantity)
  const [locked, setLocked] = React.useState(initialLocked)
  return (
    <CraftingMaterialsList
      surface={surface}
      locked={locked}
      onClose={() => {}}
      actions={
        <CraftingMaterialsListLock
          pressed={locked}
          onPressedChange={setLocked}
        />
      }
    >
      <CraftingMaterialsListItemHeader
        icon={art(<ShieldIcon />, "#b9c7b6")}
        quantity={
          <CraftingMaterialsListQuantity
            item={RECIPE}
            value={quantity}
            onValueChange={(value) => setQuantity(value ?? 1)}
            min={1}
            max={99}
          />
        }
      >
        {RECIPE}
      </CraftingMaterialsListItemHeader>
      <CraftingMaterialsListSection title="Materials">
        {MATERIALS.slice(0, materials).map((material) => (
          <CraftingMaterialsListItem
            key={material.name}
            amount={material.amount * quantity}
            icon={art(material.icon, material.tint)}
            carried={{ nq: 0, hq: 0 }}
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
      controls={{
        surface: {
          type: "select",
          options: ["translucent", "solid"],
          default: "translucent",
        },
        quantity: { type: "number", min: 1, max: 99, default: 1 },
        materials: { type: "number", min: 1, max: 7, default: 7 },
        crystals: { type: "boolean", default: true },
        locked: { type: "boolean", label: "Locked open", default: false },
      }}
      stageClassName="min-h-[42rem]"
      render={({ surface, quantity, materials, crystals, locked }) => (
        <RawMaterialsList
          key={`${quantity}-${locked}`}
          surface={surface}
          initialQuantity={quantity}
          initialLocked={locked}
          materials={materials}
          crystals={crystals}
        />
      )}
      code={({ surface, quantity, materials, crystals, locked }) => {
        const first = MATERIALS[0]
        const crystal = CRYSTALS[0]
        return [
          `<CraftingMaterialsList${attrs(
            { surface, locked },
            { surface: "translucent", locked: false }
          )}`,
          "  onClose={() => setOpen(false)}",
          `  actions={<CraftingMaterialsListLock${locked ? " pressed" : ""} />}`,
          ">",
          "  <CraftingMaterialsListItemHeader",
          '    icon={<IconTile icon={<ShieldIcon />} tone="plate" />}',
          `    quantity={<CraftingMaterialsListQuantity item="${RECIPE}" defaultValue={${quantity}} min={1} max={99} />}`,
          "  >",
          `    ${RECIPE}`,
          "  </CraftingMaterialsListItemHeader>",
          '  <CraftingMaterialsListSection title="Materials">',
          "    <CraftingMaterialsListItem",
          `      amount={${first.amount * quantity}}`,
          '      icon={<IconTile icon={<GemIcon />} tone="plate" />}',
          "      carried={{ nq: 0, hq: 0 }}",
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
                `      amount={${crystal.amount * quantity}}`,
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
