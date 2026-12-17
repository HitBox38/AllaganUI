"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/allagan/ui/select"

/* The Recast Timer Position choices from Character Configuration. */
const POSITIONS = [
  { value: "bottom-left", label: "Type 1: Bottom Left" },
  { value: "centered", label: "Type 2: Centered" },
] as const

export default function SelectPlayground() {
  return (
    <Playground
      controls={{
        defaultValue: {
          type: "select",
          label: "Default value",
          options: POSITIONS,
          default: "bottom-left",
        },
        size: {
          type: "select",
          options: ["sm", "default"],
          default: "default",
        },
        label: { type: "text", default: "Recast Timer Position" },
        disabled: { type: "boolean", default: false },
      }}
      render={({ defaultValue, size, label, disabled }) => (
        <div className="flex items-center gap-4">
          <span className="text-[0.9375rem] xiv-outline">{label}</span>
          {/* Keyed so a new default value takes effect; the list stays usable. */}
          <Select
            key={defaultValue}
            defaultValue={defaultValue}
            items={[...POSITIONS]}
            disabled={disabled}
          >
            <SelectTrigger aria-label={label} size={size} className="w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {POSITIONS.map((position) => (
                <SelectItem key={position.value} value={position.value}>
                  {position.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      code={({ defaultValue, size, label, disabled }) =>
        [
          "const POSITIONS = [",
          ...POSITIONS.map(
            (position) =>
              `  { value: "${position.value}", label: "${position.label}" },`
          ),
          "]",
          "",
          `<div className="flex items-center gap-4">`,
          `  <span className="text-[0.9375rem] xiv-outline">${label}</span>`,
          `  <Select${attrs({ defaultValue })} items={POSITIONS}${attrs(
            { disabled },
            { disabled: false }
          )}>`,
          `    <SelectTrigger${attrs(
            { "aria-label": label, size, className: "w-64" },
            { size: "default" }
          )}>`,
          "      <SelectValue />",
          "    </SelectTrigger>",
          "    <SelectContent>",
          ...POSITIONS.map(
            (position) =>
              `      <SelectItem value="${position.value}">${position.label}</SelectItem>`
          ),
          "    </SelectContent>",
          "  </Select>",
          "</div>",
        ].join("\n")
      }
    />
  )
}
