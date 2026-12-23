"use client"

import * as React from "react"
import * as MenuPrimitive from "@ui-sdk/react/menu"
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

/* The popup. When it holds focus itself (the pointer left it after the keys moved), it shows a
   ring in the menu's own ink, 4.5:1 or better on the menu in every theme. */
const menuContentClassName =
  "xiv-menu max-h-(--available-height) max-w-(--available-width) min-w-40 origin-(--transform-origin) overflow-x-hidden overflow-y-auto px-1 py-1.5 outline-none focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-(--xiv-menu-text) focus-visible:outline-solid xiv-motion-popup"

const menuItemClassName =
  "group/menu-item xiv-menu-item flex cursor-default items-center gap-2 px-2.5 text-[0.9375rem] leading-[1.6rem] select-none [overflow-wrap:anywhere] data-inset:pl-7 not-data-disabled:data-[variant=destructive]:text-xiv-menu-error data-disabled:pointer-events-none data-disabled:[&_[data-slot=icon-tile]]:opacity-45 data-disabled:[&_[data-slot=icon-tile]]:saturate-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"

/* The small white pointer FFXIV draws beside submenus and dropdown triggers. */
function MenuArrow({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      data-slot="dropdown-menu-arrow"
      viewBox="0 0 8 8"
      aria-hidden="true"
      className={cn(
        "size-2 fill-current drop-shadow-[0_1px_1px_rgb(0_0_0/90%)] group-data-disabled/menu-item:drop-shadow-none",
        className
      )}
      {...props}
    >
      <path d="M1.5 0.5 7 4 1.5 7.5z" />
    </svg>
  )
}

function DropdownMenu(props: React.ComponentProps<typeof MenuPrimitive.Menu>) {
  return <MenuPrimitive.Menu {...props} />
}

function DropdownMenuTrigger(
  props: React.ComponentProps<typeof MenuPrimitive.MenuTrigger>
) {
  return <MenuPrimitive.MenuTrigger {...props} />
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuContent>) {
  return (
    <MenuPrimitive.MenuContent
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      className={withBase(menuContentClassName, className)}
      {...props}
    />
  )
}

function DropdownMenuGroup(
  props: React.ComponentProps<typeof MenuPrimitive.MenuGroup>
) {
  return <MenuPrimitive.MenuGroup {...props} />
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuGroupLabel> & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.MenuGroupLabel
      data-inset={inset || undefined}
      className={withBase(
        "mb-1 flex items-center px-1.5 pt-0.5 pb-1 text-[0.9375rem] text-xiv-menu-label shadow-[0_1px_0_var(--xiv-rule-dark),0_2px_0_color-mix(in_oklab,var(--xiv-rule-dark),var(--xiv-rule-light)_30%),0_3px_0_var(--xiv-rule-light)] xiv-outline data-inset:pl-7",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuItem> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.MenuItem
      data-inset={inset || undefined}
      data-variant={variant}
      className={withBase(menuItemClassName, className)}
      {...props}
    />
  )
}

function DropdownMenuSub(
  props: React.ComponentProps<typeof MenuPrimitive.MenuSub>
) {
  return <MenuPrimitive.MenuSub {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuSubTrigger> & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.MenuSubTrigger
      data-inset={inset || undefined}
      className={withBase(
        cn(menuItemClassName, "data-open:text-xiv-text-strong"),
        className
      )}
      {...props}
    >
      {/* Your content, plain or a function of the trigger state, then the arrow. */}
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <MenuArrow className="ml-auto" />
        </>
      )}
    </MenuPrimitive.MenuSubTrigger>
  )
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -6,
  side = "end",
  sideOffset = 2,
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuSubContent>) {
  return (
    <MenuPrimitive.MenuSubContent
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      className={withBase(cn(menuContentClassName, "min-w-32"), className)}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  value,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuCheckboxItem>,
  "value"
> & {
  inset?: boolean
  value?: string
}) {
  const id = React.useId()
  return (
    <MenuPrimitive.MenuCheckboxItem
      value={value ?? id}
      data-inset={inset || undefined}
      checked={checked}
      className={withBase(cn(menuItemClassName, "pl-7"), className)}
      {...props}
    >
      {/* The check box, then your content: plain, or a function of the item state. */}
      {(state) => (
        <>
          <span className="pointer-events-none absolute left-2.5 size-2.5 rounded-[2px] border border-black/80 bg-[linear-gradient(to_bottom,#4f4c4a,#6b6764)] group-data-disabled/menu-item:opacity-45 group-data-disabled/menu-item:saturate-0 forced-colors:group-data-disabled/menu-item:border-[GrayText] forced-colors:group-data-disabled/menu-item:opacity-100">
            <MenuPrimitive.MenuItemIndicator className="block size-full rounded-[1px] bg-[radial-gradient(circle_at_50%_40%,#ffe46a,#ffcf31_45%,#e39a12)] forced-colors:m-px forced-colors:size-auto forced-colors:bg-[CanvasText] forced-colors:group-data-disabled/menu-item:bg-[GrayText]" />
          </span>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </MenuPrimitive.MenuCheckboxItem>
  )
}

function DropdownMenuRadioGroup(
  props: React.ComponentProps<typeof MenuPrimitive.MenuRadioGroup>
) {
  return <MenuPrimitive.MenuRadioGroup {...props} />
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuRadioItem> & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.MenuRadioItem
      data-inset={inset || undefined}
      className={withBase(cn(menuItemClassName, "pl-7"), className)}
      {...props}
    >
      {/* The radio socket, then your content: plain, or a function of the item state. */}
      {(state) => (
        <>
          <span className="pointer-events-none absolute left-2.5 size-2.5 rounded-full bg-[radial-gradient(circle_at_40%_35%,#7a7677,#3a3838)] shadow-[inset_0_0_0_1px_rgb(0_0_0/70%)] group-data-disabled/menu-item:opacity-45 group-data-disabled/menu-item:saturate-0 forced-colors:border forced-colors:border-[CanvasText] forced-colors:group-data-disabled/menu-item:border-[GrayText] forced-colors:group-data-disabled/menu-item:opacity-100">
            <MenuPrimitive.MenuItemIndicator className="block size-full rounded-full bg-[radial-gradient(circle_at_40%_35%,#fff6c0,#f0d35b_45%,#c08a1a)] shadow-[0_0_4px_rgb(255_210_80/70%)] forced-colors:m-px forced-colors:size-auto forced-colors:bg-[CanvasText] forced-colors:group-data-disabled/menu-item:bg-[GrayText]" />
          </span>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </MenuPrimitive.MenuRadioItem>
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuSeparator>) {
  return (
    <MenuPrimitive.MenuSeparator
      className={withBase("mx-1 my-1 xiv-rule", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn("-ml-1 text-inherit", className)}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  MenuArrow,
}
