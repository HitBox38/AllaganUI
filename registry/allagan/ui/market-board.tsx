"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { Input as InputPrimitive } from "@ui-sdk/react/input"
import * as ListboxPrimitive from "@ui-sdk/react/listbox"
import {
  Toggle as TogglePrimitive,
  ToggleGroup as ToggleGroupPrimitive,
} from "@ui-sdk/react/toggle"
import { cn } from "cn"

/* The gil sign after every price is item-tooltip's, so prices read the same in every window. */
import { GilIcon } from "@/registry/allagan/ui/item-tooltip"
import {
  Window,
  WindowClose,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* UI SDK parts take className as a string or as a function of their state: keep both. */
function partClass<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
) {
  return typeof className === "function"
    ? (state: State) => cn(base, className(state))
    : cn(base, className)
}

/*
 * Whether a value draws anything. null, undefined, true, false, "" and arrays holding only those draw
 * nothing; the number 0 does. Every occupied-or-empty decision in this file is made through this, once per
 * value, after any render callback has run.
 */
function hasContent(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some((child) => child !== "")
}

/*
 * A market board window: Item Search, Search Results or History. `actions` sits at the right of the
 * title bar; `onClose` wires the close button, and without it the window has none. The window keeps
 * its size, as game windows do: on a narrow screen its container scrolls instead of squeezing it. The
 * title takes programmatic focus (`[data-window-heading]`), so code that opens a window wider than the
 * screen can move focus to its leading edge.
 */
function MarketBoard({
  className,
  title,
  actions,
  onClose,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Window>, "title"> & {
  title: React.ReactNode
  actions?: React.ReactNode
  onClose?: () => void
}) {
  return (
    <Window
      data-slot="market-board"
      className={cn("w-[55rem] shrink-0", className)}
      {...props}
    >
      <WindowHeader>
        <WindowTitle
          tabIndex={-1}
          data-window-heading=""
          className="outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"
        >
          {title}
        </WindowTitle>
        {actions}
        {onClose ? <WindowClose onClick={onClose} /> : null}
      </WindowHeader>
      {children}
    </Window>
  )
}

/* The bust struck on the coin, facing left: crown, back of the head, nape, shoulders, chest, chin, lips, nose and brow. The same coin as duty-finder-demo's. */
const COIN_BUST =
  "M12.6 5.3c2.9-.3 5.6.8 7.2 3 1 1.5 1.2 3.4.6 5.1-.4 1.1-1.2 1.9-1.6 2.9-.3.8 0 1.6.7 2.2 1.4 1 3.1 1.6 4.4 2.6L22 23.6c-2.4 1.4-5.2 2-8 1.9-1.9-.1-3.7-.5-5.4-1.3l.7-1.6c1-.4 1.9-1 2.4-2-.5-.6-.6-1.4-.4-2.1-.6-.1-1.2-.5-1.3-1.1-.1-.5.2-.9.1-1.4-.4-.3-1-.4-1.2-1-.2-.5.2-1 .5-1.5.4-.6.3-1.4.4-2.1.3-2.2 2.2-4.1 4.5-4.3Z"
/* Its face edge, from the crown down the brow, nose, lips and chin to the throat: the lit ridge. */
const COIN_PROFILE =
  "M12.6 5.3c-2.3.2-4.2 2.1-4.5 4.3-.1.7 0 1.5-.4 2.1-.3.5-.7 1-.5 1.5.2.6.8.7 1.2 1 .1.5-.2.9-.1 1.4.1.6.7 1 1.3 1.1-.2.7-.1 1.5.4 2.1-.5 1-1.4 1.6-2.4 2"

/*
 * Your gil beside the title: the amount, then the gil coin. The coin is the one the Duty Finder draws for
 * its gil reward: a gold face with a dark rim, a raised inner ring and a profile struck in relief, lit from
 * the top left. In neon-market-board-listings-uiguide-02 the coin is 30px across beside 11px digits.
 */
function MarketBoardGil({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  const face = React.useId()
  return (
    <span
      data-slot="market-board-gil"
      className={cn(
        "flex items-center gap-1 text-[1rem] text-xiv-text tabular-nums xiv-outline",
        className
      )}
      {...props}
    >
      {children}
      <svg
        viewBox="0 0 28 28"
        role="img"
        aria-label="gil"
        className="-my-1 size-[1.875rem] shrink-0 drop-shadow-[0_1px_1px_rgb(0_0_0/55%)]"
      >
        <defs>
          <radialGradient id={face} cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#d6bb74" />
            <stop offset="0.5" stopColor="#a2854a" />
            <stop offset="1" stopColor="#6a5126" />
          </radialGradient>
          <linearGradient id={`${face}-bust`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c9ad6a" />
            <stop offset="1" stopColor="#8a6e3a" />
          </linearGradient>
          <clipPath id={`${face}-field`}>
            <circle cx="14" cy="14" r="10.3" />
          </clipPath>
        </defs>
        <circle cx="14" cy="14" r="13.3" fill="#2a1e0c" />
        <circle cx="14" cy="14" r="12.3" fill={`url(#${face})`} />
        {/* The struck bust, inside the ring: its shadow, the raised bust, then the lit ridge of its profile. */}
        <g clipPath={`url(#${face}-field)`}>
          <path d={COIN_BUST} fill="#5c451e" transform="translate(0.7 0.5)" />
          <path d={COIN_BUST} fill={`url(#${face}-bust)`} />
          <path
            d={COIN_PROFILE}
            fill="none"
            stroke="#f0dc9c"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        {/* The raised ring: a lit edge outside, a shaded one inside. */}
        <circle
          cx="14"
          cy="14"
          r="11.3"
          fill="none"
          stroke="#ead48e"
          strokeWidth="0.8"
          opacity="0.7"
        />
        <circle
          cx="14"
          cy="14"
          r="10.3"
          fill="none"
          stroke="#5c451e"
          strokeWidth="0.9"
        />
      </svg>
    </span>
  )
}

function MarketBoardContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="market-board-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-2 px-3 pt-2 pb-2",
        className
      )}
      {...props}
    />
  )
}

/* The item the listings are for: its icon and name. */
function MarketBoardItemHeader({
  className,
  icon,
  children,
  ...props
}: React.ComponentProps<"div"> & { icon?: React.ReactNode }) {
  return (
    <div
      data-slot="market-board-item-header"
      className={cn("flex items-center gap-1 px-1", className)}
      {...props}
    >
      {hasContent(icon) ? (
        <ItemIcon className="size-11">{icon}</ItemIcon>
      ) : null}
      <h3 className="text-[1rem] font-normal text-xiv-message xiv-outline">
        {children}
      </h3>
    </div>
  )
}

function ItemIcon({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "relative isolate inline-grid size-8 shrink-0 place-items-center overflow-hidden rounded-[0.35rem] border border-black/85 bg-[#1b1b1b] shadow-[0_1px_2px_rgb(0_0_0/70%)] [&>img]:size-full [&>img]:object-cover",
        className
      )}
    >
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(to_bottom,rgb(255_255_255/30%),transparent_38%,transparent_70%,rgb(0_0_0/30%))] shadow-[inset_0_0_0_1px_rgb(255_255_255/18%)]"
      />
    </span>
  )
}

function MarketBoardTable({
  className,
  ...props
}: React.ComponentProps<"table">) {
  return (
    <table
      data-slot="market-board-table"
      className={cn(
        "w-full border-separate border-spacing-0 text-[0.9375rem]",
        className
      )}
      {...props}
    />
  )
}

/* A centred heading over a table, such as History's "Recent Transactions". */
function MarketBoardTableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="market-board-table-caption"
      className={cn(
        "pb-1.5 text-center text-[1rem] leading-6 tracking-[0.02em] text-xiv-label xiv-outline",
        className
      )}
      {...props}
    />
  )
}

/* The column captions in grey over an etched rule. */
function MarketBoardTableHeader({
  className,
  ...props
}: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="market-board-table-header"
      className={cn(
        "[&_th]:border-b [&_th]:border-b-(--xiv-rule-dark) [&_th]:shadow-[0_1px_0_var(--xiv-rule-light)]",
        className
      )}
      {...props}
    />
  )
}

function MarketBoardTableBody({
  className,
  ...props
}: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="market-board-table-body"
      className={cn("[&_tr:first-child>td]:pt-1.5", className)}
      {...props}
    />
  )
}

/* A listing. `selected` keeps the warm band the row under the pointer gets, and reads out as the current row. */
function MarketBoardTableRow({
  className,
  selected = false,
  ...props
}: React.ComponentProps<"tr"> & { selected?: boolean }) {
  return (
    <tr
      data-slot="market-board-table-row"
      data-selected={selected ? "" : undefined}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "data-[selected]:bg-[linear-gradient(to_right,transparent,var(--xiv-select)_15%,var(--xiv-select)_85%,transparent)] forced-colors:data-[selected]:bg-[Highlight] forced-colors:data-[selected]:bg-none forced-colors:data-[selected]:text-[HighlightText] forced-colors:data-[selected]:forced-color-adjust-none forced-colors:data-[selected]:[&_*]:text-[HighlightText] [tbody>&]:hover:bg-[linear-gradient(to_right,transparent,var(--xiv-select)_15%,var(--xiv-select)_85%,transparent)]",
        className
      )}
      {...props}
    />
  )
}

function MarketBoardTableHead({
  className,
  ...props
}: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="market-board-table-head"
      className={cn(
        "px-2 pb-0.5 text-left text-[0.875rem] font-normal tracking-[0.02em] whitespace-nowrap text-xiv-label xiv-outline",
        className
      )}
      {...props}
    />
  )
}

function MarketBoardTableCell({
  className,
  ...props
}: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="market-board-table-cell"
      className={cn(
        "px-2 py-0.5 whitespace-nowrap text-xiv-label tabular-nums xiv-outline [tbody>tr:hover>&]:text-(--xiv-selected-text) [tr[data-selected]>&]:text-(--xiv-selected-text)",
        className
      )}
      {...props}
    />
  )
}

/*
 * A price with its gil sign. `strong` is the bold cream of a unit price. On a hovered or selected row
 * it takes the selected-text colour, which is tuned for the amber band behind it.
 */
function MarketBoardPrice({
  className,
  strong = false,
  children,
  ...props
}: React.ComponentProps<"span"> & { strong?: boolean }) {
  return (
    <span
      data-slot="market-board-price"
      data-strong={strong ? "" : undefined}
      className={cn(
        "data-[strong]:font-bold data-[strong]:text-xiv-text [tbody>tr:hover_&]:text-(--xiv-selected-text) [tr[data-selected]_&]:text-(--xiv-selected-text)",
        className
      )}
      {...props}
    >
      {children}
      <GilIcon className="ml-px" />
    </span>
  )
}

/* The quantity, with the small yellow ▶ that opens the purchase (#fffbcb, with a dark edge so it holds on the light themes too). */
function MarketBoardQuantity({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="market-board-quantity"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    >
      {children}
      <svg
        viewBox="0 0 8 8"
        aria-hidden="true"
        className="size-[0.6875rem] fill-[#fffbcb] [filter:drop-shadow(0_0_0.5px_rgb(0_0_0/90%))_drop-shadow(0_1px_1px_rgb(0_0_0/90%))]"
      >
        <path d="M1 0.5 7.5 4 1 7.5z" />
      </svg>
    </span>
  )
}

/* The round grey buttons at the right of the column captions: History, filter. */
function MarketBoardIconButton({
  className,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      className={partClass(
        "grid size-5 shrink-0 place-items-center rounded-full border border-(--xiv-button-edge) bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklab,var(--xiv-button-top),white_22%),color-mix(in_oklab,var(--xiv-button-bottom),white_8%)_60%,color-mix(in_oklab,var(--xiv-button-bottom),black_6%))] text-(--xiv-button-text) shadow-[inset_0_1px_0_rgb(255_255_255/22%),0_1px_1px_rgb(0_0_0/60%)] outline-none hover:brightness-125 focus-visible:shadow-[0_0_5px_var(--ring)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight] data-disabled:border-[color-mix(in_oklab,var(--xiv-button-edge)_40%,var(--xiv-window-bottom))] data-disabled:bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklab,var(--xiv-button-top)_40%,var(--xiv-window-bottom)),color-mix(in_oklab,var(--xiv-button-bottom)_40%,var(--xiv-window-bottom)))] data-disabled:hover:brightness-100 forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] [&_svg]:size-3 [&_svg]:drop-shadow-[0_1px_1px_rgb(0_0_0/80%)] data-disabled:[&>svg]:opacity-40 forced-colors:data-disabled:[&>svg]:opacity-100",
        className
      )}
      {...props}
    />
  )
}

/* The window's foot under a rule: a checkbox option at the left, the orange hit count at the right. */
function MarketBoardFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="market-board-footer"
      className={cn(
        "mx-1.5 flex items-center gap-2 border-t-2 border-transparent px-1.5 pt-1 pb-2 [border-image:linear-gradient(to_bottom,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)_1]",
        className
      )}
      {...props}
    />
  )
}

function MarketBoardHits({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="market-board-hits"
      className={cn(
        "ml-auto text-[0.875rem] font-bold xiv-glow-orange",
        className
      )}
      {...props}
    />
  )
}

/* Item Search's left column. */
function MarketBoardSidebar({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="market-board-sidebar"
      className={cn("flex w-[19rem] shrink-0 flex-col gap-1.5", className)}
      {...props}
    />
  )
}

/* A gold small-caps heading: SEARCH, CATEGORY SEARCH. */
function MarketBoardHeading({
  className,
  ...props
}: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="market-board-heading"
      className={cn(
        "xiv-heading text-[1.25rem] leading-none text-xiv-gold",
        className
      )}
      {...props}
    />
  )
}

/* The SEARCH box: its frame glows gold while the field inside has focus. */
function MarketBoardSearch({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="market-board-search"
      className={cn(
        "flex flex-col gap-1 rounded-[0.4rem] px-2 pt-1.5 pb-2 shadow-[inset_0_0_0_1px_rgb(0_0_0/45%),inset_0_1px_0_1px_rgb(255_255_255/5%)] focus-within:shadow-[0_0_0_2px_#b89548,0_0_6px_2px_rgb(255_200_90/40%),inset_0_0_0_1px_rgb(0_0_0/60%)]",
        className
      )}
      {...props}
    />
  )
}

function MarketBoardSearchInput({
  className,
  ...props
}: React.ComponentProps<typeof InputPrimitive>) {
  return (
    <InputPrimitive
      className={partClass(
        "h-5 w-full rounded-[0.2rem] bg-(--input) px-1.5 text-[0.875rem] text-xiv-input-text caret-(--xiv-input-text) shadow-[inset_0_1px_2px_rgb(0_0_0/55%),0_0_0_1px_rgb(0_0_0/50%)] outline-none placeholder:text-xiv-placeholder focus:shadow-[inset_0_1px_2px_rgb(0_0_0/55%),0_0_0_1px_var(--ring)] disabled:cursor-not-allowed disabled:opacity-50 forced-colors:focus:outline-2 forced-colors:focus:outline-offset-1 forced-colors:focus:outline-[Highlight] forced-colors:focus:outline-solid forced-colors:disabled:text-[GrayText] forced-colors:disabled:opacity-100 forced-colors:disabled:outline-1 forced-colors:disabled:outline-[GrayText] forced-colors:disabled:outline-solid forced-colors:disabled:placeholder:text-[GrayText]",
        className
      )}
      {...props}
    />
  )
}

/* Every category icon across the cards is one choice. */
function MarketBoardCategories({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive>) {
  return (
    <ToggleGroupPrimitive
      className={partClass("flex flex-col gap-1.5", className)}
      {...props}
    />
  )
}

/* A rounded card with a grey caption: Main Arm/Off Arm, Armor, Items, Housing. */
function MarketBoardCategoryCard({
  className,
  title,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & { title: React.ReactNode }) {
  const caption = React.useId()
  return (
    <div
      role="group"
      aria-labelledby={props["aria-label"] === undefined ? caption : undefined}
      data-slot="market-board-category-card"
      className={cn(
        "flex flex-col gap-1.5 rounded-[0.4rem] px-2 pt-0.5 pb-2 shadow-[inset_0_0_0_1px_rgb(0_0_0/40%),inset_0_0_0_2px_rgb(255_255_255/5%)] has-data-pressed:shadow-[0_0_0_2px_#b89548,0_0_6px_2px_rgb(255_200_90/35%),inset_0_0_0_1px_rgb(0_0_0/60%)]",
        className
      )}
      {...props}
    >
      <span
        id={caption}
        className="text-[0.8125rem] text-xiv-label xiv-outline"
      >
        {title}
      </span>
      <div className="flex flex-wrap gap-1 pl-2.5">{children}</div>
    </div>
  )
}

const CATEGORY_TONES = {
  gold: "linear-gradient(to bottom, #fff1b8, #e9c062 45%, #b8862c)",
  silver: "linear-gradient(to bottom, #ffffff, #cfd2d4 45%, #8c9296)",
  copper: "linear-gradient(to bottom, #ffd6b0, #e09a5c 45%, #a85a24)",
  blue: "linear-gradient(to bottom, #f0fbff, #b4e2f4 45%, #6aa8c4)",
} as const

/* A category icon: a small metal tile with a dark glyph. The chosen one sits in a gold frame. The arrow keys
   still reach a disabled one, so a grey veil over the tile fades it and leaves its focus ring alone. */
function MarketBoardCategory({
  className,
  tone = "gold",
  style,
  ...props
}: React.ComponentProps<typeof TogglePrimitive> & {
  tone?: keyof typeof CATEGORY_TONES
}) {
  return (
    <TogglePrimitive
      data-tone={tone}
      className={partClass(
        "relative grid size-[1.375rem] place-items-center rounded-[0.2rem] text-[#3a2a10] shadow-[0_0_0_1px_rgb(0_0_0/70%),inset_0_1px_0_rgb(255_255_255/60%)] outline-none hover:brightness-110 focus-visible:shadow-[0_0_5px_var(--ring)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--ring) focus-visible:outline-solid data-pressed:after:pointer-events-none data-pressed:after:absolute data-pressed:after:-inset-[3px] data-pressed:after:rounded-[0.3rem] data-pressed:after:shadow-[0_0_0_2px_#c89a4a,0_0_0_3px_#3a2606,0_0_5px_1px_rgb(255_210_120/50%)] forced-colors:border forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-[Highlight] forced-colors:data-pressed:border-2 forced-colors:data-pressed:border-[Highlight] data-disabled:pointer-events-none data-disabled:before:pointer-events-none data-disabled:before:absolute data-disabled:before:inset-0 data-disabled:before:rounded-[inherit] data-disabled:before:bg-[color-mix(in_oklab,var(--xiv-window-bottom)_55%,transparent)] data-disabled:before:[backdrop-filter:saturate(0)] data-disabled:data-pressed:after:opacity-45 data-disabled:data-pressed:after:saturate-0 forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:before:hidden forced-colors:data-disabled:data-pressed:border-[GrayText] [&_svg]:size-3.5",
        className
      )}
      style={(state) => ({
        background: CATEGORY_TONES[tone],
        ...(typeof style === "function" ? style(state) : style),
      })}
      {...props}
    />
  )
}

/* The right pane's caption bar: First Letter Match, or the chosen category's name. */
function MarketBoardResultsHeader({
  className,
  icon,
  children,
  ...props
}: React.ComponentProps<"div"> & { icon?: React.ReactNode }) {
  return (
    <div
      data-slot="market-board-results-header"
      className={cn(
        "flex h-6 items-center gap-2 bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-window-bottom),white_10%),color-mix(in_oklab,var(--xiv-window-bottom),white_5%))] px-3 text-[0.875rem] text-xiv-gold shadow-[inset_0_1px_0_rgb(255_255_255/8%),0_1px_0_rgb(0_0_0/45%)] [text-shadow:0_1px_1px_rgb(0_0_0/80%)]",
        className
      )}
      {...props}
    >
      {hasContent(icon) ? (
        <ItemIcon className="size-5 rounded-[0.2rem]">{icon}</ItemIcon>
      ) : null}
      {children}
    </div>
  )
}

/* The item list in Item Search's right pane. */
function MarketBoardItemList({
  className,
  ...props
}: ListboxPrimitive.ListboxProps<string>) {
  return (
    <ListboxPrimitive.Listbox
      className={partClass(
        "flex xiv-scrollbar flex-col gap-0.5 overflow-y-auto px-1 py-1 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]",
        className
      )}
      {...props}
    />
  )
}

/*
 * An item in the list. `rare` draws its name in the game's green rarity colour (the theme's --xiv-uncommon)
 * and says so to screen readers. On the selection wash the name takes the selected text colour, and under
 * the hover shade the ordinary item colour: the green fails 4.5:1 on both in the light themes. A green gem
 * after the name keeps the rarity in view in those states.
 */
function MarketBoardItem({
  className,
  icon,
  rare = false,
  children,
  ...props
}: React.ComponentProps<typeof ListboxPrimitive.ListboxItem> & {
  icon?: React.ReactNode
  rare?: boolean
}) {
  return (
    <ListboxPrimitive.ListboxItem
      data-rare={rare ? "" : undefined}
      className={partClass(
        "group/item xiv-menu-item flex h-9 cursor-default items-center gap-3 px-1 text-[1rem] select-none not-data-disabled:text-xiv-message data-disabled:pointer-events-none not-data-disabled:data-[rare]:data-[selected]:[&:not([data-highlighted],:hover)]:text-(--xiv-selected-text) not-data-disabled:data-[rare]:[&:not([data-selected],[data-highlighted],:hover)]:text-xiv-uncommon",
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          {hasContent(icon) ? (
            <ItemIcon className="group-data-disabled/item:opacity-45 group-data-disabled/item:saturate-0">
              {icon}
            </ItemIcon>
          ) : null}
          <span className="truncate">
            {typeof children === "function" ? children(state) : children}
          </span>
          {rare ? (
            <>
              <span
                aria-hidden="true"
                className="-ml-1.5 hidden size-2 shrink-0 rotate-45 rounded-[1px] bg-xiv-uncommon shadow-[0_0_0_1px_var(--xiv-outline)] group-hover/item:block group-data-highlighted/item:block group-data-[selected]/item:block"
              />
              <span className="sr-only">, uncommon</span>
            </>
          ) : null}
        </>
      )}
    </ListboxPrimitive.ListboxItem>
  )
}

/* The centered grey help text in an empty results pane. */
function MarketBoardEmpty({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="market-board-empty"
      className={cn(
        "m-auto flex flex-col items-center px-6 text-center text-[0.875rem] leading-[1.15rem] text-xiv-label xiv-outline",
        className
      )}
      {...props}
    />
  )
}

export {
  GilIcon,
  MarketBoard,
  MarketBoardCategories,
  MarketBoardCategory,
  MarketBoardCategoryCard,
  MarketBoardContent,
  MarketBoardEmpty,
  MarketBoardFooter,
  MarketBoardGil,
  MarketBoardHeading,
  MarketBoardHits,
  MarketBoardIconButton,
  MarketBoardItem,
  MarketBoardItemHeader,
  MarketBoardItemList,
  MarketBoardPrice,
  MarketBoardQuantity,
  MarketBoardResultsHeader,
  MarketBoardSearch,
  MarketBoardSearchInput,
  MarketBoardSidebar,
  MarketBoardTable,
  MarketBoardTableBody,
  MarketBoardTableCaption,
  MarketBoardTableCell,
  MarketBoardTableHead,
  MarketBoardTableHeader,
  MarketBoardTableRow,
}
