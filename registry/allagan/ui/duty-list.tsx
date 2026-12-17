import * as React from "react"
import { cn } from "cn"

/* The quest tracker under the minimap: right-aligned, no frame, over the world. */
function DutyList({
  className,
  "aria-label": ariaLabel = "Duty List",
  ...props
}: React.ComponentProps<"ol">) {
  return (
    <ol
      aria-label={ariaLabel}
      data-slot="duty-list"
      className={cn(
        "flex flex-col items-end gap-4 text-right font-xiv-body",
        className
      )}
      {...props}
    />
  )
}

function DutyListQuest({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="duty-list-quest"
      className={cn("flex flex-col items-end gap-[5px]", className)}
      {...props}
    />
  )
}

/*
 * msq: the main scenario disc. side and feature: the bronze and blue drops.
 * report: the green check the game shows once every objective is done and the
 * quest only needs turning in (the last objective is then "Speak with …").
 */
type DutyListIconKind = "msq" | "side" | "feature" | "report"

/* What each marker means, spoken after the quest name (the marker is drawn only). */
const DUTY_LIST_KIND_LABELS: Record<DutyListIconKind, string> = {
  msq: "Main scenario quest",
  side: "Side quest",
  feature: "Feature quest",
  report: "Ready to turn in",
}

/* Quest markers: the bronze-rimmed main scenario disc, the bronze quest drop, the blue feature-quest drop with its + badge, and the green check. */
function DutyListIcon({
  className,
  kind = "side",
  ...props
}: Omit<React.ComponentProps<"svg">, "children"> & {
  kind?: DutyListIconKind
}) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      data-slot="duty-list-icon"
      data-kind={kind}
      className={cn(
        "-my-1.5 size-[2.125rem] shrink-0 drop-shadow-[0_1px_1px_rgb(0_0_0/80%)]",
        className
      )}
      {...props}
    >
      <defs>
        <linearGradient id={`${id}-bronze`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4dfa6" />
          <stop offset="0.5" stopColor="#b48a46" />
          <stop offset="1" stopColor="#5e3f16" />
        </linearGradient>
        <radialGradient id={`${id}-blue`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#6a86c4" />
          <stop offset="0.6" stopColor="#2a3c80" />
          <stop offset="1" stopColor="#121c44" />
        </radialGradient>
        {/* The main scenario disc's face is a greyed navy: #394458–#4a4c63 inside "Close to Home"'s disc on neon-hud-overview-labeled-uiguide-01. */}
        <radialGradient id={`${id}-slate`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#68749a" />
          <stop offset="0.6" stopColor="#424a68" />
          <stop offset="1" stopColor="#262b42" />
        </radialGradient>
        <radialGradient id={`${id}-green`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#e6ffc8" />
          <stop offset="0.55" stopColor="#82d14e" />
          <stop offset="1" stopColor="#2e6e14" />
        </radialGradient>
      </defs>
      {kind === "msq" ? (
        <>
          <path
            d="M12 1.6l1.6 1.9 2.4-.7.7 2.4 2.4.7-.7 2.4 1.9 1.6-1.9 1.6.7 2.4-2.4.7-.7 2.4-2.4-.7L12 18.4l-1.6-1.9-2.4.7-.7-2.4-2.4-.7.7-2.4L3.7 10.1l1.9-1.6-.7-2.4 2.4-.7.7-2.4 2.4.7z"
            transform="translate(0 1.9)"
            fill={`url(#${id}-bronze)`}
          />
          <circle
            cx="12"
            cy="12"
            r="6.6"
            fill={`url(#${id}-slate)`}
            stroke="#3a260a"
            strokeWidth="0.8"
          />
          <path
            d="M12 7.6v5.4"
            stroke="#fffbe8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="15.6" r="1.25" fill="#fffbe8" />
          <path
            d="M17.6 4.2c1.6-1.2 3.4-1.4 4.6-.8-1.4.2-2.4 1-3 2.2"
            fill="none"
            stroke={`url(#${id}-bronze)`}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </>
      ) : kind === "report" ? (
        <>
          <path
            d="M12 1.4c5 0 9 3.8 9 8.6 0 4.4-3.4 7.4-7 8.8L12 22.6l-2-3.8C6.4 17.4 3 14.4 3 10c0-4.8 4-8.6 9-8.6z"
            fill={`url(#${id}-bronze)`}
          />
          <path
            d="M12 3.2c4 0 7.2 3 7.2 6.8 0 3.6-2.8 6-5.8 7.2L12 19.4l-1.4-2.2C7.6 16 4.8 13.6 4.8 10 4.8 6.2 8 3.2 12 3.2z"
            fill={`url(#${id}-green)`}
          />
          <path
            d="M7.8 10.2 10.9 13.2 16.4 6.8"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <path
            d="M12 1.4c5 0 9 3.8 9 8.6 0 4.4-3.4 7.4-7 8.8L12 22.6l-2-3.8C6.4 17.4 3 14.4 3 10c0-4.8 4-8.6 9-8.6z"
            fill={`url(#${id}-bronze)`}
          />
          <path
            d="M12 3.2c4 0 7.2 3 7.2 6.8 0 3.6-2.8 6-5.8 7.2L12 19.4l-1.4-2.2C7.6 16 4.8 13.6 4.8 10 4.8 6.2 8 3.2 12 3.2z"
            fill={kind === "feature" ? `url(#${id}-blue)` : "#6b4a1c"}
          />
          <path
            d="M12 5.6v6.4"
            stroke="#fff6dc"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="12" cy="15" r="1.4" fill="#fff6dc" />
          {kind === "feature" ? (
            <path
              d="M2.6 15.4h2.8v-2.8h3v2.8h2.8v3H8.4v2.8h-3v-2.8H2.6z"
              fill="#34302a"
              stroke="#dcbd74"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
          ) : null}
        </>
      )}
    </svg>
  )
}

type DutyListTitleProps = React.ComponentProps<"p"> & {
  kind?: DutyListIconKind
  /*
   * white: the dark outline of the Gridania HUD guide. gold: the gold-edged
   * names of later HUDs, such as the Crystarium.
   */
  tone?: "white" | "gold"
  /* Spoken after the name in place of the marker. Defaults to the kind ("Side quest"); "" leaves it out. */
  kindLabel?: string
}

/* The quest name, with its marker on the right. */
function DutyListTitle({
  className,
  kind: kindProp = "side",
  tone = "white",
  kindLabel,
  children,
  ...props
}: DutyListTitleProps) {
  /* An unknown kind (from untyped callers) draws and reads as a side quest. */
  const kind: DutyListIconKind = Object.hasOwn(DUTY_LIST_KIND_LABELS, kindProp)
    ? kindProp
    : "side"
  const spoken = kindLabel ?? DUTY_LIST_KIND_LABELS[kind]
  return (
    <p
      data-slot="duty-list-title"
      data-kind={kind}
      data-tone={tone}
      className={cn(
        "flex items-center gap-1 text-[1.125rem] leading-[1.75rem] text-[#fbf9f4]",
        /*
         * gold, sampled on grok-hud-overview-crystarium-08: ivory letters
         * (#f8f6f1, peaking #ffffff) at a semibold weight, a 1px bronze edge
         * (#543f0f–#644b11) and a faint warm glow gone 3px out. A wide amber
         * halo tints the strokes orange, so there is none.
         */
        tone === "gold"
          ? "font-semibold [text-shadow:-1px_0_1px_#5a4410,1px_0_1px_#5a4410,0_-1px_1px_#5a4410,0_1px_1px_#5a4410,0_0_3px_rgb(150_110_30/45%)]"
          : "[text-shadow:-1px_0_1px_rgb(20_14_4/85%),1px_0_1px_rgb(20_14_4/85%),0_-1px_1px_rgb(20_14_4/85%),0_1px_1px_rgb(20_14_4/85%)]",
        className
      )}
      {...props}
    >
      <span>
        {children}
        {spoken ? <span className="sr-only">, {spoken}</span> : null}
      </span>
      <DutyListIcon kind={kind} />
    </p>
  )
}

type DutyListObjectiveProps = React.ComponentProps<"p"> & {
  complete?: boolean
}

/*
 * One step: pale blue with a blue glow and a ▶ marker, or dimmed with a check
 * once done. A long step wraps, right-aligned, with the marker beside its
 * first line ("…Minstrel's Ballad: ▶ / Ultima's Bane." on
 * grok-hud-overview-crystarium-08).
 */
function DutyListObjective({
  className,
  complete = false,
  children,
  ...props
}: DutyListObjectiveProps) {
  return (
    <p
      data-slot="duty-list-objective"
      data-complete={complete ? "" : undefined}
      className={cn(
        "flex items-start gap-1.5 pr-[5px] text-base leading-[1.375rem] text-[#eaf6fb] [text-shadow:0_0_1px_#0b4f8c,0_0_2px_#1f86d6,0_0_4px_rgb(36_137_210/75%),0_1px_1px_#0a3050]",
        "data-complete:text-[#9fbfcc] data-complete:[text-shadow:0_0_2px_rgb(26_106_166/55%),0_1px_1px_rgb(0_0_0/50%)]",
        className
      )}
      {...props}
    >
      <span>{children}</span>
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="mx-[0.1875rem] mt-[0.15625rem] size-[1.0625rem] shrink-0 drop-shadow-[0_0_2px_#1a74b8]"
      >
        {complete ? (
          <path
            d="M2.4 8.6 6.2 12.2 13.8 3.8"
            fill="none"
            stroke="#dff6ff"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M3.6 2.2c0-.6.6-.9 1.1-.6l9 5.7c.5.3.5 1.1 0 1.4l-9 5.7c-.5.3-1.1 0-1.1-.6L5.2 8z"
            fill="#f4fcff"
            stroke="#3a9ad6"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
        )}
      </svg>
      {complete ? <span className="sr-only">(complete)</span> : null}
    </p>
  )
}

export {
  DutyList,
  DutyListIcon,
  DutyListObjective,
  DutyListQuest,
  DutyListTitle,
  type DutyListIconKind,
}
