"use client"

import * as React from "react"
import * as DialogPrimitive from "@ui-sdk/react/dialog"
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

type DialogVariant = "default" | "lobby"

const DialogVariantContext = React.createContext<DialogVariant>("default")

function Dialog(props: React.ComponentProps<typeof DialogPrimitive.Dialog>) {
  return <DialogPrimitive.Dialog {...props} />
}

function DialogTrigger(
  props: React.ComponentProps<typeof DialogPrimitive.DialogTrigger>
) {
  return <DialogPrimitive.DialogTrigger {...props} />
}

function DialogClose(
  props: React.ComponentProps<typeof DialogPrimitive.DialogClose>
) {
  return <DialogPrimitive.DialogClose {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.DialogBackdrop>) {
  return (
    <DialogPrimitive.DialogBackdrop
      className={withBase(
        "fixed inset-0 bg-black/30 duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards",
        className
      )}
      {...props}
    />
  )
}

/* The thin white cross the character-select dialogs close with. */
function LobbyCloseIcon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={cn("size-3 drop-shadow-[0_0_2px_#1f9cf0]", className)}
      {...props}
    >
      <path
        d="M2.5 2.5l7 7M9.5 2.5l-7 7"
        stroke="#f4fbff"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

/*
 * In the lobby the focused button is lit as soon as the window opens, also when
 * focus arrives from a pointer press (no :focus-visible), as in the game. It
 * takes the same lit face as a hovered lobby Button: xiv-lobby-lit, a cyan
 * edge round a field dark enough for the pale label.
 */
const dialogVariants = {
  default: "xiv-window",
  lobby:
    "rounded-[0.375rem] border border-[#2c4a70]/70 bg-[linear-gradient(to_bottom,rgb(18_44_70/94%),rgb(10_18_34/92%)_5.5rem,rgb(7_11_22/92%))] text-[#cde9fc] shadow-[0_0_0_1px_rgb(0_0_0/55%),0_10px_30px_rgb(0_0_0/60%)] backdrop-blur-[3px] [&_[data-slot=button]:focus]:border-[#e8f6ff] [&_[data-slot=button]:focus]:xiv-lobby-lit",
} satisfies Record<DialogVariant, string>

/*
 * A window centered over the screen. `default` is the bronze-framed Window of
 * every in-game menu; `lobby` is the translucent navy panel the title and
 * character-select screens use, drawn the same in every theme.
 */
function DialogContent({
  className,
  children,
  showCloseButton = true,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.DialogContent> & {
  showCloseButton?: boolean
  variant?: DialogVariant
}) {
  return (
    <DialogVariantContext.Provider value={variant}>
      <DialogOverlay />
      <DialogPrimitive.DialogContent
        data-variant={variant}
        className={withBase(
          cn(
            "group/dialog-content fixed top-1/2 left-1/2 flex max-h-[calc(100%-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 overflow-y-auto overscroll-contain px-3.5 pb-3.5 text-sm outline-none sm:max-w-md",
            /* The window takes focus itself when it holds nothing focusable: a solid ring inside its frame, cyan on the lobby panel. */
            "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid data-[variant=lobby]:focus-visible:outline-[#7dd0f8]",
            "duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95",
            dialogVariants[variant]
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
              <DialogPrimitive.DialogClose
                aria-label="Close"
                className={cn(
                  windowCloseClassName,
                  "absolute top-1.5 right-2.5 group-data-[variant=lobby]/dialog-content:right-1.5",
                  /* A solid ring on keyboard focus, besides the glow: cyan on the lobby panel. */
                  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ring) focus-visible:outline-solid",
                  "group-data-[variant=lobby]/dialog-content:focus-visible:outline-[#7dd0f8]"
                )}
              >
                {variant === "lobby" ? <LobbyCloseIcon /> : <WindowCloseIcon />}
              </DialogPrimitive.DialogClose>
            )}
          </>
        )}
      </DialogPrimitive.DialogContent>
    </DialogVariantContext.Provider>
  )
}

/* Spans the window: the title sits in the title bar, anything after it in the body. */
function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "-mx-3.5 flex flex-col gap-2.5 [&>:not([data-slot=dialog-title])]:px-3.5",
        className
      )}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  const variant = React.useContext(DialogVariantContext)
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "mt-1 flex flex-wrap items-center justify-center gap-x-6 gap-y-2",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.DialogClose
          render={
            <Button variant={variant === "lobby" ? "lobby" : "default"} />
          }
        >
          Close
        </DialogPrimitive.DialogClose>
      )}
    </div>
  )
}

/* The condensed title and the etched rule under it, like WindowHeader. */
function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.DialogTitle>) {
  return (
    <DialogPrimitive.DialogTitle
      className={withBase(
        cn(
          "relative truncate px-2.5 pt-2 pr-9 pb-1.5 xiv-title",
          "after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-[linear-gradient(to_bottom,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)]",
          /* Lobby: the game's title face is taller and narrower than the stand-in. At 1.125rem the run is as long as the
             reference's (144 against 142px) and a 1.16 vertical stretch brings the caps to its height (16px); they start
             7px under the top edge, in a saturated blue bloom (#1689d9 a pixel out). */
          "group-data-[variant=lobby]/dialog-content:origin-[0_0.25rem] group-data-[variant=lobby]/dialog-content:scale-y-[1.16] group-data-[variant=lobby]/dialog-content:pt-1 group-data-[variant=lobby]/dialog-content:pb-1 group-data-[variant=lobby]/dialog-content:text-[1.125rem] group-data-[variant=lobby]/dialog-content:text-[#e4f4ff] group-data-[variant=lobby]/dialog-content:[-webkit-text-stroke:0.3px_currentColor] group-data-[variant=lobby]/dialog-content:[text-shadow:0_0_1px_#1689d9,0_0_2px_rgb(22_137_217/95%),0_0_5px_rgb(0_120_230/80%)] group-data-[variant=lobby]/dialog-content:after:hidden"
        ),
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.DialogDescription>) {
  return (
    <DialogPrimitive.DialogDescription
      className={withBase(
        cn(
          "text-[0.875rem] leading-snug text-xiv-message xiv-outline",
          "group-data-[variant=lobby]/dialog-content:text-[#d2ebfd] group-data-[variant=lobby]/dialog-content:[text-shadow:0_0_1px_rgb(30_140_220),0_0_3px_rgb(20_125_210/95%),0_0_7px_rgb(10_95_175/80%)]"
        ),
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
}
