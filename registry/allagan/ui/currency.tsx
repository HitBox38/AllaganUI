"use client"

import * as React from "react"
import * as TabsPrimitive from "@ui-sdk/react/tabs"
import { cn } from "cn"

const currencyClassName = "flex min-h-0 flex-col gap-2 font-xiv-body"

/* Empty is null, undefined, a boolean, "" or a list of those; 0 is content. */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) => child !== "")
}

/*
 * The grey of Allagan Tomestones, Total, This Week and Discontinued. On
 * neon-currency-window-uiguide-01 their ink is a neutral #a0a0a0–#a1a1a1:
 * as light as --xiv-text-dim (#a39c8c in Dark) but without its warmth. This
 * starts from text-dim's lightness and takes its hue from --xiv-label:
 * neutral in the dark themes, brown in Light, plum in Clear Pink. (Mix 50/50 in
 * oklab, then double: L from one, a and b from the other.) A further 30% of
 * --xiv-label lifts Light from 4.46:1 to 4.53:1 on its #f7dbb8 floor; in Dark
 * it lands at #a8a8a8.
 */
const currencyLabelClassName =
  "text-[color:color-mix(in_oklab,oklab(from_color-mix(in_oklab,oklab(from_var(--xiv-text-dim)_l_0_0),oklab(from_var(--xiv-label)_0_a_b))_calc(l*2)_calc(a*2)_calc(b*2)),var(--xiv-label)_30%)]"

/* The Currency window's body: category icons over one panel per category. */
function Currency({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Tabs>) {
  return (
    <TabsPrimitive.Tabs
      className={
        typeof className === "function"
          ? (state) => cn(currencyClassName, className(state))
          : cn(currencyClassName, className)
      }
      {...props}
    />
  )
}

function CurrencyCategories({
  className,
  "aria-label": ariaLabel = "Currency categories",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsList>) {
  return (
    <TabsPrimitive.TabsList
      aria-label={ariaLabel}
      className={
        typeof className === "function"
          ? (state) => cn("flex items-center gap-3.5", className(state))
          : cn("flex items-center gap-3.5", className)
      }
      {...props}
    />
  )
}

type CurrencyCategoryProps = React.ComponentProps<
  typeof TabsPrimitive.TabsTab
> & {
  /* The white numeral tucked into the corner that tells similar icons apart. */
  badge?: React.ReactNode
}

const currencyCategoryClassName = cn(
  "group/currency-category relative isolate grid size-[2.875rem] shrink-0 place-items-center overflow-visible rounded-[0.375rem] shadow-[0_0_0_1px_rgb(0_0_0/85%),0_1px_2px_rgb(0_0_0/60%)] outline-none select-none [&_[data-slot=icon-tile]]:rounded-[0.3125rem] [&_[data-slot=icon-tile]>svg]:size-[64%]",
  "hover:brightness-115 focus-visible:outline-2 focus-visible:outline-offset-[0.25rem] focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]",
  "data-[selected]:shadow-[0_0_0_2px_#c3ac68,0_0_0_3px_#2e2108,0_0_6px_2px_rgb(232_200_110/45%)] data-disabled:pointer-events-none data-disabled:data-[selected]:not-focus-visible:shadow-[0_0_0_2px_#7d7455,0_0_0_3px_#2e2108] data-disabled:[&>*]:opacity-45 data-disabled:[&>*]:saturate-0",
  /* Forced colours drop the gold frame: the open category gets a thick Highlight edge instead. */
  "forced-colors:border forced-colors:border-solid forced-colors:border-[ButtonText] forced-colors:data-[selected]:border-[3px] forced-colors:data-[selected]:border-[Highlight] forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:data-[selected]:border-[GrayText] forced-colors:data-disabled:[&>*]:opacity-100"
)

/* A square category icon. The open one sits in a gold frame. A disabled one can still take focus, so its art
   fades rather than the tab, and the focus ring keeps its strength. */
function CurrencyCategory({
  className,
  badge,
  children,
  ...props
}: CurrencyCategoryProps) {
  return (
    <TabsPrimitive.TabsTab
      className={
        typeof className === "function"
          ? (state) => cn(currencyCategoryClassName, className(state))
          : cn(currencyCategoryClassName, className)
      }
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(to_bottom,rgb(255_255_255/20%),transparent_40%,transparent_70%,rgb(0_0_0/25%))] shadow-[inset_0_0_0_1px_rgb(255_255_255/12%)] group-data-[selected]/currency-category:bg-[linear-gradient(to_bottom,rgb(255_240_190/40%),rgb(255_220_120/12%)_50%,rgb(0_0_0/15%))]"
          />
          {hasContent(badge) ? (
            <span className="pointer-events-none absolute right-px bottom-0 font-xiv-numeric text-[1.4375rem] leading-none text-[#f8f6e6] [text-shadow:-1.5px_-1.5px_0_#000,1.5px_-1.5px_0_#000,-1.5px_1.5px_0_#000,1.5px_1.5px_0_#000,0_0_3px_rgb(0_0_0/80%)]">
              {badge}
            </span>
          ) : null}
        </>
      )}
    </TabsPrimitive.TabsTab>
  )
}

const currencyPanelClassName =
  "flex min-h-0 xiv-scrollbar flex-col gap-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]"

function CurrencyPanel({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsPanel>) {
  return (
    <TabsPrimitive.TabsPanel
      className={
        typeof className === "function"
          ? (state) => cn(currencyPanelClassName, className(state))
          : cn(currencyPanelClassName, className)
      }
      {...props}
    />
  )
}

/* The rounded grey bar that names the open category: ❖ Battle. */
function CurrencyHeading({
  className,
  children,
  ...props
}: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="currency-heading"
      className={cn(
        "flex h-[1.875rem] shrink-0 items-center gap-2 rounded-full bg-[linear-gradient(to_right,color-mix(in_oklab,var(--xiv-text)_44%,var(--xiv-window-bottom)),color-mix(in_oklab,var(--xiv-text)_42%,var(--xiv-window-bottom))_45%,color-mix(in_oklab,var(--xiv-text)_30%,var(--xiv-window-bottom)))] px-3 text-[1.4375rem] font-medium text-[color-mix(in_oklab,var(--xiv-frame-shadow),black_35%)] shadow-[inset_0_1px_0_rgb(255_255_255/18%),inset_0_-1px_0_rgb(0_0_0/25%),0_1px_1px_rgb(0_0_0/35%)]",
        className
      )}
      {...props}
    >
      <svg
        viewBox="0 0 12 12"
        aria-hidden="true"
        className="size-[1.125rem] shrink-0 fill-current"
      >
        <path d="M6 0.4 8 2.4 6 4.4 4 2.4zM9.6 4 11.6 6 9.6 8 7.6 6zM6 7.6 8 9.6 6 11.6 4 9.6zM2.4 4 4.4 6 2.4 8 0.4 6z" />
      </svg>
      {children}
    </h3>
  )
}

function CurrencySection({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="currency-section"
      className={cn("flex flex-col px-1 pt-1 pb-1", className)}
      {...props}
    />
  )
}

/* A subgroup name over the etched rule: Allagan Tomestones, Discontinued. */
function CurrencySectionTitle({
  className,
  children,
  ...props
}: React.ComponentProps<"h4">) {
  return (
    <h4
      data-slot="currency-section-title"
      className={cn(
        "flex flex-col gap-0.5 text-[1.3125rem] xiv-outline",
        currencyLabelClassName,
        className
      )}
      {...props}
    >
      {children}
      <span aria-hidden="true" className="xiv-rule" />
    </h4>
  )
}

/* A right-aligned note under the title, like the weekly reset countdown. */
function CurrencySectionNote({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="currency-section-note"
      className={cn(
        "-mt-1 self-end text-[1.3125rem] text-xiv-label xiv-outline",
        className
      )}
      {...props}
    />
  )
}

/* One currency: its icon, then one or more labelled amounts. */
function CurrencyItem({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="currency-item"
      className={cn(
        "grid grid-cols-[3rem_minmax(0,14rem)_minmax(0,1fr)] items-center gap-x-4 py-0.5 pl-5",
        className
      )}
      {...props}
    />
  )
}

function CurrencyItemIcon({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="currency-item-icon"
      className={cn(
        "grid size-12 place-items-center [&_[data-slot=icon-tile]]:rounded-md",
        className
      )}
      {...props}
    />
  )
}

/*
 * A grey label over a cream amount: Total 2,000/2,000. The amount is the
 * reference's warm cream (#ede2c6, --xiv-text-strong in Dark), nudged a tenth
 * toward the message colour so it stands clear of its label in the light
 * themes too.
 */
function CurrencyAmount({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"dl"> & { label: React.ReactNode }) {
  return (
    <dl
      data-slot="currency-amount"
      className={cn("flex flex-col leading-tight xiv-outline", className)}
      {...props}
    >
      <dt
        className={cn(
          "text-[1.3125rem] leading-[1.15]",
          currencyLabelClassName
        )}
      >
        {label}
      </dt>
      <dd className="text-[1.625rem] leading-[1.15] text-[color-mix(in_oklab,var(--xiv-message)_10%,var(--xiv-text-strong))] tabular-nums">
        {children}
      </dd>
    </dl>
  )
}

/* The HUD's gil count: engraved numerals beside a gold coin. */
function CurrencyGil({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const face = `currency-gil-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  return (
    <div
      data-slot="currency-gil"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    >
      <span className="bg-[linear-gradient(to_bottom,#efe6cc,#b7a681_55%,#7d6c4c)] bg-clip-text font-xiv-serif text-2xl leading-none font-bold tracking-wide text-transparent drop-shadow-[0_0_1px_rgb(0_0_0/95%)] [filter:drop-shadow(0_0_1px_rgb(0_0_0))_drop-shadow(0_1px_1px_rgb(0_0_0/80%))]">
        {children}
      </span>
      <span className="sr-only">gil</span>
      <svg
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="size-9 shrink-0 drop-shadow-[0_1px_2px_rgb(0_0_0/70%)]"
      >
        <defs>
          <radialGradient id={face} cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#fff0b0" />
            <stop offset="0.45" stopColor="#d8b25a" />
            <stop offset="1" stopColor="#8a6424" />
          </radialGradient>
        </defs>
        <circle cx="16" cy="16" r="15" fill="#5a3e12" />
        <circle cx="16" cy="16" r="13.6" fill={`url(#${face})`} />
        <circle
          cx="16"
          cy="16"
          r="11.2"
          fill="none"
          stroke="#9a7630"
          strokeWidth="0.9"
          opacity="0.8"
        />
        <path
          d="M17.5 8.5c-2.8.6-4.2 3-3.8 5.6.3 1.6-.6 2.6-1.6 3.4 1.4.3 2 1.4 1.8 2.8-.2 1.4.2 2.6 1.4 3.4"
          fill="none"
          stroke="#8c6a26"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

export {
  Currency,
  CurrencyAmount,
  CurrencyCategories,
  CurrencyCategory,
  CurrencyGil,
  CurrencyHeading,
  CurrencyItem,
  CurrencyItemIcon,
  CurrencyPanel,
  CurrencySection,
  CurrencySectionNote,
  CurrencySectionTitle,
}
