"use client"

import * as React from "react"
import { cn } from "cn"

import { Gauge } from "@/registry/allagan/ui/gauge"

/* Name colors by who the character is. Nameplates don't follow the UI theme. */
const NAMEPLATE_KINDS = {
  player: { fill: "#e2f8fb", outline: "#1f3b52" },
  enemy: { fill: "#f3eca4", outline: "#2e2a0c" },
  engaged: { fill: "#fbb8b9", outline: "#6e130e" },
  claimed: { fill: "#e8b4ff", outline: "#4a1466" },
} as const

type NameplateKind = keyof typeof NAMEPLATE_KINDS

/* Empty is null, undefined, a boolean, "" or a list of those; 0 is content. */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) => child !== "")
}

type NameplateProps = React.ComponentProps<"div"> & {
  kind?: NameplateKind
}

/* The name floating over a character or enemy, with its HP bar once in combat. */
function Nameplate({
  className,
  kind: kindProp = "enemy",
  style,
  ...props
}: NameplateProps) {
  /* An unknown kind (from untyped callers) is drawn as an enemy. */
  const kind: NameplateKind = Object.hasOwn(NAMEPLATE_KINDS, kindProp)
    ? kindProp
    : "enemy"
  const colors = NAMEPLATE_KINDS[kind]
  return (
    <div
      data-slot="nameplate"
      data-kind={kind}
      className={cn(
        "group/nameplate inline-flex flex-col items-center font-xiv-body text-[1.375rem] leading-none font-semibold whitespace-nowrap text-(--np-fill) select-none [--np-shadow:-1.5px_0_0_var(--np-outline),1.5px_0_0_var(--np-outline),0_-1.5px_0_var(--np-outline),0_1.5px_0_var(--np-outline),-1px_-1px_0_var(--np-outline),1px_1px_0_var(--np-outline),1px_-1px_0_var(--np-outline),-1px_1px_0_var(--np-outline),0_0_2px_var(--np-outline)]",
        className
      )}
      style={
        {
          "--np-fill": colors.fill,
          "--np-outline": colors.outline,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

/* The line holding the icon, level, name and target marker. */
function NameplateRow({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="nameplate-row"
      className={cn(
        "inline-flex items-center gap-1 [text-shadow:var(--np-shadow)]",
        className
      )}
      {...props}
    />
  )
}

/*
 * The icon before the name: the glowing two-lobed enemy mark, or the new
 * adventurer's sprout. The sprout is a status, so it is named ("New
 * Adventurer"; override with aria-label); the enemy mark is decoration.
 */
function NameplateIcon({
  className,
  icon = "enemy",
  "aria-label": ariaLabel,
  ...props
}: Omit<React.ComponentProps<"svg">, "children"> & {
  icon?: "enemy" | "sprout"
}) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const name = ariaLabel ?? (icon === "sprout" ? "New Adventurer" : undefined)
  return (
    <svg
      viewBox="0 0 20 20"
      preserveAspectRatio="none"
      role={name ? "img" : undefined}
      aria-label={name || undefined}
      aria-hidden={name ? undefined : true}
      data-slot="nameplate-icon"
      data-icon={icon}
      className={cn(
        "h-[0.98em] w-[0.72em] shrink-0 drop-shadow-[0_0_1px_rgb(0_40_60/80%)]",
        className
      )}
      {...props}
    >
      {icon === "enemy" ? (
        <>
          <defs>
            <radialGradient id={`${id}-face`} cx="0.5" cy="0.45" r="0.6">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.32" stopColor="#f2fffb" />
              <stop offset="0.62" stopColor="#8ff2da" />
              <stop offset="1" stopColor="#38c4bc" />
            </radialGradient>
          </defs>
          <path
            d="M10 1.2c4.4 0 7.4 2.6 7.4 6 0 1.6-1 2.6-1.8 3.4 1 .8 1.4 2 1.4 3.4 0 3-3 4.8-7 4.8s-7-1.8-7-4.8c0-1.4.4-2.6 1.4-3.4-.8-.8-1.8-1.8-1.8-3.4 0-3.4 3-6 7.4-6z"
            fill={`url(#${id}-face)`}
            stroke="#176a86"
            strokeWidth="1.3"
          />
          <path
            d="M2.6 9.4 6.6 10.6 2.6 11.8zM17.4 9.4 13.4 10.6 17.4 11.8z"
            fill="#1f6fd0"
          />
        </>
      ) : (
        <>
          <path
            d="M10 18.6V9.4"
            stroke="#4e9a1c"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M9.4 9.8C8.6 5.6 5.2 4 1.2 4.8 1.6 8.6 4.6 10.8 9.4 9.8z"
            fill="#8bd23e"
            stroke="#3a7a14"
            strokeWidth="0.9"
          />
          <path
            d="M10.6 9.8C11.4 5.6 14.8 4 18.8 4.8 18.4 8.6 15.4 10.8 10.6 9.8z"
            fill="#8bd23e"
            stroke="#3a7a14"
            strokeWidth="0.9"
          />
        </>
      )}
    </svg>
  )
}

/* Lv, then the level in a heavier wide face. Renders nothing without a level. */
function NameplateLevel({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  if (!hasContent(children)) return null
  return (
    <span
      data-slot="nameplate-level"
      className={cn("mr-1 tracking-tight", className)}
      {...props}
    >
      Lv<span className="font-xiv-wide text-[0.82em]">{children}</span>
    </span>
  )
}

function NameplateName({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="nameplate-name" className={className} {...props} />
}

/* A title or free company tag, set in «guillemets». Renders nothing when empty. */
function NameplateTitle({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  if (!hasContent(children)) return null
  return (
    <span
      data-slot="nameplate-title"
      className={cn("text-[0.8em] [text-shadow:var(--np-shadow)]", className)}
      {...props}
    >
      «{children}»
    </span>
  )
}

/* The boxed target letter on an engaged enemy: A, B, C. Renders nothing without a letter. */
function NameplateMarker({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  if (!hasContent(children)) return null
  return (
    <span
      data-slot="nameplate-marker"
      className={cn(
        "-ml-0.5 inline-grid h-[1.05em] min-w-[1.05em] place-items-center rounded-[0.12em] bg-[linear-gradient(to_bottom,#ffd2d3,#f19c9e)] px-[0.1em] text-[0.95em] text-[#8e1d19] shadow-[0_0_0_1.5px_#7a1712,0_1px_2px_rgb(0_0_0/60%)] [text-shadow:none]",
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}

const nameplateHealthClassName = "mt-1 w-[calc(100%-2.4em)] translate-x-[0.4em]"

/* The HP bar under an engaged enemy's name. */
function NameplateHealth({
  className,
  trackClassName,
  indicatorClassName,
  "aria-label": ariaLabel = "HP",
  ...props
}: Omit<React.ComponentProps<typeof Gauge>, "tone" | "variant">) {
  return (
    <Gauge
      tone="enemy"
      variant="line"
      aria-label={ariaLabel}
      className={
        typeof className === "function"
          ? (state) => cn(nameplateHealthClassName, className(state))
          : cn(nameplateHealthClassName, className)
      }
      trackClassName={cn(
        "h-[0.42em] rounded-[1px] bg-[#4a1a1b] shadow-[0_0_0_1.5px_#6e0a0a,0_0_0_2.5px_rgb(0_0_0/35%)]",
        trackClassName
      )}
      indicatorClassName={cn(
        "rounded-none bg-[linear-gradient(to_bottom,#ffd6d7,#fdbabc_55%,#f4a6a8)]",
        indicatorClassName
      )}
      {...props}
    />
  )
}

export {
  NAMEPLATE_KINDS,
  Nameplate,
  NameplateHealth,
  NameplateIcon,
  NameplateLevel,
  NameplateMarker,
  NameplateName,
  NameplateRow,
  NameplateTitle,
  type NameplateKind,
}
