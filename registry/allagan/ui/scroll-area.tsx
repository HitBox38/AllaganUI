"use client"

import * as React from "react"
import {
  ScrollAreaCorner,
  ScrollArea as ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"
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
 * Native scrolling with the in-game scrollbar: a 6px rounded thumb in the
 * theme scroll color, flat, with no track, shown whenever the content
 * overflows. A viewport with nothing focusable inside is a tab stop of its
 * own, so it draws a solid ring inside its edge on keyboard focus.
 */
function ScrollArea({
  className,
  children,
  type = "auto",
  ...props
}: React.ComponentProps<typeof ScrollAreaRoot>) {
  return (
    <ScrollAreaRoot
      type={type}
      className={withBase("relative", className)}
      {...props}
    >
      {/* Children may be a function of the scroll area's state: resolve it with the root's state, inside the viewport. */}
      {(state) => (
        <>
          <ScrollAreaViewport className="size-full rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid">
            {typeof children === "function" ? children(state) : children}
          </ScrollAreaViewport>
          <ScrollBar />
          <ScrollAreaCorner />
        </>
      )}
    </ScrollAreaRoot>
  )
}

/*
 * The thumb the game draws; a scrollbar given children renders those instead.
 * It is the flat scroll token, which each theme tunes to 3:1 against the
 * window floor, recessed panels and menu lists: darkened edges dropped the
 * dark themes' edge to 2.6:1. Hover and drag grow it by a 1px ring of the
 * same colour rather than brightening it, which would wash it into the pale
 * themes' floors. In forced colours, where fills are dropped, it is solid
 * CanvasText.
 */
const thumbClassName =
  "relative flex-1 rounded-full bg-(--xiv-scroll) transition-shadow motion-reduce:transition-none hover:shadow-[0_0_0_1px_var(--xiv-scroll)] data-dragging:shadow-[0_0_0_1px_var(--xiv-scroll)] forced-colors:bg-[CanvasText]"

/*
 * Whether children are empty, decided once: null, undefined, a boolean, "" and
 * lists of only those are empty; 0 is content.
 */
function isEmpty(node: React.ReactNode): boolean {
  if (node == null || typeof node === "boolean" || node === "") return true
  if (Array.isArray(node)) return node.every(isEmpty)
  return false
}

type ScrollBarChildren = React.ComponentProps<
  typeof ScrollAreaScrollbar
>["children"]

/* The caller's children when they have content, the game's thumb otherwise; a render function is called first. */
function withThumb(children: ScrollBarChildren): ScrollBarChildren {
  const thumb = <ScrollAreaThumb className={thumbClassName} />
  if (typeof children === "function") {
    return function renderScrollBarChildren(state) {
      const content = children(state)
      return isEmpty(content) ? thumb : content
    }
  }
  return isEmpty(children) ? thumb : children
}

function ScrollBar({
  className,
  orientation = "vertical",
  children,
  ...props
}: React.ComponentProps<typeof ScrollAreaScrollbar>) {
  return (
    <ScrollAreaScrollbar
      orientation={orientation}
      className={withBase(
        "flex touch-none p-0.5 opacity-0 transition-opacity duration-150 select-none data-visible:opacity-100 motion-reduce:transition-none data-horizontal:h-2.5 data-horizontal:flex-col data-horizontal:px-2 data-vertical:h-full data-vertical:w-2.5 data-vertical:py-2",
        className
      )}
      {...props}
    >
      {withThumb(children)}
    </ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollBar }
