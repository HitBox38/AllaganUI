"use client"

import * as React from "react"
import {
  SliderControl,
  SliderIndicator,
  Slider as SliderRoot,
  SliderThumb,
  SliderTrack,
  SliderValue as SliderValuePrimitive,
} from "@ui-sdk/react/slider"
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
 * The configuration slider: a black channel with a flat lime fill inset inside
 * it (#94bf10, #5d711a when disabled, sampled row by row from the Group Pose
 * reference) and a brushed-silver ball for a thumb. Put a SliderValue in children to show
 * the number after the track, as System Configuration does. The thumb's hit area
 * reaches 8px to either side but only 4px above and below, so it stays clear
 * of a checkbox in the row above.
 *
 * With one thumb, `aria-label` and `aria-labelledby` name the thumb. With a
 * range they name the group, and each thumb is named after it plus its end:
 * "Price Minimum", "Price Maximum". `thumbLabels` replaces those names.
 *
 * `aria-describedby` describes the thumb, or every thumb of a range, since a
 * thumb's range input is what takes focus and is read. Units and other value
 * wording go through the SDK's `format` (Intl.NumberFormat options or a
 * function of the value), which writes each thumb's `aria-valuetext` and the
 * SliderValue text: `format={{ style: "unit", unit: "meter", unitDisplay:
 * "long" }}` reads "45 meters". To keep bare digits on screen, give
 * SliderValue a render function such as `{(state) => state.value}`. There is
 * no `aria-valuetext` prop: a fixed string can't follow the value, and on the
 * group it would describe no control.
 *
 * The value is resolved once, and the root and the thumbs both read it: a
 * controlled value beats the default (`value ?? defaultValue ?? min`), each
 * number is made finite and kept inside min–max, and an empty array becomes
 * one value at min.
 */
function Slider({
  className,
  defaultValue,
  value,
  min: minProp = 0,
  max: maxProp = 100,
  children,
  thumbLabels,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: Omit<React.ComponentProps<typeof SliderRoot>, "aria-valuetext"> & {
  /* One name per thumb of a range, like "Minimum" and "Maximum". */
  thumbLabels?: string[]
}) {
  /* Not a prop (see above); dropped here so it never lands on the group. */
  const { "aria-valuetext": _valueText, ...props } = rest as typeof rest & {
    "aria-valuetext"?: unknown
  }
  void _valueText
  const min = Number.isFinite(minProp) ? minProp : 0
  const max = Number.isFinite(maxProp) ? Math.max(maxProp, min) : min + 100
  const normalize = (input: number | readonly number[] | undefined) => {
    const fit = (n: number) =>
      Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min
    if (Array.isArray(input)) return input.length ? input.map(fit) : [min]
    return fit(typeof input === "number" ? input : min)
  }
  const controlled = value !== undefined && value !== null
  const resolved = normalize(controlled ? value : (defaultValue ?? undefined))
  const values = Array.isArray(resolved) ? resolved : [resolved]
  const range = values.length > 1
  const id = React.useId()
  /* A range thumb's own part of its name: Minimum, Maximum, or its place between them. */
  const thumbPart = (index: number) =>
    index === 0
      ? "Minimum"
      : index === values.length - 1
        ? "Maximum"
        : `Value ${index + 1}`
  /* Each thumb's name and description: the slider's own with one thumb, its end's with a range. */
  const thumbAria = (index: number) => {
    const describedBy = { "aria-describedby": ariaDescribedBy }
    if (!range) {
      return {
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy,
        ...describedBy,
      }
    }
    if (thumbLabels?.[index]) {
      return { "aria-label": thumbLabels[index], ...describedBy }
    }
    if (ariaLabelledBy) {
      return {
        "aria-labelledby": `${ariaLabelledBy} ${id}-thumb-${index}`,
        ...describedBy,
      }
    }
    return {
      "aria-label": ariaLabel
        ? `${ariaLabel} ${thumbPart(index)}`
        : thumbPart(index),
      ...describedBy,
    }
  }

  return (
    <SliderRoot
      className={withBase(
        "group/slider flex items-center gap-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:flex-col-reverse",
        className
      )}
      {...(controlled ? { value: resolved } : { defaultValue: resolved })}
      min={min}
      max={max}
      thumbAlignment="edge"
      aria-label={range ? ariaLabel : undefined}
      aria-labelledby={range ? ariaLabelledBy : undefined}
      {...props}
    >
      {/* Children may be a function of the slider's state, as on the SDK root; the control and thumbs stay. */}
      {(state) => (
        <>
          <SliderControl className="relative flex h-4 min-w-0 flex-1 touch-none items-center select-none data-disabled:cursor-not-allowed data-vertical:h-full data-vertical:min-h-40 data-vertical:w-4 data-vertical:flex-col">
            <SliderTrack className="relative grow rounded-full border-2 border-transparent bg-[oklch(from_color-mix(in_oklab,var(--xiv-window-bottom),black_40%)_min(l,0.44)_c_h)] shadow-[inset_0_1px_1px_rgb(0_0_0/60%),0_1px_0_rgb(255_255_255/7%)] select-none forced-colors:border-[CanvasText] forced-colors:group-data-disabled/slider:border-[GrayText] data-horizontal:h-[0.4375rem] data-horizontal:w-full data-vertical:h-full data-vertical:w-[0.4375rem]">
              <SliderIndicator className="rounded-full bg-(--xiv-slider-fill) select-none group-data-disabled/slider:bg-[color-mix(in_oklab,var(--xiv-slider-fill),var(--xiv-window-bottom)_52%)] forced-colors:bg-[Highlight] forced-colors:group-data-disabled/slider:bg-[GrayText] data-horizontal:h-full data-vertical:w-full" />
              {values.map((_, index) => (
                <SliderThumb
                  key={index}
                  index={index}
                  {...thumbAria(index)}
                  className="relative block size-[0.8125rem] shrink-0 rounded-full bg-[radial-gradient(circle_at_36%_30%,rgb(255_255_255/95%),rgb(255_255_255/0)_45%),conic-gradient(from_20deg,#f1f2f3,#a9adb2_22%,#e6e8ea_45%,#9a9ea4_70%,#dcdfe1_88%,#f1f2f3)] shadow-[0_0_0_1px_rgb(0_0_0/55%),0_1px_2px_rgb(0_0_0/70%),inset_0_-1px_1px_rgb(0_0_0/25%)] transition-[filter,box-shadow] select-none after:absolute after:-inset-x-2 after:-inset-y-1 hover:brightness-110 has-[:focus-visible]:shadow-[0_0_0_1px_rgb(0_0_0/75%),0_0_0_2.5px_color-mix(in_oklab,var(--ring),white_45%),0_0_0_4px_rgb(0_0_0/75%),0_0_6px_2px_color-mix(in_oklab,var(--ring)_60%,transparent)] data-dragging:brightness-110 motion-reduce:transition-none forced-colors:bg-[ButtonText] forced-colors:has-[:focus-visible]:outline-2 forced-colors:has-[:focus-visible]:outline-offset-2 forced-colors:has-[:focus-visible]:outline-[Highlight] forced-colors:has-[:focus-visible]:outline-solid data-disabled:pointer-events-none data-disabled:brightness-[0.62] data-disabled:grayscale forced-colors:data-disabled:bg-[GrayText] forced-colors:data-disabled:[filter:none]"
                />
              ))}
            </SliderTrack>
          </SliderControl>
          {range &&
            ariaLabelledBy &&
            values.map((_, index) => (
              <span key={index} id={`${id}-thumb-${index}`} hidden>
                {thumbPart(index)}
              </span>
            ))}
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </SliderRoot>
  )
}

/* The number after the track. */
function SliderValue({
  className,
  ...props
}: React.ComponentProps<typeof SliderValuePrimitive>) {
  return (
    <SliderValuePrimitive
      className={withBase(
        "min-w-6 shrink-0 text-right font-xiv-body text-[0.875rem] leading-none text-xiv-message tabular-nums xiv-outline group-data-disabled/slider:text-[color-mix(in_oklab,var(--xiv-label)_60%,var(--xiv-window-bottom))] group-data-disabled/slider:[text-shadow:none] forced-colors:group-data-disabled/slider:text-[GrayText]",
        className
      )}
      {...props}
    />
  )
}

export { Slider, SliderValue }
