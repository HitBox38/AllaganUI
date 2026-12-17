import * as React from "react"
import { cn } from "cn"

/* The world, mail, connection and clock readout above the minimap. */
function ServerInfo({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="server-info"
      className={cn(
        "inline-flex items-center gap-2 font-xiv-body text-[1.0625rem] leading-none font-medium whitespace-nowrap xiv-gold-glow [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
}

/* The home world, after its dome-and-door icon. */
function ServerInfoWorld({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="server-info-world"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="size-[1.2em] fill-[#f8f4e8]"
      >
        <path
          fillRule="evenodd"
          d="M1.2 14.8V8.2a6.8 6.8 0 0 1 13.6 0v6.6zM4.9 14.8v-4.3a3.1 3.1 0 0 1 6.2 0v4.3zM6.5 14.8v-2.5L8 11l1.5 1.3v2.5z"
        />
      </svg>
      {children}
    </span>
  )
}

/* Unread letters from the Moogle Delivery Service. The count is a whole number, 0 or more. */
function ServerInfoMail({
  className,
  count: countProp,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & { count: number }) {
  const count =
    typeof countProp === "number" && Number.isFinite(countProp)
      ? Math.max(0, Math.floor(countProp))
      : 0
  return (
    <span
      data-slot="server-info-mail"
      className={cn("inline-flex items-center gap-2", className)}
      {...props}
    >
      <svg
        viewBox="0 0 16 12"
        aria-hidden="true"
        className="h-[0.85em] w-[1.15em]"
      >
        <rect
          x="0.6"
          y="0.6"
          width="14.8"
          height="10.8"
          rx="1.2"
          fill="#f8f4e8"
        />
        <path
          d="M1.2 1.4 8 6.8l6.8-5.4"
          fill="none"
          stroke="#8a6a24"
          strokeWidth="1.3"
        />
      </svg>
      <span aria-hidden="true" className="text-[0.85em]">
        {count}
      </span>
      <span className="sr-only">{`${count} unread ${count === 1 ? "letter" : "letters"}`}</span>
    </span>
  )
}

type ServerInfoConnectionProps = Omit<
  React.ComponentProps<"svg">,
  "children"
> & {
  /* Signal bars lit, 0 to 3. */
  strength?: 0 | 1 | 2 | 3
}

/*
 * The connection fan: three arcs over a dot. Its name says the strength the
 * fan shows ("Connection, 2 of 3 bars") unless aria-label replaces it. The
 * strength is made whole and kept to 0–3 once; drawing and name read it.
 * In forced colours lit bars are CanvasText and dark ones GrayText.
 */
function ServerInfoConnection({
  className,
  strength: strengthProp = 3,
  "aria-label": ariaLabel,
  ...props
}: ServerInfoConnectionProps) {
  const strength =
    typeof strengthProp === "number" && Number.isFinite(strengthProp)
      ? Math.min(3, Math.max(0, Math.floor(strengthProp)))
      : 3
  const bar = (lit: boolean) =>
    lit
      ? "[--bar:#f8f4e8] forced-colors:[--bar:CanvasText]"
      : "[--bar:rgb(248_244_232/25%)] forced-colors:[--bar:GrayText]"
  return (
    <svg
      viewBox="0 0 20 14"
      role="img"
      aria-label={ariaLabel ?? `Connection, ${strength} of 3 bars`}
      data-slot="server-info-connection"
      data-strength={strength}
      className={cn("h-[0.95em] w-[1.35em]", className)}
      {...props}
    >
      <g fill="none" strokeWidth="2.4">
        <path
          d="M1.6 5.2a12 12 0 0 1 16.8 0"
          className={cn("stroke-(--bar)", bar(strength >= 3))}
        />
        <path
          d="M4.6 8.3a7.6 7.6 0 0 1 10.8 0"
          className={cn("stroke-(--bar)", bar(strength >= 2))}
        />
      </g>
      <path
        d="M10 13.4 7.1 10.6a4.2 4.2 0 0 1 5.8 0z"
        className={cn("fill-(--bar)", bar(strength >= 1))}
      />
    </svg>
  )
}

const CLOCK_NAMES = {
  LT: "Local time",
  ST: "Server time",
  ET: "Eorzea time",
} as const

type ServerInfoClockProps = React.ComponentProps<"span"> & {
  kind?: keyof typeof CLOCK_NAMES
}

/* A clock: the white LT, ST or ET plate, then the time. */
function ServerInfoClock({
  className,
  kind = "LT",
  children,
  ...props
}: ServerInfoClockProps) {
  return (
    <span
      data-slot="server-info-clock"
      data-kind={kind}
      className={cn("inline-flex items-center gap-[0.4em]", className)}
      {...props}
    >
      <abbr
        title={CLOCK_NAMES[kind] ?? kind}
        className="inline-grid h-[1.075em] min-w-[2.3em] place-items-center rounded-[0.25em] bg-[linear-gradient(to_bottom,#ffffff,#f1ede2)] px-[0.2em] font-xiv-wide text-[0.8em] leading-none tracking-tight text-[#3a2a08] no-underline shadow-[0_0_0_0.07em_rgb(110_80_20/80%),0_0_0.22em_rgb(190_150_70/70%)] [text-shadow:none]"
      >
        {kind}
      </abbr>
      <span>{children}</span>
    </span>
  )
}

export {
  ServerInfo,
  ServerInfoClock,
  ServerInfoConnection,
  ServerInfoMail,
  ServerInfoWorld,
}
