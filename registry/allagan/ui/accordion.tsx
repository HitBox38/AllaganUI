"use client"

import * as React from "react"
import {
  AccordionHeader as AccordionHeaderPrimitive,
  AccordionItem as AccordionItemPrimitive,
  AccordionPanel as AccordionPanelPrimitive,
  Accordion as AccordionPrimitive,
  AccordionTrigger as AccordionTriggerPrimitive,
} from "@ui-sdk/react/accordion"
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

function Accordion({
  className,
  collapsible = true,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive>) {
  return (
    <AccordionPrimitive
      collapsible={collapsible}
      className={withBase("flex w-full flex-col gap-0.5", className)}
      {...props}
    />
  )
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionItemPrimitive>) {
  return (
    <AccordionItemPrimitive
      className={withBase("flex flex-col", className)}
      {...props}
    />
  )
}

/* The thin white chevron at the left of a category bar: down when open, right when closed. */
function AccordionChevron({
  className,
  ...props
}: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-slot="accordion-trigger-icon"
      className={cn(
        "size-3 shrink-0 -rotate-90 fill-none stroke-current stroke-[1.75] drop-shadow-[0_1px_1px_rgb(0_0_0/80%)] transition-[rotate] duration-150 group-data-open/accordion-trigger:rotate-0! motion-reduce:transition-none rtl:rotate-90",
        className
      )}
      {...props}
    >
      <path
        d="M1.5 3.75 6 8.25l4.5-4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/*
 * The bar's two stops come from the theme's list-header colours. A bar that
 * carries pale lettering is held dark enough for it: the more saturated the
 * colour, the lower its lightness may go (Clear Green's #5e9e33 → #346a1d is
 * darkened toward the reference's #186826 so #e3e3e3 clears 4.5:1; Clear Blue a
 * step), while the neutral greys of Dark, Clear Grey and Clear White are left
 * as they are. A pale bar with dark lettering (Light, Clear Pink) passes
 * through unchanged.
 */
const holdDark = (stop: string) =>
  `oklch(from var(${stop}) min(l, calc(0.6 - c * 1.1 + clamp(0, (l - 0.68) * 20, 1))) min(c, 0.12) h)`
/* --bar-fade takes the bar toward the window floor: 0% at rest, part way when disabled. */
const barStop = (stop: string) =>
  `color-mix(in oklab, var(--xiv-window-bottom) var(--bar-fade, 0%), ${holdDark(stop)})`
const headerBar = `linear-gradient(to bottom, ${barStop("--xiv-list-header-from")}, ${barStop("--xiv-list-header-to")})`

/*
 * The category bar of the Duty Finder's expansion lists: a slim bar shaded
 * from the frame color, lit at the left, with the chevron before the label.
 * Put a level range or count after the label with ml-auto. Hover draws a rim
 * rather than brightening the bar, so the lettering keeps its contrast, and
 * keyboard focus is an outline of its own. A disabled trigger can still be
 * focused, so its bar and lettering fade as colours and the outline stays.
 */
function AccordionTrigger({
  className,
  children,
  style,
  ...props
}: React.ComponentProps<typeof AccordionTriggerPrimitive>) {
  return (
    <AccordionHeaderPrimitive className="flex">
      <AccordionTriggerPrimitive
        className={withBase(
          cn(
            "group/accordion-trigger relative flex min-h-[1.5625rem] flex-1 items-center gap-2 rounded-[0.1875rem] px-2.5 text-left text-[0.875rem] text-(--xiv-list-header-text) xiv-list-header outline-none select-none",
            "[text-shadow:0_0_2px_var(--xiv-title-outline),0_1px_1px_var(--xiv-title-outline)]",
            "hover:shadow-[inset_0_1px_0_rgb(255_255_255/12%),inset_0_0_0_1px_color-mix(in_oklab,var(--xiv-frame-hi)_85%,transparent),0_1px_0_rgb(0_0_0/45%)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid",
            "data-disabled:pointer-events-none data-disabled:text-[color-mix(in_oklab,var(--xiv-list-header-text)_55%,var(--xiv-list-header-to))] data-disabled:[--bar-fade:30%] data-disabled:[text-shadow:none] data-disabled:[&_svg]:drop-shadow-none",
            "forced-colors:border forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-[Highlight] forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText]"
          ),
          className
        )}
        style={
          typeof style === "function"
            ? (state) => ({ backgroundImage: headerBar, ...style(state) })
            : { backgroundImage: headerBar, ...style }
        }
        {...props}
      >
        {(state) => (
          <>
            <AccordionChevron />
            {typeof children === "function" ? children(state) : children}
          </>
        )}
      </AccordionTriggerPrimitive>
    </AccordionHeaderPrimitive>
  )
}

/* className styles the inner block, as in shadcn; a function of className gets the panel's state. */
function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPanelPrimitive>) {
  return (
    <AccordionPanelPrimitive
      className="h-(--accordion-panel-height) overflow-hidden text-[0.875rem] text-xiv-text transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      {(state) => (
        <div
          className={cn(
            "flex flex-col pt-0.5 pb-1",
            typeof className === "function" ? className(state) : className
          )}
        >
          {typeof children === "function" ? children(state) : children}
        </div>
      )}
    </AccordionPanelPrimitive>
  )
}

export {
  Accordion,
  AccordionChevron,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
}
