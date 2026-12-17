"use client"

import { cn } from "cn"

/* A stand-in for the game world: the HUD and windows float over a dusk scene. */
/* The scene is dark in every theme, so a demo note set on it uses --stage-note (7.3:1 on the stage), not a theme colour. */
/*
 * The stage pans at narrow widths, and a browser only scrolls a focused
 * control when it is entirely hidden. So keyboard focus (`:focus-visible`,
 * never a pointer click) is scrolled fully into view, inside the stage and the
 * page, for every demo. Every element keeps 8px of scroll margin, so a
 * revealed control's focus ring isn't cut off at the stage's edge.
 */
function Stage({ className, onFocus, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="stage"
      onFocus={(event) => {
        onFocus?.(event)
        const target = event.target
        if (target instanceof HTMLElement && target.matches(":focus-visible")) {
          target.scrollIntoView({ block: "nearest", inline: "nearest" })
        }
      }}
      className={cn(
        "relative isolate flex items-center-safe justify-center-safe overflow-auto rounded-xl p-8 [--stage-note:#c4c4c4] [&_*]:scroll-m-2",
        "bg-[radial-gradient(ellipse_at_20%_10%,rgb(120_150_110/55%),transparent_55%),radial-gradient(ellipse_at_85%_30%,rgb(70_95_140/60%),transparent_60%),radial-gradient(ellipse_at_50%_110%,rgb(60_45_30/90%),transparent_70%),linear-gradient(to_bottom,#26313a,#141a1f)]",
        "shadow-[inset_0_0_0_1px_rgb(255_255_255/6%),inset_0_0_80px_rgb(0_0_0/55%)]",
        className
      )}
      {...props}
    />
  )
}

export { Stage }
