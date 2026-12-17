"use client"

import * as React from "react"
import {
  ProgressIndicator as ProgressIndicatorPrimitive,
  ProgressLabel as ProgressLabelPrimitive,
  Progress as ProgressRoot,
  ProgressTrack as ProgressTrackPrimitive,
  ProgressValue as ProgressValuePrimitive,
} from "@ui-sdk/react/progress"
import { cn } from "cn"

import { GAUGE_TONES, type GaugeTone } from "@/registry/allagan/ui/gauge"

/* UI SDK takes className as a string or as a function of the part's state; keep both. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

type ProgressContextValue = { tone?: GaugeTone }

const ProgressContext = React.createContext<ProgressContextValue>({})

/*
 * The gathering Integrity bar: a dark pill with a white fill, label above and
 * the count after it. Pass a tone to fill it like a Gauge instead, in the
 * bronze-framed channel the crafting Progress and Quality bars use. In forced
 * colours the track is outlined and the fill drawn in CanvasText.
 */
function Progress({
  className,
  style,
  children,
  tone,
  ...props
}: React.ComponentProps<typeof ProgressRoot> & {
  tone?: GaugeTone
}) {
  const toneVars = tone
    ? ({
        "--gauge-fill": GAUGE_TONES[tone].fill,
        "--gauge-glow": GAUGE_TONES[tone].glow,
      } as React.CSSProperties)
    : undefined
  return (
    <ProgressRoot
      data-slot="progress"
      data-tone={tone}
      className={withBase(
        "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center has-data-[slot=progress-label]:gap-y-0.5 has-data-[slot=progress-value]:gap-x-2",
        className
      )}
      style={(state) => ({
        ...toneVars,
        ...(typeof style === "function" ? style(state) : style),
      })}
      {...props}
    >
      {/* Children may be a function of the progress state, as on the SDK root; the track stays. */}
      {(state) => (
        <ProgressContext.Provider value={{ tone }}>
          {typeof children === "function" ? children(state) : children}
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </ProgressContext.Provider>
      )}
    </ProgressRoot>
  )
}

function ProgressTrack({
  className,
  ...props
}: React.ComponentProps<typeof ProgressTrackPrimitive>) {
  const { tone } = React.useContext(ProgressContext)
  return (
    <ProgressTrackPrimitive
      data-slot="progress-track"
      className={withBase(
        cn(
          "relative col-start-1 row-start-2 flex h-3 w-full items-center overflow-hidden rounded-full forced-colors:outline-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid",
          tone
            ? "xiv-gauge"
            : "bg-[color-mix(in_oklab,var(--xiv-window-bottom),black_38%)] p-px shadow-[inset_0_1px_2px_rgb(0_0_0/45%),0_1px_0_rgb(255_255_255/5%)]"
        ),
        className
      )}
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: React.ComponentProps<typeof ProgressIndicatorPrimitive>) {
  const { tone } = React.useContext(ProgressContext)
  return (
    <ProgressIndicatorPrimitive
      data-slot="progress-indicator"
      className={withBase(
        cn(
          "h-full rounded-full transition-[width] duration-300 ease-out data-indeterminate:w-full data-indeterminate:animate-[xiv-shine_1.6s_linear_infinite] data-indeterminate:bg-[length:50%_100%] data-indeterminate:bg-no-repeat forced-colors:bg-[CanvasText] forced-colors:data-indeterminate:bg-transparent forced-colors:data-indeterminate:bg-[linear-gradient(90deg,transparent,CanvasText,transparent)] forced-colors:data-indeterminate:[forced-color-adjust:none]",
          tone
            ? "bg-(image:--gauge-fill) shadow-[inset_0_1px_0_rgb(255_255_255/45%),inset_0_-1px_0_rgb(0_0_0/35%)] data-indeterminate:bg-[linear-gradient(90deg,transparent,var(--gauge-glow),transparent)]"
            : "bg-[linear-gradient(to_bottom,#ffffff,#f4f4f4_60%,#dedede)] shadow-[0_0_2px_rgb(255_255_255/25%)] data-indeterminate:bg-[linear-gradient(90deg,transparent,#ffffff,transparent)]"
        ),
        className
      )}
      {...props}
    />
  )
}

function ProgressLabel({
  className,
  ...props
}: React.ComponentProps<typeof ProgressLabelPrimitive>) {
  return (
    <ProgressLabelPrimitive
      data-slot="progress-label"
      className={withBase(
        "col-start-1 row-start-1 text-[0.8125rem] leading-tight text-xiv-label xiv-outline",
        className
      )}
      {...props}
    />
  )
}

/* Sits after the bar, like Integrity's 3/4. */
function ProgressValue({
  className,
  ...props
}: React.ComponentProps<typeof ProgressValuePrimitive>) {
  return (
    <ProgressValuePrimitive
      data-slot="progress-value"
      className={withBase(
        "col-start-2 row-start-2 font-xiv-body text-[0.9375rem] leading-none text-xiv-text tabular-nums xiv-outline",
        className
      )}
      {...props}
    />
  )
}

export {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
}
