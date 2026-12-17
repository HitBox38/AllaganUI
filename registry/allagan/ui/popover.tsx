"use client"

import * as React from "react"
import {
  PopoverClose as PopoverClosePrimitive,
  PopoverContent as PopoverContentPrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  Popover as PopoverPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverTrigger as PopoverTriggerPrimitive,
} from "@ui-sdk/react/popover"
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

function Popover(props: React.ComponentProps<typeof PopoverPrimitive>) {
  return <PopoverPrimitive {...props} />
}

function PopoverTrigger(
  props: React.ComponentProps<typeof PopoverTriggerPrimitive>
) {
  return <PopoverTriggerPrimitive {...props} />
}

/*
 * The small framed popup a filter or settings button opens, like the Crafting
 * Log's Filter Conditions: the window frame with no title bar, a plain grey
 * label at the top and the controls under it.
 */
function PopoverContent({
  className,
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverContentPrimitive>) {
  return (
    <PopoverContentPrimitive
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      className={withBase(
        cn(
          "xiv-window flex max-h-(--available-height) w-72 max-w-(--available-width) origin-(--transform-origin) flex-col gap-3 overflow-y-auto px-[1.375rem] pt-[1.625rem] pb-5 text-sm outline-hidden duration-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid",
          "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95"
        ),
        className
      )}
      {...props}
    />
  )
}

function PopoverClose(
  props: React.ComponentProps<typeof PopoverClosePrimitive>
) {
  return <PopoverClosePrimitive {...props} />
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5", className)}
      {...props}
    />
  )
}

function PopoverTitle({
  className,
  ...props
}: React.ComponentProps<typeof PopoverTitlePrimitive>) {
  return (
    <PopoverTitlePrimitive
      className={withBase(
        "text-[0.9375rem] font-normal tracking-[0.015em] text-[color-mix(in_oklab,var(--xiv-label)_85%,var(--xiv-message))] xiv-outline",
        className
      )}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<typeof PopoverDescriptionPrimitive>) {
  return (
    <PopoverDescriptionPrimitive
      className={withBase(
        "text-[0.8125rem] text-xiv-text-dim xiv-outline",
        className
      )}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
