import * as React from "react"
import { cn } from "cn"

/*
 * The recessed grey panel FFXIV lists sit in: the action entries of Actions &
 * Traits, item rows and info boxes inside a window.
 */
function Card({
  className,
  size = "default",
  locked = false,
  lockedLabel = "Locked",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "sm"
  /* Not learned or unlocked yet: the icon beside the text dims, as in Actions & Traits. With no icon, or in forced colours, the title gets a padlock. */
  locked?: boolean
  /* What screen readers hear on a locked card. */
  lockedLabel?: string
}) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-locked={locked ? "" : undefined}
      className={cn(
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden xiv-panel py-(--card-spacing) text-sm text-xiv-panel-text [--card-lock:none] [--card-spacing:--spacing(3)] has-data-[slot=card-footer]:pb-0 data-[size=sm]:[--card-spacing:--spacing(1.5)] forced-colors:data-locked:[--card-lock:inline] not-forced-colors:data-locked:[&>:not([data-slot^=card-])]:brightness-[0.72] not-forced-colors:data-locked:[&>:not([data-slot^=card-])]:saturate-[0.3] [&[data-locked]:not(:has(>:not([data-slot^=card-])))]:[--card-lock:inline]",
        className
      )}
      {...props}
    >
      {children}
      {locked && lockedLabel ? (
        <span data-slot="card-locked-label" className="sr-only">
          {lockedLabel}
        </span>
      ) : null}
    </div>
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header grid auto-rows-min items-start gap-0.5 px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "text-[0.9375rem] leading-tight text-xiv-panel-text xiv-outline group-data-[size=sm]/card:text-[0.875rem]",
        className
      )}
      {...props}
    >
      {/* The padlock of a locked card that has no icon to dim, or whose dimming forced colours drop. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 12 14"
        className="mr-1 [display:var(--card-lock,none)] size-[0.8em] align-[-0.05em]"
      >
        <path
          d="M3.5 6.5V4a2.5 2.5 0 0 1 5 0v2.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <rect
          x="1"
          y="6"
          width="10"
          height="7.5"
          rx="1.2"
          fill="currentColor"
        />
      </svg>
      {children}
    </div>
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn(
        "text-[0.875rem] leading-tight text-xiv-panel-text xiv-outline group-data-[size=sm]/card:text-[0.8125rem]",
        className
      )}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

/*
 * The footer under an etched rule. Its faint fill leans toward the theme's
 * outline colour, the side text contrasts against: darker on the dark themes,
 * paler on the light ones, so footer text never reads weaker than the panel's.
 */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center bg-[color-mix(in_oklab,var(--xiv-outline)_14%,transparent)] p-(--card-spacing) shadow-[inset_0_1px_0_var(--xiv-rule-dark),inset_0_2px_0_var(--xiv-rule-light)]",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
}
