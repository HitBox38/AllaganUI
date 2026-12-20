"use client"

import {
  Playground,
  attrs,
  controlled,
  heldOpen,
  hiddenState,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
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

const VALUES = [{ value: "null", label: "null" }, ...POSITIONS] as const
const PLACEHOLDER = "Select a position."

const chosen = (value: string) => (value === "null" ? null : value)

export default function SelectPlayground() {
  return (
    <Playground
      framed
      states={{
        value: {
          type: "select",
          options: VALUES,
          default: "bottom-left",
          note: "The chosen option. null chooses nothing and shows the placeholder. Pick from the list and this follows.",
        },
        open: {
          type: "boolean",
          default: false,
          note: "Shows the list. The trigger, a choice and Escape set it too.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Sinks the pill into a dark well with dim text and ignores clicks and the keyboard.",
        },
        readOnly: {
          type: "boolean",
          default: false,
          note: "Sinks the pill but keeps its text clear. It can be focused, and the value can't change.",
        },
        required: {
          type: "boolean",
          default: false,
          note: "Stops a form from submitting while nothing is chosen. It draws nothing until then.",
        },
        "aria-invalid": {
          type: "boolean",
          of: "SelectTrigger",
          default: false,
          note: "Rings the pill in the error colour.",
        },
        itemDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "SelectItem",
          default: false,
          note: "Greys out the list's last option.",
        },
        hidden: { ...hiddenState, of: "SelectTrigger" },
      }}
      controls={{
        size: {
          type: "select",
          options: ["sm", "default"],
          default: "default",
        },
        label: { type: "text", default: "Recast Timer Position" },
      }}
      render={(
        {
          value,
          open,
          disabled,
          readOnly,
          required,
          "aria-invalid": invalid,
          itemDisabled,
          hidden,
          size,
          label,
        },
        set
      ) => (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-[0.9375rem] xiv-outline">{label}</span>
          <Select
            value={chosen(value)}
            onValueChange={(next) =>
              set("value", (next ?? "null") as typeof value)
            }
            open={open && !hidden}
            modal={false}
            onOpenChange={(next, details) => {
              if (!heldOpen(next, details)) set("open", next)
            }}
            items={[...POSITIONS]}
            placeholder={PLACEHOLDER}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
          >
            <SelectTrigger
              aria-label={label}
              aria-invalid={invalid || undefined}
              hidden={hidden}
              size={size}
              className="w-64 max-w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {POSITIONS.map((position) => (
                <SelectItem
                  key={position.value}
                  value={position.value}
                  disabled={itemDisabled && position === POSITIONS.at(-1)}
                >
                  {position.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      code={({
        value,
        open,
        disabled,
        readOnly,
        required,
        "aria-invalid": invalid,
        itemDisabled,
        hidden,
        size,
        label,
      }) =>
        [
          "const POSITIONS = [",
          ...POSITIONS.map(
            (position) =>
              `  { value: "${position.value}", label: "${position.label}" },`
          ),
          "]",
          "",
          `${stateLine("value", chosen(value), "string | null").trimEnd()}\n${stateLine("open", open).trimEnd()}`,
          "",
          `<div className="flex flex-wrap items-center gap-x-4 gap-y-2">`,
          `  <span className="text-[0.9375rem] xiv-outline">${jsxText(label)}</span>`,
          `  <Select${attrs({ ...controlled("value", "onValueChange"), ...controlled("open", "onOpenChange") })} items={POSITIONS}${attrs({ placeholder: PLACEHOLDER, disabled, readOnly, required })}>`,
          `    <SelectTrigger${attrs(
            {
              "aria-label": label,
              "aria-invalid": invalid,
              hidden,
              size,
              className: "w-64 max-w-full",
            },
            { size: "default" }
          )}>`,
          "      <SelectValue />",
          "    </SelectTrigger>",
          "    <SelectContent>",
          ...POSITIONS.map(
            (position) =>
              `      <SelectItem value="${position.value}"${attrs({ disabled: itemDisabled && position === POSITIONS.at(-1) })}>${position.label}</SelectItem>`
          ),
          "    </SelectContent>",
          "  </Select>",
          "</div>",
        ].join("\n")
      }
    />
  )
}
