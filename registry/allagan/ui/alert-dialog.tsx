"use client"

import * as React from "react"
import * as AlertDialogPrimitive from "@ui-sdk/react/alert-dialog"
import { cn } from "cn"

import { Button } from "@/registry/allagan/ui/button"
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

function AlertDialog(
  props: React.ComponentProps<typeof AlertDialogPrimitive.AlertDialog>
) {
  return <AlertDialogPrimitive.AlertDialog {...props} />
}

function AlertDialogTrigger(
  props: React.ComponentProps<typeof AlertDialogPrimitive.AlertDialogTrigger>
) {
  return <AlertDialogPrimitive.AlertDialogTrigger {...props} />
}

function AlertDialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.AlertDialogBackdrop>) {
  return (
    <AlertDialogPrimitive.AlertDialogBackdrop
      className={withBase(
        "fixed inset-0 isolate z-50 bg-black/25 duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards",
        className
      )}
      {...props}
    />
  )
}

/*
 * The small confirm window FFXIV asks yes-or-no questions in: no title bar, the
 * question as plain text, a row of pill buttons and the bone cross in the corner.
 */
function AlertDialogContent({
  className,
  children,
  size = "default",
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.AlertDialogContent> & {
  size?: "default" | "sm"
  showCloseButton?: boolean
}) {
  return (
    <>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.AlertDialogContent
        data-size={size}
        className={withBase(
          cn(
            "group/alert-dialog-content xiv-window fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100%-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-1.5 overflow-y-auto overscroll-contain px-[1.4375rem] pt-4 pb-2.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid data-[size=default]:sm:max-w-[23rem] data-[size=sm]:sm:max-w-xs",
            "duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95"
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
              <AlertDialogPrimitive.AlertDialogClose
                aria-label="Close"
                className={cn(
                  windowCloseClassName,
                  "absolute top-1 right-1.5",
                  /* A solid ring on keyboard focus, besides the glow. */
                  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ring) focus-visible:outline-solid"
                )}
              >
                <WindowCloseIcon />
              </AlertDialogPrimitive.AlertDialogClose>
            )}
          </>
        )}
      </AlertDialogPrimitive.AlertDialogContent>
    </>
  )
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "grid grid-cols-1 gap-0 text-left group-data-[size=sm]/alert-dialog-content:text-center has-data-[slot=alert-dialog-media]:grid-cols-[auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-3",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2",
        className
      )}
      {...props}
    />
  )
}

/* An icon beside the question, framed like an item icon. */
function AlertDialogMedia({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn(
        "row-span-2 inline-grid size-10 place-items-center overflow-hidden rounded-[0.3125rem] border border-black/80 shadow-[inset_0_1px_0_rgb(255_255_255/25%),0_1px_2px_rgb(0_0_0/60%)] *:[svg:not([class*='size-'])]:size-6",
        className
      )}
      {...props}
    />
  )
}

const alertTextClassName =
  "xiv-outline text-[0.875rem] leading-[1.4] text-xiv-message group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2"

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.AlertDialogTitle>) {
  return (
    <AlertDialogPrimitive.AlertDialogTitle
      className={withBase(cn(alertTextClassName, "font-normal"), className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.AlertDialogDescription>) {
  return (
    <AlertDialogPrimitive.AlertDialogDescription
      className={withBase(alertTextClassName, className)}
      {...props}
    />
  )
}

/*
 * The agreeing answer: a pill Button with every Button prop, as in stock shadcn.
 * It doesn't close the window by itself, so a caller can validate or save first.
 * To close on press, render it inside a Close:
 * <AlertDialogPrimitive.AlertDialogClose value="confirm" render={<AlertDialogAction />}>.
 */
function AlertDialogAction({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="alert-dialog-action"
      className={withBase("h-5 min-w-[5.5rem]", className)}
      {...props}
    />
  )
}

function AlertDialogCancel({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.AlertDialogClose> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <AlertDialogPrimitive.AlertDialogClose
      className={withBase("h-5 min-w-[5.5rem]", className)}
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogTitle,
  AlertDialogTrigger,
}
