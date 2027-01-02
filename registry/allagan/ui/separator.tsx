"use client"

import * as React from "react"
import { Separator as SeparatorPrimitive } from "@ui-sdk/react/separator"

import { withBase } from "@/registry/allagan/lib/xiv-utils"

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
