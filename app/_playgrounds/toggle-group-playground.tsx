"use client"

import {
  Crosshair,
  Fish,
  Gift,
  Sparkle,
  Sun,
  TreeDeciduous,
} from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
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

/* The State window's text as the array the prop takes: known items, and only one unless `multiple`. */
function pressed(value: string, multiple: boolean) {
  const names = value.split(",").map((name) => name.trim())
  const known = CATEGORIES.map((category): string => category.value).filter(
    (name) => names.includes(name)
  )
  return multiple ? known : known.slice(0, 1)
}

export default function ToggleGroupPlayground() {
  return (
    <Playground
      states={{
        value: {
          type: "text",
          default: "fates",
          note: "The pressed items, washed in gold. The prop takes an array; here they are split by commas.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Greys every item and stops presses.",
        },
        lastDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "ToggleGroupItem",
          default: false,
          note: "Greys the last item alone.",
        },
        hidden: hiddenState,
      }}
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
      }}
      render={(
        {
          value: pressedItems,
          disabled,
          lastDisabled,
          hidden,
          variant,
          size,
          orientation,
          spacing,
          items,
          multiple,
        },
        set
      ) => (
        <ToggleGroup
          variant={variant}
          size={size}
          orientation={orientation}
          spacing={spacing}
          multiple={multiple}
          disabled={disabled}
          value={pressed(pressedItems, multiple)}
          onValueChange={(next) => set("value", next.join(", "))}
          hidden={hidden}
          aria-label="Party Finder categories"
        >
          {CATEGORIES.slice(0, items).map(
            ({ value, label, icon: Icon }, index) => (
              <ToggleGroupItem
                key={value}
                value={value}
                disabled={lastDisabled && index === items - 1}
                aria-label={Icon ? label : undefined}
              >
                {Icon ? <Icon /> : label}
              </ToggleGroupItem>
            )
          )}
        </ToggleGroup>
      )}
      code={({
        value: pressedItems,
        disabled,
        lastDisabled,
        hidden,
        variant,
        size,
        orientation,
        spacing,
        items,
        multiple,
      }) => {
        const props = attrs(
          {
            variant,
            size,
            orientation,
            spacing,
            multiple,
            disabled,
            hidden,
            ...controlled("value", "onValueChange"),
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
          .map(({ value, label, iconName }, index) => {
            const props = attrs({
              value,
              disabled: lastDisabled && index === items - 1,
              "aria-label": iconName ? label : undefined,
            })
            return `  <ToggleGroupItem${props}>${iconName ? `\n    <${iconName} />\n  ` : label}</ToggleGroupItem>`
          })
          .join("\n")
        return `${stateLine("value", pressed(pressedItems, multiple), "string[]")}<ToggleGroup${props}>\n${children}\n</ToggleGroup>`
      }}
    />
  )
}
