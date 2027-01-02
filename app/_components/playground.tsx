"use client"

import * as React from "react"
import { cn } from "cn"

import { CopyButton } from "@/app/_components/home/copy-button"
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

/*
 * A state prop of the item, shown in the State window by its real name. `prop`
 * is that name when the key can't be (two parts with a `disabled`), `of` the
 * part that takes it, when that isn't the item's root, and `note` what it does.
 */
type State = Control & { prop?: string; of?: string; note: string }
type States = Record<string, State>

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

/*
 * Sets one control from the demo, for a controlled prop's change handler: to a
 * value, or to what a function makes of the current one.
 */
type SetValue<V> = <K extends keyof V>(
  name: K,
  value: V[K] | ((current: V[K]) => V[K])
) => void

type PlaygroundProps<S extends States, T extends Controls> = {
  /* The props that control the item's state: open, checked, disabled, hidden and so on. */
  states: S
  /* Everything else: variants, sizes and content. */
  controls: T
  /*
   * Called during render, not mounted as a component: keep hooks out of it.
   * Control the item with its state values and report its changes to `set`, so
   * using the item moves the State window and the other way round.
   */
  render: (
    values: Values<S> & Values<T>,
    set: SetValue<Values<S> & Values<T>>
  ) => React.ReactNode
  /* The JSX for the current values. `attrs` builds a prop list that skips defaults. */
  code?: (values: Values<S> & Values<T>) => string
  stageClassName?: string
  /* Sets the item in a window, for one whose loose text would be lost on the dark stage in the pale themes. The window narrows with the stage, except around a tab strip, which can't: that pans. */
  framed?: boolean
}

/* For any item that passes its props on to an element. */
const hiddenState = {
  type: "boolean",
  default: false,
  note: "Takes it off the screen and away from screen readers.",
} as const satisfies State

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

/* A value written into the code as an expression rather than a literal. */
class Source {
  constructor(readonly text: string) {}
}
const source = (text: string) => new Source(text)

const setterName = (name: string) =>
  `set${name.charAt(0).toUpperCase()}${name.slice(1)}`

/*
 * The code's state line for a controlled prop, with the blank line after it.
 * `type` is for a state wider than its first value, such as "string | null".
 */
const stateLine = (name: string, value: unknown, type?: string) =>
  `const [${name}, ${setterName(name)}] = React.useState${type ? `<${type}>` : ""}(${JSON.stringify(value)})\n\n`

/* The pair of props that control a state, for `attrs`: checked={checked} onCheckedChange={setChecked}. */
const controlled = (prop: string, onChange: string, name = prop) => ({
  [prop]: source(name),
  [onChange]: source(setterName(name)),
})

/*
 * Props as JSX source, in the order given: strings as name="value", or in braces
 * when they hold a quote, a backslash, a line break or an entity, numbers and other values
 * in braces, true as a bare name. Undefined, false (unless the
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
    else if (value instanceof Source) parts.push(`${name}={${value.text}}`)
    else if (typeof value === "string" && !/["\\\r\n]|&#?\w+;/.test(value))
      parts.push(`${name}=${JSON.stringify(value)}`)
    else parts.push(`${name}={${JSON.stringify(value)}}`)
  }
  return parts.length ? " " + parts.join(" ") : ""
}

/*
 * For a popup that closes on a press outside it. A press on the playground's
 * own windows, or on a list opened from them, works them, so this cancels that
 * close and returns true. Pressing
 * their plain text moves focus to the page's main region, which counts too.
 */
function heldOpen(
  next: boolean,
  details: { reason: string; event?: Event; cancel: () => void }
) {
  const target = details.event?.target
  if (next || details.reason === "escape-key" || !(target instanceof Element))
    return false
  const onWindows =
    target.closest("[data-playground], [data-playground-list]") &&
    !target.closest("[data-slot=stage]")
  const held = onWindows
    ? true
    : details.reason === "focus-out" &&
      target.querySelector("[data-playground]") !== null
  if (held) details.cancel()
  return held
}

/*
 * A state can change a part that a narrow stage has panned out of sight. Call
 * this just before the change: it brings the changed part into view, unless
 * some of what changed already shows. Only the stage moves, never the page, so
 * the control stays under the pointer. It returns a function that calls it off,
 * for when another change follows before it is done.
 */
function revealChange(stage: Element): () => void {
  if (stage.scrollWidth <= stage.clientWidth) return () => {}
  const changed = new Set<Element>()
  const observer = new MutationObserver((records) => {
    for (const { target, addedNodes } of records) {
      const element = target instanceof Element ? target : target.parentElement
      if (element && element !== stage) changed.add(element)
      for (const added of addedNodes)
        if (added instanceof Element) changed.add(added)
    }
  })
  observer.observe(stage, {
    attributes: true,
    characterData: true,
    childList: true,
    subtree: true,
  })
  /* Two frames: React's change, then any an effect makes after it. */
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      observer.disconnect()
      const view = stage.getBoundingClientRect()
      const parts = [...changed]
        .filter(
          (part) => ![...changed].some((o) => o !== part && part.contains(o))
        )
        .map((part) => part.getBoundingClientRect())
        .filter((box) => box.width > 0 && box.width <= view.width)
      if (
        parts.length === 0 ||
        parts.some((box) => box.left >= view.left && box.right <= view.right)
      )
        return
      const [{ left, width }] = parts
      stage.scrollBy({
        left: left + width / 2 - (view.left + view.width / 2),
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      })
    })
  })
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
  }
}

/*
 * The stage's height while it is short enough to stay on screen above the State
 * rows, at most half the window, and 0 when it isn't. A long list of states
 * would otherwise scroll its lower controls away from the item they change.
 */
function usePinnedStage(section: React.RefObject<HTMLElement | null>) {
  const [height, setHeight] = React.useState(0)
  React.useEffect(() => {
    const stage =
      section.current?.querySelector<HTMLElement>("[data-slot=stage]")
    if (!stage) return
    const measure = () =>
      setHeight(
        stage.offsetHeight <= window.innerHeight / 2 ? stage.offsetHeight : 0
      )
    const resize = new ResizeObserver(measure)
    resize.observe(stage)
    window.addEventListener("resize", measure)
    return () => {
      resize.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [section])
  return height
}

/* Text between tags in the code: in braces, as a string, when it holds something JSX would read as its own. */
const jsxText = (text: string) =>
  /[{}<>]|&#?\w+;/.test(text) ? `{${JSON.stringify(text)}}` : text

type FieldProps = {
  /* The id of the text that names the field. */
  labelId: string
  /* The id of the text that explains it, when there is one. */
  noteId?: string
  control: Exclude<Control, BooleanControl>
  value: unknown
  onChange: (value: unknown) => void
}

function Field({ labelId, noteId, control, value, onChange }: FieldProps) {
  if (control.type === "select")
    return (
      <Select
        items={control.options.map((option) => ({
          value: optionValue(option),
          label: optionLabel(option),
        }))}
        value={value as string}
        onValueChange={(next) => next != null && onChange(String(next))}
      >
        <SelectTrigger
          aria-labelledby={labelId}
          aria-describedby={noteId}
          size="sm"
          className="w-full max-lg:data-[size=sm]:h-9"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent data-playground-list>
          {control.options.map((option) => (
            <SelectItem key={optionValue(option)} value={optionValue(option)}>
              {optionLabel(option)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  if (control.type === "number")
    return (
      <Slider
        aria-labelledby={labelId}
        aria-describedby={noteId}
        min={control.min}
        max={control.max}
        step={control.step ?? 1}
        value={value as number}
        onValueChange={(next) => onChange(Array.isArray(next) ? next[0] : next)}
      >
        <SliderValue className="min-w-8" />
      </Slider>
    )
  return (
    <Input
      aria-labelledby={labelId}
      aria-describedby={noteId}
      value={value as string}
      onValueChange={(next) => onChange(String(next))}
      className="max-lg:h-9 max-lg:text-base"
    />
  )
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
      <label className="flex min-h-6 items-center gap-2.5 text-[0.8125rem] xiv-outline max-lg:min-h-9">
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
      <Field labelId={id} control={control} value={value} onChange={onChange} />
    </div>
  )
}

/* One state prop: its name, what it does, and the control that sets it, side by side once the State window is 36rem wide. */
function StateRow({
  id,
  name,
  state,
  value,
  onChange,
}: {
  id: string
  name: string
  state: State
  value: unknown
  onChange: (value: unknown) => void
}) {
  return (
    <li
      /* A control focused by keyboard brings its whole row into view, below the pinned stage and not behind it. */
      onFocus={(event) => {
        if (event.target.matches(":focus-visible"))
          event.currentTarget.scrollIntoView({ block: "nearest" })
      }}
      className="grid scroll-mt-(--pinned) items-center gap-x-5 gap-y-1.5 py-2 not-last:border-b not-last:border-(--xiv-rule-dark) @xl:grid-cols-[11.5rem_minmax(0,1fr)_11rem] [&_*]:scroll-mt-(--pinned)"
    >
      <span id={id} className="flex flex-col text-[0.8125rem] leading-5">
        <code className="font-mono text-xiv-text-strong">
          {state.prop ?? name}
        </code>
        {state.of ? (
          <code className="font-mono text-xs text-xiv-label">
            <span className="sr-only">on </span>
            {/* A long part name wraps between its words. */}
            {state.of.split(/(?=[A-Z])/).map((word, index) => (
              <React.Fragment key={index}>
                {index > 0 ? <wbr /> : null}
                {word}
              </React.Fragment>
            ))}
          </code>
        ) : null}
      </span>
      <span
        id={`${id}-note`}
        className="text-[0.8125rem] leading-5 text-pretty xiv-outline"
      >
        {state.note}
      </span>
      {state.type === "boolean" ? (
        <label className="flex min-h-6 items-center gap-2.5 max-lg:min-h-9">
          <Checkbox
            aria-labelledby={id}
            aria-describedby={`${id}-note`}
            checked={value as boolean}
            onCheckedChange={(checked) => onChange(checked === true)}
          />
          <code
            aria-hidden="true"
            className="font-mono text-[0.8125rem] text-xiv-text-strong"
          >
            {String(value)}
          </code>
        </label>
      ) : (
        <Field
          labelId={id}
          noteId={`${id}-note`}
          control={state}
          value={value}
          onChange={onChange}
        />
      )}
    </li>
  )
}

function Playground<const S extends States, const T extends Controls>({
  states,
  controls,
  render,
  code,
  stageClassName,
  framed = false,
}: PlaygroundProps<S, T>) {
  type All = Values<S> & Values<T>
  const initial = React.useMemo<All>(
    () => ({ ...defaults(states), ...defaults(controls) }),
    [states, controls]
  )
  const [values, setValues] = React.useState(initial)
  const codeRef = React.useRef<HTMLElement>(null)
  const id = React.useId()
  const section = React.useRef<HTMLElement>(null)
  const pinned = usePinnedStage(section)
  const hidden = (values as Record<string, unknown>).hidden === true
  const jsx = code?.(values)
  const set = (name: PropertyKey, next: unknown) =>
    setValues((current) => ({
      ...current,
      [name]:
        typeof next === "function"
          ? next((current as Record<PropertyKey, unknown>)[name])
          : next,
    }))
  const reveal = React.useRef<() => void>(undefined)
  React.useEffect(() => () => reveal.current?.(), [])

  return (
    <section ref={section} className="flex flex-col gap-3" data-playground>
      <h2 className={cn(siteHeading, "text-[1.625rem] leading-9")}>
        Playground
      </h2>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div
          className="flex min-w-0 flex-col gap-4"
          style={{ "--pinned": `${pinned}px` } as React.CSSProperties}
        >
          <Stage
            className={cn(
              stageClassName ?? "min-h-64",
              pinned > 0 && "sticky top-16 z-10"
            )}
          >
            {framed ? (
              <div
                hidden={hidden}
                className="xiv-window max-w-full p-4 has-[[role=tablist]]:max-w-none"
              >
                {render(values, set as SetValue<All>)}
              </div>
            ) : (
              render(values, set as SetValue<All>)
            )}
            {hidden ? (
              <p className="text-[0.9375rem] text-(--stage-note)">
                The item is hidden. Clear hidden in the State window to bring it
                back.
              </p>
            ) : null}
          </Stage>
          <Window>
            <WindowHeader>
              <WindowTitle>State</WindowTitle>
            </WindowHeader>
            <WindowContent className="@container py-1.5">
              <ul>
                {Object.entries<State>(states).map(([key, state]) => (
                  <StateRow
                    key={key}
                    id={`${id}-state-${key}`}
                    name={key}
                    state={state}
                    value={(values as Record<string, unknown>)[key]}
                    onChange={(next) => {
                      const stage =
                        section.current?.querySelector("[data-slot=stage]")
                      reveal.current?.()
                      if (stage) reveal.current = revealChange(stage)
                      set(key, next)
                    }}
                  />
                ))}
              </ul>
            </WindowContent>
          </Window>
        </div>
        <Window className="self-start">
          <WindowHeader>
            <WindowTitle>Controls</WindowTitle>
          </WindowHeader>
          <WindowContent className="gap-3 pb-4">
            {Object.entries<Control>(controls).map(([key, control]) => (
              <ControlRow
                key={key}
                id={`${id}-${key}`}
                label={labelFor(key, control)}
                control={control}
                value={(values as Record<string, unknown>)[key]}
                onChange={(next) => set(key, next)}
              />
            ))}
            <Button
              size="sm"
              variant="secondary"
              className="mt-1 self-end max-lg:h-9 max-lg:px-5"
              onClick={() => setValues(initial)}
            >
              Reset
            </Button>
          </WindowContent>
        </Window>
      </div>
      {jsx ? (
        <div className="flex flex-col xiv-panel">
          <div className="flex items-center justify-between border-b border-(--xiv-rule-dark) px-4 py-1.5">
            <span className="xiv-wide text-[0.625rem] text-xiv-text-dim">
              Code
            </span>
            <CopyButton
              text={jsx}
              label="Copy"
              source={codeRef}
              size="xs"
              variant="outline"
              className="max-lg:h-9 max-lg:px-4"
            />
          </div>
          <pre
            tabIndex={0}
            role="region"
            aria-label="Code"
            className="overflow-x-auto px-4 py-3 font-mono text-[0.8125rem] whitespace-pre text-xiv-text-strong outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"
          >
            <code ref={codeRef}>{jsx}</code>
          </pre>
        </div>
      ) : null}
    </section>
  )
}

export {
  Playground,
  attrs,
  controlled,
  heldOpen,
  hiddenState,
  jsxText,
  source,
  stateLine,
  type Control,
  type State,
  type Values,
}
