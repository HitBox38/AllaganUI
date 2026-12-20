"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cn } from "cn"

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
 * The lobby keeps its own blue look whatever UI theme a character uses, so these parts draw with the
 * lobby tokens (--xiv-lobby-*) and render their subtree with the Dark tokens (for menus opened over it).
 */

/*
 * Star layers tile at unrelated sizes so the dots don't line up; the glows and streaks stretch. Each
 * star is a soft dot: a small core that fades out over a couple of pixels, as the game's are.
 */
const star = (at: string, color: string, alpha: number, core: number) =>
  `radial-gradient(circle at ${at}, rgb(${color} / ${alpha}%) 0, rgb(${color} / ${Math.round(alpha * 0.45)}%) ${core}px, transparent ${core * 2.4}px)`
const STARS = [
  [star("12% 22%", "255 255 255", 70, 0.9), "173px 173px"],
  [star("63% 71%", "255 255 255", 50, 0.8), "229px 229px"],
  [star("38% 47%", "190 230 255", 45, 0.7), "97px 131px"],
  [star("86% 13%", "255 255 255", 42, 0.8), "311px 283px"],
  [star("27% 81%", "200 235 255", 36, 0.6), "61px 79px"],
  [star("71% 35%", "255 255 255", 62, 1.1), "419px 367px"],
] as const

/*
 * The sky of neon-context-menu-charselect-patch71-02: dark navy behind the lobby buttons (#072d5e), deepening
 * to a bright blue toward the bottom (#0d428e at 42% of the height, #0f53ae at 63%, #116ce3 at 75% under
 * the menu), with the right edge about a fifth darker (#0b3571, #104897, #1054af at the same heights).
 */
const SKY = [
  "linear-gradient(118deg, transparent 30%, rgb(130 200 255 / 7%) 42%, transparent 52%)",
  "linear-gradient(118deg, transparent 58%, rgb(130 200 255 / 5%) 66%, transparent 74%)",
  "linear-gradient(to right, transparent 82%, rgb(4 22 56 / 30%))",
  "radial-gradient(ellipse 48% 34% at 62% 90%, rgb(24 126 248 / 38%), transparent)",
  "linear-gradient(to bottom, #072c5d, #072f62 9%, #093570 20%, #093a7a 26%, #0d428e 42%, #0f499a 53%, #0f53ae 63%, #1162cf 75%, #1269d8)",
]

const STARFIELD: React.CSSProperties = {
  backgroundImage: [...STARS.map(([image]) => image), ...SKY].join(", "),
  backgroundSize: [
    ...STARS.map(([, size]) => size),
    ...SKY.map(() => "100% 100%"),
  ].join(", "),
}

/* The character select screen: a deep blue starfield that the lobby UI floats over. It fades in whole. */
function TitleScreen({
  className,
  style,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="title-screen"
      className={cn(
        "dark relative isolate flex min-h-[24rem] w-full overflow-hidden font-xiv-body text-xiv-lobby-text motion-safe:animate-[xiv-fade-in_200ms_ease-out]",
        className
      )}
      style={{ ...STARFIELD, ...style }}
      {...props}
    />
  )
}

/* "Character Selection" at the top left: tall condensed type with a cyan glow. */
function TitleScreenTitle({ className, ...props }: React.ComponentProps<"h1">) {
  return (
    <h1
      data-slot="title-screen-title"
      className={cn(
        "absolute top-2 left-4 font-xiv-title text-[1.875rem] leading-none tracking-[0.01em] xiv-glow-lobby [-webkit-text-stroke:0.4px_currentColor]",
        className
      )}
      {...props}
    />
  )
}

/* The character list column at the right of the screen. It keeps its width: the lobby does not reflow. */
function CharacterSelect({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="character-select"
      className={cn("flex w-[27.5rem] shrink-0 flex-col", className)}
      {...props}
    />
  )
}

/* World and New Character (Button variant="lobby"), then the settings gears. */
function CharacterSelectHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="character-select-header"
      className={cn("flex items-center gap-2.5 pl-1", className)}
      {...props}
    />
  )
}

/* An eight-tooth gear outline round the origin: each tooth rises from the root circle to a flat tip. */
const GEAR_OUTLINE = `M${Array.from({ length: 8 }, (_, tooth) =>
  [-0.3, -0.17, 0.17, 0.3].map((offset, corner) => {
    const angle = ((tooth + 0.5 + offset) / 8) * 2 * Math.PI
    const radius = corner === 0 || corner === 3 ? 8.3 : 10.4
    return `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`
  })
)
  .flat()
  .join("L")}Z`

/*
 * One settings gear as neon-context-menu-charselect-patch71-02 draws it: a 1px near-white outline round a
 * blue body (#1d4b91 on the #0a2a5b sky) and a round hub, with a blue glow outside the line. `hub` is the
 * hub's radius against the 10.4 tip radius (4 of 10 on the large gear, 1.5 of 6.5 on the small one).
 */
function GearGlyph({ className, hub }: { className?: string; hub: number }) {
  return (
    <svg
      viewBox="-11.5 -11.5 23 23"
      aria-hidden="true"
      className={cn(
        "forced-colors:in-data-disabled:[&>*]:fill-[Canvas]",
        className
      )}
      fill="#1c4a8e"
      stroke="currentColor"
      strokeLinejoin="round"
    >
      <path
        d={GEAR_OUTLINE}
        strokeWidth="1.15"
        vectorEffect="non-scaling-stroke"
      />
      <circle
        r={hub}
        fill="#163f7c"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/*
 * Keyboard focus on the lobby's icon buttons: a solid line in the lobby's pale cyan (#a6e6f6, 9.6:1 on the
 * #0a2a5b sky) outside the glyph, and the system highlight in forced colours.
 */
const lobbyIconFocus =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-xiv-lobby-line forced-colors:focus-visible:outline-[Highlight]"

/*
 * The two-gear system settings button. In neon-context-menu-charselect-patch71-02 (pills 24px tall) the
 * large gear is 21px across, centred 21px right of the New Character pill and 3.5px above its middle; the
 * small one is 13px across, 13px further right and 13px lower, its teeth meshing with the large one's.
 */
function CharacterSelectSettings({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      aria-label="System Settings"
      className={partClass(
        cn(
          "relative block size-9 shrink-0 rounded-full text-xiv-lobby-text [filter:drop-shadow(0_0_0.5px_rgb(155_213_242/90%))_drop-shadow(0_0_2px_rgb(40_120_222/90%))] hover:text-white hover:[filter:drop-shadow(0_0_1px_rgb(155_213_242))_drop-shadow(0_0_5px_var(--xiv-lobby-glow))] focus-visible:[filter:drop-shadow(0_0_1px_rgb(155_213_242))_drop-shadow(0_0_5px_var(--xiv-lobby-glow))] data-disabled:pointer-events-none data-disabled:not-focus-visible:[filter:none] forced-colors:data-disabled:text-[GrayText] data-disabled:[&>*]:opacity-45 data-disabled:[&>*]:saturate-50 forced-colors:data-disabled:[&>*]:opacity-100",
          lobbyIconFocus
        ),
        className
      )}
      {...props}
    >
      {(state) => {
        const own = typeof children === "function" ? children(state) : children
        return hasContent(own) ? (
          own
        ) : (
          <>
            <GearGlyph
              hub={4.2}
              className="absolute top-1 left-px size-[1.3125rem]"
            />
            <GearGlyph
              hub={2.4}
              className="absolute top-[1.3125rem] left-[1.09375rem] size-[0.8125rem]"
            />
          </>
        )
      }}
    </ButtonPrimitive>
  )
}

/*
 * The World in wide capitals behind a white square, the data center at the right, over a glowing rule. In
 * neon-context-menu-charselect-patch71-02 the square is as tall as the capitals (9.5px against 10px), its
 * foot on their baseline and 5.5px before the A, with a blue glow (#0187cc beside it). The rule is a 1px white
 * line in a blue glow (#045b99 beside it, fading over 3px) that starts at the square's left edge at full
 * strength and runs on to the edge of the screen.
 */
function CharacterSelectWorld({
  className,
  world,
  region,
  dataCenter,
  ...props
}: React.ComponentProps<"div"> & {
  world: React.ReactNode
  region?: React.ReactNode
  dataCenter?: React.ReactNode
}) {
  return (
    <div
      data-slot="character-select-world"
      className={cn("flex flex-col gap-1 pt-1", className)}
      {...props}
    >
      <div className="flex items-end justify-between pr-9 pl-1 xiv-glow-lobby">
        <p className="flex items-baseline gap-1.5 pb-0.5 font-xiv-wide text-[0.875rem] leading-none font-bold tracking-[0.12em] text-white uppercase">
          <span
            aria-hidden="true"
            className="size-[0.6875rem] shrink-0 rounded-[1px] bg-white shadow-[0_0_0_1px_rgb(1_135_204/65%),0_0_3px_2px_rgb(4_90_160/70%)] forced-colors:bg-[CanvasText] forced-colors:shadow-none forced-colors:forced-color-adjust-none"
          />
          {world}
        </p>
        {hasContent(dataCenter) ? (
          <p className="flex flex-col items-center gap-[3px] font-xiv-wide leading-none text-white uppercase">
            {hasContent(region) ? (
              <span className="text-[0.4375rem] tracking-[0.345em]">
                {region}
              </span>
            ) : null}
            <span className="text-[0.9375rem] tracking-[0.1em] whitespace-pre">
              [ {dataCenter} ]
            </span>
          </p>
        ) : null}
      </div>
      <div
        aria-hidden="true"
        className="mb-px ml-1 h-px bg-white shadow-[0_0_1px_1px_rgb(4_110_190/70%),0_0_4px_3px_rgb(4_95_170/55%)] forced-colors:bg-[CanvasText] forced-colors:shadow-none forced-colors:forced-color-adjust-none"
      />
    </div>
  )
}

/* Characters on the left, the character settings button and slot count on the right. */
function CharacterSelectBody({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="character-select-body"
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] gap-3 pt-1.5",
        className
      )}
      {...props}
    />
  )
}

function CharacterSelectList({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="character-select-list"
      role="group"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    />
  )
}

/*
 * A character: the name in tall type, with an optional line under it. The current character's name is mint
 * white with a crisp teal edge; the cyan-lit frame shows on hover. It's a button, so it can open the
 * subcommand menu (render it as a menu trigger). In neon-context-menu-charselect-patch71-02 "Final" is 26px
 * tall and 37px wide with 3px strokes, 12px under the World rule: the stand-in face is wider, so it is set at
 * 35px and drawn at 71% width. Across a stem the reference runs sky, a 1px teal ring (#0d7381), a mint edge
 * (#81e4ce), the white core, then mint and teal again; chained drop-shadows draw that ring outside the glyph
 * (a text-shadow only tinted the edge pixel), and they render the name with greyscale edges, as the game does.
 */
function CharacterSelectCharacter({
  className,
  selected = false,
  detail,
  children,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive> & {
  selected?: boolean
  detail?: React.ReactNode
}) {
  return (
    <ButtonPrimitive
      data-character-select-item=""
      data-current={selected ? "" : undefined}
      aria-current={selected ? "true" : undefined}
      className={partClass(
        "group/character relative isolate flex w-full flex-col items-start rounded-[0.6rem] border border-transparent pt-1 pr-2.5 pb-1.5 pl-[1.1875rem] text-left transition-[border-color,box-shadow] duration-100 outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-[radial-gradient(ellipse_at_30%_50%,rgb(40_170_190/22%),transparent_75%)] before:opacity-0 before:transition-opacity before:duration-100 hover:border-xiv-lobby-line/70 hover:shadow-[0_0_8px_1px_rgb(70_220_210/45%),inset_0_0_10px_rgb(70_220_210/25%)] hover:before:opacity-100 focus-visible:border-xiv-lobby-line focus-visible:shadow-[0_0_8px_color-mix(in_oklab,var(--xiv-lobby-glow)_60%,transparent)] motion-reduce:transition-none motion-reduce:before:transition-none forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid forced-colors:data-[current]:border-[CanvasText] data-disabled:pointer-events-none forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:data-[current]:border-[GrayText] data-disabled:[&>*]:opacity-45 data-disabled:[&>*]:saturate-50 forced-colors:data-disabled:[&>*]:opacity-100",
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          <span className="inline-block origin-left -translate-y-[0.28125rem] scale-x-[0.71] font-xiv-title text-[2.1875rem] leading-[2rem] tracking-[0.02em] whitespace-nowrap text-[#a9cfe0] [-webkit-text-stroke:0.4px_currentColor] [text-shadow:0_0_2px_var(--xiv-lobby-deep),0_1px_2px_var(--xiv-lobby-deep)] group-data-[current]/character:text-[#ecfff9] group-data-[current]/character:[filter:drop-shadow(1.4px_0_0_#0d7381)_drop-shadow(-1.4px_0_0_#0d7381)_drop-shadow(0_1px_0_#0d7381)_drop-shadow(0_-1px_0_#0d7381)_drop-shadow(0_0_1px_rgb(9_63_110/80%))] group-data-[current]/character:[-webkit-text-stroke:0.7px_currentColor] group-data-[current]/character:[text-shadow:none] forced-colors:group-data-[current]/character:[filter:none]">
            {typeof children === "function" ? children(state) : children}
          </span>
          {hasContent(detail) ? (
            <span className="text-[0.8125rem] leading-4 text-[#bfe6f5] [text-shadow:0_0_2px_var(--xiv-lobby-deep)]">
              {detail}
            </span>
          ) : null}
        </>
      )}
    </ButtonPrimitive>
  )
}

/*
 * The character settings icon and the slot count. In neon-context-menu-charselect-patch71-02 the icon's
 * right edge lines up with the settings gears' (x438 against x437), its centre sits 27px under the World
 * rule, and the count's centre 71px under it, 42px left of the gears' right edge.
 */
function CharacterSelectAside({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="character-select-aside"
      className={cn(
        "flex flex-col items-end gap-[1.0625rem] pt-0.5 pr-[0.6875rem]",
        className
      )}
      {...props}
    />
  )
}

/*
 * A white line-art icon button on the lobby backdrop, such as Character Settings, with the soft blue halo
 * the reference draws round its strokes (#5f91e4 beside them). Give it an aria-label.
 */
function CharacterSelectIconButton({
  className,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      className={partClass(
        cn(
          "grid size-9 place-items-center rounded-full text-xiv-lobby-text [filter:drop-shadow(0_0_1px_var(--xiv-lobby-deep))_drop-shadow(0_0_1.5px_rgb(80_140_228/85%))] hover:[filter:drop-shadow(0_0_1px_var(--xiv-lobby-deep))_drop-shadow(0_0_5px_var(--xiv-lobby-glow))] focus-visible:[filter:drop-shadow(0_0_1px_var(--xiv-lobby-deep))_drop-shadow(0_0_5px_var(--xiv-lobby-glow))] data-disabled:pointer-events-none data-disabled:not-focus-visible:[filter:none] forced-colors:data-disabled:text-[GrayText] [&_svg]:size-8 data-disabled:[&>*]:opacity-45 data-disabled:[&>*]:saturate-50 forced-colors:data-disabled:[&>*]:opacity-100",
          lobbyIconFocus
        ),
        className
      )}
      {...props}
    />
  )
}

/* Characters used of the slots on this World, as 1/8: heavy white figures with a crisp blue edge (#0380db to #22a7ff in the reference). */
function CharacterSelectCount({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="character-select-count"
      className={cn(
        "pr-[2.75rem] font-xiv-wide text-[1.125rem] leading-none tracking-[0.04em] text-white [-webkit-text-stroke:0.5px_currentColor] [text-shadow:0_0_1px_#0a84e0,0_0_1px_#0a84e0,0_0_2px_#0a84e0,0_1px_3px_var(--xiv-lobby-deep)]",
        className
      )}
      {...props}
    />
  )
}

/* The hollow grey triangle at the end of a menu row that leads to more commands. */
function CharacterSelectMenuArrow({
  className,
  ...props
}: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 10 10"
      aria-hidden="true"
      data-slot="character-select-menu-arrow"
      className={cn("ml-auto size-2.5 shrink-0", className)}
      {...props}
    >
      <path
        d="M2 1.2 8.6 5 2 8.8z"
        fill="none"
        stroke="currentColor"
        strokeOpacity=".7"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/*
 * The white glove the game points at the chosen row with. Place it in a relative row: it hangs off the
 * row's left edge with its fingertip just inside, so let the row's container show overflow.
 */
function CharacterSelectCursor({
  className,
  ...props
}: React.ComponentProps<"svg">) {
  const fill = React.useId()
  return (
    <svg
      viewBox="-1 -1 58 40"
      aria-hidden="true"
      data-slot="character-select-cursor"
      className={cn(
        "pointer-events-none absolute top-1/2 right-[calc(100%+0.125rem)] size-11 -translate-y-1/2 drop-shadow-[0_1px_2px_rgb(0_0_0/80%)]",
        className
      )}
      {...props}
    >
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".6" stopColor="#ececec" />
          <stop offset="1" stopColor="#b9b9b9" />
        </linearGradient>
      </defs>
      <g
        fill={`url(#${fill})`}
        stroke="#5e5e5e"
        strokeWidth="1.3"
        strokeLinejoin="round"
      >
        <rect x=".5" y="13.5" width="12" height="20" rx="5" />
        <path d="M11 15c4-4 9-5.5 14-5.5 4 0 8 2 11 5.5v14c0 4-3 7-7 7H15c-2.5 0-4-1.5-4-4z" />
        <rect x="29" y="11.5" width="26" height="7" rx="3.5" />
        <rect x="33" y="18.5" width="10" height="5" rx="2.5" />
        <rect x="33" y="23.5" width="9" height="5" rx="2.5" />
        <rect x="32" y="28.5" width="8" height="5" rx="2.5" />
        <path d="M24.5 12.5c-1-4 1-9.5 4.5-11.5 2.5-1.5 5 0 4.8 2.6-.2 3-1.3 6.2-3.3 9.4z" />
      </g>
    </svg>
  )
}

export {
  CharacterSelect,
  CharacterSelectAside,
  CharacterSelectBody,
  CharacterSelectCharacter,
  CharacterSelectCount,
  CharacterSelectCursor,
  CharacterSelectHeader,
  CharacterSelectIconButton,
  CharacterSelectList,
  CharacterSelectMenuArrow,
  CharacterSelectSettings,
  CharacterSelectWorld,
  TitleScreen,
  TitleScreenTitle,
}
