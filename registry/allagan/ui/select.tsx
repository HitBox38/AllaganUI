"use client"

import * as React from "react"
import * as SelectPrimitive from "@ui-sdk/react/select"
import { cn } from "cn"

/* UI SDK parts accept className as a function of their state: keep both forms. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
) {
  return typeof className === "function"
    ? (state: State) => cn(base, className(state))
    : cn(base, className)
}

const Select = SelectPrimitive.Select

function SelectGroup({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectGroup>) {
  return (
    <SelectPrimitive.SelectGroup
      className={withBase("scroll-my-1", className)}
      {...props}
    />
  )
}

function SelectValue({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectValue>) {
  return (
    <SelectPrimitive.SelectValue
      className={withBase("flex flex-1 truncate text-left", className)}
      {...props}
    />
  )
}

/* The pill trigger, with the small white ▼ FFXIV puts before the value. Disabled, it sinks into
   the inset well, as the game draws a locked select (#1c1c1c to #222 in Dark), with dim text.
   Read-only, it sits in the same well with a light rim, its value at full strength and a dim arrow. */
function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectTrigger> & {
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.SelectTrigger
      data-size={size}
      className={withBase(
        "group/select-trigger flex w-fit min-w-40 items-center gap-1.5 xiv-button-face pr-4 pl-2 text-[0.90625rem] whitespace-nowrap outline-none select-none hover:brightness-[var(--xiv-button-hover-lift,1.15)] focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_6px_var(--ring)] not-focus-visible:aria-invalid:shadow-[inset_0_0_0_1px_var(--xiv-error),0_0_4px_var(--xiv-error)] aria-invalid:focus-visible:outline-1 aria-invalid:focus-visible:outline-offset-2 aria-invalid:focus-visible:outline-(--xiv-error) aria-invalid:focus-visible:outline-solid not-data-disabled:data-placeholder:text-xiv-button-text-dim data-readonly:cursor-default data-readonly:brightness-100 data-readonly:[background:linear-gradient(to_bottom,var(--xiv-inset-from),var(--xiv-inset-to))] not-focus-visible:not-aria-invalid:data-readonly:shadow-[inset_0_1px_2px_rgb(0_0_0/55%),0_1px_0_rgb(255_255_255/7%)] not-data-disabled:data-readonly:border-[color-mix(in_oklab,var(--xiv-message)_80%,transparent)] not-data-disabled:data-readonly:not-data-placeholder:text-xiv-message not-data-disabled:data-readonly:data-placeholder:text-xiv-text-dim data-[size=default]:h-[1.375rem] data-[size=sm]:h-5 data-[size=sm]:text-xs forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid forced-colors:aria-invalid:outline-2 forced-colors:aria-invalid:outline-[CanvasText] forced-colors:aria-invalid:outline-dashed forced-colors:aria-invalid:focus-visible:outline-2 forced-colors:aria-invalid:focus-visible:outline-offset-2 forced-colors:aria-invalid:focus-visible:outline-[Highlight] data-open:brightness-[var(--xiv-button-hover-lift,1.1)] data-disabled:pointer-events-none data-disabled:text-[color-mix(in_oklab,var(--xiv-button-text)_50%,var(--xiv-inset-to))] data-disabled:shadow-[inset_0_1px_2px_rgb(0_0_0/55%),0_1px_0_rgb(255_255_255/7%)] data-disabled:[background:linear-gradient(to_bottom,var(--xiv-inset-from),var(--xiv-inset-to))] data-disabled:[text-shadow:none] data-disabled:data-placeholder:text-[color-mix(in_oklab,var(--xiv-button-text)_35%,var(--xiv-inset-to))] forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText]! data-readonly:[&>svg:first-child]:opacity-40",
        className
      )}
      {...props}
    >
      {/* The arrow, then your content: plain, or a function of the trigger state. */}
      {(state) => (
        <>
          <svg
            viewBox="0 0 8 8"
            aria-hidden="true"
            className="size-2 shrink-0 fill-current group-data-open/select-trigger:rotate-90"
          >
            <path d="M1.5 0.5v7L7 4z" />
          </svg>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </SelectPrimitive.SelectTrigger>
  )
}

/* The list. When it holds focus itself (the pointer left it after the keys moved), it shows a
   ring in the list's own ink, 4.5:1 or better on the list in every theme. */
function SelectContent({
  className,
  side = "bottom",
  /* The game opens the list just under the pill: the trigger edge and the list rim meet in a
     2px dark line (neon-select-open-dropdown-uiguide-03). */
  sideOffset = 1,
  align = "start",
  alignOffset = 6,
  alignItemWithTrigger = false,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectContent>) {
  return (
    <SelectPrimitive.SelectContent
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      alignItemWithTrigger={alignItemWithTrigger}
      className={withBase(
        "max-h-(--available-height) w-max max-w-(--available-width) min-w-[min(max(9rem,calc(var(--anchor-width)-0.75rem)),var(--available-width))] origin-(--transform-origin) overflow-x-hidden overflow-y-auto xiv-menu px-1 py-1 xiv-motion-popup outline-none focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-(--xiv-menu-text) focus-visible:outline-solid",
        className
      )}
      {...props}
    />
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectGroupLabel>) {
  return (
    <SelectPrimitive.SelectGroupLabel
      className={withBase("px-2.5 pt-0.5 xiv-heading text-sm", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof SelectPrimitive.SelectItem>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <SelectPrimitive.SelectItem
      className={withBase(
        "xiv-menu-item flex w-full cursor-default items-center px-2.5 text-[1.0625rem] leading-[1.6875rem] select-none",
        className
      )}
      {...props}
    >
      <SelectPrimitive.SelectItemText className="flex min-w-0 flex-1 flex-wrap gap-x-2 [overflow-wrap:anywhere]">
        {typeof children === "string" ? children : () => children}
      </SelectPrimitive.SelectItemText>
    </SelectPrimitive.SelectItem>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectSeparator>) {
  return (
    <SelectPrimitive.SelectSeparator
      className={withBase("pointer-events-none mx-1 my-1 xiv-rule", className)}
      {...props}
    />
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
