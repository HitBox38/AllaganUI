"use client"

import {
  Crosshair,
  Fish,
  Gift,
  Sparkle,
  Sun,
  TreeDeciduous,
} from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/allagan/ui/toggle-group"

/* The Party Finder categories, as the demo's tiles show them; "Other" is lettered. */
const CATEGORIES = [
  { value: "fates", label: "FATEs", icon: Sparkle, iconName: "Sparkle" },
  {
    value: "treasure-hunt",
    label: "Treasure Hunt",
    icon: Gift,
    iconName: "Gift",
  },
  {
    value: "the-hunt",
    label: "The Hunt",
    icon: Crosshair,
    iconName: "Crosshair",
  },
  {
    value: "gathering-forays",
    label: "Gathering Forays",
    icon: Fish,
    iconName: "Fish",
  },
  {
    value: "deep-dungeons",
    label: "Deep Dungeons",
    icon: TreeDeciduous,
    iconName: "TreeDeciduous",
  },
  {
    value: "field-operations",
    label: "Field Operations",
    icon: Sun,
    iconName: "Sun",
  },
  { value: "other", label: "Other", icon: null, iconName: null },
] as const

export default function ToggleGroupPlayground() {
  return (
    <Playground
      controls={{
        variant: {
          type: "select",
          options: ["default", "outline"],
          default: "default",
        },
        size: {
          type: "select",
          options: ["sm", "default", "lg"],
          default: "default",
        },
        orientation: {
          type: "select",
          options: ["horizontal", "vertical"],
          default: "horizontal",
        },
        spacing: { type: "number", min: 0, max: 4, default: 0 },
        items: { type: "number", min: 2, max: CATEGORIES.length, default: 4 },
        multiple: { type: "boolean", default: false },
        disabled: { type: "boolean", default: false },
      }}
      render={({
        variant,
        size,
        orientation,
        spacing,
        items,
        multiple,
        disabled,
      }) => (
        <ToggleGroup
          /* Remount so the pressed item starts over when the mode changes. */
          key={String(multiple)}
          variant={variant}
          size={size}
          orientation={orientation}
          spacing={spacing}
          multiple={multiple}
          disabled={disabled}
          defaultValue={["fates"]}
          aria-label="Party Finder categories"
        >
          {CATEGORIES.slice(0, items).map(({ value, label, icon: Icon }) => (
            <ToggleGroupItem
              key={value}
              value={value}
              aria-label={Icon ? label : undefined}
            >
              {Icon ? <Icon /> : label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      code={({
        variant,
        size,
        orientation,
        spacing,
        items,
        multiple,
        disabled,
      }) => {
        const props = attrs(
          {
            variant,
            size,
            orientation,
            spacing,
            multiple,
            disabled,
            defaultValue: ["fates"],
            "aria-label": "Party Finder categories",
          },
          {
            variant: "default",
            size: "default",
            orientation: "horizontal",
            spacing: variant === "outline" ? 1 : 0,
            multiple: false,
            disabled: false,
          }
        )
        const children = CATEGORIES.slice(0, items)
          .map(({ value, label, iconName }) =>
            iconName
              ? `  <ToggleGroupItem value="${value}" aria-label="${label}">\n    <${iconName} />\n  </ToggleGroupItem>`
              : `  <ToggleGroupItem value="${value}">${label}</ToggleGroupItem>`
          )
          .join("\n")
        return `<ToggleGroup${props}>\n${children}\n</ToggleGroup>`
      }}
    />
  )
}
