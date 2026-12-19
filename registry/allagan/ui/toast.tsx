"use client"

import * as React from "react"
import * as ToastPrimitive from "@ui-sdk/react/toast"
import { cn } from "cn"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@/registry/allagan/ui/button"

const toast = ToastPrimitive.toast
const createToaster = ToastPrimitive.createToaster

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
 * FFXIV announces events in a dark pill across the upper middle of the screen,
 * like "You sense a level 50 unspoiled rocky outcrop to the southwest." Newer
 * notices push the older ones down; they're drawn the same in every theme.
 * So are their focus rings: a solid ring in the notice's cream ink, always on
 * something dark: inside the pill, on the close button's shadow, or on the
 * region's own dark rim, so it reads on any page. The close button hangs off
 * the pill's right end, so the region leaves it 1.5rem of room on that side.
 */
function ToastRegion({
  className,
  side = "top",
  align = "center",
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastRegion>) {
  return (
    <ToastPrimitive.ToastRegion
      side={side}
      align={align}
      className={withBase(
        cn(
          "group/toast-region pointer-events-none fixed z-50 m-0 h-(--toast-front-height) w-[min(42rem,calc(100%-4rem))] overflow-visible border-0 bg-transparent p-0 outline-none focus-visible:shadow-[0_0_0_5px_rgb(18_13_10/85%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0e2c5] focus-visible:outline-solid data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*0.375rem)]",
          "data-[align=center]:left-1/2 data-[align=center]:-translate-x-1/2 data-[align=end]:right-10 data-[align=start]:left-4 data-[side=bottom]:bottom-[18vh] data-[side=top]:top-[12vh]"
        ),
        className
      )}
      {...props}
    />
  )
}

function Toast({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.Toast>) {
  return (
    <ToastPrimitive.Toast
      className={withBase(
        cn(
          "group/toast pointer-events-auto absolute inset-x-0 z-[calc(100-var(--toast-index))] mx-auto h-(--toast-height) w-fit max-w-full rounded-[0.75rem] outline-none select-none group-data-[align=end]/toast-region:mr-0 group-data-[align=start]/toast-region:ml-0 group-data-[side=bottom]/toast-region:bottom-0 group-data-[side=top]/toast-region:top-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#f0e2c5] focus-visible:outline-solid",
          "[translate:var(--toast-swipe-x,0px)_calc(var(--y)+var(--toast-swipe-y,0px))] [scale:calc(1-var(--toast-index)*0.04)] [--y:calc(var(--toast-index)*0.375rem)] group-data-[side=bottom]/toast-region:[--y:calc(var(--toast-index)*-0.375rem)]",
          /* A notice fades in and out where it sits; older ones step down the stack on the same quick beat. */
          "transition-[translate,scale,opacity,height] duration-150 ease-out motion-reduce:transition-none",
          "not-data-front:not-data-expanded:h-(--toast-front-height)",
          "data-expanded:[scale:1] data-expanded:[--y:calc(var(--toast-offset)+var(--toast-index)*0.375rem)] group-data-[side=bottom]/toast-region:data-expanded:[--y:calc(-1*(var(--toast-offset)+var(--toast-index)*0.375rem))]",
          "data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:transition-none"
        ),
        className
      )}
      {...props}
    />
  )
}

/* The dark pill with soft, rounded ends the notice text sits in: about 90% opaque behind the text (#19130f over #503d30 ground in the reference). */
function ToastContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="toast-content"
      className={cn(
        "relative flex h-full items-center gap-2.5 rounded-[0.75rem] bg-[rgb(18_13_10/90%)] px-3.5 py-0 shadow-[0_0_6px_3px_rgb(18_13_10/55%)] transition-opacity duration-150 group-not-data-front/toast:opacity-0 group-data-expanded/toast:opacity-100 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

/* Cream type with the warm glow FFXIV gives screen text; other types change the glow. */
const toastTextTone =
  "text-[#f0e2c5] [text-shadow:0_0_1px_#2a1802,0_0_3px_#b07a14] group-data-[type=error]/toast:text-[#ffd6cf] group-data-[type=error]/toast:[text-shadow:0_0_1px_#2a0402,0_0_3px_#d0281a] group-data-[type=success]/toast:text-[#ecf9df] group-data-[type=success]/toast:[text-shadow:0_0_1px_#0a1a02,0_0_3px_#4f9a1c] group-data-[type=info]/toast:text-[#e4f6ff] group-data-[type=info]/toast:[text-shadow:0_0_1px_#02101a,0_0_3px_#1f8fe0]"

function ToastTitle({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastTitle>) {
  return (
    <ToastPrimitive.ToastTitle
      className={withBase(
        cn(
          /* One line, as in game; on a screen too narrow for it the notice wraps, balanced, rather than running off both edges. */
          "text-center text-[1.0625rem] leading-6 tracking-[0.01em] text-balance",
          toastTextTone
        ),
        className
      )}
      {...props}
    />
  )
}

function ToastDescription({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastDescription>) {
  return (
    <ToastPrimitive.ToastDescription
      className={withBase(
        cn("text-[0.8125rem] leading-4 empty:hidden", toastTextTone),
        className
      )}
      {...props}
    />
  )
}

function ToastAction({
  className,
  render = <Button size="sm" />,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastAction>) {
  return (
    <ToastPrimitive.ToastAction
      render={render}
      className={withBase("shrink-0", className)}
      {...props}
    />
  )
}

/*
 * Whether children are empty, decided once: null, undefined, a boolean, "" and
 * lists of only those are empty; 0 is content.
 */
function isEmpty(node: React.ReactNode): boolean {
  if (node == null || typeof node === "boolean" || node === "") return true
  if (Array.isArray(node)) return node.every(isEmpty)
  return false
}

type ToastCloseChildren = React.ComponentProps<
  typeof ToastPrimitive.ToastClose
>["children"]

/* The caller's children when they have content, the cross otherwise; a render function is called first. */
function withCross(children: ToastCloseChildren): ToastCloseChildren {
  const cross = <XIcon aria-hidden="true" />
  if (typeof children === "function") {
    return function renderToastCloseChildren(state) {
      const content = children(state)
      return isEmpty(content) ? cross : content
    }
  }
  return isEmpty(children) ? cross : children
}

/* Notices have no close button in game; this one stays hidden until hovered or focused. Disabled, its cross
   fades rather than the button, so it stays hidden at rest and its focus ring keeps full strength. */
function ToastClose({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastClose>) {
  return (
    <ToastPrimitive.ToastClose
      aria-label="Close notice"
      className={withBase(
        "absolute top-1/2 -right-6 grid size-5 -translate-y-1/2 place-items-center rounded-full text-[#f0e2c5] opacity-0 drop-shadow-[0_0_2px_#000] transition-opacity outline-none group-hover/toast:opacity-100 focus-visible:bg-[rgb(18_13_10/90%)] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[#f0e2c5] focus-visible:outline-solid motion-reduce:transition-none data-disabled:pointer-events-none data-disabled:text-[#f0e2c5]/40 forced-colors:data-disabled:text-[GrayText] [&_svg]:size-3.5",
        className
      )}
      {...props}
    >
      {withCross(children)}
    </ToastPrimitive.ToastClose>
  )
}

/* A Map, so a custom type such as "__proto__" or "toString" finds no inherited entry: unknown types get no icon. */
const TOAST_ICONS = new Map<string, React.ReactElement>([
  [
    "success",
    <CircleCheckIcon
      key="success"
      aria-hidden="true"
      className="text-[#a8e27a]"
    />,
  ],
  [
    "info",
    <InfoIcon key="info" aria-hidden="true" className="text-[#7fc8f5]" />,
  ],
  [
    "warning",
    <TriangleAlertIcon
      key="warning"
      aria-hidden="true"
      className="text-[#ffd24a]"
    />,
  ],
  [
    "error",
    /* The pill is the same dark plate in every theme, so the icon keeps Dark's error red rather than a theme token (Light's #c0201a is 3:1 on it). */
    <OctagonXIcon key="error" aria-hidden="true" className="text-[#ff5c5c]" />,
  ],
  [
    "loading",
    <Loader2Icon
      key="loading"
      aria-hidden="true"
      className="animate-spin text-[#f0e2c5] motion-reduce:[animation-duration:2.4s]"
    />,
  ],
])

function ToastIcon({ type }: { type: string | undefined }) {
  const icon = type == null ? undefined : TOAST_ICONS.get(type)
  if (!icon) return null
  return (
    <span
      data-slot="toast-icon"
      className="shrink-0 drop-shadow-[0_1px_1px_#000] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
    >
      {icon}
    </span>
  )
}

function Toaster({
  children,
  ...props
}: Omit<React.ComponentProps<typeof ToastPrimitive.ToastRegion>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <>
      {children}
      <ToastRegion {...props}>
        {(toastItem) => (
          <Toast>
            <ToastContent>
              <ToastIcon type={toastItem.type} />
              <div className="flex min-w-0 flex-col items-center">
                <ToastTitle />
                <ToastDescription />
              </div>
              <ToastAction />
              <ToastClose />
            </ToastContent>
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster,
  toast,
}
