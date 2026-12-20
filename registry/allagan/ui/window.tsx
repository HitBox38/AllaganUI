import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cn } from "cn"

function Window({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="window"
      className={cn(
        "xiv-window flex min-w-0 flex-col text-sm motion-safe:animate-[xiv-window-open_110ms_ease-out]",
        className
      )}
      {...props}
    />
  )
}

function WindowHeader({
  className,
  children,
  ...props
}: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="window-header"
      className={cn("flex flex-col gap-0.5 px-2.5 pt-0.5", className)}
      {...props}
    >
      <div className="flex min-h-[1.375rem] items-center gap-2">{children}</div>
      <div aria-hidden="true" className="-mx-0.5 xiv-rule" />
    </header>
  )
}

function WindowTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="window-title"
      className={cn("mr-auto truncate xiv-title", className)}
      {...props}
    />
  )
}

function WindowDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="window-description"
      className={cn("text-[0.8125rem] text-xiv-notice xiv-outline", className)}
      {...props}
    />
  )
}

/* The level and job readout some windows carry at the right of the title bar. */
function WindowMeta({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="window-meta"
      className={cn(
        "flex items-baseline gap-2 text-xiv-text-strong",
        className
      )}
      {...props}
    />
  )
}

function WindowContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="window-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-3 px-3.5 py-3",
        className
      )}
      {...props}
    />
  )
}

function WindowFooter({ className, ...props }: React.ComponentProps<"footer">) {
  return (
    <footer
      data-slot="window-footer"
      className={cn(
        "flex items-center justify-center gap-6 px-3.5 pt-1 pb-3",
        className
      )}
      {...props}
    />
  )
}

/* The ornate bone-ended cross every window closes with. */
/**
 * The window close button. The bronze themes draw a forked metal X, the Clear
 * themes a thin one; --xiv-close-* in the theme picks the shape and metal.
 */
function WindowCloseIcon({ className, ...props }: React.ComponentProps<"svg">) {
  const metal = `${React.useId()}-metal`
  const lobes = (
    <>
      <circle cx="5.6" cy="3.4" r="1.7" />
      <circle cx="3.4" cy="5.6" r="1.7" />
      <circle cx="14.4" cy="3.4" r="1.7" />
      <circle cx="16.6" cy="5.6" r="1.7" />
      <circle cx="5.6" cy="16.6" r="1.7" />
      <circle cx="3.4" cy="14.4" r="1.7" />
      <circle cx="14.4" cy="16.6" r="1.7" />
      <circle cx="16.6" cy="14.4" r="1.7" />
    </>
  )
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      data-slot="window-close-icon"
      className={cn("size-[1.125rem]", className)}
      {...props}
    >
      <defs>
        <linearGradient id={metal} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0"
            style={{ stopColor: "var(--xiv-close-hi, #f1e8b8)" }}
          />
          <stop
            offset="0.45"
            style={{ stopColor: "var(--xiv-close-mid, #c9b98c)" }}
          />
          <stop
            offset="1"
            style={{ stopColor: "var(--xiv-close-lo, #8a6e4e)" }}
          />
        </linearGradient>
      </defs>
      <g style={{ opacity: "var(--xiv-close-forked, 1)" }}>
        <g
          style={{
            fill: "var(--xiv-close-edge, #16120e)",
            stroke: "var(--xiv-close-edge, #16120e)",
          }}
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          {lobes}
          <path d="M5 5 15 15M15 5 5 15" strokeWidth="5" />
        </g>
        <g
          fill={`url(#${metal})`}
          stroke={`url(#${metal})`}
          strokeLinecap="round"
        >
          <g strokeWidth="0.4">{lobes}</g>
          <path d="M5 5 15 15M15 5 5 15" strokeWidth="2.8" />
        </g>
        <circle
          cx="10"
          cy="10"
          r="1.5"
          style={{ fill: "var(--xiv-close-boss, #6b6a68)" }}
        />
        <path
          d="M6.2 5.6 10 8.6 13.8 5.6"
          fill="none"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ stroke: "var(--xiv-close-hi, #f1e8b8)" }}
          opacity="0.9"
        />
      </g>
      <g
        style={{ opacity: "calc(1 - var(--xiv-close-forked, 1))" }}
        fill="none"
        strokeLinecap="round"
      >
        <path
          d="M5.5 5.5 14.5 14.5M14.5 5.5 5.5 14.5"
          strokeWidth="3.4"
          style={{ stroke: "var(--xiv-close-edge, #0b1a3a)" }}
          opacity="0.55"
        />
        <path
          d="M5.5 5.5 14.5 14.5M14.5 5.5 5.5 14.5"
          strokeWidth="1.6"
          style={{ stroke: "var(--xiv-close-hi, #d2d8e4)" }}
        />
      </g>
    </svg>
  )
}

/* Content counts when it draws something, decided once: 0 does; null, undefined, booleans, "" and
   arrays or fragments holding only those don't. Empty content, or a render callback that returns
   it, falls back to the cross, so the button never draws blank. */
function hasContent(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some((child) =>
    React.isValidElement(child) && child.type === React.Fragment
      ? hasContent((child.props as { children?: React.ReactNode }).children)
      : child !== ""
  )
}

function withFallback<State>(
  children: React.ReactNode | ((state: State) => React.ReactNode),
  fallback: React.ReactNode
) {
  if (typeof children === "function") {
    return (state: State) => {
      const content = children(state)
      return hasContent(content) ? content : fallback
    }
  }
  return hasContent(children) ? children : fallback
}

function WindowClose({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      aria-label="Close"
      // The SDK sets data-slot="button" on its parts, so this is the hook to target.
      data-window-close=""
      // The SDK accepts className as a function of the button state; keep both forms.
      className={
        typeof className === "function"
          ? (state) => cn(windowCloseClassName, className(state))
          : cn(windowCloseClassName, className)
      }
      {...props}
    >
      {/* Your own content, plain or a function of the button state, replaces the cross. */}
      {withFallback(children, <WindowCloseIcon />)}
    </ButtonPrimitive>
  )
}

/* Keyboard focus keeps the ring-coloured glow and adds a solid 2px ring (3.4:1 or better against
   the title bar in every theme); in forced colours, where the glow is dropped, a Highlight outline.
   Disabled, the cross fades rather than the button, so a focusable disabled one keeps its ring. */
const windowCloseClassName =
  "-mr-1 inline-grid size-5 shrink-0 place-items-center rounded-sm opacity-90 outline-none transition-[filter,opacity] hover:opacity-100 motion-reduce:transition-none hover:drop-shadow-[0_0_3px_rgb(255_230_160/70%)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ring) focus-visible:outline-solid focus-visible:drop-shadow-[0_0_3px_var(--ring)] motion-safe:active:translate-y-px forced-colors:focus-visible:outline-[Highlight] data-disabled:pointer-events-none data-disabled:text-xiv-disabled-text data-disabled:[&>*]:opacity-35 data-disabled:[&>*]:saturate-0 forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:[&>*]:opacity-100 forced-colors:data-disabled:[&_[data-slot=window-close-icon]_*]:[fill:GrayText]! forced-colors:data-disabled:[&_[data-slot=window-close-icon]_*]:[stroke:GrayText]!"

export {
  Window,
  WindowClose,
  WindowCloseIcon,
  WindowContent,
  WindowDescription,
  WindowFooter,
  WindowHeader,
  WindowMeta,
  WindowTitle,
  windowCloseClassName,
}
