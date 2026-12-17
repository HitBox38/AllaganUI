"use client"

import * as React from "react"
import {
  HoverCardContent as HoverCardContentPrimitive,
  HoverCard as HoverCardPrimitive,
  HoverCardTrigger as HoverCardTriggerPrimitive,
} from "@ui-sdk/react/hover-card"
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

function HoverCard({
  delay = 300,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive>) {
  return <HoverCardPrimitive delay={delay} {...props} />
}

function HoverCardTrigger(
  props: React.ComponentProps<typeof HoverCardTriggerPrimitive>
) {
  return <HoverCardTriggerPrimitive {...props} />
}

/*
 * The rich details FFXIV shows while you rest on an item or action: the action
 * tooltip's dark rounded panel, with room for an icon, a name, a rule and text.
 */
function HoverCardContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  ...props
}: React.ComponentProps<typeof HoverCardContentPrimitive>) {
  return (
    <HoverCardContentPrimitive
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      className={withBase(
        cn(
          "flex max-h-(--available-height) w-80 max-w-(--available-width) origin-(--transform-origin) flex-col gap-2 overflow-y-auto overscroll-contain rounded-[0.375rem] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-window-top),white_20%),color-mix(in_oklab,var(--xiv-window-top),white_11%)_0.375rem,var(--xiv-window-top)_1.25rem,var(--xiv-window-bottom)_4rem)] px-3 pt-2.5 pb-2 text-[0.84375rem] leading-3.5 text-xiv-message shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--xiv-text)_16%,transparent),0_0_0_1px_rgb(0_0_0/85%),0_4px_14px_rgb(0_0_0/55%)] outline-hidden duration-100 [text-shadow:0_1px_1px_var(--xiv-outline)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:border forced-colors:border-[CanvasText]",
          /* The etched rule inside is cut deeper than a window rule: a 1px shadow (#1d1d1d in the reference) over a 2px highlight (#51). */
          "[--xiv-rule-dark:color-mix(in_oklab,var(--xiv-window-bottom),black_32%)] [--xiv-rule-light:color-mix(in_oklab,var(--xiv-window-bottom),white_20%)] [&_[data-slot=separator]]:h-[3px] [&_[data-slot=separator]]:bg-[linear-gradient(to_bottom,var(--xiv-rule-dark)_1px,var(--xiv-rule-light)_1px)]",
          "data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
        ),
        className
      )}
      {...props}
    />
  )
}

export { HoverCard, HoverCardContent, HoverCardTrigger }
