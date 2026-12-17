import * as React from "react"
import { cn } from "cn"

/*
 * The "Preparing data..." ring: a thick band whose bright head sweeps
 * clockwise, trailing a tail that fades out behind it. It takes the text color.
 * Like the stock spinner it is an SVG and takes SVG props; `strokeWidth`, in
 * the 24-unit box, sets the band's thickness. It is 16px square unless you
 * pass `width`, `height` or a size class. In forced colours it keeps its sweep,
 * drawn in CanvasText.
 */
function Spinner({
  className,
  style,
  strokeWidth,
  width,
  height,
  ...props
}: React.ComponentProps<"svg">) {
  const thickness = Number(strokeWidth)
  const band =
    strokeWidth === undefined || !Number.isFinite(thickness) || thickness <= 0
      ? "max(2px, 40%)"
      : `${Math.min(100, (thickness / 12) * 100)}%`
  return (
    <svg
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      viewBox="0 0 24 24"
      fill="none"
      className={cn(
        "inline-block shrink-0 animate-spin rounded-full text-xiv-text-strong [animation-duration:0.9s] motion-reduce:[animation-duration:2.4s] forced-colors:text-[CanvasText] forced-colors:[forced-color-adjust:none]",
        width === undefined && "w-4",
        height === undefined && "h-4",
        className
      )}
      width={width}
      height={height}
      style={{
        background:
          "conic-gradient(from 150deg, transparent, color-mix(in oklab, currentColor 18%, transparent) 25%, color-mix(in oklab, currentColor 55%, transparent) 55%, currentColor 91%, transparent 91.5%)",
        mask: `radial-gradient(farthest-side, transparent calc(100% - ${band}), #000 calc(100% - ${band} + 0.5px))`,
        ...style,
      }}
      {...props}
    />
  )
}

export { Spinner }
