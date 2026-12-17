import type * as React from "react"
import { SproutIcon } from "lucide-react"

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
} from "@/registry/allagan/ui/avatar"
import { Badge } from "@/registry/allagan/ui/badge"

/*
 * Stand-ins for the four portraits: the backdrop and frame each player chose,
 * and a dim silhouette where their character stands.
 */
const PLAYERS = [
  {
    name: "Ff Xiv-one",
    world: "Cactuar",
    backdrop:
      "radial-gradient(ellipse at 50% 40%, #ffb3c4, #ef7f9c 45%, #b83a62)",
    frame:
      "shadow-[inset_0_0_0_3px_#d9d2d6,inset_0_0_0_4px_#8a7f86,inset_0_0_0_7px_rgb(255_190_205/45%),inset_0_0_0_8px_#a89aa2]",
    figure: "#8a3654",
    roses: true,
  },
  {
    name: "Ff Xiv-four",
    world: "Gilgamesh",
    backdrop:
      "linear-gradient(to bottom, #3f9cf0, #8cc8f6 40%, #d9d4c8 75%, #5a5040)",
    frame:
      "shadow-[inset_0_0_0_2px_#2a2014,inset_0_0_0_4px_#8f7444,inset_0_0_0_6px_#1c150c,inset_0_0_10px_8px_rgb(20_14_6/55%)]",
    figure: "#4c5a6c",
  },
  {
    name: "Ff Xiv-two",
    world: "Jenova",
    backdrop:
      "repeating-linear-gradient(to bottom, #8c5a45 0 9px, #6e4433 9px 10px), linear-gradient(#8c5a45, #6e4433)",
    frame:
      "shadow-[inset_0_0_0_6px_#f4f1ec] before:absolute before:inset-0 before:bg-[radial-gradient(circle,#c9c3bb_1px,transparent_1.5px)] before:bg-size-[6px_6px] before:[mask:linear-gradient(#000,#000)_content-box_exclude,linear-gradient(#000,#000)] before:p-1.5",
    figure: "#4a2c20",
  },
  {
    name: "Ff Xiv-three",
    world: "Midgardsormr",
    backdrop:
      "radial-gradient(ellipse at 70% 30%, #5a4a78, #241a36 55%, #0c0a12)",
    frame: "",
    figure: "#08060c",
    sprout: true,
  },
]

/* Head and shoulders, filled in the backdrop's shadow tone with a soft rim of light. */
function Silhouette({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 60 100"
      aria-hidden="true"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 size-full"
    >
      <defs>
        <linearGradient
          id={`fade-${color.slice(1)}`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0.3" stopColor={color} stopOpacity="0.55" />
          <stop offset="1" stopColor={color} stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <path
        d="M30 30c6.6 0 11 5.2 11 12.4 0 5.6-2.6 10.6-6.4 13v4.4c0 1.4.9 2.6 2.2 3.1l9.8 3.6c4.8 1.8 8 6.4 8.4 11.5L56 100H4l1-22c.4-5.1 3.6-9.7 8.4-11.5l9.8-3.6c1.3-.5 2.2-1.7 2.2-3.1v-4.4C21.6 53 19 48 19 42.4 19 35.2 23.4 30 30 30Z"
        fill={`url(#fade-${color.slice(1)})`}
        stroke="rgb(255 255 255 / 18%)"
        strokeWidth="0.6"
      />
    </svg>
  )
}

/* A ring of rounded petals around the rose's centre, as an SVG path. */
function petals(radius: number, count: number, turn: number) {
  const point = (angle: number, r: number) =>
    `${(12 + r * Math.cos(angle)).toFixed(2)} ${(12 + r * Math.sin(angle)).toFixed(2)}`
  const step = (Math.PI * 2) / count
  let d = `M${point(turn, radius * 0.78)}`
  for (let i = 0; i < count; i++) {
    const a = turn + i * step
    d += `Q${point(a + step / 2, radius * 1.2)} ${point(a + step, radius * 0.78)}`
  }
  return d + "Z"
}

const ROSE_RINGS = [
  { d: petals(11, 7, 0.2), shade: "transparent" },
  { d: petals(8.2, 6, 0.75), shade: "rgb(255 255 255 / 14%)" },
  { d: petals(5.6, 5, 0.1), shade: "rgb(60 0 6 / 16%)" },
  { d: petals(3.2, 4, 0.9), shade: "rgb(60 0 6 / 30%)" },
]

/* A cupped rose from the first portrait's frame: rings of scalloped petals, lit from the top left. */
function Rose({
  className,
  tint = "#c4142a",
  leaf = false,
}: {
  className: string
  tint?: string
  leaf?: boolean
}) {
  return (
    <svg
      viewBox="-2 -2 28 28"
      aria-hidden="true"
      className={`absolute drop-shadow-[0_1px_1px_rgb(0_0_0/55%)] ${className}`}
    >
      {leaf ? (
        <path
          d="M17 19c3.5-.2 6.2 1.4 7.6 4.4-3.4.9-6.4-.3-7.6-4.4Z"
          fill="#2f7a2c"
          stroke="#123d12"
          strokeWidth="0.5"
        />
      ) : null}
      {ROSE_RINGS.map(({ d, shade }) => (
        <g key={d}>
          <path d={d} fill={tint} />
          <path
            d={d}
            fill={shade}
            stroke="rgb(70 0 8 / 45%)"
            strokeWidth="0.55"
            strokeLinejoin="round"
          />
        </g>
      ))}
      <path
        d="M12 10.4c1 0 1.7.7 1.7 1.6s-.8 1.5-1.7 1.5-1.4-.6-1.4-1.3.5-1.1 1.1-1.1"
        fill="none"
        stroke="rgb(60 0 6 / 55%)"
        strokeWidth="0.6"
        strokeLinecap="round"
      />
      <path d={ROSE_RINGS[0].d} fill="url(#rose-shade)" />
      <path
        d="M3.2 8.6C4.6 5 8 2.7 12 2.7"
        fill="none"
        stroke="rgb(255 220 215 / 50%)"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  )
}

/* The gold scrollwork in each corner of the match banner. */
function Filigree({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={`pointer-events-none absolute size-4 fill-none stroke-[#d9bb7a] drop-shadow-[0_0_1px_rgb(60_20_0/90%)] ${className}`}
    >
      <path d="M2 2h9M2 2v9" strokeWidth="1.1" />
      <path
        d="M3.4 3.4c3.2 0 5.1 1.6 5.1 4 0 1.5-1.1 2.4-2.3 2.4s-2-.8-2-1.8.8-1.5 1.6-1.3"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path
        d="M11 2c1.6.4 2.6 1.4 3.1 3M2 11c.4 1.6 1.4 2.6 3 3.1M9.5 4.6c1 .1 1.7.6 2.1 1.5M4.6 9.5c.1 1 .6 1.7 1.5 2.1"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

/* The banner's faint lattice: a key-fret band through the middle and a row of beads above and below it. */
const BANNER_FRET = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='9' height='45'><g fill='rgb(255 140 110 / 0.2)'><circle cx='2.25' cy='9.5' r='0.8'/><circle cx='6.75' cy='9.5' r='0.8'/><circle cx='2.25' cy='37.5' r='0.8'/><circle cx='6.75' cy='37.5' r='0.8'/></g><path d='M0 26.5h7.5v-5h-5.5v3h3M0 33.5h7.5v-5h-5.5v3h3' fill='none' stroke='rgb(0 0 0 / 0.38)' stroke-width='1'/></svg>"
)}")`

/*
 * The table's backdrop. Each player's column stands on a red band (sampled
 * #3a0000 at the edges to #5c0000 in the middle, 170px wide behind the 167px
 * card) edged with a key fret, and the gaps and margins show a green damask
 * of curling cloud scrolls, darker than the cloth and faintly lit on top.
 */
const BAND_FRET = (mirror: boolean) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='24'><g${mirror ? " transform='matrix(-1 0 0 1 28 0)'" : ""} fill='none' stroke='rgb(18 0 0 / 0.55)'><path d='M4.5 3.5h18v14h-12v-8h7v4' stroke-width='1.6'/><path d='M1.5 0v24M26 0v24M27.5 0v24' stroke-width='0.9'/></g></svg>`
  )}")`

const DAMASK = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='84' height='84'><g fill='none' stroke-linecap='round'><g stroke='rgb(0 0 0 / 0.34)' stroke-width='2.2'><path d='M8 54c-2-13 6-23 19-23 9 0 15 6 15 13 0 6-4 10-9 10-4 0-7-3-7-6s2-5 5-5'/><path d='M50 14c8-6 21-4 25 4 3 6 0 12-6 12-4 0-6-3-5-6'/><path d='M44 78c4-10 15-14 25-10 5 2 7 7 4 10'/><path d='M42 44c6 2 10 0 13-5'/></g><g stroke='rgb(140 210 120 / 0.07)' stroke-width='1.2' transform='translate(0 -1.5)'><path d='M8 54c-2-13 6-23 19-23 9 0 15 6 15 13 0 6-4 10-9 10-4 0-7-3-7-6s2-5 5-5'/><path d='M50 14c8-6 21-4 25 4 3 6 0 12-6 12-4 0-6-3-5-6'/><path d='M44 78c4-10 15-14 25-10 5 2 7 7 4 10'/></g></g></svg>"
)}")`

/* The home World glyph: a white arch with a door, lit gold. */
function WorldGlyph() {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="size-2.5 shrink-0 drop-shadow-[0_0_1.5px_#e0a838]"
    >
      <path
        d="M2 11V6.2a4 4 0 0 1 8 0V11"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
      />
      <path d="M5 8h2v3H5z" fill="#fff" />
    </svg>
  )
}

export default function AvatarDemo() {
  return (
    <div
      className="relative isolate flex w-[50rem] shrink-0 flex-col items-center gap-2.5 overflow-hidden px-[3.75rem] pt-2 pb-0 [background:var(--damask),radial-gradient(ellipse_at_50%_40%,#06280b,#021400_70%)]"
      style={
        {
          "--damask": DAMASK,
          "--band-fret": BAND_FRET(false),
          "--band-fret-end": BAND_FRET(true),
        } as React.CSSProperties
      }
    >
      {/*
       * The header plaque's rim is a bright antique-gold line (#d3b66a along
       * the top, #dec072 at its brightest in the reference) over a brown
       * keyline (#5b3824), with a soft gold glow outside it.
       */}
      <div
        className="relative flex h-[2.8125rem] w-[31.5rem] items-center justify-center bg-[#3a0000] bg-(image:--banner-fret) bg-[position:0_0] bg-repeat-x text-[0.875rem] text-[#f0ebe0] shadow-[inset_0_0_0_1.5px_#dec072,inset_0_0_0_2.5px_#5b3824,inset_0_0_0_3.5px_rgb(30_0_0/80%),0_0_0_1px_rgb(0_0_0/60%),0_0_4px_1px_rgb(222_192_114/35%)] xiv-outline"
        style={{ "--banner-fret": BANNER_FRET } as React.CSSProperties}
      >
        <Filigree className="top-0.5 left-0.5" />
        <Filigree className="top-0.5 right-0.5 -scale-x-100" />
        <Filigree className="bottom-0.5 left-0.5 -scale-y-100" />
        <Filigree className="right-0.5 bottom-0.5 -scale-100" />
        <span className="relative">
          Four-player (Full Match, Kuitan Enabled)
        </span>
      </div>
      <svg aria-hidden="true" className="absolute size-0">
        <defs>
          <radialGradient id="rose-shade" cx="0.4" cy="0.35" r="0.7">
            <stop offset="0.35" stopColor="#3a0006" stopOpacity="0" />
            <stop offset="1" stopColor="#3a0006" stopOpacity="0.6" />
          </radialGradient>
        </defs>
      </svg>
      <ul className="flex gap-[1.9375rem]">
        {PLAYERS.map((player) => (
          <li
            key={player.name}
            className="relative flex w-[10.375rem] flex-col before:absolute before:-inset-x-px before:-top-16 before:bottom-0 before:-z-10 before:bg-[image:var(--band-fret),var(--band-fret-end),linear-gradient(to_right,#3e0001,#4a0000_22%,#540000_50%,#4a0000_78%,#3a0000)] before:bg-[size:1.75rem_1.5rem,1.75rem_1.5rem,100%_100%] before:bg-[position:left_top,right_top,0_0] before:[background-repeat:repeat-y,repeat-y,no-repeat]"
          >
            <div className="flex h-[5.125rem] flex-col items-center justify-between rounded-t-[0.25rem] bg-[image:var(--damask),linear-gradient(to_bottom,#132e0f,#102b0c_8%,#102b0c_66%,#0f220c_76%,#0e1d0a)] bg-[size:5.25rem_5.25rem,100%_100%] bg-[position:-1.5rem_-0.75rem,0_0] px-1 pt-2.5 pb-1 shadow-[inset_0_0_0_1px_rgb(255_255_255/4%)]">
              <span className="font-xiv-title text-[0.9375rem] leading-none text-[#ededed] xiv-outline">
                {player.name}
              </span>
              <Badge
                variant="secondary"
                className="h-3.5 w-[6rem] justify-start gap-1 self-end pr-1.5 pl-1 text-[0.625rem]"
              >
                <WorldGlyph />
                {player.world}
              </Badge>
            </div>
            <Avatar shape="portrait" className="w-full rounded-none">
              <AvatarFallback
                className="relative rounded-none"
                style={{ background: player.backdrop }}
              >
                <Silhouette color={player.figure} />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 ${player.frame}`}
                />
                {player.roses ? (
                  <>
                    <Rose className="top-[1%] left-[14%] w-[28%]" leaf />
                    <Rose
                      className="-top-[3%] -left-[8%] w-[38%]"
                      tint="#e8907e"
                    />
                    <Rose className="-top-[2%] -right-[6%] w-[32%]" leaf />
                    <Rose
                      className="bottom-[5%] left-[16%] w-[26%]"
                      tint="#e8907e"
                      leaf
                    />
                    <Rose className="-bottom-[4%] -left-[8%] w-[38%]" />
                    <Rose className="right-[18%] bottom-[1%] w-[28%]" />
                    <Rose
                      className="-right-[7%] -bottom-[3%] w-[38%]"
                      tint="#e8907e"
                    />
                  </>
                ) : null}
                <span className="sr-only">{player.name}</span>
              </AvatarFallback>
              {player.sprout ? (
                <AvatarBadge className="right-[12%] bottom-[6%] [--avatar-badge-size:28cqw]">
                  <SproutIcon
                    aria-label="New adventurer"
                    className="text-[#7fd44a]"
                  />
                </AvatarBadge>
              ) : null}
            </Avatar>
            {/*
             * The strip is 20px in the reference as here; it deepens from
             * #13240d to #071501. The title's core is #fdf9f3 with a warm
             * golden rim (#ecd2ad) inside a dark edge.
             */}
            <div className="h-5 bg-[linear-gradient(to_bottom,#13240d,#071501)]" />
            <div className="flex h-9 items-center justify-center bg-[repeating-linear-gradient(45deg,#4a0000_0_3px,#3c0000_3px_6px)] text-lg font-semibold text-[#fdf9f3] [text-shadow:0_0_1px_#ecd2ad,0_0_2px_rgb(236_196_130/85%),0_1px_1px_rgb(20_0_0/90%),0_0_3px_rgb(20_0_0/70%)]">
              Novice
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
