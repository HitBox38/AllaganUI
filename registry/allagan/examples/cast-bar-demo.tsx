"use client"

import * as React from "react"
import { cn } from "cn"

import {
  CastBar,
  CastBarInterrupted,
  CastBarName,
  CastBarTime,
} from "@/registry/allagan/ui/cast-bar"

/* One pass of the loop, in ms. Thunder climbs to the guide's 25% and is cut off there, so about
   three seconds in the frame still reads like the guide; then INTERRUPTED! takes its place. Fire
   runs its whole 2.5s cast, flares and goes. */
const LOOP_MS = 5000
const INTERRUPT_AT = 3500
const THUNDER_STOP = 25
const INTERRUPTED_HOLD_MS = 700
const FADE_MS = 150
const FIRE_START = 1400
const FIRE_CAST_MS = 2500
const FIRE_FLARE_MS = 450

/* Where the loop is, from 0 to LOOP_MS. It stays at 0 where motion is reduced, where the demo shows
   the still before and after instead. */
function useLoopTime() {
  const [time, setTime] = React.useState(0)
  React.useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    const run = () => {
      cancelAnimationFrame(frame)
      if (reduced.matches) return
      const start = performance.now()
      frame = requestAnimationFrame(function tick(now) {
        // A frame can be stamped before `start`, so the time is kept from going negative.
        setTime(Math.max(0, now - start) % LOOP_MS)
        frame = requestAnimationFrame(tick)
      })
    }
    run()
    reduced.addEventListener("change", run)
    return () => {
      cancelAnimationFrame(frame)
      reduced.removeEventListener("change", run)
    }
  }, [])
  return time
}

/* The enemy's Thunder, then INTERRUPTED! in its place, over the player's Fire. */
function CastLoop() {
  const time = useLoopTime()
  const casting = time < INTERRUPT_AT
  const interrupted =
    time >= INTERRUPT_AT && time < INTERRUPT_AT + INTERRUPTED_HOLD_MS + FADE_MS
  const fire = time - FIRE_START
  const fireShown = fire >= 0 && fire < FIRE_CAST_MS + FIRE_FLARE_MS
  return (
    <div className="flex flex-col items-center gap-16 motion-reduce:hidden">
      <div className="grid place-items-center *:col-start-1 *:row-start-1">
        {/* Hidden at once, its fill emptied out of sight for the next pass. */}
        <CastBar
          value={casting ? (time / INTERRUPT_AT) * THUNDER_STOP : 0}
          interruptible
          indicatorClassName="transition-none"
          aria-hidden={casting ? undefined : true}
          className={cn(!casting && "invisible")}
        >
          <CastBarName>Thunder</CastBarName>
        </CastBar>
        {interrupted ? (
          /* The loop replays every 5s, so it isn't a live status that re-announces each pass. */
          <CastBarInterrupted
            role={undefined}
            className={cn(
              time >= INTERRUPT_AT + INTERRUPTED_HOLD_MS &&
                "opacity-0 transition-opacity duration-150 ease-out"
            )}
          />
        ) : null}
      </div>
      {/* The player's own cast bar: no reference shows it, so it is drawn from the game's layout.
          It keeps its full fill while it fades and empties before the next cast. */}
      <CastBar
        variant="player"
        value={fire < 0 ? 0 : Math.min(100, (fire / FIRE_CAST_MS) * 100)}
        indicatorClassName="transition-none"
        aria-hidden={fireShown ? undefined : true}
        className={cn(
          !fireShown &&
            "invisible opacity-0 transition-[opacity,visibility] duration-150 ease-out"
        )}
      >
        <CastBarName>Fire</CastBarName>
        <CastBarTime
          seconds={Math.min(FIRE_CAST_MS, FIRE_CAST_MS - fire) / 1000}
        />
      </CastBar>
    </div>
  )
}

/* Where motion is reduced: the guide's before and after, Thunder stopped by Interject. */
function CastStill() {
  return (
    <div className="hidden flex-col items-center motion-reduce:flex">
      <CastBar value={THUNDER_STOP} interruptible>
        <CastBarName>Thunder</CastBarName>
      </CastBar>
      <div className="flex flex-col items-center gap-1 py-5 font-xiv-body text-sm text-white xiv-hud-outline">
        <svg
          aria-hidden="true"
          viewBox="0 0 12 20"
          className="h-5 w-3 fill-none stroke-current stroke-2"
        >
          <path d="M6 1v17M1.5 13.5 6 18l4.5-4.5" />
        </svg>
        Interject
      </div>
      <CastBarInterrupted />
      <CastBar variant="player" value={50} className="mt-16">
        <CastBarName>Fire</CastBarName>
        <CastBarTime seconds={1.25} />
      </CastBar>
    </div>
  )
}

export default function CastBarDemo() {
  return (
    <div className="flex flex-col items-center">
      <CastLoop />
      <CastStill />
    </div>
  )
}
