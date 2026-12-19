"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { cn } from "cn"

import { RegistryDemo } from "@/app/_registry/demos"

const Picture = dynamic(() =>
  import("@/app/_components/gallery/pictures").then((module) => module.Picture)
)

/* These demos start closed, open in the top layer or come and go, so pictures.tsx draws them. */
const DRAWN = new Set([
  "alert-dialog",
  "cast-bar",
  "context-menu",
  "dialog",
  "dropdown-menu",
  "main-menu",
  "menubar",
  "popover",
  "scroll-area",
  "sheet",
  "title-screen",
  "toast",
  "tooltip",
])

/* For a demo larger than its card: the point of it, in px, that the card's corner shows. */
const CORNERS: Record<string, [x: number, y: number]> = {
  crafting: [368, 4],
  "duty-list": [120, 0],
  flytext: [0, 24],
}

/* Wide, flat pieces that read better small and whole than cut. */
const WHOLE = new Set([
  "action-slot",
  "exp-bar",
  "gauge",
  "hotbar",
  "status-effects",
  "target-bar",
])

/* Pieces with their subject in the middle. */
const CENTRED = new Set(["banners", "nameplates"])

const SMALLEST = 0.62
const LARGEST = 1.25
const PAD = 20

/* Where an axis starts: centred when the demo fits its box, else from the corner. */
function place(box: number, size: number, corner: number | null) {
  return corner === null || size <= box - PAD ? (box - size) / 2 : PAD - corner
}

/*
 * A live demo, scaled to a card. It mounts when the card comes near the screen and then stays. It is
 * only a picture: inert, hidden from assistive technology and kept inside its box. site.css hides the
 * popups some demos open by themselves. Off screen the browser skips it, animations included.
 */
function Preview({ name, className }: { name: string; className?: string }) {
  const box = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const [near, setNear] = React.useState(false)
  const [fit, setFit] = React.useState<string>()

  React.useEffect(() => {
    const node = box.current
    if (!node || near) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true)
      },
      { rootMargin: "500px 0px" }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [near])

  React.useEffect(() => {
    const outer = box.current
    const inner = content.current
    if (!near || !outer || !inner) return
    const observer = new ResizeObserver(() => {
      const width = inner.offsetWidth
      const height = inner.offsetHeight
      if (!width || !height) return
      const { clientWidth, clientHeight } = outer
      const scale = Math.min(
        LARGEST,
        Math.max(
          WHOLE.has(name) ? 0.4 : SMALLEST,
          Math.min(
            (clientWidth - PAD * 2) / width,
            (clientHeight - PAD * 2) / height
          )
        )
      )
      const [x, y] = CORNERS[name] ?? [0, 0]
      const left = place(
        clientWidth,
        width * scale,
        CENTRED.has(name) ? null : x * scale
      )
      const top = place(clientHeight, height * scale, y * scale)
      setFit(`translate(${left}px, ${top}px) scale(${scale})`)
    })
    observer.observe(outer)
    observer.observe(inner)
    return () => observer.disconnect()
  }, [near, name])

  return (
    <div
      ref={box}
      aria-hidden="true"
      inert
      data-picture=""
      data-ui=""
      className={cn(
        "pointer-events-none relative overflow-clip bg-(--site-stage) contain-strict select-none [content-visibility:auto]",
        className
      )}
    >
      {near && (
        <div
          ref={content}
          style={{ transform: fit }}
          className={cn(
            "absolute top-0 left-0 w-max origin-top-left transition-opacity duration-200",
            !fit && "opacity-0"
          )}
        >
          {DRAWN.has(name) ? (
            <Picture name={name} />
          ) : (
            <RegistryDemo name={name} />
          )}
        </div>
      )}
    </div>
  )
}

export { Preview }
