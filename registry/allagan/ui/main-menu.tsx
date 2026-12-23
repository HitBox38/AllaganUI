"use client"

import * as React from "react"
import { Toolbar, ToolbarButton } from "@ui-sdk/react/toolbar"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { DropdownMenuTrigger } from "@/registry/allagan/ui/dropdown-menu"

/*
 * The row of round menu buttons at the bottom right of the HUD. The gap is
 * 0.07 of a medallion, as on neon-main-menu-uiguide-01 (56px bezels on a 60px
 * pitch, 4px apart): 3px beside the 38px default.
 */
function MainMenu({
  className,
  "aria-label": ariaLabel = "Main menu",
  ...props
}: React.ComponentProps<typeof Toolbar>) {
  return (
    <Toolbar
      aria-label={ariaLabel}
      className={
        typeof className === "function"
          ? (state) => cn("flex items-center gap-[0.1875rem]", className(state))
          : cn("flex items-center gap-[0.1875rem]", className)
      }
      {...props}
    />
  )
}

/*
 * The buttons are red enamel in a gold bezel, the same in every theme.
 * Keyboard focus is a 2px pale gold band between two dark ones, so it reads
 * on the scene and on the next bezel; in forced colours, a Highlight outline.
 * A disabled one greys its bezel, enamel and emblem one by one: the toolbar
 * still reaches it, and a filter on the button would dull its focus ring.
 */
const mainMenuButtonVariants = cva(
  "group/main-menu-button relative isolate inline-grid shrink-0 place-items-center rounded-full bg-[linear-gradient(160deg,#f6dc8e,#c99a48_38%,#8c5f24_70%,#5c3c14)] shadow-[0_0_0_1px_#140a03,0_2px_3px_rgb(0_0_0/65%)] transition-[filter,box-shadow] duration-100 outline-none select-none before:absolute before:inset-[2.5px] before:-z-10 before:rounded-full before:bg-[radial-gradient(circle_at_30%_22%,#f3b8a8,#d8685a_12%,#b8352a_32%,#8e1c16_58%,#5c0c09_82%,#3e0604)] before:shadow-[0_0_0_1px_#2e0e04,inset_0_-2px_3px_rgb(0_0_0/40%)] after:absolute after:inset-[2.5px] after:-z-[5] after:rounded-full after:bg-[radial-gradient(ellipse_70%_50%_at_38%_20%,rgb(255_235_225/30%),transparent_70%)] hover:brightness-115 focus-visible:shadow-[0_0_0_1px_#1c0f05,0_0_0_3px_#ffe39a,0_0_0_4px_#1c0f05,0_0_8px_3px_rgb(255_205_90/75%)] active:brightness-95 motion-safe:active:translate-y-px motion-reduce:transition-none forced-colors:border forced-colors:border-solid forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid data-open:shadow-[0_0_0_1px_#1c0f05,0_0_7px_2px_rgb(255_205_90/60%)] data-open:brightness-115 forced-colors:data-open:outline-2 forced-colors:data-open:outline-offset-2 forced-colors:data-open:outline-[ButtonText] forced-colors:data-open:outline-dashed data-disabled:pointer-events-none data-disabled:bg-[linear-gradient(160deg,#a3a19b,#77756f_38%,#4b4945_70%,#312f2c)] data-disabled:before:[filter:saturate(0)_brightness(0.6)] data-disabled:after:opacity-50 forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:not-focus-visible:outline-none [&>svg]:size-[70%] [&>svg]:drop-shadow-[0_1px_0_rgb(60_14_4/90%)] data-disabled:[&>svg]:opacity-55 data-disabled:[&>svg]:saturate-0 forced-colors:data-disabled:[&>svg]:opacity-100",
  {
    variants: {
      size: {
        sm: "size-8",
        default: "size-[2.375rem]",
        lg: "size-12",
      },
    },
    defaultVariants: { size: "default" },
  }
)

type MainMenuButtonProps = React.ComponentProps<typeof ToolbarButton> &
  VariantProps<typeof mainMenuButtonVariants>

/*
 * One medallion. It opens the DropdownMenu it sits in, so pair it with a
 * DropdownMenuContent, and give it an aria-label: the game shows no text.
 */
function MainMenuButton({ className, size, ...props }: MainMenuButtonProps) {
  const base = mainMenuButtonVariants({ size })
  return (
    <ToolbarButton
      render={<DropdownMenuTrigger />}
      data-size={size ?? "default"}
      className={
        typeof className === "function"
          ? (state) => cn(base, className(state))
          : cn(base, className)
      }
      {...props}
    />
  )
}

type MainMenuIconName =
  | "character"
  | "duty"
  | "logs"
  | "travel"
  | "party"
  | "social"
  | "system"

/* Gold emblems drawn after the in-game ones, on a 24px grid. */
function emblem(name: MainMenuIconName, dark: string) {
  switch (name) {
    case "character":
      return (
        <>
          <rect x="2.4" y="5.6" width="7.8" height="2.3" rx="0.6" />
          <rect x="2.4" y="9.3" width="7.8" height="2.3" rx="0.6" />
          <rect x="2.4" y="13" width="7.8" height="2.3" rx="0.6" />
          <rect x="2.4" y="16.7" width="6.4" height="2.3" rx="0.6" />
          <circle cx="15.9" cy="8.3" r="2.9" />
          <path d="M11.8 21.2c0-6.3 1.7-9.7 4.1-9.7s4.1 3.4 4.1 9.7z" />
        </>
      )
    case "duty":
      return (
        <>
          <path d="M14.6 2.4c2 0 3.1 1.6 2.4 3.5l-3.4 9.4c-.4 1-1.8.9-1.9-.1l-.6-9.5c-.1-1.9 1.2-3.3 3.5-3.3z" />
          <circle cx="10.7" cy="19.3" r="2.5" />
        </>
      )
    case "logs":
      return (
        <>
          <path d="M1.8 10.2v4.2l9.4 5.2 11-5.8V9.6l-11 5.6z" opacity="0.7" />
          <path d="M1.8 10.2 13 4.4l9.2 5.2-11 5.6z" />
          <path
            d="M3.6 12.4 11.2 16.6 20.6 11.6"
            fill="none"
            stroke={dark}
            strokeWidth="0.7"
            opacity="0.55"
          />
        </>
      )
    case "travel":
      return (
        <>
          <path d="M3.4 3.6h2.8v16.8H3.4z" />
          <path d="M8.2 3.6h12.4v8.6h-2.4V6h-7.6v14.4H8.2z" />
          <path
            d="m11.6 9.6 4.6-2.4m-4.6 6.2 5.2-3m-5.2 6.6 3-1.8"
            fill="none"
            strokeWidth="1.5"
          />
          <circle cx="17.6" cy="17.6" r="4" />
          <path
            d="M17.6 15.6v4m-2-2h4"
            fill="none"
            stroke={dark}
            strokeWidth="1.3"
          />
        </>
      )
    case "party":
      return (
        <>
          <path d="M4.8 2.8h2.6v18.4H4.8z" />
          <path d="M7.4 3.2 19 8.8 7.4 14.4z" />
          <path d="M10.6 16h9.6v2.1h-9.6zm0 3.3h9.6v2.1h-9.6z" />
        </>
      )
    case "social":
      return (
        <>
          <g opacity="0.6">
            <circle cx="16.4" cy="15.8" r="5.4" />
            <path
              d="M14 19.2q2.4-2.2 4.8 0"
              fill="none"
              stroke={dark}
              strokeWidth="1.1"
            />
            <circle cx="14.6" cy="15" r="0.8" fill={dark} />
            <circle cx="18.2" cy="15" r="0.8" fill={dark} />
          </g>
          <circle cx="9.6" cy="9.6" r="6.6" />
          <circle cx="7.4" cy="8.2" r="1" fill={dark} />
          <circle cx="11.8" cy="8.2" r="1" fill={dark} />
          <path
            d="M6.2 10.9q3.4 3.6 6.8 0"
            fill="none"
            stroke={dark}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </>
      )
    case "system":
      return (
        <path
          d="M2.6 6.4 8.6 17.6M8.6 6.4 2.6 17.6M11.8 3v18M14.4 6.4l3.4 11.2 3.4-11.2"
          fill="none"
          strokeWidth="2.3"
        />
      )
  }
}

type MainMenuIconProps = Omit<
  React.ComponentProps<"svg">,
  "name" | "children"
> & {
  name: MainMenuIconName
}

/* The emblem for one of the seven menus, in the game's raised gold. */
function MainMenuIcon({ name, className, ...props }: MainMenuIconProps) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const gold = `main-menu-gold-${id}`
  const dark = "#6b1a0e"
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      data-slot="main-menu-icon"
      data-name={name}
      className={cn("pointer-events-none", className)}
      {...props}
    >
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#fff4c8" />
          <stop offset="0.38" stopColor="#ecc76c" />
          <stop offset="0.72" stopColor="#c08e3a" />
          <stop offset="1" stopColor="#8a5c22" />
        </linearGradient>
      </defs>
      <g fill={`url(#${gold})`} stroke={`url(#${gold})`} strokeWidth="0">
        {emblem(name, dark)}
      </g>
    </svg>
  )
}

export {
  MainMenu,
  MainMenuButton,
  MainMenuIcon,
  mainMenuButtonVariants,
  type MainMenuIconName,
}
