"use client"

import * as React from "react"
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
} from "@ui-sdk/react/number-input"
import { cn } from "cn"

/* UI SDK takes className as a string or as a function of the part's state; keep both. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

/*
 * A step button that reaches its bound is disabled, and the browser drops its
 * focus to the page. After a press, move focus to the field so the keyboard
 * stays in the control.
 */
function NumberField({
  className,
  onValueChange,
  ref,
  ...props
}: React.ComponentProps<typeof NumberInput>) {
  const root = React.useRef<HTMLDivElement | null>(null)
  const setRoot = React.useCallback(
    (node: HTMLDivElement | null) => {
      root.current = node
      if (typeof ref === "function") return ref(node)
      if (ref) ref.current = node
    },
    [ref]
  )
  return (
    <NumberInput
      ref={setRoot}
      className={withBase(
        "inline-flex items-center gap-2.5 font-xiv-body",
        className
      )}
      onValueChange={(value, details) => {
        onValueChange?.(value, details)
        if (
          details.reason !== "increment-press" &&
          details.reason !== "decrement-press"
        ) {
          return
        }
        requestAnimationFrame(() => {
          const active = document.activeElement
          const lost =
            !active ||
            active === document.body ||
            (root.current?.contains(active) && active.matches(":disabled"))
          if (!lost) return
          root.current
            ?.querySelector<HTMLInputElement>(
              '[data-slot="number-input-control"]'
            )
            ?.focus({ preventScroll: true })
        })
      }}
      {...props}
    />
  )
}

/* Drag sideways on the label to change the value. */
function NumberFieldScrubArea({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputScrubArea>) {
  return (
    <NumberInputScrubArea
      className={withBase(
        "cursor-ew-resize text-[0.875rem] text-xiv-label select-none xiv-outline data-disabled:cursor-default data-disabled:opacity-50 data-disabled:[text-shadow:none] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
        className
      )}
      {...props}
    />
  )
}

/* Disabled, the box and the steppers each dim themselves: fading the group too would dim the steppers twice. */
function NumberFieldGroup({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputGroup>) {
  return (
    <NumberInputGroup
      className={withBase("inline-flex items-center gap-px", className)}
      {...props}
    />
  )
}

/* The recessed grey box, number set to the right. Selected digits take the theme field-selection pair, as Input does. */
function NumberFieldInput({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputControl>) {
  return (
    <NumberInputControl
      className={withBase(
        "mr-0.5 h-5 w-[2.125rem] min-w-0 rounded-[3px] bg-input px-1 text-center text-[0.875rem] leading-none text-xiv-input-text tabular-nums shadow-[inset_0_1px_2px_rgb(0_0_0/40%),0_1px_0_rgb(255_255_255/5%)] outline-none [text-shadow:0_1px_1px_rgb(0_0_0/45%)] selection:bg-(--xiv-field-selection) selection:text-(--xiv-field-selection-text) selection:[text-shadow:none] not-data-disabled:hover:brightness-110 focus-visible:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--ring),var(--input)_55%),0_0_0_2px_color-mix(in_oklab,var(--ring),white_40%),0_0_0_3px_rgb(0_0_0/65%),0_0_4px_2px_color-mix(in_oklab,var(--ring)_30%,transparent)] not-focus-visible:aria-invalid:shadow-[inset_0_0_0_1px_var(--xiv-error),0_0_4px_var(--xiv-error)] aria-invalid:focus-visible:outline-1 aria-invalid:focus-visible:outline-offset-[3px] aria-invalid:focus-visible:outline-(--xiv-error) aria-invalid:focus-visible:outline-solid forced-colors:outline-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:aria-invalid:outline-dashed forced-colors:aria-invalid:focus-visible:outline-2 forced-colors:aria-invalid:focus-visible:outline-offset-2 forced-colors:aria-invalid:focus-visible:outline-[Highlight] data-disabled:cursor-not-allowed data-disabled:opacity-50 forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100 forced-colors:data-disabled:outline-[GrayText]",
        className
      )}
      {...props}
    />
  )
}

/*
 * The square step buttons: a metal bevel a step lighter than the window's
 * inset, with the glyph pressed into it, as on the market board (Dark: face
 * #4a4a4a, glyph #2a2a2a). The glyph takes whichever of near-black or white
 * reads on the face: near-black on grey, tan and pale faces, white on the deep
 * blue of Classic FF. A stepper that can't step sinks to the theme's inset edge
 * with its glyph almost gone (#282928 face, #1d1d1c glyph in Dark; a warm sunk
 * tan on the pale themes).
 */
const stepButtonClassName =
  "relative inline-grid h-5 w-[1.5625rem] shrink-0 place-items-center rounded-[3px] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-inset),white_24%),color-mix(in_oklab,var(--xiv-inset),white_16%)_50%,color-mix(in_oklab,var(--xiv-inset),white_9%))] [color:oklch(from_color-mix(in_oklab,var(--xiv-inset),white_16%)_clamp(0.14,(0.48_-_l)_*_1000,0.97)_0_0)] shadow-[inset_0_1px_0_rgb(255_255_255/22%),inset_0_0_0_1px_rgb(0_0_0/30%),0_1px_1px_rgb(0_0_0/40%)] outline-none select-none hover:brightness-115 focus-visible:z-10 focus-visible:shadow-[0_0_0_1px_rgb(0_0_0/55%),0_0_0_2.5px_var(--ring),0_0_0_3.5px_rgb(0_0_0/50%),0_0_5px_1px_var(--ring)] forced-colors:outline-1 forced-colors:outline-solid forced-colors:outline-[ButtonText] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1 forced-colors:focus-visible:outline-[Highlight] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:outline-[GrayText] motion-safe:active:translate-y-px active:brightness-90 data-disabled:pointer-events-none data-disabled:bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-inset-edge),white_3%),color-mix(in_oklab,var(--xiv-inset-edge),black_6%))] data-disabled:text-[color-mix(in_oklab,var(--xiv-inset-edge),black_25%)] data-disabled:shadow-[inset_0_1px_0_rgb(255_255_255/6%),inset_0_0_0_1px_rgb(0_0_0/30%)] data-disabled:[&_svg]:drop-shadow-none [&_svg]:pointer-events-none [&_svg]:drop-shadow-[0_1px_0_rgb(255_255_255/22%)] [&_svg:not([class*='size-'])]:size-3"

/* The square + button that sits after the box. */
function NumberFieldIncrement({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NumberInputIncrement>) {
  return (
    <NumberInputIncrement
      aria-label="Increase"
      className={withBase(stepButtonClassName, className)}
      {...props}
    >
      {orGlyph(children, <StepGlyph plus />)}
    </NumberInputIncrement>
  )
}

/* The square − button. */
function NumberFieldDecrement({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NumberInputDecrement>) {
  return (
    <NumberInputDecrement
      aria-label="Decrease"
      className={withBase(stepButtonClassName, className)}
      {...props}
    >
      {orGlyph(children, <StepGlyph />)}
    </NumberInputDecrement>
  )
}

/*
 * Empty children are null, undefined, true, false, "" and arrays of only
 * those, including what a render function returns; the number 0 is content.
 * A stepper with empty children keeps its own glyph.
 */
function meaningful(node: React.ReactNode): boolean {
  if (node == null || typeof node === "boolean" || node === "") return false
  if (Array.isArray(node)) return node.some(meaningful)
  return true
}

type StepChildren = React.ComponentProps<
  typeof NumberInputIncrement
>["children"]

function orGlyph(
  children: StepChildren,
  glyph: React.ReactElement
): StepChildren {
  if (typeof children === "function") {
    return (state) => {
      const content = children(state)
      return meaningful(content) ? content : glyph
    }
  }
  return meaningful(children) ? children : glyph
}

function StepGlyph({ plus = false }: { plus?: boolean }) {
  return (
    <svg viewBox="0 0 14 14" aria-hidden="true" className="fill-current">
      <rect x="1" y="5.75" width="12" height="2.5" rx="0.5" />
      {plus && <rect x="5.75" y="1" width="2.5" height="12" rx="0.5" />}
    </svg>
  )
}

export {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
}
