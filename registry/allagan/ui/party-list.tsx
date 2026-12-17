"use client"

import * as React from "react"
import { cn } from "cn"

import { Gauge } from "@/registry/allagan/ui/gauge"
import { IconTile } from "@/registry/allagan/ui/icon-tile"

type PartyRole = "tank" | "healer" | "dps"

type PartyMemberContextValue = {
  number?: React.ReactNode
  role: PartyRole
  self: boolean
  leader: boolean
  /* The id of the member's visible name, which names their HP and MP bars. */
  nameId?: string
}

const PartyMemberContext = React.createContext<PartyMemberContextValue>({
  role: "dps",
  self: false,
  leader: false,
})

/*
 * Whether a slot has something to draw, decided once per slot: null,
 * undefined, booleans, "" and arrays of those are empty; the number 0 is not.
 */
function hasContent(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some((child) => child !== "")
}

/* A resource figure as the game draws it: a whole number, never negative. */
function wholeAmount(value: unknown) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.round(value))
    : 0
}

/* The party list draws the same in every UI theme: cyan-white bars and names on the open world. */
const glow = "xiv-party-glow"

function PartyList({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="party-list"
      className={cn(
        "flex w-fit flex-col gap-1 font-xiv-body select-none",
        className
      )}
      {...props}
    />
  )
}

/* "PARTY", "LIGHT PARTY", "FULL PARTY" or "SOLO" in wide capitals. */
function PartyListTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="party-list-title"
      className={cn(
        // On the guide the letters are thin, wide and set close: little tracking, a wider stretch.
        "-ml-2.5 origin-left scale-x-[1.14] xiv-wide text-[1.03125rem] leading-none tracking-[0.08em] text-[#fffaf0] [text-shadow:0_0_1px_#000,0_1px_1px_#000,0_0_3px_rgb(120_90_40/70%)]",
        className
      )}
      {...props}
    />
  )
}

function PartyListMembers({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="party-list-members"
      className={cn("flex flex-col gap-[0.4375rem]", className)}
      {...props}
    />
  )
}

type PartyListMemberProps = React.ComponentProps<"li"> & {
  /* Slot number, drawn in the box before the level. */
  number?: React.ReactNode
  /* Colors the job icon: blue tank, green healer, red DPS. */
  role?: PartyRole
  /* The player's own row: the number box turns gold. */
  self?: boolean
  /* Draws the party-leader mark on the job icon's corner. */
  leader?: boolean
  /* Out of range or in another zone: the row dims. */
  outOfRange?: boolean
}

/*
 * One member: job icon at the left, number, level and name on top, the HP and
 * MP bars with their values below, and status effects to the right.
 */
function PartyListMember({
  number,
  role = "dps",
  self = false,
  leader = false,
  outOfRange = false,
  className,
  children,
  ...props
}: PartyListMemberProps) {
  const nameId = React.useId()
  const context = React.useMemo(
    () => ({ number, role, self, leader, nameId }),
    [number, role, self, leader, nameId]
  )
  return (
    <PartyMemberContext.Provider value={context}>
      <li
        data-slot="party-list-member"
        data-role={role}
        data-self={self ? "" : undefined}
        data-leader={leader ? "" : undefined}
        data-out-of-range={outOfRange ? "" : undefined}
        className={cn(
          // Out of range, everything dims but the leader mark, which the
          // game keeps lit (the Lv10 Kain Highwind row of the Gridania HUD).
          "group/member relative grid grid-cols-[2.625rem_0.6875rem_7.875rem_1.5rem_7.875rem_auto] grid-rows-[1.9375rem_auto] data-[out-of-range]:[&>:not([data-slot=party-list-job])]:opacity-55",
          className
        )}
        {...props}
      >
        {children}
        {outOfRange ? <span className="sr-only">Out of range</span> : null}
      </li>
    </PartyMemberContext.Provider>
  )
}

const ROLE_FILLS: Record<PartyRole, string> = {
  tank: "linear-gradient(to bottom, #34488f, #1d2c55 60%, #18233f)",
  healer: "linear-gradient(to bottom, #3f5e31, #2a4123 60%, #1f311a)",
  dps: "linear-gradient(to bottom, #673a3b, #47292b 60%, #3a2324)",
}

/* The crown-less leader mark: a square tucked into an L, lit blue. */
function PartyListLeaderMark({
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children">) {
  return (
    <svg
      data-slot="party-list-leader"
      viewBox="0 0 16 16"
      aria-label="Party leader"
      role="img"
      className={cn(
        "absolute -top-1 -left-3 size-[1.125rem] overflow-visible [filter:drop-shadow(0_0_1px_#031e3d)_drop-shadow(0_0_2px_rgb(20_120_230/95%))]",
        className
      )}
      {...props}
    >
      <path d="M1 1v14h14v-2.4H3.4V1Z" fill="#fff" />
      <rect x="5.6" y="1" width="7.4" height="7.4" fill="#fff" />
    </svg>
  )
}

/*
 * The job icon in its bronze frame, filled with the member's role color.
 * Pass a lucide icon element as `icon` (`icon={<Shield />}`), your own art as
 * children, or both (children draw over the icon). Elements, not component
 * functions, so Server Components can pass them across this client boundary.
 */
function PartyListJob({
  className,
  icon,
  children,
  ...props
}: React.ComponentProps<"span"> & {
  icon?: React.ReactElement
}) {
  const { role, leader } = React.useContext(PartyMemberContext)
  return (
    <span
      data-slot="party-list-job"
      className={cn(
        "relative col-start-1 row-span-2 row-start-1 size-[2.625rem]",
        className
      )}
      {...props}
    >
      <span className="block size-full rounded-[0.4375rem] bg-[linear-gradient(to_bottom,#e2cb94,#9c7f4f_45%,#7a6040_70%,#b39668)] p-[2px] shadow-[0_0_0_1px_rgb(0_0_0/85%),0_1px_3px_rgb(0_0_0/70%)] group-data-[out-of-range]/member:opacity-55">
        {/* The emblem is a bold gold line with a dark edge: on the guide's
            party list its strokes run #c29762 to #b18958 with #efe9ad
            highlights, and it fills about three quarters of the tile. */}
        <IconTile
          className="rounded-[0.3125rem] text-[#d8b273] shadow-[inset_0_0_0_1px_rgb(0_0_0/55%),inset_0_0_6px_rgb(0_0_0/45%)] [&_svg]:stroke-[2.4] [&>*]:col-start-1 [&>*]:row-start-1 [&>svg]:size-[74%] [&>svg]:[filter:drop-shadow(0_-0.5px_0_rgb(250_240_190/55%))_drop-shadow(0_0_0.75px_rgb(0_0_0/95%))_drop-shadow(0_1px_1px_rgb(0_0_0/80%))]"
          style={{ background: ROLE_FILLS[role] }}
        >
          {icon}
          {children}
        </IconTile>
      </span>
      {leader ? <PartyListLeaderMark /> : null}
    </span>
  )
}

/*
 * The boxed slot number: cream for party members, gold for the player.
 * Measured on the light-party guide: the box is 1.44 times the height of the
 * "Lv50" digits and square, its digit 0.62 of the box, and it reaches 3px
 * above the digits' tops but only 1px below their baseline.
 */
function PartyListNumber({
  className,
  self,
  ...props
}: React.ComponentProps<"span"> & { self?: boolean }) {
  return (
    <span
      data-slot="party-list-number"
      data-self={self ? "" : undefined}
      className={cn(
        "relative -top-px inline-grid h-[1.1875rem] min-w-[1.1875rem] shrink-0 place-items-center rounded-[0.1875rem] px-px font-xiv-wide text-[0.9375rem] leading-none",
        "bg-[linear-gradient(to_bottom,#f4ede2,#cfc2ad)] text-[#3a2c1c] shadow-[0_0_0_1px_rgb(0_0_0/80%)]",
        "data-[self]:bg-[linear-gradient(to_bottom,#33210a,#1f1404)] data-[self]:text-[#f2c75e] data-[self]:shadow-[inset_0_0_0_2px_#e2b24c,0_0_0_1px_rgb(0_0_0/85%),0_0_3px_rgb(240_170_60/55%)]",
        // Forced colours keep the box as a CanvasText outline, doubled for
        // the player's own row.
        "forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid forced-colors:data-[self]:outline-2 forced-colors:data-[self]:-outline-offset-2",
        className
      )}
      {...props}
    />
  )
}

/* Number box, level and name on the member's top line. */
function PartyListName({
  className,
  level,
  children,
  ...props
}: React.ComponentProps<"div"> & { level?: React.ReactNode }) {
  const { number, self, nameId } = React.useContext(PartyMemberContext)
  return (
    <div
      data-slot="party-list-name"
      className={cn(
        "relative z-[1] col-span-3 col-start-3 row-start-1 flex min-w-0 items-center gap-1.5 self-end pb-px text-[#e8fffd]",
        className
      )}
      {...props}
    >
      {hasContent(number) ? (
        <PartyListNumber self={self}>{number}</PartyListNumber>
      ) : null}
      {hasContent(level) ? (
        <span
          data-slot="party-list-level"
          className={cn(
            "shrink-0 font-xiv-wide text-[1.0625rem] leading-none tracking-[0.02em]",
            glow
          )}
        >
          <span className="text-[0.74em]">Lv</span>
          {level}
        </span>
      ) : null}
      {/* The line box is taller than the text so `truncate` keeps the
          descenders, and the row sits above the bars: the g of "Highwind"
          hangs over the HP bar's top edge, as in the game. The negative
          margin keeps the row one em tall. */}
      <span
        id={nameId}
        className={cn(
          "-my-[0.15em] truncate text-[1.3125rem] leading-[1.3]",
          glow
        )}
      >
        {children}
      </span>
    </div>
  )
}

/*
 * The small zero is a closed, square-cornered box, not an oval. On the
 * light-party guide and the full-party crop it is 9.5×7px with 2px sides,
 * 1.5px top and bottom and a hole wider than it is tall, set 1px from its
 * neighbour. Michroma's zero at that size reads as the letter o, so the zero
 * is drawn; other digits keep the font. Height is the font's digit height
 * (0.79em), bottom on the baseline.
 */
function SmallZero({ first }: { first: boolean }) {
  return (
    <svg
      viewBox="0 0 19 14"
      aria-hidden="true"
      className={cn(
        "inline-block h-[0.79em] w-auto overflow-visible align-baseline [filter:drop-shadow(0_0_1px_var(--xiv-party-glow-text))_drop-shadow(0_0_2.5px_color-mix(in_oklab,var(--xiv-party-glow-text)_75%,transparent))]",
        first ? null : "ml-[0.11em]"
      )}
    >
      <path
        fillRule="evenodd"
        fill="currentColor"
        d="M0 0h19v14H0ZM4.5 3v8h10V3Z"
      />
    </svg>
  )
}

function SmallDigits({ children }: { children: string }) {
  return (
    <span className="ml-[0.08em] text-[0.78em] tracking-[0.06em] [-webkit-text-stroke:0.75px_currentColor]">
      {Array.from(children, (digit, index) =>
        digit === "0" ? (
          <SmallZero key={index} first={index === 0} />
        ) : (
          <span key={index}>{digit}</span>
        )
      )}
    </span>
  )
}

/* MP draws its last two digits small: 10000 is "100" "00", and 0 is "0" "00". */
function splitHundreds(whole: number) {
  return [
    String(Math.floor(whole / 100)),
    String(whole % 100).padStart(2, "0"),
  ] as const
}

type PartyListGaugeProps = Omit<
  React.ComponentProps<typeof Gauge>,
  "tone" | "variant" | "size" | "children" | "className"
> & {
  /* Classes for the bar and its number together (a plain element). */
  className?: string
  /*
   * Current HP or MP. With `max`, screen readers hear both, as "4,081 of
   * 4,099 HP"; without it, the figure alone. Pass `getValueLabel` or
   * `format` to say it another way.
   */
  value: number
  /* Hide the number under the bar. */
  hideValue?: boolean
  /* The small ▼ the 7.x list draws under the left end of a member's HP bar. */
  marker?: boolean
}

function PartyListGauge({
  kind,
  className,
  value,
  max,
  hideValue = false,
  marker = false,
  trackClassName,
  getValueLabel,
  format,
  id,
  ...props
}: PartyListGaugeProps & { kind: "hp" | "mp" }) {
  const { nameId } = React.useContext(PartyMemberContext)
  const generatedId = React.useId()
  const gaugeId = id ?? generatedId
  // The figure and its maximum are resolved once: the bar, the digits and
  // the spoken value all read these.
  const limit =
    typeof max === "number" && Number.isFinite(max) && max > 0
      ? Math.round(max)
      : undefined
  const amount = Math.min(wholeAmount(value), limit ?? Infinity)
  const unit = kind === "hp" ? "HP" : "MP"
  const [big, small] =
    kind === "mp" ? splitHundreds(amount) : ([String(amount), null] as const)
  const named =
    props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined
  return (
    <div
      data-slot={`party-list-${kind}`}
      className={cn(
        "relative row-start-2 -mb-1 flex min-w-0 flex-col items-end gap-0 pt-px",
        kind === "hp" ? "col-start-3" : "col-start-5",
        className
      )}
    >
      <Gauge
        value={amount}
        max={limit}
        tone="party"
        variant="glow"
        id={gaugeId}
        // Named by the member's visible name and its own "HP" or "MP", so
        // each member's bars can be told apart.
        aria-label={unit}
        aria-labelledby={named || !nameId ? undefined : `${nameId} ${gaugeId}`}
        format={format}
        getValueLabel={
          getValueLabel ??
          (format === undefined
            ? () =>
                limit === undefined
                  ? `${amount.toLocaleString("en-US")} ${unit}`
                  : `${amount.toLocaleString("en-US")} of ${limit.toLocaleString("en-US")} ${unit}`
            : undefined)
        }
        trackClassName={cn(
          "h-[0.4375rem] rounded-[2px] bg-[#0c1f33] shadow-[0_0_0_1px_#a2dcfb,0_0_0_2px_rgb(50_140_200/90%),0_0_0_3px_rgb(4_40_84/85%),0_0_6px_2px_rgb(30_130_235/50%)]",
          trackClassName
        )}
        indicatorClassName="rounded-none bg-[linear-gradient(to_bottom,#e6f7ff,#ffffff_35%,#ffffff_65%,#cdeafc)] shadow-none"
        {...props}
      />
      {marker ? (
        <svg
          data-slot="party-list-marker"
          viewBox="0 0 10 8"
          aria-hidden="true"
          className="absolute top-[0.5625rem] left-2.5 h-2.5 w-3 [filter:drop-shadow(0_0_1px_#021a33)_drop-shadow(0_0_2px_rgb(73_184_255/80%))]"
        >
          <path d="M1 1h8L5 7.5Z" fill="#e8fffd" />
        </svg>
      ) : null}
      {/* On the light-party guide the digits' glow starts on the row under
          the bar's cyan rim, over its dark outer edge, so the figure is
          lifted 1px into that edge and drawn above the bar. */}
      {hideValue ? null : (
        <span
          aria-hidden="true"
          className={cn(
            "relative -mt-px -mr-1 font-xiv-numeric text-[0.90625rem] leading-none tracking-[0.2em] text-white tabular-nums [-webkit-text-stroke:0.5px_currentColor] forced-colors:mt-0.5",
            glow
          )}
        >
          {big}
          {/* On the light-party guide the small pair is 0.78 the height of
              the big digits, set 1px apart and 3px after them. */}
          {small ? <SmallDigits>{small}</SmallDigits> : null}
        </span>
      )}
    </div>
  )
}

function PartyListHp(props: PartyListGaugeProps) {
  return <PartyListGauge kind="hp" {...props} />
}

function PartyListMp(props: PartyListGaugeProps) {
  return <PartyListGauge kind="mp" {...props} />
}

/* Where the member's status effects sit, to the right of the bars. */
function PartyListStatus({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="party-list-status"
      className={cn(
        "col-start-6 row-span-2 row-start-1 -mt-2 flex items-start self-start pl-[1.125rem]",
        className
      )}
      {...props}
    />
  )
}

export {
  PartyList,
  PartyListHp,
  PartyListJob,
  PartyListLeaderMark,
  PartyListMember,
  PartyListMembers,
  PartyListMp,
  PartyListName,
  PartyListNumber,
  PartyListStatus,
  PartyListTitle,
  type PartyRole,
}
