"use client"

import * as React from "react"
import { cn } from "cn"

/*
 * A note under a demo scene, outside the game composition: what a control would
 * do when the window it opens isn't part of the example. Not a registry item.
 *
 * Put it last inside the demo's root, in normal flow (not absolutely
 * positioned). It sticks to the visible part of the preview stage, so it stays
 * in view when the stage pans at narrow widths, and it sits on its own dark
 * plate so it reads over the scene in every theme. It is empty, and takes no
 * space, until the demo sets its text; the live region stays mounted so the
 * change is announced.
 *
 * Drive it with useStageNote(), whose post() bumps a revision on every call:
 *
 *   const [note, post, revision] = useStageNote()
 *   <Button onClick={() => post("Opens X. Not part of this example.")} />
 *   <StageNote revision={revision}>{note}</StageNote>
 *
 * Each post, even of the same text, remounts the text so screen readers
 * announce it again, and scrolls the note into view: for scenes taller than
 * the viewport the page scrolls instead of the stage, so `sticky` alone can
 * leave it off screen.
 */
function useStageNote(initial = "") {
  const [state, setState] = React.useState({ text: initial, revision: 0 })
  const post = React.useCallback(
    (text: string) =>
      setState((previous) => ({ text, revision: previous.revision + 1 })),
    []
  )
  return [state.text, post, state.revision] as const
}

function inView(element: HTMLElement) {
  const box = element.getBoundingClientRect()
  return (
    box.top >= 0 &&
    box.left >= 0 &&
    box.bottom <= window.innerHeight &&
    box.right <= window.innerWidth
  )
}

function StageNote({
  className,
  children,
  revision = 0,
  ...props
}: React.ComponentProps<"p"> & { revision?: number }) {
  const ref = React.useRef<HTMLParagraphElement>(null)
  const shown = React.useRef({ children, revision })
  // Set when the note and the focused control can't both be in view: the
  // note is pinned to the viewport edge away from the control until the next
  // post. Keyed by revision, so each post is measured in flow first.
  const [pin, setPin] = React.useState<{
    revision: number
    edge: "top" | "bottom"
  } | null>(null)
  const pinned = children && pin?.revision === revision ? pin.edge : undefined

  React.useEffect(() => {
    // Only scroll when the note is posted again or its text changes, so a demo
    // with a note already set doesn't scroll on load (including React's double
    // effect run in dev).
    const last = shown.current
    if (last.children === children && last.revision === revision) return
    shown.current = { children, revision }
    const note = ref.current
    if (!children || !note) return
    note.scrollIntoView({ block: "nearest", inline: "nearest" })
    // Focus comes first: if showing the note pushed the focused control out
    // of view, bring the control back. The note is a live region, so it is
    // still announced.
    const focused = document.activeElement
    const control =
      focused instanceof HTMLElement && focused !== document.body
        ? focused
        : null
    if (control && !inView(control)) {
      control.scrollIntoView({ block: "nearest", inline: "nearest" })
    }
    if (!inView(note)) {
      const box = control?.getBoundingClientRect()
      const lower = box && box.top + box.height / 2 > window.innerHeight / 2
      setPin({ revision, edge: lower ? "top" : "bottom" })
    }
  }, [children, revision])

  // While pinned, the note must not cover a control that takes focus later:
  // once the browser has scrolled it into view, move the note to the other
  // edge if the two overlap.
  React.useEffect(() => {
    if (!pinned) return
    let frame = 0
    const onFocusIn = (event: FocusEvent) => {
      const control = event.target
      if (!(control instanceof HTMLElement)) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const note = ref.current?.getBoundingClientRect()
        const box = control.getBoundingClientRect()
        if (
          !note ||
          note.left >= box.right ||
          box.left >= note.right ||
          note.top >= box.bottom ||
          box.top >= note.bottom
        )
          return
        const lower = box.top + box.height / 2 > window.innerHeight / 2
        setPin({ revision, edge: lower ? "top" : "bottom" })
      })
    }
    document.addEventListener("focusin", onFocusIn)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener("focusin", onFocusIn)
    }
  }, [pinned, revision])

  return (
    <p
      ref={ref}
      role="status"
      data-stage-note=""
      data-pinned={pinned}
      className={cn(
        "sticky bottom-2 left-2 z-10 mt-3 w-fit max-w-[min(36rem,calc(100vw-5rem))] min-w-0 self-start rounded-[0.3rem] bg-black/80 px-2 py-1 text-xs [overflow-wrap:anywhere] text-(--stage-note) empty:mt-0 empty:p-0",
        // Pinned: out of flow, against the viewport edge away from focus.
        "data-[pinned]:fixed data-[pinned]:mt-0 data-[pinned]:max-w-[calc(100vw-1rem)] data-[pinned=bottom]:top-auto data-[pinned=top]:top-2 data-[pinned=top]:bottom-auto",
        className
      )}
      {...props}
    >
      {children ? <span key={revision}>{children}</span> : null}
    </p>
  )
}

export { StageNote, useStageNote }
