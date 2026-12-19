"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cn } from "cn"

import { Window, WindowClose } from "@/registry/allagan/ui/window"

/*
 * Whether rendered children show anything. null, undefined, true, false, a
 * blank string and arrays of those don't; 0 and any element do. Call a render
 * callback first and pass its result, so every part decides the same way.
 */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) =>
    typeof child === "string" ? child.trim() !== "" : true
  )
}

/* Numeric props are made finite and clamped once; drawing and semantics read the result. */
const finite = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))
/* A position on the map, 0 to 100; anything else lands at the centre. */
const position = (value: unknown) => clamp(finite(value, 50), 0, 100)
const round = (value: number) => Math.round(value * 100) / 100

/*
 * Children for a part that draws its own glyph: the caller's, rendered once,
 * when they show something, otherwise the fallback.
 */
function orFallback<State>(
  children: React.ReactNode | ((state: State) => React.ReactNode),
  fallback: React.ReactNode
) {
  return (state: State) => {
    const content = typeof children === "function" ? children(state) : children
    return hasContent(content) ? content : fallback
  }
}

/* Merges a part's own description id with the caller's aria-describedby. */
function describedBy(...ids: (string | false | null | undefined)[]) {
  return ids.filter(Boolean).join(" ") || undefined
}

type MinimapContextValue = {
  zoom: number
  minZoom: number
  maxZoom: number
  setZoom: (zoom: number) => void
}

const MinimapContext = React.createContext<MinimapContextValue | null>(null)

function useMinimap() {
  const context = React.useContext(MinimapContext)
  if (!context) throw new Error("Minimap parts must be used inside <Minimap>.")
  return context
}

type MinimapProps = React.ComponentProps<"div"> & {
  zoom?: number
  defaultZoom?: number
  minZoom?: number
  maxZoom?: number
  onZoomChange?: (zoom: number) => void
}

/*
 * The round map at the top right of the HUD, with its zoom and settings
 * buttons. The zoom range is made finite once (min ≤ max); a controlled zoom
 * beats the default, and either is clamped into the range. A fixed range
 * (min = max) leaves both zoom buttons inactive.
 */
function Minimap({
  className,
  zoom: zoomProp,
  defaultZoom,
  minZoom = 1,
  maxZoom = 3,
  onZoomChange,
  ...props
}: MinimapProps) {
  const min = finite(minZoom, 1)
  const max = Math.max(min, finite(maxZoom, 3))
  const fit = React.useCallback(
    (value: unknown) => clamp(finite(value, min), min, max),
    [min, max]
  )
  const [uncontrolled, setUncontrolled] = React.useState(() =>
    fit(defaultZoom ?? min)
  )
  const zoom = fit(zoomProp ?? uncontrolled)
  const setZoom = React.useCallback(
    (next: number) => {
      const fitted = fit(next)
      if (zoomProp === undefined) setUncontrolled(fitted)
      onZoomChange?.(fitted)
    },
    [fit, onZoomChange, zoomProp]
  )
  const context = React.useMemo(
    () => ({ zoom, minZoom: min, maxZoom: max, setZoom }),
    [zoom, min, max, setZoom]
  )
  return (
    <MinimapContext.Provider value={context}>
      <div
        data-slot="minimap"
        className={cn(
          "relative inline-grid w-fit grid-cols-[auto_auto] items-start pt-[calc(var(--minimap-size)*0.08)] pr-[calc(var(--minimap-size)*0.05)] pl-[calc(var(--minimap-size)*0.07)] font-xiv-body [--minimap-size:11rem]",
          className
        )}
        {...props}
      />
    </MinimapContext.Provider>
  )
}

const COMPASS = [
  { letter: "N", angle: 0, radius: 0.53 },
  { letter: "E", angle: 90, radius: 0.53 },
  { letter: "S", angle: 180, radius: 0.5 },
  { letter: "W", angle: 270, radius: 0.53 },
]

/*
 * Cardinal letter on the bezel: N in red, the rest in silver. It sits on the
 * rim at its bearing plus the map's rotation, and stays upright.
 */
function CompassLetter({
  letter,
  angle,
  radius,
  rotation,
}: {
  letter: string
  angle: number
  radius: number
  rotation: number
}) {
  const bearing = angle + rotation
  return (
    <span
      className={cn(
        "absolute top-1/2 left-1/2 z-20 font-xiv-serif leading-none font-bold [text-shadow:0_0_2px_rgb(0_0_0/90%),0_1px_1px_rgb(0_0_0/90%)]",
        letter === "N"
          ? "bg-[linear-gradient(to_bottom,#ff9a4a,#d0401a_55%,#8a1a08)] bg-clip-text text-[calc(var(--minimap-size)*0.17)] text-transparent drop-shadow-[0_1px_1px_rgb(0_0_0/80%)] [-webkit-text-stroke:0.8px_#3a0f04] [text-shadow:none]"
          : "text-[calc(var(--minimap-size)*0.12)] text-[#dedad0]"
      )}
      style={{
        transform: `translate(-50%, -50%) rotate(${bearing}deg) translateY(calc(var(--minimap-size) * -${radius})) rotate(${-bearing}deg)`,
      }}
    >
      {letter}
    </span>
  )
}

/*
 * The disc: a brass bezel with studs and the compass points, over a
 * parchment map. Markers and terrain inside it zoom with the minimap.
 *
 * It is one image to assistive tech, so the markers in it are art. Give it a
 * `description` of what they show (counts and directions); it is linked with
 * aria-describedby and read after the name.
 */
function MinimapMap({
  className,
  children,
  rotation: rotationProp = 0,
  description,
  "aria-label": ariaLabel = "Minimap",
  "aria-describedby": ariaDescribedBy,
  ...props
}: React.ComponentProps<"div"> & {
  /* Turns the map, in degrees: 0 keeps north up; -heading turns it with the camera. */
  rotation?: number
  /* What the map shows, for assistive tech: marker counts and directions. */
  description?: React.ReactNode
}) {
  const { zoom } = useMinimap()
  const rotation = finite(rotationProp, 0)
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const studId = `${id}-stud`
  const descriptionId = `${id}-description`
  const described = hasContent(description)
  return (
    <div
      role="img"
      aria-label={ariaLabel}
      aria-describedby={describedBy(
        described && descriptionId,
        ariaDescribedBy
      )}
      data-slot="minimap-map"
      className={cn(
        "relative col-start-1 row-start-1 size-(--minimap-size) shrink-0",
        className
      )}
      {...props}
    >
      {described ? (
        <span id={descriptionId} className="sr-only">
          {description}
        </span>
      ) : null}
      <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_200deg,#7a6238,#d8c58e,#a88d55,#5e4a28,#a88d55,#e2d29c,#7a6238)] shadow-[0_0_0_1px_#1d140a,0_2px_6px_rgb(0_0_0/70%)]" />
      <div className="absolute inset-[calc(var(--minimap-size)*0.014)] rounded-full shadow-[0_0_0_1px_rgb(255_240_200/40%),inset_0_0_0_1px_rgb(60_44_20/65%)]" />
      <div
        className="absolute inset-[calc(var(--minimap-size)*0.036)] overflow-hidden rounded-full bg-[#d9cca1] shadow-[0_0_0_1px_#2d200f,0_0_0_2px_rgb(255_240_200/22%)]"
        style={
          {
            "--minimap-zoom": zoom,
            "--minimap-rotation": `${rotation}deg`,
          } as React.CSSProperties
        }
      >
        <div
          data-slot="minimap-world"
          className="absolute inset-0 origin-center transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `rotate(${rotation}deg) scale(${zoom})` }}
        >
          {children}
        </div>
        <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_10px_3px_rgb(70_50_20/55%),inset_0_0_2px_1px_rgb(30_20_8/70%)]" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <svg className="absolute size-0">
          <linearGradient id={studId} x1="0" x2="1">
            <stop offset="0" stopColor="#8a6a28" />
            <stop offset="0.45" stopColor="#f6e2a0" />
            <stop offset="1" stopColor="#6e501c" />
          </linearGradient>
        </svg>
        {[45, 90, 135, 225, 270, 315].map((angle) => (
          <svg
            key={angle}
            viewBox="0 0 10 12"
            className="absolute top-1/2 left-1/2 h-[calc(var(--minimap-size)*0.065)] w-[calc(var(--minimap-size)*0.05)] drop-shadow-[0_1px_1px_rgb(0_0_0/70%)]"
            style={{
              transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(calc(var(--minimap-size) * -0.47))`,
            }}
          >
            <path
              d="M1 1.5Q5 -0.5 9 1.5L5 11z"
              fill={`url(#${studId})`}
              stroke="#24180a"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
          </svg>
        ))}
        {COMPASS.map((point) => (
          <CompassLetter key={point.letter} {...point} rotation={rotation} />
        ))}
      </div>
    </div>
  )
}

/* Stand-in parchment terrain: pale land, darker water and rough ground, a road. */
function MinimapTerrain({
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children">) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      data-slot="minimap-terrain"
      className={cn("absolute inset-0 size-full", className)}
      {...props}
    >
      <defs>
        <radialGradient id={`${id}-land`} cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#efe6c4" />
          <stop offset="0.6" stopColor="#ddd0a4" />
          <stop offset="1" stopColor="#c8b783" />
        </radialGradient>
        <filter id={`${id}-paper`} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed="4"
          />
          <feColorMatrix values="0 0 0 0 0.35 0 0 0 0 0.25 0 0 0 0 0.1 0 0 0 0.35 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id={`${id}-edge`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.12"
            numOctaves="3"
            seed="9"
          />
          <feDisplacementMap in="SourceGraphic" scale="6" />
        </filter>
      </defs>
      <rect width="100" height="100" fill={`url(#${id}-land)`} />
      <g filter={`url(#${id}-edge)`}>
        <path
          d="M52 -4C60 10 58 22 66 32 74 42 70 56 80 66 88 74 96 70 104 78V-4z"
          fill="#b59b63"
          opacity="0.75"
        />
        <path
          d="M-4 54C8 50 18 58 30 56 40 54 46 62 58 64 70 66 76 78 74 104H-4z"
          fill="#b3ab72"
          opacity="0.6"
        />
        <path
          d="M58 24C64 30 62 40 70 46 76 50 82 46 90 50"
          fill="none"
          stroke="#9e8550"
          strokeWidth="1.6"
          opacity="0.7"
        />
        <circle cx="30" cy="28" r="7" fill="#b9a26c" opacity="0.55" />
      </g>
      <path
        d="M20 18V86M20 56H62"
        fill="none"
        stroke="#8f7a4c"
        strokeWidth="0.9"
        strokeDasharray="2.4 1.4"
        opacity="0.65"
      />
      <rect width="100" height="100" fill="#000" filter={`url(#${id}-paper)`} />
    </svg>
  )
}

type MinimapMarkerProps = React.ComponentProps<"span"> & {
  /* Position across the map, 0 to 100. */
  x: number
  /* Position down the map, 0 to 100. */
  y: number
}

/* Pins an icon to a point on the map. Icons keep their size as the map zooms. */
function MinimapMarker({
  className,
  x,
  y,
  style,
  ...props
}: MinimapMarkerProps) {
  return (
    <span
      data-slot="minimap-marker"
      className={cn("absolute z-10 grid place-items-center", className)}
      style={{
        left: `${position(x)}%`,
        top: `${position(y)}%`,
        transform:
          "translate(-50%, -50%) rotate(calc(var(--minimap-rotation, 0deg) * -1)) scale(calc(1 / var(--minimap-zoom, 1)))",
        ...style,
      }}
      {...props}
    />
  )
}

/* The player's gold arrow and the pale cone of the camera's view. */
function MinimapPlayer({
  className,
  heading = 0,
  style,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & { heading?: number }) {
  return (
    <span
      data-slot="minimap-player"
      className={cn("relative grid size-5 place-items-center", className)}
      style={{
        ...style,
        transform: [
          `rotate(calc(${finite(heading, 0)}deg + var(--minimap-rotation, 0deg)))`,
          style?.transform,
        ]
          .filter(Boolean)
          .join(" "),
      }}
      {...props}
    >
      <span className="absolute bottom-1/2 left-1/2 h-[calc(var(--minimap-size)*0.46)] w-[calc(var(--minimap-size)*0.8)] -translate-x-1/2 bg-[radial-gradient(ellipse_50%_100%_at_50%_100%,rgb(255_252_240/55%),rgb(255_252_240/22%)_60%,rgb(255_252_240/0))] [clip-path:polygon(50%_100%,0_0,100%_0)]" />
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className="relative size-5 drop-shadow-[0_1px_1px_rgb(0_0_0/80%)]"
      >
        <path
          d="M10 1.5 17 17.5 10 13.6 3 17.5z"
          fill="#ffe27a"
          stroke="#6a4a0c"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M10 3.8 10 13.6 4.6 16.4z" fill="#fff6cf" opacity="0.8" />
      </svg>
    </span>
  )
}

const PIN_TONES = {
  quest: { fill: "#5fd0f2", deep: "#1677b8" },
  msq: { fill: "#ffb04a", deep: "#b4560c" },
  complete: { fill: "#8ee05a", deep: "#2f7d1a" },
  flag: { fill: "#ff6a52", deep: "#9a1d0e" },
} as const

/* A teardrop map pin, like quest and aetheryte markers. */
function MinimapPin({
  className,
  tone = "quest",
  ...props
}: Omit<React.ComponentProps<"svg">, "children"> & {
  tone?: keyof typeof PIN_TONES
}) {
  const colors = PIN_TONES[tone]
  return (
    <svg
      viewBox="0 0 16 20"
      aria-hidden="true"
      data-slot="minimap-pin"
      data-tone={tone}
      className={cn(
        "h-[calc(var(--minimap-size)*0.11)] w-[calc(var(--minimap-size)*0.088)] drop-shadow-[0_1px_1px_rgb(0_0_0/65%)]",
        className
      )}
      {...props}
    >
      <path
        d="M8 1.2C11.8 4.8 14.2 8.4 14.2 11.6 14.2 15.4 11.4 18.4 8 18.4S1.8 15.4 1.8 11.6C1.8 8.4 4.2 4.8 8 1.2z"
        fill={colors.fill}
        stroke={colors.deep}
        strokeWidth="1.4"
      />
      <circle
        cx="8"
        cy="12"
        r="2.2"
        fill="#fff"
        stroke={colors.deep}
        strokeWidth="0.8"
      />
      <path
        d="M5 7.2C6 5.6 7 4.6 8 3.6"
        stroke="#fff"
        strokeWidth="1"
        opacity="0.7"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}

/* A place name printed on the parchment. It scales with the map. */
function MinimapLabel({
  className,
  x,
  y,
  style,
  ...props
}: React.ComponentProps<"span"> & { x: number; y: number }) {
  return (
    <span
      data-slot="minimap-label"
      className={cn(
        "absolute -translate-x-1/2 -translate-y-1/2 font-xiv-serif text-[calc(var(--minimap-size)*0.05)] leading-none font-semibold whitespace-nowrap text-[#5c4a2c]/80 [text-shadow:0_0_2px_rgb(239_230_196/80%)]",
        className
      )}
      style={{ left: `${position(x)}%`, top: `${position(y)}%`, ...style }}
      {...props}
    />
  )
}

/*
 * A ring of dots drawn in SVG: CSS `border-dotted` on a circle fuses into a
 * solid line in Chromium. The dot count follows the element's laid-out size,
 * so the dots keep their size and pitch at any diameter: about 2px on a 4.5px
 * pitch, as on neon-minimap-map-patch70-01.
 *
 * straddle centres the dots on the element's edge instead of inside it, so
 * the outer half of every gap shows what lies outside. square draws 2px
 * blocks rather than round dots.
 */
function DottedRing({
  color,
  dot = 2.2,
  pitch = 4.5,
  straddle = false,
  square = false,
}: {
  color: string
  dot?: number
  pitch?: number
  straddle?: boolean
  square?: boolean
}) {
  const ref = React.useRef<SVGSVGElement>(null)
  const [size, setSize] = React.useState(0)
  React.useLayoutEffect(() => {
    // The parent's layout width, which a zoom transform doesn't change.
    const parent = ref.current?.parentElement
    if (!parent) return
    const measure = () => setSize(parent.offsetWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(parent)
    return () => observer.disconnect()
  }, [])
  const stroke = size > 0 ? (dot * 100) / size : 0
  const r = straddle ? 50 : 50 - stroke / 2
  // The circumference in px, then a whole number of dots around it.
  const length = (Math.PI * 2 * r * size) / 100
  const count = size > 0 ? Math.max(8, Math.round(length / pitch)) : 0
  // A square dot is a dash as long as the dot is wide.
  const dash = square && count ? Math.min(0.9, dot / (length / count)) : 0.001
  return (
    <svg
      ref={ref}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      {count ? (
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap={square ? "butt" : "round"}
          pathLength={count}
          strokeDasharray={`${dash} ${1 - dash}`}
        />
      ) : null}
    </svg>
  )
}

/* The dotted orange circle marking where a quest's target can be found. */
function MinimapArea({
  className,
  x,
  y,
  radius,
  style,
  children,
  ...props
}: React.ComponentProps<"span"> & { x: number; y: number; radius: number }) {
  const r = clamp(finite(radius, 0), 0, 100)
  return (
    <span
      data-slot="minimap-area"
      aria-hidden="true"
      className={cn(
        "absolute rounded-full bg-[radial-gradient(circle,rgb(255_160_60/38%),rgb(240_120_30/28%))]",
        className
      )}
      style={{
        left: `${position(x) - r}%`,
        top: `${position(y) - r}%`,
        width: `${r * 2}%`,
        height: `${r * 2}%`,
        ...style,
      }}
      {...props}
    >
      <DottedRing color="#f08a2a" />
      {children}
    </span>
  )
}

/* The column at the right of the disc: weather, zoom and settings. */
function MinimapControls({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="minimap-controls"
      className={cn(
        "col-start-2 row-start-1 -ml-[calc(var(--minimap-size)*0.085)] flex h-(--minimap-size) flex-col items-center [&>[data-shape=round]]:mt-[calc(var(--minimap-size)*0.03)] [&>[data-shape=round]]:translate-x-[calc(var(--minimap-size)*0.01)]",
        className
      )}
      {...props}
    />
  )
}

const minimapZoomLabel = (zoom: number) => `Zoom ${round(zoom)}×`

/*
 * The zoom buttons, spaced for the E on the bezel between them. The game shows
 * no scale, so a visually hidden output says it ("Zoom 1.5×") and is announced
 * when it changes. getValueLabel words it differently.
 */
function MinimapZoom({
  className,
  children,
  "aria-label": ariaLabel = "Minimap zoom",
  getValueLabel = minimapZoomLabel,
  ...props
}: React.ComponentProps<"div"> & {
  getValueLabel?: (zoom: number) => string
}) {
  const { zoom } = useMinimap()
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="minimap-zoom"
      className={cn(
        "mt-[calc(var(--minimap-size)*0.177)] flex translate-x-[calc(var(--minimap-size)*0.025)] flex-col items-center gap-[calc(var(--minimap-size)*0.14)]",
        className
      )}
      {...props}
    >
      {children}
      <output aria-live="polite" className="sr-only">
        {getValueLabel(zoom)}
      </output>
    </div>
  )
}

/* Clear Skies: a cream sun with a soft halo on blue sky, as on the Gridania HUD. */
function ClearSkies() {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      data-slot="minimap-weather-icon"
      className="size-full"
    >
      <defs>
        <radialGradient id={`${id}-sky`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.45" stopColor="#d9e6f2" />
          <stop offset="0.66" stopColor="#8fb4e2" />
          <stop offset="0.86" stopColor="#5a86c4" />
          <stop offset="1" stopColor="#36598f" />
        </radialGradient>
        <linearGradient id={`${id}-sun`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdfcef" />
          <stop offset="0.55" stopColor="#efecd2" />
          <stop offset="1" stopColor="#d6d3b2" />
        </linearGradient>
        <filter id={`${id}-halo`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <rect width="40" height="40" fill={`url(#${id}-sky)`} />
      <circle
        cx="20"
        cy="20"
        r="13.5"
        fill="#fffbe6"
        opacity="0.7"
        filter={`url(#${id}-halo)`}
      />
      <circle cx="20" cy="20" r="11.6" fill={`url(#${id}-sun)`} />
    </svg>
  )
}

/* The current weather, in a bronze ring. Without children that show something, it shows Clear Skies. */
function MinimapWeather({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  const filled = hasContent(children)
  return (
    <span
      data-slot="minimap-weather"
      className={cn(
        "relative -mt-[calc(var(--minimap-size)*0.025)] grid size-[calc(var(--minimap-size)*0.16)] -translate-x-[calc(var(--minimap-size)*0.06)] place-items-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_48%_45%,#fffdf2,#f4efcf_40%,#dfe7ef_50%,#93b6e2_68%,#5384c8_86%,#2f5490)] shadow-[0_0_0_1px_#2e2412,0_0_0_3px_#a28d5e,0_0_0_4px_#5e4c2c,0_0_0_5px_rgb(20_14_6/85%),0_2px_4px_rgb(0_0_0/60%)]",
        className
      )}
      {...props}
    >
      {filled ? children : <ClearSkies />}
    </span>
  )
}

/*
 * Keyboard focus over the map art, which is the same in every theme: a pale
 * band between two dark ones (#0b0b0b, #fff4d6, #0b0b0b), so one of them
 * stands out at 3:1 or more on the parchment, the bezel or the scene. In
 * forced colours the shadows drop and the band is a Highlight outline; the
 * buttons, whose fills drop too, keep a ButtonText edge.
 *
 * Disabled buttons darken their own brass and fade their glyph: the zoom
 * steppers stay focusable at their limits, and a filter would dull this ring.
 */
const hudFocusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#fff4d6] focus-visible:outline-solid focus-visible:ring-4 focus-visible:ring-[#0b0b0b] forced-colors:border forced-colors:border-solid forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-[Highlight]"

const hudDisabled =
  "forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:aria-pressed:border-[GrayText]"

const minimapButtonClassName = cn(
  "inline-grid shrink-0 place-items-center text-[#1d1408] outline-none select-none hover:brightness-115 active:brightness-90 forced-colors:aria-pressed:border-2 forced-colors:aria-pressed:border-[Highlight] data-disabled:pointer-events-none",
  hudFocusRing,
  hudDisabled
)

const minimapShapedButtonClassName = cn(
  minimapButtonClassName,
  "data-[shape=square]:size-[calc(var(--minimap-size)*0.105)] data-[shape=square]:rounded-[0.3rem] data-[shape=square]:bg-[linear-gradient(to_bottom,#e2cc8a,#c4a060_35%,#93774a_70%,#745c38)] data-[shape=square]:shadow-[0_0_0_1px_#2a1d0c,inset_0_1px_0_rgb(255_255_255/45%),0_1px_2px_rgb(0_0_0/60%)] data-[shape=square]:[&_svg]:size-[68%]",
  "data-[shape=round]:size-[calc(var(--minimap-size)*0.135)] data-[shape=round]:rounded-full data-[shape=round]:bg-[radial-gradient(circle_at_50%_40%,#4a4436,#262219_70%)] data-[shape=round]:text-[#d8bf82] data-[shape=round]:shadow-[0_0_0_2px_#a89466,0_0_0_3px_#1b140a,0_2px_3px_rgb(0_0_0/60%)] data-[shape=round]:[&_svg]:size-[55%]",
  "data-disabled:data-[shape=round]:text-[#6f6751] data-disabled:data-[shape=square]:bg-[linear-gradient(to_bottom,#8f866c,#766b52_35%,#5a503d_70%,#463d2e)] data-disabled:data-[shape=square]:text-[#1d1408]/55 forced-colors:data-disabled:data-[shape=round]:text-[GrayText] forced-colors:data-disabled:data-[shape=square]:text-[GrayText]"
)

/* A small brass tile, like the zoom buttons. */
function MinimapButton({
  className,
  shape = "square",
  ...props
}: React.ComponentProps<typeof ButtonPrimitive> & {
  shape?: "square" | "round"
}) {
  return (
    <ButtonPrimitive
      data-shape={shape}
      className={
        typeof className === "function"
          ? (state) => cn(minimapShapedButtonClassName, className(state))
          : cn(minimapShapedButtonClassName, className)
      }
      {...props}
    />
  )
}

function MinimapZoomIn({
  "aria-label": ariaLabel = "Zoom in",
  children,
  disabled,
  onClick,
  ...props
}: React.ComponentProps<typeof MinimapButton>) {
  const { zoom, maxZoom, setZoom } = useMinimap()
  return (
    <MinimapButton
      focusableWhenDisabled
      {...props}
      aria-label={ariaLabel}
      disabled={disabled || zoom >= maxZoom}
      onClick={(event, details) => {
        onClick?.(event, details)
        if (!event.defaultPrevented) setZoom(zoom + 0.5)
      }}
    >
      {orFallback(
        children,
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M6 1.5v9M1.5 6h9" stroke="currentColor" strokeWidth="2.4" />
        </svg>
      )}
    </MinimapButton>
  )
}

function MinimapZoomOut({
  "aria-label": ariaLabel = "Zoom out",
  children,
  disabled,
  onClick,
  ...props
}: React.ComponentProps<typeof MinimapButton>) {
  const { zoom, minZoom, setZoom } = useMinimap()
  return (
    <MinimapButton
      focusableWhenDisabled
      {...props}
      aria-label={ariaLabel}
      disabled={disabled || zoom <= minZoom}
      onClick={(event, details) => {
        onClick?.(event, details)
        if (!event.defaultPrevented) setZoom(zoom - 0.5)
      }}
    >
      {orFallback(
        children,
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M1.5 6h9" stroke="currentColor" strokeWidth="2.4" />
        </svg>
      )}
    </MinimapButton>
  )
}

/* The round settings button under the zoom buttons, with a gold cog. */
function MinimapSettings({
  "aria-label": ariaLabel = "Minimap settings",
  children,
  ...props
}: Omit<React.ComponentProps<typeof MinimapButton>, "shape">) {
  return (
    <MinimapButton shape="round" aria-label={ariaLabel} {...props}>
      {orFallback(
        children,
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-[68%]! drop-shadow-[0_1px_1px_rgb(0_0_0/80%)] in-data-disabled:opacity-45 in-data-disabled:saturate-0 forced-colors:in-data-disabled:opacity-100 forced-colors:in-data-disabled:[&>path]:fill-[GrayText] forced-colors:in-data-disabled:[&>path]:stroke-[GrayText]"
        >
          <path
            fillRule="evenodd"
            d="M10.3 1.6h3.4l.5 2.7a8 8 0 0 1 2 .8l2.2-1.6 2.4 2.4-1.6 2.2a8 8 0 0 1 .8 2l2.7.5v3.4l-2.7.5a8 8 0 0 1-.8 2l1.6 2.2-2.4 2.4-2.2-1.6a8 8 0 0 1-2 .8l-.5 2.7h-3.4l-.5-2.7a8 8 0 0 1-2-.8l-2.2 1.6-2.4-2.4 1.6-2.2a8 8 0 0 1-.8-2l-2.7-.5v-3.4l2.7-.5a8 8 0 0 1 .8-2L3.2 5.9l2.4-2.4 2.2 1.6a8 8 0 0 1 2-.8zM12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z"
            fill="#d9b864"
            stroke="#5a4214"
            strokeWidth="0.7"
          />
        </svg>
      )}
    </MinimapButton>
  )
}

/* A map coordinate to one decimal; a missing one reads "--". */
const coordinate = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value.toFixed(1) : "--"

/* The X / Y readout under the map. */
function MinimapCoordinates({
  className,
  x,
  y,
  ...props
}: Omit<React.ComponentProps<"p">, "children"> & { x: number; y: number }) {
  return (
    <p
      data-slot="minimap-coordinates"
      className={cn(
        "col-start-1 mt-[calc(var(--minimap-size)*0.04)] text-center text-[0.8125rem] tracking-wide text-[#f0e5c9] tabular-nums xiv-hud-outline",
        className
      )}
      {...props}
    >
      X: {coordinate(x)} Y: {coordinate(y)}
    </p>
  )
}

/*
 * The Map window (area map): an empty title bar with the close button, the
 * parchment map, a column of square tools down the left edge above a zoom
 * slider, and the region and area names over a dark band at the top left.
 * Sizes are the patch 7.0 window at 1:1.
 */
function AreaMap({
  className,
  children,
  onClose,
  ...props
}: React.ComponentProps<typeof Window> & {
  /* Shows the close button and runs when it is pressed. */
  onClose?: () => void
}) {
  return (
    <Window
      data-area-map=""
      className={cn(
        "relative h-[26.5625rem] w-[30.8125rem] shrink-0 overflow-hidden",
        className
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="h-[1.3125rem] shrink-0 bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-window-top),white_24%),color-mix(in_oklab,var(--xiv-window-top),white_19%)_60%,color-mix(in_oklab,var(--xiv-window-top),white_15%))] shadow-[0_1px_0_rgb(0_0_0/45%)]"
      />
      {onClose ? (
        <WindowClose
          onClick={onClose}
          className="absolute top-0 right-0 z-20 mr-0 size-[1.75rem] rounded-full bg-[radial-gradient(circle,#1b1915_58%,#7c6440_64%,#d8bf86_72%,#8a7048_86%,#2a2116)] p-[0.3rem] shadow-[0_1px_2px_rgb(0_0_0/70%)]"
        />
      ) : null}
      {children}
    </Window>
  )
}

/*
 * The parchment under the title bar. Its world layer scales with zoom (a
 * positive, finite factor; anything else draws at 1).
 *
 * Like the minimap, it is one image to assistive tech: give it a name and a
 * `description` of the markers on it (counts and directions), linked with
 * aria-describedby. For markers people can press, pass role="group" instead.
 */
function AreaMapView({
  className,
  children,
  zoom = 1,
  description,
  "aria-label": ariaLabel = "Area map",
  "aria-describedby": ariaDescribedBy,
  ...props
}: React.ComponentProps<"div"> & {
  zoom?: number
  /* What the map shows, for assistive tech: marker counts and directions. */
  description?: React.ReactNode
}) {
  const scale = finite(zoom, 1) > 0 ? finite(zoom, 1) : 1
  const descriptionId = `${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}-description`
  const described = hasContent(description)
  return (
    <div
      role="img"
      aria-label={ariaLabel}
      aria-describedby={describedBy(
        described && descriptionId,
        ariaDescribedBy
      )}
      data-slot="area-map-view"
      className={cn(
        "relative min-h-0 flex-1 overflow-hidden bg-[#2c2519] shadow-[inset_0_0_0_1px_rgb(40_30_14/60%)]",
        className
      )}
      {...props}
    >
      {described ? (
        <span id={descriptionId} className="sr-only">
          {description}
        </span>
      ) : null}
      <div
        data-slot="area-map-world"
        className="absolute inset-0 origin-[60%_55%] transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  )
}

/* Stand-in Urqopacha parchment: pale uplands, hatched lowlands, rivers and the grid. */
function AreaMapTerrain({
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children">) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  return (
    <svg
      viewBox="0 0 485 396"
      preserveAspectRatio="none"
      aria-hidden="true"
      data-slot="area-map-terrain"
      className={cn("absolute inset-0 size-full", className)}
      {...props}
    >
      <defs>
        <radialGradient id={`${id}-land`} cx="0.55" cy="0.55" r="0.75">
          <stop offset="0" stopColor="#d8ca86" />
          <stop offset="0.6" stopColor="#d1bf7f" />
          <stop offset="1" stopColor="#c5b272" />
        </radialGradient>
        <pattern
          id={`${id}-hatch`}
          width="3"
          height="3"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="3" height="3" fill="#a88f58" />
          <path d="M0 0v3" stroke="#8f7744" strokeWidth="1.2" />
        </pattern>
        <pattern
          id={`${id}-grid`}
          width="33"
          height="33"
          patternUnits="userSpaceOnUse"
          x="6"
          y="-4"
        >
          <path
            d="M33 0H0v33"
            fill="none"
            stroke="#efe4b4"
            strokeWidth="0.8"
            opacity="0.55"
          />
        </pattern>
        <filter id={`${id}-rough`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.05"
            numOctaves="3"
            seed="3"
          />
          <feDisplacementMap in="SourceGraphic" scale="7" />
        </filter>
        <filter id={`${id}-cloud`} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012"
            numOctaves="2"
            seed="11"
          />
          <feColorMatrix values="0 0 0 0 0.96 0 0 0 0 0.92 0 0 0 0 0.7 0 0 0 0.4 -0.12" />
        </filter>
      </defs>
      <rect width="485" height="396" fill={`url(#${id}-land)`} />
      <rect width="485" height="396" filter={`url(#${id}-cloud)`} />
      <g filter={`url(#${id}-rough)`} stroke="#7c6331" strokeWidth="1.2">
        <path
          d="M106 -6C110 30 104 70 110 110 116 140 124 168 134 190 146 168 160 140 176 118 196 100 224 98 228 74 232 40 230 10 228 -6z"
          fill={`url(#${id}-hatch)`}
        />
        <path
          d="M362 -6C368 30 360 64 370 100 380 136 404 168 426 196 434 206 440 214 444 218 450 196 462 170 474 150 482 136 490 128 490 128V-6z"
          fill={`url(#${id}-hatch)`}
        />
        <path
          d="M-6 292C30 290 70 276 104 262 124 254 138 252 140 266 138 300 118 330 110 360 104 380 102 392 100 400H-6z"
          fill={`url(#${id}-hatch)`}
        />
      </g>
      <rect width="485" height="396" fill={`url(#${id}-grid)`} />
      <g
        filter={`url(#${id}-rough)`}
        fill="none"
        stroke="#8a6c32"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.85"
      >
        <path d="M200 -4C206 30 196 56 214 80 230 100 228 130 252 150 266 162 276 176 288 190" />
        <path d="M214 80C240 76 262 90 286 82 306 76 320 92 340 100" />
        <path d="M252 150C232 166 214 172 196 196 186 210 166 226 150 246" />
        <path d="M288 190C306 204 330 208 352 202 372 196 386 212 404 222 430 236 452 238 490 236" />
        <path d="M300 30C312 52 330 64 336 86M398 238C392 262 404 282 398 306" />
        <path d="M204 298C220 318 236 330 240 348 244 362 262 376 274 400" />
        <path d="M30 150C40 170 34 190 50 212M68 214C80 232 96 246 104 262" />
        <path d="M320 300C350 296 372 318 410 312 440 306 458 324 490 330" />
        <path d="M410 312C414 340 430 356 446 400" />
      </g>
    </svg>
  )
}

/* Puts a marker at x% / y% of the map. */
function AreaMapMarker({
  className,
  x,
  y,
  style,
  ...props
}: React.ComponentProps<"span"> & { x: number; y: number }) {
  return (
    <span
      data-slot="area-map-marker"
      className={cn(
        "absolute z-10 grid -translate-x-1/2 -translate-y-1/2 place-items-center",
        className
      )}
      style={{ left: `${position(x)}%`, top: `${position(y)}%`, ...style }}
      {...props}
    />
  )
}

/*
 * A quest area: a dotted orange ring around an amber wash that deepens toward
 * the rim. Size is a share of the map's width. Sampled on
 * neon-minimap-map-patch70-01: 2px dots #ff8600 on a 4.5px pitch, centred on
 * the wash's edge, so the outer half of each gap is bare parchment (#d5c688)
 * and the inner half the wash (#c89a50); the wash darkens the parchment about
 * 30% at the centre and 53% at the rim.
 */
function AreaMapArea({
  className,
  x,
  y,
  size,
  style,
  children,
  ...props
}: React.ComponentProps<"span"> & { x: number; y: number; size: number }) {
  return (
    <span
      data-slot="area-map-area"
      aria-hidden="true"
      className={cn(
        "absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_closest-side,rgb(190_110_30/30%),rgb(190_110_30/36%)_55%,rgb(190_110_30/50%)_92%,rgb(190_110_30/54%))]",
        className
      )}
      style={{
        left: `${position(x)}%`,
        top: `${position(y)}%`,
        width: `${clamp(finite(size, 0), 0, 100)}%`,
        ...style,
      }}
      {...props}
    >
      <DottedRing color="#ff8600" straddle square />
      {children}
    </span>
  )
}

/*
 * The blue quill that marks a quest area's objective: a fat feather from top
 * left to bottom right, pale at the tip and sky blue toward the shaft, in a
 * navy outline. 17px corner to corner, as in the reference.
 */
function AreaMapQuill({
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children">) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  return (
    <svg
      viewBox="2 2 19 19"
      aria-hidden="true"
      data-slot="area-map-quill"
      className={cn(
        "size-[1.1875rem] drop-shadow-[0_1px_1px_rgb(0_0_0/45%)]",
        className
      )}
      {...props}
    >
      <defs>
        <linearGradient id={`${id}-vane`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d4f1ff" />
          <stop offset="0.45" stopColor="#97d3f6" />
          <stop offset="1" stopColor="#4aa4de" />
        </linearGradient>
      </defs>
      <path
        d="M3.4 3.2C3.6 7.6 6 11.4 10 14.8l6 5.4 3.4.4-.4-1.2-4.2-4.4C13 11.4 9.6 6.4 3.4 3.2z"
        fill={`url(#${id}-vane)`}
        stroke="#123250"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M4.8 5.4C6.6 8.6 9.2 11.6 12.6 14.4"
        stroke="#f2fbff"
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

/* A small red map pin. */
function AreaMapPin({
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children">) {
  return (
    <svg
      viewBox="0 0 12 14"
      aria-hidden="true"
      data-slot="area-map-pin"
      className={cn(
        "h-[0.875rem] w-3 translate-x-[30%] -translate-y-[30%]",
        className
      )}
      {...props}
    >
      <path
        d="M3.6 8.4 1 13.4"
        stroke="#3a2a18"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle
        cx="6"
        cy="5.4"
        r="4.4"
        fill="#d5562a"
        stroke="#5a1c0a"
        strokeWidth="0.8"
      />
      <circle cx="4.7" cy="4" r="1.5" fill="#f7b48a" />
    </svg>
  )
}

/*
 * The left edge: 16px square tools stacked from the title bar down, 6px
 * apart. The zoom slider keeps 8px above it.
 */
function AreaMapTools({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="area-map-tools"
      className={cn(
        "absolute top-[0.625rem] left-[0.5625rem] z-20 flex flex-col items-center gap-[0.375rem]",
        className
      )}
      {...props}
    />
  )
}

/*
 * Embossed antique brass, mapped from neon-minimap-map-patch70-01 (16px faces
 * at 1:1). Light falls on two corners: the top left (#b28a4d, fading over 8px
 * across and 13px down) and the bottom right (#a98349, over 8px and 10px),
 * with the darker brass between and in the other two corners (#6f5a37). A 1px lit rim runs along the top and left, a dark one along the
 * bottom and right, inside a #36321f outline with a soft dark halo. The
 * glyphs are engraved: black, 12px, with a pale lip below and to the right
 * (#e5c977). A pressed toggle's face is lighter (#8a7554 between #d0a86b and
 * #c6a067) inside the pale ring; the zoom steppers are lighter still
 * (#816944 between #c29859 and #c39758).
 */
const areaMapToolClassName = cn(
  "relative inline-grid size-4 shrink-0 place-items-center rounded-[0.1875rem] text-[#140e06] outline-none select-none",
  "bg-[radial-gradient(ellipse_0.5rem_0.875rem_at_0_0,var(--tool-lit,#b48c4e),color-mix(in_oklab,var(--tool-lit,#b48c4e),var(--tool-base,#6f5a37)_20%)_30%,color-mix(in_oklab,var(--tool-lit,#b48c4e),var(--tool-base,#6f5a37)_70%)_55%,transparent_85%),radial-gradient(ellipse_0.5rem_0.625rem_at_100%_100%,var(--tool-glint,#a98349),var(--tool-glint,#a98349)_30%,color-mix(in_oklab,var(--tool-glint,#a98349),var(--tool-base,#6f5a37)_45%)_60%,transparent_95%),linear-gradient(var(--tool-base,#6f5a37),var(--tool-base,#6f5a37))]",
  "shadow-[inset_1px_1px_0_rgb(255_240_160/36%),inset_-1px_-1px_0_rgb(40_26_8/35%),0_0_0_1px_#36321f,0_0_1px_2px_rgb(28_24_12/40%)]",
  "[&_svg]:size-3 [&_svg]:drop-shadow-[1px_1px_0_rgb(236_206_124/55%)] forced-colors:[&_svg]:filter-none",
  "hover:brightness-115 active:brightness-90 data-disabled:pointer-events-none data-disabled:text-[#140e06]/60 data-disabled:[--tool-base:#4a4234] data-disabled:[--tool-glint:#655a46] data-disabled:[--tool-lit:#6b604b] data-disabled:[&_svg]:drop-shadow-none",
  hudFocusRing,
  hudDisabled,
  "forced-colors:aria-pressed:border-2 forced-colors:aria-pressed:border-[Highlight]",
  "aria-pressed:shadow-[inset_1px_1px_0_rgb(255_240_170/45%),inset_-1px_-1px_0_rgb(40_26_8/35%),0_0_0_1px_#1e1d18,0_0_0_2px_#bea26e,0_-1px_0_2px_#e0e0cb,0_1px_0_2px_#896629] aria-pressed:[--tool-base:#8a7554] aria-pressed:[--tool-glint:#c6a067] aria-pressed:[--tool-lit:#d4ac6e]"
)

/* The zoom steppers' lighter brass. */
const areaMapStepperClassName =
  "[--tool-base:#816944] [--tool-glint:#c39758] [--tool-lit:#c8a05e]"

/* A square bronze tool. A pressed toggle is lit, with a pale outer ring. */
function AreaMapTool({
  className,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      data-area-map-tool=""
      className={
        typeof className === "function"
          ? (state) => cn(areaMapToolClassName, className(state))
          : cn(areaMapToolClassName, className)
      }
      {...props}
    />
  )
}

const areaMapZoomLabel = (zoom: number) => `Zoom ${Math.round(zoom * 100)}%`

/*
 * The vertical zoom slider: +, the track and its thumb, then −. Zoom runs from
 * min to max. The range, step and zoom are made finite once: max is at least
 * min, the step is positive, and the zoom is clamped into the range. A fixed
 * range (min = max) puts the thumb at the bottom and leaves both steppers
 * inactive. The game shows no scale, so a visually hidden output says it
 * ("Zoom 115%") and is announced when it changes; getValueLabel words it
 * differently.
 *
 * The rail and thumb are mapped from the same reference: a 4px rail lit on
 * its left (#4b391f, #b99565, #9c7d55, #60513a), and a 17 × 10px bright gold
 * thumb (#a68b5f, lit to #fccb7d at two corners) with a 10px slot that has a
 * pale lip under it.
 */
function AreaMapZoom({
  className,
  zoom,
  min = 1,
  max = 2,
  step = 0.25,
  onZoomChange,
  "aria-label": ariaLabel = "Map zoom",
  getValueLabel = areaMapZoomLabel,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  zoom: number
  min?: number
  max?: number
  step?: number
  onZoomChange: (zoom: number) => void
  getValueLabel?: (zoom: number) => string
}) {
  const low = finite(min, 1)
  const high = Math.max(low, finite(max, 2))
  const increment = finite(step, 0) > 0 ? finite(step, 0) : 0.25
  const value = clamp(finite(zoom, low), low, high)
  const share = high > low ? (value - low) / (high - low) : 0
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="area-map-zoom"
      className={cn("mt-0.5 flex flex-col items-center", className)}
      {...props}
    >
      {/* At either limit the stepper stays focusable (aria-disabled), so focus isn't lost. */}
      <AreaMapTool
        aria-label="Zoom in"
        disabled={value >= high}
        focusableWhenDisabled
        className={areaMapStepperClassName}
        onClick={() => onZoomChange(round(Math.min(high, value + increment)))}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="2" />
        </svg>
      </AreaMapTool>
      <span
        aria-hidden="true"
        className="relative my-px h-[5.25rem] w-[2px] bg-[linear-gradient(to_right,#b99565_50%,#9c7d55_50%)] shadow-[-1px_0_0_#4b391f,1px_0_0_#60513a] forced-colors:bg-[CanvasText]"
      >
        <span
          data-area-map-zoom-thumb=""
          className="absolute left-1/2 h-[0.625rem] w-[1.0625rem] -translate-x-1/2 -translate-y-1/2 rounded-[0.1875rem] bg-[radial-gradient(ellipse_at_100%_0,#fccb7d,#efc57a_22%,transparent_62%),radial-gradient(ellipse_at_0_100%,#fdcc7d,#f2c678_28%,transparent_66%),linear-gradient(#a68b5f,#a68b5f)] shadow-[inset_0_1px_0_rgb(255_236_190/45%),inset_0_-1px_0_#896b46,0_0_0_1px_#383326,0_0_1px_2px_rgb(28_24_12/35%)] transition-[top] duration-300 after:absolute after:inset-x-[0.25rem] after:top-1/2 after:h-[2px] after:-translate-y-1/2 after:bg-[#2f2b22] after:shadow-[0_1px_0_#e2d296] after:content-[''] motion-reduce:transition-none forced-colors:border forced-colors:border-solid forced-colors:border-[CanvasText] forced-colors:bg-[Canvas]"
          style={{ top: `${(1 - share) * 100}%` }}
        />
      </span>
      <AreaMapTool
        aria-label="Zoom out"
        disabled={value <= low}
        focusableWhenDisabled
        className={areaMapStepperClassName}
        onClick={() => onZoomChange(round(Math.max(low, value - increment)))}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M1 6h10" stroke="currentColor" strokeWidth="2" />
        </svg>
      </AreaMapTool>
      <output aria-live="polite" className="sr-only">
        {getValueLabel(value)}
      </output>
    </div>
  )
}

/*
 * The region and area names at the top left, over a dark band. The band runs
 * from the window's left edge, behind the tools, and on neon-minimap-map-patch70-01
 * darkens the parchment about half to x≈215, then fades out by x≈300; its
 * bottom edge fades over 9px.
 */
function AreaMapZones({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="area-map-zones"
      className={cn(
        "absolute top-[1.4375rem] left-[1.875rem] z-10 flex w-[13.75rem] flex-col items-start pt-1.5 pb-2 pl-0.5 [&>[data-slot=area-map-zone]+[data-slot=area-map-subzone]]:-mt-[0.1875rem]",
        "before:absolute before:inset-y-0 before:-right-[3.125rem] before:-left-[1.75rem] before:-z-1 before:bg-[linear-gradient(to_right,rgb(0_0_0/52%)_71%,rgb(0_0_0/46%)_81%,rgb(0_0_0/38%)_88%,rgb(0_0_0/20%)_94%,transparent)] before:[mask-image:linear-gradient(to_bottom,black_calc(100%-0.5625rem),transparent)] before:content-['']",
        className
      )}
      {...props}
    />
  )
}

const areaMapZoneButtonClassName = cn(
  "inline-grid size-4 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_50%_35%,#5a5953,#3e3d38_70%,#2a2925)] text-[#e4e1e4] shadow-[0_0_0_1px_#1c1b17,inset_0_1px_0_rgb(255_255_255/22%)] outline-none hover:brightness-125 active:brightness-90 data-disabled:pointer-events-none data-disabled:bg-[radial-gradient(circle_at_50%_35%,#3d3c3a,#2c2c2a_70%,#1f1e1c)] data-disabled:text-[#e4e1e4]/40",
  hudFocusRing,
  hudDisabled
)

/* A row: the round ▷ button that lists the region's areas, then the name. */
function AreaMapZone({
  className,
  children,
  label,
  ...props
}: Omit<React.ComponentProps<typeof ButtonPrimitive>, "children"> & {
  label: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div
      data-slot="area-map-zone"
      className="flex h-[1.375rem] items-center gap-[0.3125rem]"
    >
      <ButtonPrimitive
        className={
          typeof className === "function"
            ? (state) => cn(areaMapZoneButtonClassName, className(state))
            : cn(areaMapZoneButtonClassName, className)
        }
        {...props}
      >
        <svg viewBox="0 0 10 10" aria-hidden="true" className="size-2.5">
          <path
            d="M3 1.6 8 5 3 8.4z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        </svg>
      </ButtonPrimitive>
      <span className="flex items-center gap-1.5 text-[0.875rem] leading-none text-[#f3ead6] xiv-hud-outline">
        {label}
        {children}
      </span>
    </div>
  )
}

/* An empty sub-area row under an area: "> --". */
function AreaMapSubzone({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="area-map-subzone"
      className={cn(
        "ml-[1.5625rem] h-[1.0625rem] text-[0.75rem] leading-[1.0625rem] text-[#ecebe6] xiv-hud-outline",
        className
      )}
      {...props}
    >
      <span aria-hidden="true">&gt; </span>
      {hasContent(children) ? children : "--"}
    </p>
  )
}

/*
 * The gold wing after an area name (flying unlocked). Mapped from
 * neon-minimap-map-patch70-01, 14 by 13px: a plume, cream along its top
 * (#f2dbb7) and orange below (#e2a74a), from the tip at the top right down to
 * the left; under it a long feather dropping at the left end, a short one
 * angling down to the right and one pointing right, in darker orange with a
 * dark brown edge (#4b3b24).
 */
function AreaMapWing({
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children">) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  return (
    <svg
      viewBox="0 0 14 13"
      aria-hidden="true"
      data-slot="area-map-wing"
      className={cn(
        "h-[0.8125rem] w-[0.875rem] drop-shadow-[0_1px_1px_rgb(0_0_0/60%)]",
        className
      )}
      {...props}
    >
      <defs>
        <linearGradient id={`${id}-wing`} x1="0.6" y1="0" x2="0.45" y2="1">
          <stop offset="0" stopColor="#f8e4c0" />
          <stop offset="0.4" stopColor="#efb45c" />
          <stop offset="1" stopColor="#dc9a40" />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinecap="round">
        <path
          d="M2.2 8Q1.3 10 0.7 12.2M4.6 8.6Q6 10 7.2 11.6M4.8 8.4 11.2 8.1"
          stroke="#4b3b24"
          strokeWidth="2.1"
        />
        <path
          d="M2.2 8Q1.3 10 0.7 12.2M4.6 8.6Q6 10 7.2 11.6M4.8 8.4 11.2 8.1"
          stroke="#e2a448"
          strokeWidth="1.1"
        />
      </g>
      <path
        d="M13.8 0.2C12.8 2.4 10.6 4.4 7.6 5.5 5.4 6.4 3.2 6.8 1 8.4 3.4 9.1 5.6 8.7 7.8 7.9 11.2 6.7 13.7 4.2 13.8 0.2z"
        fill={`url(#${id}-wing)`}
        stroke="#4b3b24"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
      <path
        d="M13.2 1.1C11.9 3 10 4.6 7.5 5.6 5.2 6.5 3.2 7 1.9 7.9"
        stroke="#fbe8c4"
        strokeWidth="0.7"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

export {
  AreaMap,
  AreaMapArea,
  AreaMapMarker,
  AreaMapPin,
  AreaMapQuill,
  AreaMapSubzone,
  AreaMapTerrain,
  AreaMapTool,
  AreaMapTools,
  AreaMapView,
  AreaMapWing,
  AreaMapZone,
  AreaMapZones,
  AreaMapZoom,
  Minimap,
  MinimapArea,
  MinimapButton,
  MinimapControls,
  MinimapCoordinates,
  MinimapLabel,
  MinimapMap,
  MinimapMarker,
  MinimapPin,
  MinimapPlayer,
  MinimapSettings,
  MinimapTerrain,
  MinimapWeather,
  MinimapZoom,
  MinimapZoomIn,
  MinimapZoomOut,
  useMinimap,
}
