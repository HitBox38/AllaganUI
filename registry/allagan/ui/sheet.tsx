"use client"

import * as React from "react"
import * as SheetPrimitive from "@ui-sdk/react/dialog"
import { cn } from "cn"

import {
  WindowCloseIcon,
  windowCloseClassName,
} from "@/registry/allagan/ui/window"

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

function Sheet(props: React.ComponentProps<typeof SheetPrimitive.Dialog>) {
  return <SheetPrimitive.Dialog {...props} />
}

function SheetTrigger(
  props: React.ComponentProps<typeof SheetPrimitive.DialogTrigger>
) {
  return <SheetPrimitive.DialogTrigger {...props} />
}

function SheetClose(
  props: React.ComponentProps<typeof SheetPrimitive.DialogClose>
) {
  return <SheetPrimitive.DialogClose {...props} />
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogBackdrop>) {
  return (
    <SheetPrimitive.DialogBackdrop
      className={withBase(
        "fixed inset-0 z-50 bg-black/20 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0",
        className
      )}
      {...props}
    />
  )
}

/*
 * FFXIV has no slide-in drawer: the nearest thing is a full window parked
 * against an edge of the screen, like Portraits or the Gear Set List. The sheet
 * is that window, sliding in from its side.
 */
function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogContent> & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
}) {
  return (
    <>
      <SheetOverlay />
      <SheetPrimitive.DialogContent
        data-side={side}
        className={withBase(
          cn(
            "group/sheet-content xiv-window fixed z-50 flex flex-col gap-3 overflow-y-auto overscroll-contain pb-3.5 text-sm transition-[translate,opacity] duration-200 ease-out outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid data-ending-style:opacity-0 data-starting-style:opacity-0",
            "data-[side=bottom]:inset-x-2 data-[side=bottom]:bottom-2 data-[side=bottom]:h-auto data-[side=bottom]:max-h-[calc(100%-1rem)] data-[side=bottom]:data-ending-style:translate-y-10 data-[side=bottom]:data-starting-style:translate-y-10",
            "data-[side=left]:inset-y-2 data-[side=left]:left-2 data-[side=left]:w-3/4 data-[side=left]:data-ending-style:-translate-x-10 data-[side=left]:data-starting-style:-translate-x-10",
            "data-[side=right]:inset-y-2 data-[side=right]:right-2 data-[side=right]:w-3/4 data-[side=right]:data-ending-style:translate-x-10 data-[side=right]:data-starting-style:translate-x-10",
            "data-[side=top]:inset-x-2 data-[side=top]:top-2 data-[side=top]:h-auto data-[side=top]:max-h-[calc(100%-1rem)] data-[side=top]:data-ending-style:-translate-y-10 data-[side=top]:data-starting-style:-translate-y-10",
            "data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm"
          ),
          className
        )}
        {...props}
      >
        {/* Children may be a function of the content state: resolve it, then add the close cross. */}
        {(state) => (
          <>
            {typeof children === "function" ? children(state) : children}
            {showCloseButton && (
              <SheetPrimitive.DialogClose
                aria-label="Close"
                className={cn(
                  windowCloseClassName,
                  "absolute top-1.5 right-2.5",
                  /* A solid ring on keyboard focus, besides the glow. */
                  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ring) focus-visible:outline-solid"
                )}
              >
                <WindowCloseIcon />
              </SheetPrimitive.DialogClose>
            )}
          </>
        )}
      </SheetPrimitive.DialogContent>
    </>
  )
}

/* The title bar: the title over the etched rule, then any description. */
function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        "flex flex-col gap-2 [&>:not([data-slot=dialog-title])]:px-3.5",
        className
      )}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "mt-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-3.5",
        className
      )}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogTitle>) {
  return (
    <SheetPrimitive.DialogTitle
      className={withBase(
        cn(
          "relative truncate px-2.5 pt-2 pr-9 pb-1.5 xiv-title",
          "after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-[linear-gradient(to_bottom,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)]"
        ),
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogDescription>) {
  return (
    <SheetPrimitive.DialogDescription
      className={withBase(
        "text-[0.8125rem] text-xiv-label xiv-outline",
        className
      )}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
}
