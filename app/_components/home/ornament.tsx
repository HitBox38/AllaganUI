import type * as React from "react"
import { cn } from "cn"

import { stageShape } from "@/app/_components/site-link"

/* The small cut gem that marks rules, eyebrows and lists. It takes the text colour. */
function Diamond({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={cn("size-2 shrink-0", className)}
    >
      <path d="M6 0 12 6 6 12 0 6Z" fill="currentColor" />
    </svg>
  )
}

/* A hairline that fades out at both ends, with a gem set in an open diamond at its middle. */
function DiamondRule({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex items-center gap-3 text-(--site-heading)", className)}
    >
      <span className="h-px flex-1 bg-linear-to-r from-transparent to-(--site-line)" />
      <svg viewBox="0 0 40 16" className="h-4 w-10 shrink-0">
        <path
          d="M20 1 27 8 20 15 13 8Z"
          fill="none"
          stroke="currentColor"
          opacity="0.6"
        />
        <path
          d="M20 4.5 23.5 8 20 11.5 16.5 8ZM4 6 6 8 4 10 2 8ZM36 6 38 8 36 10 34 8Z"
          fill="currentColor"
        />
      </svg>
      <span className="h-px flex-1 bg-linear-to-l from-transparent to-(--site-line)" />
    </div>
  )
}

/* The line above a section's title: its number and subject, or a gem and its subject. */
function Eyebrow({
  number,
  children,
  className,
}: {
  number?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-2.5 font-xiv-serif text-[0.9375rem] leading-6 font-semibold tracking-[0.08em] text-(--site-heading) uppercase",
        className
      )}
    >
      {number ? (
        <>
          <span>{number}</span>
          <span aria-hidden="true" className="text-(--site-soft)">
            /
          </span>
        </>
      ) : (
        <Diamond />
      )}
      <span>{children}</span>
    </p>
  )
}

/* A hairline border, a narrow margin of the page's ground, then the content, all with the stage's cut corner. */
function StageFrame({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn(stageShape, "min-w-0 bg-(--site-line) p-px", className)}>
      <div className={cn(stageShape, "bg-(--site-ground) p-1.5")}>
        <div className={stageShape}>{children}</div>
      </div>
    </div>
  )
}

export { Diamond, DiamondRule, Eyebrow, StageFrame }
