"use client"

import * as React from "react"
import {
  AvatarFallback as AvatarFallbackPrimitive,
  AvatarImage as AvatarImagePrimitive,
  Avatar as AvatarRoot,
} from "@ui-sdk/react/avatar"
import { cva } from "class-variance-authority"
import { cn } from "cn"

/*
 * UI SDK parts take className as a string or as a function of their state
 * (the image's loadingStatus here). Resolve the function inside the part,
 * with this part's own classes merged in.
 */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

const avatarVariants = cva(
  "group/avatar relative isolate flex shrink-0 bg-black shadow-[0_0_0_1px_rgb(0_0_0/75%),0_1px_3px_rgb(0_0_0/55%)] select-none after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--xiv-frame-hi)_70%,transparent),inset_0_1px_0_1px_rgb(255_255_255/10%)] forced-colors:data-offline:text-[GrayText] forced-colors:data-offline:after:border-2 forced-colors:data-offline:after:border-dashed forced-colors:data-offline:after:border-[GrayText] data-offline:[&>:not([data-slot=avatar-badge])]:brightness-[0.6] data-offline:[&>:not([data-slot=avatar-badge])]:grayscale forced-colors:data-offline:[&>:not([data-slot=avatar-badge])]:filter-none",
  {
    variants: {
      shape: {
        square: "rounded-[0.3125rem]",
        round: "rounded-full",
        portrait:
          "@container aspect-[3/5] rounded-[0.125rem] [--avatar-badge-inset:4%] [--avatar-badge-size:18cqw]",
      },
      size: { sm: "", default: "", lg: "" },
    },
    compoundVariants: [
      {
        shape: ["square", "round"],
        size: "sm",
        className: "size-6 [--avatar-badge-size:0.625rem]",
      },
      {
        shape: ["square", "round"],
        size: "default",
        className: "size-8 [--avatar-badge-size:0.875rem]",
      },
      {
        shape: ["square", "round"],
        size: "lg",
        className: "size-10 [--avatar-badge-size:1rem]",
      },
      { shape: "portrait", size: "sm", className: "w-10" },
      { shape: "portrait", size: "default", className: "w-16" },
      { shape: "portrait", size: "lg", className: "w-24" },
    ],
    defaultVariants: { shape: "square", size: "default" },
  }
)

/*
 * A character picture in a thin dark frame. "portrait" is the tall card the
 * Portraits feature renders for adventurer plates, party lists and Doman
 * Mahjong; "square" and "round" are thumbnails sized like shadcn's avatar.
 */
function Avatar({
  className,
  size = "default",
  shape = "square",
  offline = false,
  offlineLabel = "Offline",
  children,
  ...props
}: React.ComponentProps<typeof AvatarRoot> & {
  size?: "default" | "sm" | "lg"
  shape?: "square" | "round" | "portrait"
  /* Logged out: the picture turns grey and dim, and any badge keeps its colour. */
  offline?: boolean
  /* What screen readers hear on an offline avatar. */
  offlineLabel?: string
}) {
  return (
    <AvatarRoot
      data-size={size}
      data-shape={shape}
      data-offline={offline ? "" : undefined}
      className={withBase(avatarVariants({ shape, size }), className)}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          {offline && offlineLabel ? (
            <span className="sr-only">, {offlineLabel}</span>
          ) : null}
        </>
      )}
    </AvatarRoot>
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarImagePrimitive>) {
  return (
    <AvatarImagePrimitive
      className={withBase(
        "size-full rounded-[inherit] object-cover",
        className
      )}
      {...props}
    />
  )
}

/* Initials on the theme's sunken well, lettered in the colour the theme pairs with it. */
function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarFallbackPrimitive>) {
  return (
    <AvatarFallbackPrimitive
      className={withBase(
        "flex size-full items-center justify-center overflow-hidden rounded-[inherit] bg-[linear-gradient(to_bottom,var(--xiv-inset-from),var(--xiv-inset-to))] font-xiv-title text-sm text-xiv-message xiv-outline group-data-[size=lg]/avatar:text-base group-data-[size=sm]/avatar:text-xs forced-colors:group-data-offline/avatar:text-[GrayText]",
        className
      )}
      {...props}
    />
  )
}

/* A marker pinned to the bottom right corner, like the sprout new adventurers carry. */
function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-(--avatar-badge-inset,0) bottom-(--avatar-badge-inset,0) z-20 inline-flex items-center justify-center select-none [&>svg]:size-(--avatar-badge-size) [&>svg]:drop-shadow-[0_1px_1px_rgb(0_0_0/85%)]",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn("group/avatar-group flex -space-x-1.5", className)}
      {...props}
    />
  )
}

/*
 * The count well, as Badge's outline variant draws it: on the dark themes the
 * inset shaded down (#434343 to #323232 in Dark), fading out over the pale
 * themes' own inset gradient, and the lettering taken darker where it sits
 * on a pale well. A token's lightness says which kind of theme it belongs to.
 */
const PALE_WELL = "clamp(0, (l - 0.62) * 10, 1)"
const countWell = (by: number) =>
  `oklch(from var(--xiv-inset) calc(l * ${by}) calc(c * ${by}) h / calc(1 - ${PALE_WELL}))`
const COUNT_WELL = {
  "--count-well": `linear-gradient(to bottom, ${countWell(0.93)}, ${countWell(0.74)})`,
  "--count-text":
    "oklch(from var(--xiv-text) calc(l - clamp(0, (0.6 - l) * 10, 1) * 0.15) c h)",
} as React.CSSProperties

function AvatarGroupCount({
  className,
  style,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      style={{ ...COUNT_WELL, ...style }}
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-[0.3125rem] bg-[image:var(--count-well),linear-gradient(to_bottom,var(--xiv-inset-from),var(--xiv-inset-to))] font-xiv-body text-xs text-(--count-text) tabular-nums shadow-[0_0_0_1px_rgb(0_0_0/75%),inset_0_1px_1px_rgb(0_0_0/45%)] xiv-outline group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 forced-colors:border forced-colors:border-[CanvasText] [&>svg]:size-4",
        className
      )}
      {...props}
    />
  )
}

export {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
}
