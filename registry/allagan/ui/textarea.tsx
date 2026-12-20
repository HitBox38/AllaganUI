"use client"

import * as React from "react"
import { mergeProps, type RenderProp } from "@ui-sdk/react/primitive"
import {
  Textarea as TextareaPrimitive,
  type TextareaState,
  type TextareaSubmitDetails,
} from "@ui-sdk/react/textarea"
import { cn } from "cn"

type NativeValue = React.ComponentProps<"textarea">["value"]

/* UI SDK takes strings; a number or array becomes the text a native textarea would show. */
function toText(value: NativeValue) {
  return value === undefined ? undefined : String(value)
}

/* UI SDK takes className as a string or as a function of the part's state; keep both. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

const textareaClassName =
  "flex field-sizing-content min-h-9 w-full resize-none xiv-scrollbar rounded-[3px] bg-input px-1.5 py-0.5 font-xiv-body text-[0.75rem] leading-[1.3] text-xiv-input-text shadow-[inset_0_1px_2px_rgb(0_0_0/40%),0_1px_0_rgb(255_255_255/5%)] transition-[box-shadow,filter] duration-100 motion-reduce:transition-none outline-none [text-shadow:0_1px_1px_rgb(0_0_0/45%)] selection:bg-xiv-field-selection selection:text-xiv-field-selection-text selection:[text-shadow:none] placeholder:text-xiv-placeholder not-disabled:hover:brightness-110 [--field-ring:oklch(from_var(--ring)_calc(l_+_clamp(0,(l_-_0.7)_*_1000,1)_*_max(0,0.9_-_l)_-_clamp(0,(0.7_-_l)_*_1000,1)_*_max(0,l_-_0.36))_c_h)] focus-visible:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--ring),var(--input)_55%),0_0_0_2px_var(--field-ring),0_0_0_3px_rgb(0_0_0/65%),0_0_4px_2px_color-mix(in_oklab,var(--ring)_30%,transparent)] disabled:cursor-not-allowed disabled:opacity-50 not-focus-visible:aria-invalid:shadow-[inset_0_0_0_1px_var(--xiv-error),0_0_4px_var(--xiv-error)] aria-invalid:focus-visible:outline-1 aria-invalid:focus-visible:outline-offset-[3px] aria-invalid:focus-visible:outline-(--xiv-error) aria-invalid:focus-visible:outline-solid forced-colors:outline-1 forced-colors:outline-solid forced-colors:outline-[CanvasText] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:aria-invalid:outline-dashed forced-colors:aria-invalid:focus-visible:outline-2 forced-colors:aria-invalid:focus-visible:outline-offset-2 forced-colors:aria-invalid:focus-visible:outline-[Highlight] forced-colors:disabled:text-[GrayText] forced-colors:disabled:opacity-100 forced-colors:disabled:outline-[GrayText] forced-colors:disabled:placeholder:text-[GrayText] forced-colors:selection:bg-[Highlight] forced-colors:selection:text-[HighlightText]"

/*
 * The flat grey comment box from the Party Finder and Adventurer Plate. A
 * selection takes the theme's field selection pair: a fill that reads 3:1 or
 * better against the field and an ink that reads 4.5:1 or better on it. Focus
 * rings it in the theme's ring colour, lifted to oklch L 0.9 on the dark themes
 * and deepened to L 0.36 on the pale ones, so the 2px band reads 3:1 or better
 * against the window and the field in every theme. Its
 * edge and focus ring are shadows, which forced colours drop, so there it keeps
 * a CanvasText outline that turns into a 2px Highlight one on focus, and its
 * selection takes the system Highlight pair (a themed fill would be forced to
 * Canvas and vanish).
 */
function Textarea({
  className,
  value,
  defaultValue,
  onSubmit,
  onSubmitShortcut,
  render,
  ...props
}: Omit<
  React.ComponentProps<typeof TextareaPrimitive>,
  "value" | "defaultValue" | "onSubmit"
> & {
  value?: NativeValue
  defaultValue?: NativeValue
  /* The native React submit handler, as on a stock textarea. */
  onSubmit?: React.FormEventHandler<HTMLTextAreaElement>
  /*
   * Runs on the `submitShortcut` keys with the text, in place of submitting
   * the form. Without it the shortcut submits the textarea's form.
   */
  onSubmitShortcut?: (value: string, details: TextareaSubmitDetails) => void
}) {
  /* UI SDK keeps `onSubmit` for its shortcut, so a native handler rides on the rendered element. */
  const element: RenderProp<TextareaState> | undefined =
    onSubmit === undefined
      ? render
      : (partProps, state) => {
          const merged = mergeProps(partProps, { onSubmit })
          if (typeof render === "function") return render(merged, state)
          if (render) {
            return React.cloneElement(render, mergeProps(merged, render.props))
          }
          return <textarea {...merged} />
        }
  return (
    <TextareaPrimitive
      value={toText(value)}
      defaultValue={toText(defaultValue)}
      onSubmit={onSubmitShortcut}
      render={element}
      className={withBase(textareaClassName, className)}
      {...props}
    />
  )
}

export { Textarea }
