"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import * as ListboxPrimitive from "@ui-sdk/react/listbox"
import * as TabsPrimitive from "@ui-sdk/react/tabs"
import { cn } from "cn"

import {
  Window,
  WindowClose,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* UI SDK takes className as a string or as a function of the part's state; keep both. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

/* The Duty Finder window. `onClose` wires the close button; without it the window has none. A fixed-size window: on a narrow screen it keeps its width and the page scrolls. */
function DutyFinder({
  className,
  title = "Duty Finder",
  onClose,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Window>, "title"> & {
  title?: React.ReactNode
  onClose?: () => void
}) {
  return (
    <Window
      data-slot="duty-finder"
      className={cn("w-[28.25rem] shrink-0", className)}
      {...props}
    >
      <WindowHeader>
        <WindowTitle>{title}</WindowTitle>
        {onClose ? <WindowClose onClick={onClose} /> : null}
      </WindowHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-2 px-2 pt-0 pb-2.5">
        {children}
      </div>
    </Window>
  )
}

const ITEM_LEVEL_STAR =
  "M6 5.6V1.2M6 5.6 10.8 5M6 5.6 1.2 5M6 5.6 8.6 10.6M6 5.6 3.4 10.6"

/*
 * The dark band at the top: LEVEL, the teal item level (the theme's item-level colour: #59b6ab in Dark,
 * a dark teal on the light themes), the job in gold small capitals and your role. The band is the window
 * floor mixed toward the outline: #262626 in Dark (as sampled), a pale band in the light themes.
 */
function DutyFinderProfile({
  className,
  level,
  itemLevel,
  job,
  jobIcon,
  role,
  roleIcon,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  level: React.ReactNode
  itemLevel: React.ReactNode
  job: React.ReactNode
  jobIcon?: React.ReactNode
  role: React.ReactNode
  roleIcon?: React.ReactNode
}) {
  return (
    <div
      data-slot="duty-finder-profile"
      className={cn(
        "-mx-0.5 -mb-[0.1875rem] grid grid-cols-[1fr_auto] items-end gap-x-4 gap-y-1 rounded-[0.4rem] bg-[color-mix(in_srgb,var(--xiv-window-bottom)_80%,var(--xiv-outline))] px-3 pt-0.5 pb-1.5 shadow-[inset_0_0_0_1px_rgb(0_0_0/30%),inset_0_1px_0_1px_rgb(255_255_255/3%)]",
        className
      )}
      {...props}
    >
      <span className="font-xiv-numeric text-[0.78125rem] leading-tight tracking-[0.08em] text-xiv-text-strong uppercase xiv-outline">
        Level {level}
      </span>
      <span className="flex items-center gap-1 justify-self-end font-xiv-numeric text-[0.78125rem] leading-tight tracking-[0.06em] text-xiv-item-level uppercase xiv-outline">
        {/*
         * The item-level star: five blunt arms from one centre, up, out to either side and two legs
         * down, as the references draw it. The gold keeps a dark bronze edge, so it reads on the pale
         * bands of the light themes as in the Clear White reference.
         */}
        <svg
          viewBox="0 0 12 12"
          aria-hidden="true"
          className="size-3 overflow-visible"
        >
          <path
            d={ITEM_LEVEL_STAR}
            fill="none"
            stroke="#4a3010"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={ITEM_LEVEL_STAR}
            fill="none"
            stroke="#e8c66e"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Item Level {itemLevel}
      </span>
      <span className="flex min-w-0 items-center gap-1.5">
        {hasContent(jobIcon) ? (
          <span className="grid size-6 shrink-0 place-items-center rounded-[0.2rem] border border-[#8a7444] bg-[linear-gradient(to_bottom,#2a3a66,#141c38)] text-[#f0dca0] shadow-[0_0_0_1px_rgb(0_0_0/70%)] [&_svg]:size-4">
            {jobIcon}
          </span>
        ) : null}
        <span className="truncate xiv-heading text-[1.25rem] leading-none text-xiv-gold">
          {job}
        </span>
      </span>
      <span className="flex items-center gap-1 justify-self-center font-xiv-title text-[1.125rem] leading-none tracking-[0.03em] text-xiv-label xiv-outline">
        Role:
        {roleIcon}
        <span className="ml-1">{role}</span>
      </span>
    </div>
  )
}

function DutyFinderTabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Tabs>) {
  return (
    <TabsPrimitive.Tabs
      className={withBase("flex min-h-0 flex-col gap-3", className)}
      {...props}
    />
  )
}

/*
 * Regular Duty / High-end Duty: one gold-rimmed bar split in two glossy halves in the theme's tab
 * colours, the chosen one lit gold. The lit half is the reference's (#bebba2 bevel over #837c64 to
 * #71694d, then #5e5536 below the split) taken just dark enough under the letters for #f2f2f2 to read
 * 4.5:1; the reference itself is about 3.6:1. Hover lifts an unchosen half with a pale rim rather than
 * a bright filter, which would wash out its white letters.
 */
function DutyFinderTabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsList>) {
  return (
    <TabsPrimitive.TabsList
      className={withBase(
        "grid auto-cols-fr grid-flow-col overflow-hidden rounded-[0.3rem] border border-[#e4cd90] bg-[color-mix(in_oklab,var(--xiv-tab-bottom),black_40%)] p-[2px] shadow-[0_0_0_1px_rgb(0_0_0/70%),inset_0_0_0_1px_#5c4123]",
        className
      )}
      {...props}
    />
  )
}

function DutyFinderTab({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsTab>) {
  return (
    <TabsPrimitive.TabsTab
      className={withBase(
        cn(
          "relative flex h-[1.125rem] items-center gap-1.5 bg-[linear-gradient(to_bottom,var(--xiv-tab-top)_0_1px,color-mix(in_oklab,var(--xiv-tab-top),var(--xiv-tab-mid))_1px,color-mix(in_oklab,var(--xiv-tab-mid)_80%,var(--xiv-tab-bottom))_9px,var(--xiv-tab-bottom)_9px,color-mix(in_oklab,var(--xiv-tab-mid)_65%,var(--xiv-tab-bottom)))] px-2.5 text-[0.8125rem] text-(--xiv-tab-text) outline-none select-none [text-shadow:0_1px_1px_var(--xiv-tab-text-shadow)] not-first:border-l-2 not-first:border-[color-mix(in_oklab,var(--xiv-tab-bottom),black_10%)] [&_svg]:size-3 [&_svg]:opacity-80",
          /*
           * Focus is an inset outline of its own, inside the clipped bar, so the lit (chosen) half still
           * shows it. A dark keyline runs just inside the ring, so the ring stands off any fill, even
           * where the theme's ring colour is close to the lit half (Light, Clear White, Clear Pink).
           */
          "hover:not-data-[selected]:shadow-[inset_0_0_0_1px_rgb(255_236_190/40%)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-[2px] focus-visible:after:shadow-[inset_0_0_0_1px_rgb(0_0_0/85%)]",
          "data-[selected]:bg-[linear-gradient(to_bottom,#bebba2_0_1px,#8f8a70_1px,#726b55_2px,#625b43_9px,#514930_9px,#5a5235_14px,#857e60_16px,#9f9b7c)] data-[selected]:text-[#f2f2f2] data-[selected]:shadow-[inset_1px_0_0_rgb(255_255_255/22%),inset_-2px_0_0_rgb(255_255_255/25%)] data-[selected]:[text-shadow:0_1px_1px_rgb(0_0_0/90%)] data-[selected]:[&_svg]:text-[#ffd34a] data-[selected]:[&_svg]:opacity-100",
          /*
           * Forced colours drop the gradients: the chosen half is underlined in Highlight (a fill would sit
           * under the text's Canvas backplate and hide the label), focus is a Highlight outline.
           */
          "forced-colors:focus-visible:outline-[Highlight] forced-colors:data-[selected]:border-b-[3px] forced-colors:data-[selected]:border-b-[Highlight] forced-colors:data-[selected]:[&_svg]:text-[CanvasText]",
          /* Disabled, the label and icon fade into the half by colour: it can still take focus, and the ring keeps its strength. */
          "data-disabled:pointer-events-none data-disabled:text-[color-mix(in_oklab,var(--xiv-tab-text)_50%,var(--xiv-tab-bottom))] data-disabled:[text-shadow:none] data-disabled:data-[selected]:text-[#f2f2f2]/50 data-disabled:data-[selected]:[text-shadow:none] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:data-[selected]:border-b-[GrayText] forced-colors:data-disabled:data-[selected]:text-[GrayText] data-disabled:[&_svg]:opacity-45 data-disabled:[&_svg]:saturate-0 forced-colors:data-disabled:[&_svg]:text-[GrayText]! forced-colors:data-disabled:[&_svg]:opacity-100"
        ),
        className
      )}
      {...props}
    />
  )
}

/*
 * A tab's panel. It takes focus only when it holds nothing focusable (an empty category, say), and
 * then shows an inset ring.
 */
function DutyFinderPanel({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsPanel>) {
  return (
    <TabsPrimitive.TabsPanel
      className={withBase(
        "flex min-h-0 flex-col gap-2 rounded-[0.35rem] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]",
        className
      )}
      {...props}
    />
  )
}

/* The row of duty category icons under the tabs. */
function DutyFinderCategoryList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsList>) {
  return (
    <TabsPrimitive.TabsList
      className={withBase("flex items-center gap-[0.4375rem] pl-2", className)}
      {...props}
    />
  )
}

/* A category icon. The chosen one sits in a gold frame; `badge` is the small numeral in its corner. */
function DutyFinderCategory({
  className,
  badge,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsTab> & {
  badge?: React.ReactNode
}) {
  return (
    <TabsPrimitive.TabsTab
      className={withBase(
        cn(
          "relative grid size-7 place-items-center rounded-[0.3rem] outline-none select-none hover:brightness-120 focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_5px_var(--ring)]",
          "after:pointer-events-none after:absolute after:-inset-[3px] after:rounded-[0.45rem] data-[selected]:after:shadow-[0_0_0_2px_#b4975a,0_0_0_3px_rgb(0_0_0/70%),0_0_5px_1px_rgb(255_210_120/45%)]",
          /* Forced colours drop the shadows: the chosen frame becomes a Highlight border, focus a Highlight outline outside it. */
          "forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-[5px] forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid forced-colors:data-[selected]:after:border-2 forced-colors:data-[selected]:after:border-[Highlight]",
          /* Disabled, the art fades, not the tab, so the focus ring keeps its strength. */
          "data-disabled:pointer-events-none data-disabled:data-[selected]:after:opacity-45 data-disabled:data-[selected]:after:saturate-0 forced-colors:data-disabled:border forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:data-[selected]:after:border-[GrayText] forced-colors:data-disabled:data-[selected]:after:opacity-100 data-disabled:[&>*]:opacity-45 data-disabled:[&>*]:saturate-0 forced-colors:data-disabled:[&>*]:opacity-100"
        ),
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          <span className="absolute inset-0 overflow-hidden rounded-[inherit] border border-black/80 shadow-[0_1px_2px_rgb(0_0_0/60%)]">
            {typeof children === "function" ? children(state) : children}
            <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(255_255_255/28%),transparent_40%,transparent_70%,rgb(0_0_0/25%))]" />
          </span>
          {hasContent(badge) ? (
            <span className="pointer-events-none absolute right-0.5 bottom-0.5 font-xiv-numeric text-[0.625rem] leading-none font-bold text-white xiv-hud-outline">
              {badge}
            </span>
          ) : null}
        </>
      )}
    </TabsPrimitive.TabsTab>
  )
}

/* The round icon buttons: sort, refresh, help. Grey in Dark, the theme's button face elsewhere. A pressed toggle (aria-pressed) is drawn darker.
   A disabled one draws its face and glyph at 40% over the window floor, as colours, so its focus ring keeps its strength. */
function DutyFinderIconButton({
  className,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      className={withBase(
        "grid size-5 shrink-0 place-items-center rounded-full border border-(--xiv-button-edge) bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklab,var(--xiv-button-top),white_16%),var(--xiv-button-bottom)_60%,color-mix(in_oklab,var(--xiv-button-bottom),black_18%))] text-(--xiv-button-text) shadow-[inset_0_1px_0_rgb(255_255_255/20%),0_1px_1px_rgb(0_0_0/60%)] outline-none hover:brightness-125 focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_5px_var(--ring)] aria-pressed:brightness-75 forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid forced-colors:not-data-disabled:aria-pressed:bg-[Highlight] forced-colors:not-data-disabled:aria-pressed:text-[HighlightText] data-disabled:pointer-events-none data-disabled:border-[color-mix(in_oklab,var(--xiv-button-edge)_40%,var(--xiv-window-bottom))] data-disabled:bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklab,var(--xiv-button-top)_40%,var(--xiv-window-bottom)),color-mix(in_oklab,var(--xiv-button-bottom)_40%,var(--xiv-window-bottom)))] data-disabled:text-[color-mix(in_oklab,var(--xiv-button-text)_40%,var(--xiv-window-bottom))] forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] [&_svg]:size-3 data-disabled:[&_svg]:drop-shadow-none",
        className
      )}
      {...props}
    />
  )
}

/*
 * The duty list: pick up to five rows across its groups. The list itself takes focus only under
 * `virtualFocus`: it then shows a ring, and the highlighted row the row's own focus outline.
 */
function DutyFinderList({
  className,
  ...props
}: Omit<ListboxPrimitive.ListboxProps<string, true>, "multiple">) {
  return (
    <ListboxPrimitive.Listbox<string, true>
      multiple
      className={withBase(
        "group/duty-list flex h-[18.625rem] xiv-scrollbar flex-col overflow-y-auto rounded-[0.35rem] pr-1 pl-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]",
        className
      )}
      {...props}
    />
  )
}

function DutyFinderGroup({
  className,
  ...props
}: React.ComponentProps<typeof ListboxPrimitive.ListboxGroup>) {
  return (
    <ListboxPrimitive.ListboxGroup
      className={withBase("flex flex-col not-first:mt-0.5", className)}
      {...props}
    />
  )
}

/*
 * The group band: the theme's Duty Finder sub-bar, taupe fading darker to the right in Dark and Light
 * (#847f7a to #615a52 in the reference), header-tinted in the other themes, with the ❖ mark. The text
 * follows the bar's own lightness: near black on a light bar (Dark, Light, Clear White, Clear Pink),
 * white on a deep one, so it reads 4.5:1 or better in every theme.
 */
function DutyFinderGroupLabel({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ListboxPrimitive.ListboxGroupLabel>) {
  return (
    <ListboxPrimitive.ListboxGroupLabel
      className={withBase(
        "mb-1 flex h-[1.125rem] items-center gap-1.5 rounded-[0.35rem] bg-[linear-gradient(to_right,var(--xiv-subbar-from),var(--xiv-subbar-to))] px-1.5 text-[0.84375rem] leading-none text-[oklch(from_var(--xiv-subbar-from)_clamp(0.13,(0.58_-_l)*1000,1)_0_0)] shadow-[0_1px_1px_rgb(0_0_0/50%),inset_0_1px_0_rgb(255_255_255/12%)] [text-shadow:0_1px_0_oklch(from_var(--xiv-subbar-from)_clamp(0,(l_-_0.58)*1000,1)_0_0/calc(0.55_-_clamp(0,(l_-_0.58)*1000,0.43)))]",
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="size-[0.6875rem] shrink-0"
          >
            <circle cx="6" cy="2.2" r="2" fill="currentColor" />
            <circle cx="2.2" cy="6" r="2" fill="currentColor" />
            <circle cx="9.8" cy="6" r="2" fill="currentColor" />
            <circle cx="6" cy="9.8" r="2" fill="currentColor" />
          </svg>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </ListboxPrimitive.ListboxGroupLabel>
  )
}

const ROLE_BONUS = {
  tank: {
    tone: "linear-gradient(to bottom, #8fb2ff, #3a63c9 55%, #1c2f6b)",
    ring: "#a9c1ff",
  },
  healer: {
    tone: "linear-gradient(to bottom, #9be08a, #3c8f3a 55%, #164a15)",
    ring: "#9ee089",
  },
  dps: {
    tone: "linear-gradient(to bottom, #ff9a8a, #a83c3c 55%, #4a1414)",
    ring: "#ffb0a6",
  },
} as const

/* Adventurer in Need: the role the roulette is short of, with the bonus arrow. */
function DutyFinderRoleBonus({
  className,
  role,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  role: keyof typeof ROLE_BONUS
}) {
  const { tone, ring } = ROLE_BONUS[role]
  return (
    <span
      data-slot="duty-finder-role-bonus"
      data-role={role}
      role="img"
      aria-label={`Adventurer in Need (${role === "dps" ? "DPS" : role[0].toUpperCase() + role.slice(1)})`}
      className={cn(
        "relative inline-grid size-[1.05rem] place-items-center rounded-[0.15rem] shadow-[0_0_0_1px_rgb(0_0_0/75%)]",
        className
      )}
      style={{
        background: tone,
        boxShadow: `0 0 0 1px rgb(0 0 0 / 75%), inset 0 0 0 1px ${ring}`,
      }}
      {...props}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3 text-white">
        {role === "tank" ? (
          <path
            d="M8 2 13 4v4c0 3-2.2 5-5 6-2.8-1-5-3-5-6V4z"
            fill="currentColor"
            opacity=".85"
          />
        ) : null}
        {role === "healer" ? (
          <path
            d="M6.2 2h3.6v4.2H14v3.6H9.8V14H6.2V9.8H2V6.2h4.2z"
            fill="currentColor"
            opacity=".85"
          />
        ) : null}
        {role === "dps" ? (
          <path
            d="M3 13 12.5 3.5M9 3h4v4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
        ) : null}
      </svg>
      <svg
        viewBox="0 0 10 10"
        aria-hidden="true"
        className="absolute -right-1 -bottom-1 size-2.5 drop-shadow-[0_0_1px_#000] forced-colors:in-data-disabled:[&>path]:fill-[GrayText] forced-colors:in-data-disabled:[&>path]:stroke-[GrayText]"
      >
        <path
          d="M5 1 9 5.5H6.6V9H3.4V5.5H1z"
          fill="#7fd8ff"
          stroke="#0a3a5a"
          strokeWidth=".8"
        />
      </svg>
    </span>
  )
}

/* A padlock in place of the checkbox, for duties you haven't unlocked. It keeps its gold while the row fades. */
function LockIcon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 12 14"
      aria-hidden="true"
      className={cn(
        "h-3.5 w-3 forced-colors:[&>circle]:fill-[Canvas] forced-colors:[&>path]:stroke-[GrayText] forced-colors:[&>rect]:fill-[GrayText] forced-colors:[&>rect]:stroke-[GrayText]",
        className
      )}
      {...props}
    >
      <path
        d="M3.2 6V4.4a2.8 2.8 0 0 1 5.6 0V6"
        fill="none"
        stroke="#e8b84a"
        strokeWidth="1.6"
      />
      <rect
        x="1.5"
        y="6"
        width="9"
        height="7"
        rx="1.4"
        fill="#d8a23a"
        stroke="#4a2e08"
        strokeWidth=".8"
      />
      <circle cx="6" cy="9.4" r="1.1" fill="#4a2e08" />
    </svg>
  )
}

/*
 * The small recessed count box, measured on the roulette reference in Dark: 32 × 19px with 3px
 * corners, a #222222 top edge, #28–#2e sides, a crisp #505050 bottom rim, and a face running from
 * #444444 (under a #383838 first row) down to #303030. Built from the theme's inset and rule tokens,
 * which give #232323 / #2a2a2b / #515151 and #474647 → #303030 in Dark, so the other themes follow.
 */
const COUNT_CELL =
  "rounded-[0.1875rem] border border-(--xiv-inset-edge) border-t-(--xiv-rule-dark) border-b-[color-mix(in_oklab,var(--xiv-inset),white_4%)] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-inset),black_3%),color-mix(in_oklab,var(--xiv-inset),var(--xiv-inset-edge)_80%))] shadow-[inset_0_1px_0_rgb(0_0_0/18%)] text-right text-xiv-message tabular-nums forced-colors:border-[CanvasText]"

/* Whether a node renders anything: false, null, "" and empty arrays don't; 0 does. */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) => child !== "")
}

type DutyFinderDutyProps = React.ComponentProps<
  typeof ListboxPrimitive.ListboxItem
> & {
  level?: React.ReactNode
  /* How many in your party have it unlocked, or "-" when it doesn't apply. */
  count?: React.ReactNode
  /* The Adventurer in Need icon or any other marker before the level. */
  bonus?: React.ReactNode
  /* Not unlocked: a padlock replaces the checkbox and the row can't be chosen. */
  locked?: boolean
  /* The duty whose details you show: it keeps the warm band the one under the cursor gets. */
  current?: boolean
}

/* A duty row: checkbox square, name, bonus icon, level and the small count box. A zero count is the message colour taken toward black: dim grey in Dark (#a5a5a5, a step above the reference's #878787 to #999999 so it reads 4.5:1 on Clear Green too), dark on the light themes. */
function DutyFinderDuty({
  className,
  level,
  count,
  bonus,
  locked = false,
  current = false,
  disabled,
  children,
  ...props
}: DutyFinderDutyProps) {
  return (
    <ListboxPrimitive.ListboxItem
      disabled={locked || disabled}
      data-locked={locked ? "" : undefined}
      data-current={current ? "" : undefined}
      className={withBase(
        cn(
          "group/duty relative grid h-6 cursor-default grid-cols-[0.8125rem_1fr_auto_auto] items-center gap-x-[0.1875rem] rounded-l-full pl-0.5 outline-none select-none",
          "[--duty-hover:linear-gradient(to_right,var(--xiv-select),color-mix(in_oklab,var(--xiv-select)_55%,transparent)_40%,transparent_85%)] not-data-disabled:hover:bg-(image:--duty-hover) data-highlighted:bg-(image:--duty-hover) data-locked:hover:bg-(image:--duty-hover) data-[current]:bg-(image:--duty-hover)",
          /* Keyboard focus gets an outline of its own, so the row the card shows (already lit) still shows it, with a dark keyline inside it that keeps it apart from the warm band in every theme. */
          "focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-(--ring) focus-visible:outline-solid focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-px focus-visible:after:rounded-[inherit] focus-visible:after:shadow-[inset_0_0_0_1px_rgb(0_0_0/80%)]",
          "group-focus-visible/duty-list:data-highlighted:outline-1 group-focus-visible/duty-list:data-highlighted:-outline-offset-1 group-focus-visible/duty-list:data-highlighted:outline-(--ring) group-focus-visible/duty-list:data-highlighted:outline-solid group-focus-visible/duty-list:data-highlighted:after:pointer-events-none group-focus-visible/duty-list:data-highlighted:after:absolute group-focus-visible/duty-list:data-highlighted:after:inset-px group-focus-visible/duty-list:data-highlighted:after:rounded-[inherit] group-focus-visible/duty-list:data-highlighted:after:shadow-[inset_0_0_0_1px_rgb(0_0_0/80%)]",
          /* Forced colours drop the warm band: focus is a Highlight outline and the current row's name is underlined. */
          "forced-colors:focus-visible:outline-[Highlight] forced-colors:group-focus-visible/duty-list:data-highlighted:outline-[Highlight] forced-colors:data-disabled:[&_*]:text-[GrayText]!"
        ),
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          {locked ? (
            <LockIcon className="justify-self-center" />
          ) : (
            <span
              aria-hidden="true"
              className="size-3 rounded-[2px] border border-[color-mix(in_oklab,var(--xiv-inset-edge),black_45%)] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-inset),#4f4c4a_15%),color-mix(in_oklab,var(--xiv-inset),white_16%))] shadow-[inset_0_1px_1px_rgb(0_0_0/60%),0_1px_0_rgb(255_255_255/8%)] group-data-[selected]/duty:border-[#4a3205] group-data-[selected]/duty:bg-[radial-gradient(circle_at_50%_40%,#ffe46a,#ffcf31_45%,#e39a12)] group-data-[selected]/duty:shadow-[inset_0_0_0_1px_rgb(255_240_170/60%),0_0_4px_rgb(255_190_40/55%)] group-[[data-disabled]:not([data-locked])]/duty:opacity-45 group-[[data-disabled]:not([data-locked])]/duty:shadow-none! group-[[data-disabled]:not([data-locked])]/duty:saturate-0 forced-colors:border-[CanvasText] forced-colors:bg-clip-content forced-colors:p-[2px] forced-colors:group-data-[selected]/duty:bg-[CanvasText] forced-colors:group-data-disabled/duty:border-[GrayText] forced-colors:group-data-disabled/duty:opacity-100 forced-colors:group-[[data-disabled][data-selected]]/duty:bg-[GrayText]"
            />
          )}
          <span className="ml-[0.1875rem] truncate text-[0.9375rem] text-xiv-text xiv-outline group-data-highlighted/duty:text-xiv-selected-text group-data-[current]/duty:text-xiv-selected-text group-[:is([data-locked],:not([data-disabled])):hover]/duty:text-xiv-selected-text group-[[data-disabled]:not([data-locked])]/duty:text-xiv-disabled-text group-[[data-disabled]:not([data-locked])]/duty:[text-shadow:none] group-[[data-disabled][data-current]:not([data-locked])]/duty:text-[color-mix(in_oklab,var(--xiv-selected-text)_65%,var(--xiv-select))] forced-colors:group-data-[current]/duty:underline forced-colors:group-data-disabled/duty:text-[GrayText]">
            {typeof children === "function" ? children(state) : children}
            {locked ? <span className="sr-only">, locked</span> : null}
          </span>
          <span className="flex items-center gap-[0.1875rem] group-[[data-disabled]:not([data-locked])]/duty:opacity-50 group-[[data-disabled]:not([data-locked])]/duty:saturate-50 forced-colors:group-data-disabled/duty:opacity-100">
            {bonus}
            {hasContent(level) ? (
              <span className="min-w-[3.25rem] text-right text-[0.9375rem] text-xiv-text tabular-nums xiv-outline group-[[data-disabled]:not([data-locked])]/duty:[text-shadow:none]">
                Lv. {level}
              </span>
            ) : null}
          </span>
          {hasContent(count) ? (
            <span
              data-zero={
                count === 0 || count === "0" || count === "-" ? "" : undefined
              }
              className={cn(
                COUNT_CELL,
                "min-w-8 px-1 text-[0.75rem] leading-[1.0625rem] group-[[data-disabled]:not([data-locked])]/duty:opacity-50 data-[zero]:text-[color-mix(in_oklab,var(--xiv-message)_75%,black)] forced-colors:group-data-disabled/duty:border-[GrayText] forced-colors:group-data-disabled/duty:opacity-100"
              )}
            >
              {count}
            </span>
          ) : (
            <span />
          )}
        </>
      )}
    </ListboxPrimitive.ListboxItem>
  )
}

/* A right-aligned label with its value in a small recessed box, like Other Parties Recruiting. */
function DutyFinderStat({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  return (
    <div
      data-slot="duty-finder-stat"
      className={cn(
        "flex items-center justify-end gap-2 border-y-2 border-transparent py-1 [border-image:linear-gradient(to_bottom,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)_1]",
        className
      )}
      {...props}
    >
      <span className="text-[0.875rem] text-xiv-text xiv-outline">{label}</span>
      <span
        className={cn(
          COUNT_CELL,
          "min-w-8 px-1.5 text-[0.8125rem] leading-[1.0625rem]"
        )}
      >
        {children}
      </span>
    </div>
  )
}

/*
 * "0/5 Selected" over the box that lists your picks: the floor taken toward the outline colour,
 * #262526 in Dark against the reference's #262626, a paler band on the light themes. A group named
 * by its label; pass `aria-label` to give it a fuller name ("Duties selected, 0 of 5"), and the short
 * visible label is then left to sight.
 */
function DutyFinderSelection({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  const labelId = React.useId()
  const named = props["aria-label"] != null || props["aria-labelledby"] != null
  return (
    <div
      data-slot="duty-finder-selection"
      role="group"
      aria-labelledby={named ? undefined : labelId}
      className={cn("-mt-1.5 flex flex-col gap-0.5", className)}
      {...props}
    >
      <span
        id={labelId}
        aria-hidden={named ? true : undefined}
        className="px-1.5 text-[0.8125rem] text-xiv-label xiv-outline"
      >
        {label}
      </span>
      <div className="min-h-[3.3125rem] rounded-[0.35rem] bg-[color-mix(in_srgb,var(--xiv-window-bottom)_80%,var(--xiv-outline))] px-2 py-1 text-[0.8125rem] text-xiv-text shadow-[inset_0_0_0_1px_rgb(0_0_0/30%)]">
        {children}
      </div>
    </div>
  )
}

/*
 * What an empty panel shows in the duty list's footprint: a short line saying the list is empty,
 * with no invented duties. The panel around it takes focus and shows its ring.
 */
function DutyFinderEmpty({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="duty-finder-empty"
      className={cn(
        "grid h-[18.625rem] place-items-center px-6 text-center text-[0.9375rem] text-xiv-label xiv-outline",
        className
      )}
      {...props}
    />
  )
}

function DutyFinderFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="duty-finder-footer"
      className={cn("flex items-center gap-1.5 pt-0.5", className)}
      {...props}
    />
  )
}

/*
 * The bar's colours follow the window's lightness, so a named theme decides them. On a dark window
 * (oklch lightness under 0.65: Dark, Classic FF, Clear Blue, Clear Green, Clear Grey) it is the
 * reference's dark gold, #9a7a32 → #765a1f → #5a4416, with white text on a black edge and the off
 * letters in #a08c5c. On a pale window (Light, Clear White, Clear Pink) it is a pale gold a step
 * darker than the parchment, with dark brown text (6:1 or better) and no black edge.
 */
const settingsBarColors = [
  "[--bar-top:oklch(from_var(--xiv-window-top)_calc(0.6_+_clamp(0,(l_-_0.65)*1000,0.27))_0.085_84)]",
  "[--bar-mid:oklch(from_var(--xiv-window-top)_calc(0.5_+_clamp(0,(l_-_0.65)*1000,0.31))_0.09_82)]",
  "[--bar-bottom:oklch(from_var(--xiv-window-top)_calc(0.42_+_clamp(0,(l_-_0.65)*1000,0.33))_0.08_80)]",
  "[--bar-text:oklch(from_var(--xiv-window-top)_clamp(0.3,(0.65_-_l)*1000,1)_calc(clamp(0,(l_-_0.65)*1000,1)*0.03)_70)]",
  "[--bar-dim:oklch(from_var(--xiv-window-top)_calc(0.64_-_clamp(0,(l_-_0.65)*1000,0.14))_0.06_85)]",
  "[--bar-shadow:oklch(from_var(--xiv-window-top)_0_0_0/calc(1_-_clamp(0,(l_-_0.65)*1000,1)))]",
].join(" ")

/* The gold bar above the window: settings button, then the language filter with the active letters lit. */
function DutyFinderSettings({
  className,
  languages = ["J", "E", "D", "F"],
  active = ["E"],
  children,
  ...props
}: React.ComponentProps<"div"> & { languages?: string[]; active?: string[] }) {
  return (
    <div
      data-slot="duty-finder-settings"
      className={cn(
        settingsBarColors,
        "flex h-7 items-center gap-2 rounded-full border border-[#2a1e08] bg-[linear-gradient(to_bottom,var(--bar-top),var(--bar-mid)_45%,var(--bar-bottom))] px-1 shadow-[inset_0_1px_0_rgb(255_240_190/30%),0_1px_2px_rgb(0_0_0/60%)]",
        className
      )}
      {...props}
    >
      {children}
      <span className="ml-auto text-[0.75rem] text-(--bar-text) [text-shadow:-1px_0_1px_var(--bar-shadow),1px_0_1px_var(--bar-shadow),0_1px_1px_var(--bar-shadow),0_-1px_1px_var(--bar-shadow)]">
        Language
      </span>
      <span className="mr-3 flex gap-0.5 font-xiv-numeric text-[0.8125rem] leading-none">
        {languages.map((language) => (
          <span
            key={language}
            data-active={active.includes(language) ? "" : undefined}
            className="text-(--bar-dim) data-[active]:text-(--bar-text) data-[active]:[text-shadow:0_0_2px_var(--bar-shadow),0_1px_1px_var(--bar-shadow)]"
          >
            {language}
          </span>
        ))}
      </span>
    </div>
  )
}

const corner = (
  <svg viewBox="0 0 48 48" aria-hidden="true" className="size-12">
    <path
      d="M4 44V14C4 8 8 4 14 4h30"
      fill="none"
      stroke="#6f5434"
      strokeWidth="3"
    />
    <path
      d="M9 40V16c0-4 3-7 7-7h24"
      fill="none"
      stroke="#d8bd85"
      strokeWidth="1.4"
    />
    <path
      d="M10 26c6-2 9-7 8-14M18 12c4 3 9 2 12-2M14 20c3 1 5 0 6-3"
      fill="none"
      stroke="#a37b45"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="10" cy="10" r="2.6" fill="#d8c08a" stroke="#5a3e18" />
  </svg>
)

/* The duty's detail card: a parchment window in a bronze frame with vine corners. Inside the frame the
   parchment falls off to grey over about 5px (#aca7a1 to #e6dfd7 in the reference). */
function DutyFinderDetail({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="duty-finder-detail"
      className={cn(
        "relative isolate flex w-[29.6875rem] shrink-0 flex-col rounded-[0.4rem] border-8 border-transparent px-11 pt-[1.8125rem] pb-5 text-[#333] shadow-[0_0_0_1px_#2d2f2d,inset_0_0_0_1px_#5a4426,inset_0_0_5px_1px_rgb(60_50_40/55%),0_6px_18px_rgb(0_0_0/55%)] [background:linear-gradient(#e6e0d7,#e6e0d7)_padding-box,linear-gradient(160deg,#dcc48e,#8a6a3a_28%,#caa96b_52%,#6f5434_78%,#b8965c)_border-box]",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-1.5 -left-1.5"
      >
        {corner}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-1.5 -right-1.5 -scale-x-100"
      >
        {corner}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 -left-1.5 -scale-y-100"
      >
        {corner}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-1.5 -bottom-1.5 -scale-100"
      >
        {corner}
      </span>
      {children}
    </section>
  )
}

/*
 * The close button in the detail card's top right: the silver forked X in a dark bronze medallion
 * with a gold rim, sitting inside the frame's corner (25px across, its centre 13px in from the
 * right edge and 17px down from the top in the reference). The card is parchment in every theme,
 * so the medallion and X are too.
 */
function DutyFinderDetailClose({
  className,
  ...props
}: React.ComponentProps<typeof WindowClose>) {
  return (
    <WindowClose
      data-duty-finder-detail-close=""
      className={withBase(
        "absolute -top-[0.22rem] -right-[0.47rem] z-20 mr-0 size-[1.5625rem] rounded-full bg-[radial-gradient(circle_at_45%_35%,#4a3a28,#2a1e12_70%,#1a120a)] opacity-100 shadow-[0_0_0_1.5px_#b89a5e,0_0_0_2.5px_#4a3818,0_1px_3px_rgb(0_0_0/60%)] [--xiv-close-boss:#9a9a94] [--xiv-close-edge:#140d06] [--xiv-close-forked:1] [--xiv-close-hi:#ffffff] [--xiv-close-lo:#6c6c66] [--xiv-close-mid:#c9c9c4] [&_svg]:size-[1.0625rem]",
        className
      )}
      {...props}
    />
  )
}

/* The emblem over the top edge in its silver crescent ring, the level disc at the left, the duty's name centered. */
function DutyFinderDetailHeader({
  className,
  emblem,
  level,
  children,
  ...props
}: React.ComponentProps<"header"> & {
  emblem?: React.ReactNode
  level?: React.ReactNode
}) {
  const ringId = React.useId()
  return (
    <header
      data-slot="duty-finder-detail-header"
      className={cn(
        "-mx-6 flex min-h-10 items-center justify-center border-b border-[#aaa298] pb-3",
        className
      )}
      {...props}
    >
      {hasContent(emblem) ? (
        <span className="absolute -top-[2.0625rem] left-1/2 grid size-14 -translate-x-1/2 place-items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 56 56"
            className="absolute inset-0 size-full drop-shadow-[0_1px_2px_rgb(0_0_0/60%)]"
          >
            <defs>
              <linearGradient id={ringId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset=".35" stopColor="#d9dcdc" />
                <stop offset=".68" stopColor="#8f9696" />
                <stop offset="1" stopColor="#b9dcd6" />
              </linearGradient>
            </defs>
            <path
              fillRule="evenodd"
              d="M1 28a27 27 0 1 0 54 0a27 27 0 1 0-54 0ZM9.5 27a21 21 0 1 0 42 0a21 21 0 1 0-42 0Z"
              fill={`url(#${ringId})`}
              stroke="#3c3c3c"
              strokeWidth=".75"
            />
          </svg>
          <span className="relative size-[1.875rem] overflow-hidden rounded-[0.1875rem] shadow-[0_0_0_1px_#f2f2f2,0_0_0_2px_#2a2a2a] [&>*]:size-full">
            {emblem}
          </span>
        </span>
      ) : null}
      {/*
       * The level seal: a plain dark disc with no rim (its edge samples neutral #868686 to #b4b2b1
       * in the reference), 37px across, its centre 33px in from the parchment's left edge and 39.5px
       * down. "Lv. 100" is one size, 15px tall, and spans the disc with its L just inside the edge,
       * as in the reference: condensed, with no extra word spacing.
       */}
      {hasContent(level) ? (
        <span className="absolute top-[1.3125rem] left-[0.90625rem] flex size-[2.3125rem] items-center justify-center rounded-full bg-[#2f2f2f] font-xiv-title text-[1.3125rem] leading-none whitespace-nowrap text-[#ececec] shadow-[inset_0_1px_0_rgb(255_255_255/8%)] [text-shadow:0_0_1px_#000]">
          <span className="inline-block shrink-0 scale-x-[0.76] [word-spacing:0.16em]">
            Lv. {level}
          </span>
        </span>
      ) : null}
      <h3 className="text-[1.125rem] font-normal text-[#333]">{children}</h3>
    </header>
  )
}

/*
 * A bevelled five-point star: the outline, then each arm split along its ridge into a lit half and a
 * shaded half. 33px tip to tip and 31px tall, as the reference's (pitch 35px, 3px in from the banner's
 * top-left corner).
 */
const STAR =
  "M18 0.7L22.07 12.4L34.45 12.65L24.58 20.14L28.17 32L18 24.92L7.83 32L11.42 20.14L1.55 12.65L13.93 12.4Z"
const STAR_LIT =
  "M18 18L13.93 12.4L18 0.7ZM18 18L22.07 12.4L34.45 12.65ZM18 18L24.58 20.14L28.17 32ZM18 18L18 24.92L7.83 32ZM18 18L11.42 20.14L1.55 12.65Z"
const STAR_SHADE =
  "M18 18L18 0.7L22.07 12.4ZM18 18L34.45 12.65L24.58 20.14ZM18 18L28.17 32L18 24.92ZM18 18L7.83 32L11.42 20.14ZM18 18L1.55 12.65L13.93 12.4Z"

/* The duty's banner art, with up to three gold stars for its difficulty: `stars` is floored and kept to 0–3. */
function DutyFinderDetailBanner({
  className,
  stars = 0,
  children,
  ...props
}: React.ComponentProps<"div"> & { stars?: number }) {
  const starId = React.useId()
  const lit = Number.isFinite(stars)
    ? Math.min(3, Math.max(0, Math.floor(Number(stars))))
    : 0
  return (
    <div
      data-slot="duty-finder-detail-banner"
      className={cn(
        "relative mt-5 h-[7.1875rem] shrink-0 overflow-hidden rounded-[0.15rem] bg-[radial-gradient(ellipse_at_30%_60%,#ffd28a,#e07a28_35%,#8a2a10_70%,#3a1206)] shadow-[0_0_0_1px_#6a4a2a]",
        className
      )}
      {...props}
    >
      {children}
      {lit > 0 ? (
        <span
          role="img"
          className="absolute top-[2px] left-[1.5px] flex -space-x-px"
          aria-label={lit === 1 ? "1 star" : `${lit} stars`}
        >
          {Array.from({ length: lit }, (_, index) => (
            <svg
              key={index}
              viewBox="0 0 36 33"
              aria-hidden="true"
              className="h-[2.0625rem] w-[2.25rem] drop-shadow-[0_0_2px_rgb(255_214_110/70%)]"
            >
              <defs>
                <linearGradient
                  id={`${starId}-${index}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0" stopColor="#fff3a6" />
                  <stop offset="0.5" stopColor="#e6b552" />
                  <stop offset="1" stopColor="#c2832a" />
                </linearGradient>
              </defs>
              <path d={STAR} fill={`url(#${starId}-${index})`} />
              <path d={STAR_LIT} fill="#fffbd0" opacity="0.45" />
              <path d={STAR_SHADE} fill="#8a4a08" opacity="0.28" />
              <path
                d={STAR}
                fill="none"
                stroke="#6a3a12"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            </svg>
          ))}
        </span>
      ) : null}
    </div>
  )
}

/*
 * A detail heading over the parchment, with a small round icon: Reward, Description. Bold white
 * letters inside a crisp 1px dark edge, as the reference draws them (#eeeeee–#ffffff strokes, #00–#22
 * in the counters and a #5x–#7x antialiased rim), the same in every theme.
 */
function DutyFinderDetailHeading({
  className,
  icon,
  children,
  ...props
}: React.ComponentProps<"h4"> & { icon?: React.ReactNode }) {
  return (
    <h4
      data-slot="duty-finder-detail-heading"
      className={cn(
        "mt-px flex items-center gap-1 text-[0.9375rem] font-bold text-white [text-shadow:-1px_0_#26221c,1px_0_#26221c,0_-1px_#26221c,0_1px_#26221c,0_0_1px_#26221c] forced-colors:[text-shadow:none]",
        className
      )}
      {...props}
    >
      {hasContent(icon) ? (
        <span className="grid size-4 place-items-center rounded-full bg-[#3a3a3a] text-white shadow-[0_0_0_1px_#000] [&_svg]:size-2.5">
          {icon}
        </span>
      ) : null}
      {children}
    </h4>
  )
}

/*
 * The grey recessed box that lists a duty's rewards, the same in every theme: #757471 at the top
 * to #9a9895 at the bottom in the reference, with a dark line along the top edge only (#4d4c49),
 * barely darker sides and no line at the bottom.
 */
function DutyFinderReward({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="duty-finder-reward"
      className={cn(
        "mt-0.5 flex h-[5.5625rem] shrink-0 flex-col justify-center gap-0.5 rounded-[0.2rem] bg-[linear-gradient(to_bottom,#777673,#888784_30%,#9a9895)] px-3.5 text-[0.9375rem] text-[#f3ead6] shadow-[inset_0_1px_0_rgb(0_0_0/36%),inset_1px_0_0_rgb(0_0_0/12%),inset_-1px_0_0_rgb(0_0_0/12%),inset_0_-1px_0_rgb(0_0_0/5%)] [text-shadow:0_0_2px_#000,0_1px_1px_#000]",
        className
      )}
      {...props}
    />
  )
}

/*
 * One reward: icon, then its amount in tall condensed white figures with a dark edge. A flat dark
 * strip (30% black, 7px tall in the reference) runs from under the icon to the end of the figures,
 * behind their lower part. The figures are 17px tall, about twice as tall as they are wide.
 */
function DutyFinderRewardItem({
  className,
  icon,
  children,
  ...props
}: React.ComponentProps<"span"> & { icon: React.ReactNode }) {
  return (
    <span
      data-slot="duty-finder-reward-item"
      className={cn("relative inline-flex w-fit items-end", className)}
      {...props}
    >
      {hasContent(children) ? (
        <span
          aria-hidden="true"
          className="absolute right-0 bottom-0 left-0 h-[7px] bg-black/30"
        />
      ) : null}
      <span className="relative grid size-7 place-items-center [&>*]:size-full">
        {icon}
      </span>
      {hasContent(children) ? (
        <span className="relative -ml-0.5 min-w-[3.25rem] pb-px text-right font-xiv-title text-[1.5rem] leading-[1.0625rem] tracking-[-0.04em] text-white [text-shadow:-1px_0_0_#323232,1px_0_0_#323232,0_-1px_0_#323232,0_1px_0_#323232,0_0_2px_#000]">
          <span className="inline-block origin-right scale-x-[0.78]">
            {children}
          </span>
        </span>
      ) : null}
    </span>
  )
}

function DutyFinderDetailText({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="duty-finder-detail-text"
      className={cn(
        "flex flex-col gap-[1.25rem] text-[0.9375rem] leading-[1.21875rem] text-[#333]",
        className
      )}
      {...props}
    />
  )
}

export {
  DutyFinder,
  DutyFinderCategory,
  DutyFinderCategoryList,
  DutyFinderDetail,
  DutyFinderDetailBanner,
  DutyFinderDetailClose,
  DutyFinderDetailHeader,
  DutyFinderDetailHeading,
  DutyFinderDetailText,
  DutyFinderDuty,
  DutyFinderEmpty,
  DutyFinderFooter,
  DutyFinderGroup,
  DutyFinderGroupLabel,
  DutyFinderIconButton,
  DutyFinderList,
  DutyFinderPanel,
  DutyFinderProfile,
  DutyFinderReward,
  DutyFinderRewardItem,
  DutyFinderRoleBonus,
  DutyFinderSelection,
  DutyFinderSettings,
  DutyFinderStat,
  DutyFinderTab,
  DutyFinderTabs,
  DutyFinderTabsList,
}
