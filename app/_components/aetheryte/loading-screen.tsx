"use client"

import * as React from "react"
import { cn } from "cn"

import {
  AetheryteScene,
  type SceneLoadState,
} from "@/app/_components/aetheryte/scene/aetheryte-scene"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/registry/allagan/ui/progress"
import { Spinner } from "@/registry/allagan/ui/spinner"

function AetheryteCrystalMark({ className }: { className?: string }) {
  return (
    <div className={cn("relative grid place-items-center", className)}>
      <div
        aria-hidden="true"
        className="absolute inset-0 scale-150 rounded-full bg-[radial-gradient(circle,rgb(84_186_255/32%),rgb(63_155_224/12%)_48%,transparent_72%)] blur-xl motion-safe:animate-pulse"
      />
      <svg
        viewBox="0 0 48 84"
        aria-hidden="true"
        className="relative h-20 w-auto drop-shadow-[0_0_20px_rgb(112_202_255/45%)] sm:h-24"
      >
        <defs>
          <linearGradient id="aetheryte-left" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d8f4ff" />
            <stop offset="48%" stopColor="#65b8f2" />
            <stop offset="100%" stopColor="#1b5ea8" />
          </linearGradient>
          <linearGradient id="aetheryte-right" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a9e2ff" />
            <stop offset="55%" stopColor="#3586d6" />
            <stop offset="100%" stopColor="#103875" />
          </linearGradient>
          <linearGradient id="aetheryte-core" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="42%" stopColor="#b5e7ff" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#48a4eb" stopOpacity="0.72" />
          </linearGradient>
        </defs>
        <path d="M24 2 4 31 24 82Z" fill="url(#aetheryte-left)" />
        <path d="M24 2 44 31 24 82Z" fill="url(#aetheryte-right)" />
        <path d="M24 2 33 32 24 82 15 32Z" fill="url(#aetheryte-core)" />
        <path
          d="M24 2 44 31 24 82 4 31Z"
          fill="none"
          stroke="rgb(225 247 255 / 45%)"
          strokeWidth="0.8"
        />
      </svg>
    </div>
  )
}

type AetheryteLoadingScreenProps = {
  progress: number | null
  stage: string
  fading?: boolean
  onTransitionEnd?: React.TransitionEventHandler<HTMLDivElement>
  className?: string
}

function AetheryteLoadingScreen({
  progress,
  stage,
  fading = false,
  onTransitionEnd,
  className,
}: AetheryteLoadingScreenProps) {
  const pct =
    progress === null ? null : Math.min(100, Math.max(0, Math.round(progress * 100)))
  return (
    <div
      role="status"
      aria-live="polite"
      onTransitionEnd={onTransitionEnd}
      className={cn(
        "absolute inset-0 z-30 flex flex-col items-center justify-center overflow-hidden bg-[#0a0e0c] px-6 text-[#f3efe4] transition-opacity duration-500 ease-out motion-reduce:transition-none",
        fading && "pointer-events-none opacity-0",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_48%_at_18%_20%,rgb(92_108_156/24%),transparent_70%),radial-gradient(ellipse_54%_52%_at_76%_64%,rgb(56_152_224/20%),transparent_68%),linear-gradient(to_bottom,#101724_0%,#0c1218_48%,#0a0e0c_100%)]"
      />
      <div className="relative flex w-full max-w-md flex-col items-center text-center">
        <AetheryteCrystalMark className="mb-7" />
        <div className="flex w-full items-center justify-center gap-3">
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-r from-transparent to-[#e6cc98]/55"
          />
          <span
            aria-hidden="true"
            className="size-1.5 rotate-45 border border-[#e6cc98]/80 bg-[#e6cc98]/25"
          />
          <span className="font-xiv-serif text-xs tracking-[0.26em] text-[#e6cc98] uppercase">
            Attuning to Aetheryte
          </span>
          <span
            aria-hidden="true"
            className="size-1.5 rotate-45 border border-[#e6cc98]/80 bg-[#e6cc98]/25"
          />
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-l from-transparent to-[#e6cc98]/55"
          />
        </div>
        <p
          translate="no"
          className="mt-4 font-xiv-serif text-[clamp(2rem,4vw,3.25rem)] leading-none text-[#f3e4bd]"
        >
          AllaganUI
        </p>
        <p className="mt-2.5 text-sm text-[#b9b6ab]">
          Preparing the twilight shore &amp; 3D arena
        </p>
        <div data-ui="" className="dark mt-8 w-full max-w-xs text-left">
          <Progress
            tone="gp"
            max={100}
            value={pct}
            className="gap-y-2"
          >
            <ProgressLabel className="flex items-center gap-2 text-[0.875rem] font-medium text-[#e6cc98]">
              <Spinner
                aria-hidden="true"
                className="size-3.5 text-[#96d8ff]"
              />
              <span>{stage}</span>
            </ProgressLabel>
            {pct !== null ? (
              <ProgressValue className="text-[0.875rem] text-[#f3efe4] tabular-nums">
                {pct}%
              </ProgressValue>
            ) : null}
          </Progress>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-8 bottom-7 hidden items-center gap-2.5 font-xiv-serif text-xs tracking-[0.2em] text-[#e6cc98]/80 uppercase md:flex"
      >
        <Spinner className="size-3.5 text-[#e6cc98]" />
        <span>Now Loading</span>
      </div>
    </div>
  )
}

function AetheryteHeroStage({ children }: { children: React.ReactNode }) {
  const [loadState, setLoadState] = React.useState<SceneLoadState>({
    status: "loading",
    progress: 0.05,
    stage: "Attuning to Aetheryte…",
  })
  const [showVeil, setShowVeil] = React.useState(true)
  const isBlocking =
    loadState.status === "loading" ||
    (showVeil && loadState.status === "restoring")

  React.useEffect(() => {
    if (isBlocking || !showVeil) return
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    const timer = window.setTimeout(() => setShowVeil(false), reduced ? 0 : 600)
    return () => window.clearTimeout(timer)
  }, [isBlocking, showVeil])

  return (
    <section
      aria-labelledby="home-title"
      className="relative isolate flex min-h-[max(100svh,40rem)] flex-col overflow-clip pt-16"
    >
      <AetheryteScene onLoadState={setLoadState} />
      {/* Shade for the clear bar above, and the way into the night ground below. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-[5] h-28 bg-gradient-to-b from-[#0a0e0c]/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-32 bg-gradient-to-t from-[#0a0e0c] via-[#0a0e0c]/60 to-transparent"
      />
      <div
        inert={isBlocking || undefined}
        className="relative z-10 flex min-h-0 flex-1 flex-col"
      >
        {children}
      </div>
      {showVeil ? (
        <AetheryteLoadingScreen
          progress={loadState.progress}
          stage={loadState.stage}
          fading={!isBlocking}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && !isBlocking)
              setShowVeil(false)
          }}
        />
      ) : null}
      {!showVeil && loadState.status === "restoring" ? (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-[#e6cc98]/35 bg-[#0a0e0c]/85 px-4 py-2 text-sm text-[#f3efe4] backdrop-blur-sm"
        >
          <Spinner aria-hidden="true" className="size-4 text-[#96d8ff]" />
          <span>{loadState.stage}</span>
        </div>
      ) : null}
    </section>
  )
}

export { AetheryteHeroStage, AetheryteLoadingScreen }
