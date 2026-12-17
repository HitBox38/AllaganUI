"use client"

import * as React from "react"
import { Separator as SeparatorPrimitive } from "@ui-sdk/react/separator"
import { cn } from "cn"

/* UI SDK parts take className as a string or as a function of their state: keep both forms. */
function withBase<
  T extends string | ((state: never) => string | undefined) | undefined,
>(base: string, className: T): T {
  if (typeof className === "function") {
    const resolve = className as (state: unknown) => string | undefined
    return ((state: unknown) => cn(base, resolve(state))) as unknown as T
  }
  return cn(base, className as string | undefined) as T
}

/*
 * The etched two-tone rule FFXIV draws under window titles and between panes.
 * In forced colours, where its gradient is dropped, it is a solid CanvasText line.
 */
function Separator({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive>) {
  return (
    <SeparatorPrimitive
      orientation={orientation}
      className={withBase(
        "shrink-0 forced-colors:bg-[CanvasText] data-horizontal:xiv-rule data-horizontal:w-full data-vertical:xiv-rule-vertical data-vertical:self-stretch",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
