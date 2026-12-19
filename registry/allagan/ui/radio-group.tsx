"use client"

import * as React from "react"
import {
  Radio,
  RadioGroup as RadioGroupPrimitive,
  RadioIndicator,
} from "@ui-sdk/react/radio"
import { cn } from "cn"

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive>) {
  const base = "grid gap-1.5"
  return (
    <RadioGroupPrimitive
      // The SDK accepts className as a function of the group's state; keep both forms.
      className={
        typeof className === "function"
          ? (state) => cn(base, className(state))
          : cn(base, className)
      }
      {...props}
    />
  )
}

/* A small sunken socket, lit along its lower rim, that fills with a gold orb when chosen.
   Its outer edge is the theme's --xiv-socket-edge: in Dark only a shade below the floor, as in
   the game (#2d–#34 round a #303030 floor in neon-select-open-dropdown-uiguide-03).
   The hit area reaches 8px to the sides but only 3px above and below, so a radio in a dense
   column (an 18px pitch) never takes clicks meant for its neighbour; its label covers the rest.
   In forced colours, where fills and shadows are dropped, the socket gets a solid rim, the orb a
   solid dot, and keyboard focus a Highlight outline. */
const radioItemClassName =
  "group/radio peer relative inline-grid size-3 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_50%_40%,color-mix(in_oklab,var(--xiv-inset),white_10%),var(--xiv-inset)_55%,color-mix(in_oklab,var(--xiv-inset),var(--xiv-inset-edge)_60%))] shadow-[0_0_0_1px_var(--xiv-socket-edge,rgb(0_0_0/55%)),inset_0_1px_1px_rgb(0_0_0/55%),inset_0_-1px_0_color-mix(in_oklab,var(--xiv-check-rim,#6a645e),white_25%)] outline-none after:absolute after:-inset-x-2 after:-inset-y-[3px] not-data-disabled:hover:brightness-130 focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_5px_var(--ring)] data-disabled:cursor-not-allowed data-disabled:opacity-40 data-disabled:saturate-50 forced-colors:border forced-colors:border-[CanvasText] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:opacity-100"

/* Content counts when it draws something, decided once: 0 does; null, undefined, booleans, "" and
   arrays or fragments holding only those don't. Empty content, or a render callback that returns
   it, falls back to the gold orb, so a chosen radio never loses its mark. */
function hasContent(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some((child) =>
    React.isValidElement(child) && child.type === React.Fragment
      ? hasContent((child.props as { children?: React.ReactNode }).children)
      : child !== ""
  )
}

function withFallback<State>(
  children: React.ReactNode | ((state: State) => React.ReactNode),
  fallback: React.ReactNode
) {
  if (typeof children === "function") {
    return (state: State) => {
      const content = children(state)
      return hasContent(content) ? content : fallback
    }
  }
  return hasContent(children) ? children : fallback
}

function RadioGroupItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Radio>) {
  return (
    <Radio
      // The SDK accepts className as a function of the radio's state; keep both forms.
      className={
        typeof className === "function"
          ? (state) => cn(radioItemClassName, className(state))
          : cn(radioItemClassName, className)
      }
      {...props}
    >
      {/* Your own indicator or content, as content or a function of the state, replaces the gold orb. */}
      {withFallback(
        children,
        <RadioIndicator className="size-full xiv-motion-pop rounded-full bg-[radial-gradient(circle_at_40%_35%,#fffbe0,#f0d35b_40%,#c4900f)] shadow-[0_0_5px_1px_rgb(255_206_70/65%)] group-data-disabled/radio:shadow-none forced-colors:size-1.5 forced-colors:bg-[CanvasText] forced-colors:group-data-disabled/radio:bg-[GrayText]" />
      )}
    </Radio>
  )
}

export { RadioGroup, RadioGroupItem }
