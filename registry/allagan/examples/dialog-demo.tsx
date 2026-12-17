"use client"

import * as React from "react"
import { BookOpenIcon, ChevronDownIcon } from "lucide-react"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/allagan/ui/dialog"

/*
 * The lobby's solid white glyphs, 16 units square. Each is filled, not drawn as
 * an outline, and takes its glow from the parent.
 */
type GlyphProps = React.SVGProps<SVGSVGElement>

function glyph(paths: React.ReactNode) {
  function Glyph({ className, ...props }: GlyphProps) {
    return (
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        fill="currentColor"
        className={className}
        {...props}
      >
        {paths}
      </svg>
    )
  }
  return Glyph
}

/* A bust with a cog over its shoulder. */
const CharacterConfigGlyph = glyph(
  <>
    <circle cx="6" cy="6.6" r="3.1" />
    <path d="M.6 15.4c.2-3.3 2.3-5.4 5.4-5.4s5.2 2.1 5.4 5.4Z" />
    <path
      fillRule="evenodd"
      d="M11.6.6h1.3l.3 1.2.8.4 1.1-.6.9.9-.6 1.1.4.8 1.2.3v1.3l-1.2.3-.4.8.6 1.1-.9.9-1.1-.6-.8.4-.3 1.2h-1.3l-.3-1.2-.8-.4-1.1.6-.9-.9.6-1.1-.4-.8L8.1 5.6V4.3l1.2-.3.4-.8-.6-1.1.9-.9 1.1.6.8-.4ZM12.25 3.5a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9Z"
    />
  </>
)

/* A screen frame with its corners marked. */
const HudLayoutGlyph = glyph(
  <path
    fillRule="evenodd"
    d="M1 3h14v10H1Zm2.2 2.2v5.6h9.6V5.2ZM4.4 6.4h2v1.2h-.8v.8H4.4Zm7.2 0v2h-1.2v-.8h-.8V6.4Zm0 3.2v2h-2v-1.2h.8v-.8ZM4.4 11.6v-2h1.2v.8h.8v1.2Z"
  />
)

/* Slots scattered in two clusters. */
const HotbarsGlyph = glyph(
  <>
    <rect x="1" y="3" width="3.4" height="3.4" rx=".6" />
    <rect x="5.2" y="1.6" width="3.4" height="3.4" rx=".6" />
    <rect x="3.2" y="7.2" width="3.4" height="3.4" rx=".6" />
    <rect x="8.6" y="7.6" width="3.4" height="3.4" rx=".6" />
    <rect x="12" y="9.6" width="3.4" height="3.4" rx=".6" />
    <rect x="9.4" y="11.8" width="3.4" height="3.4" rx=".6" />
  </>
)

/* A ruled sheet. */
const GearSetsGlyph = glyph(
  <path
    fillRule="evenodd"
    d="M3 1h8.4L13.6 3.2V15H3Zm2 3.6v1.3h6.6V4.6Zm0 2.9v1.3h6.6V7.5Zm0 2.9v1.3h6.6v-1.3Z"
  />
)

/* An arrow turning back over a tray. */
const RestoreGlyph = glyph(
  <>
    <path d="M5.6 1.4 1.6 4.6l4 3.2V5.8h5.1a1.7 1.7 0 0 1 0 3.4H6.2v1.8h4.5a3.5 3.5 0 0 0 0-7H5.6Z" />
    <path d="M1.6 11.4h1.8v1.8h9.2v-1.8h1.8V15H1.6Z" />
  </>
)

const SETTINGS = [
  {
    name: "Character Config",
    detail: "Saves gamepad and mouse mode settings.",
    icon: CharacterConfigGlyph,
  },
  {
    name: "HUD Layout",
    detail: "Saves HUD layout and size settings.",
    icon: HudLayoutGlyph,
  },
  {
    name: "Hotbars",
    detail: "Saves hotbar/cross hotbar settings for all classes and jobs.",
    icon: HotbarsGlyph,
  },
  { name: "Gear Sets", detail: "Saves gear sets.", icon: GearSetsGlyph },
]

/* Lobby list text: pale sky blue with a tight, saturated blue bloom (#0b3656 a pixel out, #052137 beyond). */
const glow =
  "text-[#d2ebfd] [text-shadow:0_0_1px_rgb(30_140_220),0_0_3px_rgb(20_125_210/95%),0_0_7px_rgb(10_95_175/80%)]"

/*
 * The page arrows: a thick frosted-glass bar bent into a V, rimmed with a
 * glowing cyan edge. The glass is slate at the ends and fills with cyan
 * toward the point. The up arrow is dimmed.
 *
 * Measured from the reference's cyan rim: each arrow is 118×37px (Download at
 * x 513–630, y 428–464; Restore 711–828; Upload 330–446, y 413–449), its arms
 * fall 1px for every 2 across (a 0.5 slope, 26.6°) and are 11px thick
 * measured down the arm, 9.8px across it.
 */
function Chevron({ up = false }: { up?: boolean }) {
  const d = up ? "M6 33 60 6 114 33" : "M6 7 60 34 114 7"
  /* Each arrow has its own gradient id: two Download-style arrows share the page. */
  const id = `lobby-chevron-${React.useId().replace(/[^\w-]/g, "")}`
  return (
    <svg
      viewBox="0 0 120 40"
      aria-hidden="true"
      className={`h-10 w-[7.5rem] fill-none ${up ? "opacity-40" : "drop-shadow-[0_0_3px_#1f8fe0]"}`}
    >
      <defs>
        <linearGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={up ? 33 : 7}
          x2="0"
          y2={up ? 6 : 34}
        >
          <stop offset="0" stopColor={up ? "#3a4a5c" : "#28323f"} />
          <stop offset="0.55" stopColor={up ? "#55708a" : "#4f86ad"} />
          <stop offset="1" stopColor={up ? "#7290aa" : "#2a96da"} />
        </linearGradient>
      </defs>
      <path
        d={d}
        strokeWidth="9.8"
        stroke={up ? "#6d8aa3" : "#7dd0f8"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={d}
        strokeWidth="7"
        stroke={`url(#${id})`}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={d}
        strokeWidth="1.2"
        stroke="rgb(255 255 255 / 18%)"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(0 -1.2)"
      />
    </svg>
  )
}

/*
 * The lobby art in the bottom-left corner: a knight with sword and shield
 * between two sparkles, a settings card, two crossed tile grids and a menu
 * button, all drawn as glowing blue outlines over a faint gear. Each shape is
 * drawn twice, a wide stroke under a dark fill, so only the outer edge of
 * overlapping parts glows.
 */
function star(cx: number, cy: number, r: number) {
  const k = r * 0.2
  return `M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + r} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - r} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`
}

const FIGURES = [
  /* knight: helmet, pauldrons, torso, sword arm, tassets, legs, sword, shield */
  "M46.5 11a5.5 7 0 1 0 11 0a5.5 7 0 1 0-11 0Z",
  "M35 24a6 4.5 0 1 0 12 0a6 4.5 0 1 0-12 0ZM57 24a6 4.5 0 1 0 12 0a6 4.5 0 1 0-12 0Z",
  "M44 19h16l4 8-4 24H44l-4-24Z",
  "M36 25l7 2 5 25-5 3Z",
  "M44 49h16l3 12H41Z",
  "M43 59h9l-3 22-2 17h-9l4-17ZM55 59h9l1 22 4 17h-9l-2-17Z",
  "M44 53l4 4-35 40-3-2ZM39 50l11 9-1.5 2-11-9ZM45 55l4-4 2 2-4 4Z",
  "M64 30q10-3 19 2q2 32-10 56q-11-22-9-58Z",
  star(17, 42, 13),
  star(88, 22, 11),
]

const GRID = [-1, 0, 1].flatMap((x) =>
  [-1, 0, 1].filter((y) => !x || !y).map((y) => [x, y])
)

function LobbyArt({ className }: { className?: string }) {
  return (
    <svg viewBox="-20 0 240 165" aria-hidden="true" className={className}>
      <g fill="none" stroke="#3fb4f4" opacity="0.12">
        <circle cx="138" cy="37" r="38" strokeWidth="9" strokeDasharray="8 7" />
        <circle cx="138" cy="37" r="24" strokeWidth="2" />
      </g>
      {/* Deep cyan lines, as sampled: the reference art peaks at #0493d5 (#048ac9 over its brightest 0.5%). */}
      <g
        className="drop-shadow-[0_0_3px_rgb(16_140_220/70%)]"
        stroke="#0a9be2"
        strokeLinejoin="round"
        opacity="0.9"
      >
        <g fill="#0a9be2" strokeWidth="2.4">
          {FIGURES.map((d, index) => (
            <path key={index} d={d} />
          ))}
        </g>
        <g fill="#03101e" stroke="none">
          {FIGURES.map((d, index) => (
            <path key={index} d={d} />
          ))}
        </g>
        <g fill="none" strokeWidth="1.6">
          <rect x="137" y="21" width="62" height="50" rx="5" />
          <path d="M144 30h11M144 35h11M144 40h11" />
          <circle cx="187" cy="32" r="6" />
          <rect x="143" y="53" width="14" height="9" rx="1" />
          <path d="M166 58.5h26" strokeWidth="5" strokeDasharray="3 2" />
          <rect x="64" y="119" width="40" height="28" rx="7" fill="#03101e" />
          <path
            d="M74 126.5h20M74 133h20M74 139.5h20"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {[
            [128, 88],
            [172, 111],
          ].map(([cx, cy]) => (
            <g key={cx} transform={`translate(${cx} ${cy}) rotate(30)`}>
              {GRID.map(([x, y]) => (
                <rect
                  key={`${x}${y}`}
                  x={x * 15 - 7.5}
                  y={y * 15 - 7.5}
                  width="15"
                  height="15"
                />
              ))}
            </g>
          ))}
        </g>
      </g>
    </svg>
  )
}

/* What each lobby action starts in game; the example only closes the window and says so. */
const ACTIONS = {
  Upload:
    "Upload starts saving the backup to the server. Not part of this example.",
  Download:
    "Download starts fetching the backup from the server. Not part of this example.",
  Restore:
    "Restore starts applying a backup to this character. Not part of this example.",
} as const

export default function DialogDemo() {
  const [note, post, revision] = useStageNote()
  return (
    <div className="flex flex-col items-center">
      <Dialog onOpenChange={(open) => open && post("")}>
        <DialogTrigger render={<Button variant="lobby" />}>
          Character Settings Backup
        </DialogTrigger>
        <DialogContent
          variant="lobby"
          initialFocus="[data-name=upload]"
          className="@container gap-0 pb-8 sm:max-w-[54rem]"
        >
          <DialogHeader>
            <DialogTitle>Character Settings Backup</DialogTitle>
            <div className="-mt-[0.1875rem] flex flex-col gap-[1.6875rem]">
              <CharacterConfigGlyph className="ml-1.5 size-6 text-white drop-shadow-[0_0_2px_#1f9cf0]" />
              {/* Same cap height as the reference (10px, 16px pitch), but the stand-in face ran 588px where the reference's
                  first line runs 609px: 0.017em of tracking evens the run. */}
              <DialogDescription className="pl-[2.625rem] text-[0.8125rem] leading-4 font-semibold tracking-[0.017em]">
                Save a backup of local character settings, HUD layout, hotbars,
                gear sets, and more to the server.
                <br />
                ※Item sort settings and inventory location data will not be
                saved.
              </DialogDescription>
            </div>
          </DialogHeader>

          {/* The frame's pale rim (#c8d0dd) glows blue on both sides: #5c789d and #21406e in the first two pixels out and
              in, fading over about 6px (sampled across the top edge of the reference). */}
          <div className="relative mx-2.5 mt-[2.375rem] rounded-[0.5rem] border border-[#d6dee9] bg-[#0c1826]/70 pt-0 pr-12 pb-1 pl-4 shadow-[0_0_2px_1px_rgb(56_100_168/90%),0_0_7px_2px_rgb(30_70_150/45%),inset_0_0_2px_1px_rgb(56_100_168/90%),inset_0_0_7px_2px_rgb(30_70_150/40%)]">
            <ul className="flex flex-col">
              {SETTINGS.map(({ name, detail, icon: Icon }) => (
                <li
                  key={name}
                  className={`grid min-h-9 grid-cols-[1.75rem_1fr] items-center py-1 text-[0.75rem] @3xl:h-9 @3xl:grid-cols-[1.75rem_7.875rem_1fr] @3xl:py-0 ${glow}`}
                >
                  <Icon className="size-3.5 text-white drop-shadow-[0_0_2px_#1f9cf0]" />
                  <span className="font-semibold">{name}</span>
                  <span className="col-start-2 font-semibold @3xl:col-start-3">
                    {detail}
                  </span>
                </li>
              ))}
            </ul>
            <span
              aria-hidden="true"
              className="absolute top-9 right-6 h-4 w-1 rounded-full bg-[#c9cdd0]"
            />
            <ChevronDownIcon
              aria-hidden="true"
              strokeWidth={3}
              className="absolute right-3.5 bottom-3 size-6 text-[#c9d6e6] drop-shadow-[0_0_2px_#1f9cf0]"
            />
          </div>

          {/* In a narrow dialog the art and page arrows drop out and the actions stack, so none leaves the screen. */}
          <div className="mt-6 flex flex-col gap-3 @3xl:mt-12 @3xl:grid @3xl:grid-cols-[15.75rem_11.25rem_12rem_1fr] @3xl:grid-rows-[auto_auto_auto] @3xl:items-start @3xl:gap-0 @3xl:pl-2.5">
            <div
              aria-hidden="true"
              className="relative row-span-2 self-stretch @max-3xl:hidden"
            >
              <LobbyArt className="absolute -top-8 left-[0.4375rem] h-[10.3125rem] w-[15rem]" />
            </div>
            <div className="col-span-2 flex h-8 items-center gap-6 bg-[linear-gradient(to_right,transparent,#065043_10%,#065043_80%,transparent)] pl-3 @3xl:gap-24">
              <CharacterConfigGlyph className="size-4.5 text-white drop-shadow-[0_0_2px_#3fd8a0]" />
              <span className="xiv-title text-[1.0625rem] text-[#eafff6] [text-shadow:0_0_3px_#0f6a4a]">
                Character Settings Data
              </span>
            </div>
            {/* No fill here: the heading sits between two glowing teal rules that fade at both ends. */}
            <div className="relative flex h-8 items-center justify-center gap-2.5 before:absolute before:inset-x-1 before:top-0 before:h-px before:bg-[linear-gradient(to_right,transparent,#3fb3a0_25%,#3fb3a0_75%,transparent)] before:shadow-[0_0_3px_#2a9a86] after:absolute after:inset-x-1 after:bottom-0 after:h-px after:bg-[linear-gradient(to_right,transparent,#3fb3a0_25%,#3fb3a0_75%,transparent)] after:shadow-[0_0_3px_#2a9a86]">
              <RestoreGlyph className="size-4 text-[#eafff6] drop-shadow-[0_0_2px_#3fd8a0]" />
              <span className="xiv-title text-[1.0625rem] text-[#eafaf6] [text-shadow:0_0_3px_#1f8a70]">
                Restore Settings
              </span>
            </div>
            <div className="flex justify-center pt-2.5 @max-3xl:hidden">
              <Chevron up />
            </div>
            <div className="flex justify-center pt-7 @max-3xl:hidden">
              <Chevron />
            </div>
            <div className="flex justify-center pt-7 @max-3xl:hidden">
              <Chevron />
            </div>
            <div className="flex justify-center @3xl:block @3xl:pt-5 @3xl:pl-1">
              <Button
                variant="lobby"
                render={
                  <a
                    href="https://na.finalfantasyxiv.com/uiguide/"
                    target="_blank"
                    rel="noreferrer"
                  />
                }
                className="h-[1.375rem] w-[9.3125rem] justify-start gap-3 border-2 border-[#5b98e4] bg-[linear-gradient(to_bottom,#0b4cc0,#002aa8)] pl-2 font-semibold"
              >
                <BookOpenIcon
                  aria-hidden="true"
                  className="size-3.5 rounded-full bg-[#7ab8e0] p-px text-[#06192a]"
                />
                Game Manual
              </Button>
            </div>
            {(["Upload", "Download", "Restore"] as const).map((label) => (
              <div key={label} className="flex justify-center @3xl:pt-5">
                <DialogClose
                  data-name={label.toLowerCase()}
                  onClick={() => post(ACTIONS[label])}
                  render={
                    <Button
                      variant="lobby"
                      className="h-[1.375rem] min-w-[8.25rem] border-2 border-[#d6e8f6] font-semibold shadow-[0_0_3px_1px_rgb(50_160_255/70%),inset_0_0_3px_rgb(50_160_255/50%)]"
                    />
                  }
                >
                  {label}
                </DialogClose>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
      {/* Outside the game composition: shown under the trigger only after an action. */}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
