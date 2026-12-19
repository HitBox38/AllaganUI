"use client"

import * as React from "react"
import { cn } from "cn"

import { siteHeading } from "@/app/_components/site-link"
import { Stage } from "@/app/_components/stage"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { Input } from "@/registry/allagan/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/allagan/ui/select"
import { Slider, SliderValue } from "@/registry/allagan/ui/slider"
import {
  Window,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

type Option = string | { value: string; label: string }

type SelectControl = {
  type: "select"
  label?: string
  options: readonly Option[]
  default: string
}
type BooleanControl = { type: "boolean"; label?: string; default: boolean }
type NumberControl = {
  type: "number"
  label?: string
  min: number
  max: number
  step?: number
  default: number
}
type TextControl = { type: "text"; label?: string; default: string }

type Control = SelectControl | BooleanControl | NumberControl | TextControl
type Controls = Record<string, Control>

type OptionValue<O> = O extends { value: infer V } ? V : O

/* A select's value is the union of its option values. */
type ValueOf<C extends Control> = C extends BooleanControl
  ? boolean
  : C extends NumberControl
    ? number
    : C extends { type: "select"; options: readonly (infer O)[] }
      ? OptionValue<O>
      : string

type Values<T extends Controls> = { -readonly [K in keyof T]: ValueOf<T[K]> }

type PlaygroundProps<T extends Controls> = {
  controls: T
  /* Called during render, not mounted as a component: keep hooks out of it. */
  render: (values: Values<T>) => React.ReactNode
  /* The JSX for the current values. `attrs` builds a prop list that skips defaults. */
  code?: (values: Values<T>) => string
  stageClassName?: string
}

function defaults<T extends Controls>(controls: T): Values<T> {
  return Object.fromEntries(
    Object.entries(controls).map(([key, control]) => [key, control.default])
  ) as Values<T>
}

function labelFor(key: string, control: Control) {
  if (control.label) return control.label
  const words = key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

const optionValue = (option: Option) =>
  typeof option === "string" ? option : option.value
const optionLabel = (option: Option) =>
  typeof option === "string" ? option : option.label

/*
 * Props as JSX source, in the order given: strings as name="value", numbers and
 * other values in braces, true as a bare name. Undefined, false (unless the
 * default is true) and values equal to their default are left out.
 */
function attrs(
  values: Record<string, unknown>,
  fallback: Record<string, unknown> = {}
) {
  const parts: string[] = []
  for (const [name, value] of Object.entries(values)) {
    if (value === undefined || Object.is(value, fallback[name])) continue
    if (value === false && fallback[name] !== true) continue
    if (value === true) parts.push(name)
    else if (typeof value === "string")
      parts.push(`${name}=${JSON.stringify(value)}`)
    else parts.push(`${name}={${JSON.stringify(value)}}`)
  }
  return parts.length ? " " + parts.join(" ") : ""
}

function ControlRow({
  id,
  label,
  control,
  value,
  onChange,
}: {
  id: string
  label: string
  control: Control
  value: unknown
  onChange: (value: unknown) => void
}) {
  if (control.type === "boolean")
    return (
      <label className="flex min-h-6 items-center gap-2.5 text-[0.8125rem] xiv-outline">
        <Checkbox
          checked={value as boolean}
          onCheckedChange={(checked) => onChange(checked === true)}
        />
        {label}
      </label>
    )

  return (
    <div className="flex flex-col gap-1">
      <span id={id} className="text-xs text-xiv-label xiv-outline">
        {label}
      </span>
      {control.type === "select" ? (
        <Select
          items={control.options.map((option) => ({
            value: optionValue(option),
            label: optionLabel(option),
          }))}
          value={value as string}
          onValueChange={(next) => next != null && onChange(String(next))}
        >
          <SelectTrigger aria-labelledby={id} size="sm" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {control.options.map((option) => (
              <SelectItem key={optionValue(option)} value={optionValue(option)}>
                {optionLabel(option)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : control.type === "number" ? (
        <Slider
          aria-labelledby={id}
          min={control.min}
          max={control.max}
          step={control.step ?? 1}
          value={value as number}
          onValueChange={(next) =>
            onChange(Array.isArray(next) ? next[0] : next)
          }
        >
          <SliderValue className="min-w-8" />
        </Slider>
      ) : (
        <Input
          aria-labelledby={id}
          value={value as string}
          onValueChange={(next) => onChange(String(next))}
        />
      )}
    </div>
  )
}

function Playground<const T extends Controls>({
  controls,
  render,
  code,
  stageClassName,
}: PlaygroundProps<T>) {
  const initial = React.useMemo(() => defaults(controls), [controls])
  const [values, setValues] = React.useState(initial)
  const [copied, setCopied] = React.useState(false)
  const id = React.useId()
  const source = code?.(values)

  return (
    <section className="flex flex-col gap-3" data-playground>
      <h2 className={cn(siteHeading, "text-[1.625rem] leading-9")}>
        Playground
      </h2>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <Stage className={stageClassName ?? "min-h-64"}>{render(values)}</Stage>
        <Window className="self-start">
          <WindowHeader>
            <WindowTitle>Controls</WindowTitle>
          </WindowHeader>
          <WindowContent className="gap-3 pb-4">
            {Object.entries(controls).map(([key, control]) => (
              <ControlRow
                key={key}
                id={`${id}-${key}`}
                label={labelFor(key, control)}
                control={control}
                value={values[key]}
                onChange={(next) =>
                  setValues((current) => ({ ...current, [key]: next }))
                }
              />
            ))}
            <Button
              size="sm"
              variant="secondary"
              className="mt-1 self-end"
              onClick={() => setValues(initial)}
            >
              Reset
            </Button>
          </WindowContent>
        </Window>
      </div>
      {source ? (
        <div className="flex flex-col xiv-panel">
          <div className="flex items-center justify-between border-b border-white/5 px-4 py-1.5">
            <span className="xiv-wide text-[0.625rem] text-xiv-text-dim">
              Code
            </span>
            <Button
              size="xs"
              variant="outline"
              onClick={async () => {
                await navigator.clipboard.writeText(source)
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              }}
            >
              <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
            </Button>
          </div>
          <pre className="overflow-x-auto px-4 py-3 font-mono text-[0.8125rem] whitespace-pre text-xiv-text-strong">
            <code>{source}</code>
          </pre>
        </div>
      ) : null}
    </section>
  )
}

export { Playground, attrs, type Control, type Values }
