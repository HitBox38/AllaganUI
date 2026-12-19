"use client"

import * as React from "react"
import {
  CheckboxIndicator,
  Checkbox as CheckboxPrimitive,
} from "@ui-sdk/react/checkbox"
import { cn } from "cn"

/* Content counts when it draws something, decided once: 0 does; null, undefined, booleans, "" and
   arrays or fragments holding only those don't. Empty content, or a render callback that returns
   it, falls back to the default indicator, so a checked box never loses its mark. */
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

function Checkbox({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive>) {
  /* The well, as in neon-crafting-log-patch71-01: a rim whose top and bottom edges are lit
     brighter than its sides, a shadow inside along the top and left only, and a floor that lightens
     toward the bottom. The hit area reaches 10px to the sides but only 3px above and below, so a
     box in a dense column never takes clicks meant for its neighbour; its label covers the rest.
     In forced colours the rim is solid and keyboard focus is a Highlight outline;
     disabled, the rim and the mark turn GrayText at full strength. */
  const base =
    "group/checkbox peer relative inline-grid size-3 shrink-0 place-items-center rounded-[2px] border border-(--xiv-check-rim,#6a645e) border-y-[color-mix(in_oklab,var(--xiv-check-rim,#6a645e),white_20%)] bg-[linear-gradient(to_bottom,var(--xiv-inset-edge),color-mix(in_oklab,var(--xiv-inset),white_30%))] shadow-[inset_1px_1px_0_rgb(0_0_0/45%),0_1px_0_rgb(0_0_0/55%),0_0_0_1px_rgb(0_0_0/12%)] outline-none after:absolute after:-inset-x-2.5 after:-inset-y-[3px] not-data-disabled:hover:brightness-125 focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_5px_var(--ring)] data-indeterminate:border-[#4a3205] data-indeterminate:bg-[#7a5a22] forced-colors:border-[CanvasText] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid data-checked:border-[#4a3205] data-checked:not-has-[[data-checkbox-fill]]:bg-[radial-gradient(circle_at_50%_40%,#ffe46a,#ffcf31_45%,#e39a12)] data-checked:shadow-[inset_0_0_0_1px_rgb(255_240_170/60%),0_0_4px_1px_rgb(255_190_45/50%)] data-disabled:cursor-not-allowed data-disabled:opacity-45 data-disabled:saturate-50 data-disabled:data-checked:shadow-none forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:opacity-100"
  return (
    <CheckboxPrimitive
      // The SDK accepts className as a function of the checkbox state; keep both forms.
      className={
        typeof className === "function"
          ? (state) => cn(base, className(state))
          : cn(base, className)
      }
      {...props}
    >
      {/* Your own indicator or content, as content or a function of the state, replaces the
          default; the box then draws the gold fill itself. The default indicator is that fill, so
          it can pop in, or the small mark of a mixed state. In forced colours, where fills are
          dropped, it draws a solid square for checked and a dash for mixed. */}
      {withFallback(
        children,
        <CheckboxIndicator
          data-checkbox-fill=""
          className="absolute inset-0 xiv-motion-pop rounded-[1px] bg-[radial-gradient(circle_at_50%_40%,#ffe46a,#ffcf31_45%,#e39a12)] shadow-[inset_0_0_0_1px_rgb(255_240_170/60%)] data-indeterminate:static data-indeterminate:size-1 data-indeterminate:bg-[#ffcf31] data-indeterminate:bg-none data-indeterminate:shadow-none forced-colors:static forced-colors:size-1.5 forced-colors:bg-[CanvasText] forced-colors:bg-none forced-colors:group-data-disabled/checkbox:bg-[GrayText] forced-colors:data-indeterminate:h-px forced-colors:data-indeterminate:w-2"
        />
      )}
    </CheckboxPrimitive>
  )
}

export { Checkbox }
