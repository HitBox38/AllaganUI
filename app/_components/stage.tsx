"use client"

import * as React from "react"
import { cn } from "cn"

/* A stand-in for the game world: the HUD and windows float over a dusk scene. */
/* The scene is dark in every theme, so a demo note set on it uses --stage-note (7.3:1 on the stage), not a theme colour. */
/*
 * The stage pans at narrow widths, and a browser only scrolls a focused
 * control when it is entirely hidden. So keyboard focus (`:focus-visible`,
 * never a pointer click) is scrolled fully into view, inside the stage and the
 * page, for every demo. Every element keeps 8px of scroll margin, so a
 * revealed control's focus ring isn't cut off at the stage's edge.
 * On narrow screens, an edge with more of the demo past it fades out as a cue.
 * Given a `label`, a stage that pans also becomes a named, focusable region
 * with a hint below it, so the keyboard can scroll it with the arrow keys.
 * Its focus ring sits on a wrapper, since the edge fade would mask a ring on
 * the stage itself.
 */
function Stage({
  className,
  label,
  onFocus,
  onScroll,
  ...props
}: React.ComponentProps<"div"> & { label?: string }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [more, setMore] = React.useState({ start: false, end: false })

  const measure = React.useCallback(() => {
    const node = ref.current
    if (!node) return
    const max = node.scrollWidth - node.clientWidth
    const left = Math.abs(node.scrollLeft)
    const next = { start: max > 1 && left > 1, end: max > 1 && left < max - 1 }
    setMore((current) =>
      current.start === next.start && current.end === next.end ? current : next
    )
  }, [])

  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    /* A demo can mount after the stage, or swap its root, so watch children as they arrive. */
    const resize = new ResizeObserver(measure)
    resize.observe(node)
    for (const child of node.children) resize.observe(child)
    const mutation = new MutationObserver((records) => {
      for (const record of records) {
        for (const added of record.addedNodes)
          if (added instanceof Element) resize.observe(added)
        for (const removed of record.removedNodes)
          if (removed instanceof Element) resize.unobserve(removed)
      }
      measure()
    })
    mutation.observe(node, { childList: true })
    return () => {
      resize.disconnect()
      mutation.disconnect()
    }
  }, [measure])

  const pans = Boolean(label) && (more.start || more.end)
  const hintId = React.useId()

  const stage = (
    <div
      ref={ref}
      data-slot="stage"
      role={label ? "region" : undefined}
      aria-label={label}
      aria-describedby={pans ? hintId : undefined}
      tabIndex={pans ? 0 : undefined}
      data-pans={pans || undefined}
      data-more-start={more.start || undefined}
      data-more-end={more.end || undefined}
      onScroll={(event) => {
        onScroll?.(event)
        measure()
      }}
      onFocus={(event) => {
        onFocus?.(event)
        const target = event.target
        if (target instanceof HTMLElement && target.matches(":focus-visible")) {
          target.scrollIntoView({ block: "nearest", inline: "nearest" })
        }
      }}
      className={cn(
        "relative isolate flex items-center-safe justify-center-safe overflow-auto rounded-xl p-3 outline-none [--stage-note:#c4c4c4] sm:p-8 [&_*]:scroll-m-2",
        "bg-[radial-gradient(ellipse_at_20%_10%,rgb(120_150_110/55%),transparent_55%),radial-gradient(ellipse_at_85%_30%,rgb(70_95_140/60%),transparent_60%),radial-gradient(ellipse_at_50%_110%,rgb(60_45_30/90%),transparent_70%),linear-gradient(to_bottom,#26313a,#141a1f)]",
        "shadow-[inset_0_0_0_1px_rgb(255_255_255/6%),inset_0_0_80px_rgb(0_0_0/55%)]",
        /*
         * The docs site is left to right. The fade cue is only on a labelled stage that pans, so the bare
         * previews used for captures stay unmasked; scroll padding keeps a focused control clear of the fade.
         */
        "data-pans:scroll-px-11 data-pans:data-more-end:[mask-image:linear-gradient(to_right,black_calc(100%_-_2.5rem),transparent)] data-pans:data-more-start:[mask-image:linear-gradient(to_left,black_calc(100%_-_2.5rem),transparent)] data-pans:data-more-start:data-more-end:[mask-image:linear-gradient(to_right,transparent,black_2.5rem,black_calc(100%_-_2.5rem),transparent)]",
        className
      )}
      {...props}
    />
  )

  if (!label) return stage
  return (
    <>
      <div className="rounded-xl has-[>[data-slot=stage]:focus-visible]:outline-2 has-[>[data-slot=stage]:focus-visible]:outline-offset-2 has-[>[data-slot=stage]:focus-visible]:outline-(--ring) has-[>[data-slot=stage]:focus-visible]:outline-solid forced-colors:has-[>[data-slot=stage]:focus-visible]:outline-[Highlight]">
        {stage}
      </div>
      {pans ? (
        <p id={hintId} className="mt-2 text-[0.9375rem] text-(--site-soft)">
          The demo is wider than this stage: swipe it sideways, or focus it and
          use the arrow keys.
        </p>
      ) : null}
    </>
  )
}

export { Stage }
