import * as React from "react"
import { cn } from "cn"

/*
 * The list grids of the Party Finder, the Social window and the market board.
 * Pass `striped` for the Party Finder's alternating rows. A grid wider than
 * its container scrolls, and the browser lets the keyboard reach the
 * scroller, so it draws the focus ring inside its edge.
 */
function Table({
  className,
  striped = false,
  hidden,
  ...props
}: React.ComponentProps<"table"> & { striped?: boolean }) {
  return (
    <div
      data-slot="table-container"
      hidden={hidden}
      className="relative w-full xiv-scrollbar overflow-x-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]"
    >
      <table
        data-slot="table"
        data-striped={striped || undefined}
        className={cn(
          "group/table w-full caption-bottom border-separate border-spacing-0 text-[0.9375rem] text-xiv-text xiv-outline",
          className
        )}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn(className)} {...props} />
}

/*
 * Hovering a row lays the warm selection wash behind it, fading out to the
 * right, as the Duty Finder does, and letters it in the theme's selected
 * colour, which holds on the solid start of the wash and on the floor it
 * fades to.
 */
function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn(
        "group-data-striped/table:[&>tr:nth-child(even)]:bg-[color-mix(in_oklab,var(--xiv-text)_5%,transparent)]",
        "[&>tr:hover]:bg-[image:var(--xiv-row-wash)] [&>tr:hover]:text-xiv-selected-text",
        className
      )}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "text-xiv-text-strong [&>tr>td]:bg-[linear-gradient(to_bottom,var(--xiv-rule-dark)_1px,var(--xiv-rule-light)_1px,var(--xiv-rule-light)_2px,transparent_2px)]",
        className
      )}
      {...props}
    />
  )
}

/*
 * `selected` keeps the selection wash and its lettering, like the chosen gear
 * set, and marks the row as the current one for screen readers. It writes
 * shadcn's data-state="selected", which still works on its own; where several
 * rows can be chosen and a checkbox already says so, pass aria-current={false}.
 * Forced colours drop the wash, so a selected or expanded
 * row is outlined in Highlight instead.
 */
function TableRow({
  className,
  selected = false,
  ...props
}: React.ComponentProps<"tr"> & { selected?: boolean }) {
  return (
    <tr
      data-slot="table-row"
      data-state={selected ? "selected" : undefined}
      aria-current={selected || undefined}
      className={cn(
        "[--xiv-row-wash:linear-gradient(to_right,transparent,var(--xiv-select)_0.625rem,color-mix(in_oklab,var(--xiv-select)_55%,transparent)_45%,transparent)]",
        "has-aria-expanded:bg-[image:var(--xiv-row-wash)] has-aria-expanded:text-xiv-selected-text data-[state=selected]:bg-[image:var(--xiv-row-wash)] data-[state=selected]:text-xiv-selected-text",
        "forced-colors:has-aria-expanded:outline-2 forced-colors:has-aria-expanded:-outline-offset-2 forced-colors:has-aria-expanded:outline-[Highlight] forced-colors:has-aria-expanded:outline-solid forced-colors:data-[state=selected]:outline-2 forced-colors:data-[state=selected]:-outline-offset-2 forced-colors:data-[state=selected]:outline-[Highlight] forced-colors:data-[state=selected]:outline-solid",
        className
      )}
      {...props}
    />
  )
}

/* Column headings sit in the dim label color over an etched two-tone rule. */
function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-7 bg-[linear-gradient(to_top,color-mix(in_oklab,var(--xiv-rule-light),white_6%)_2px,var(--xiv-rule-dark)_2px,var(--xiv-rule-dark)_3.5px,transparent_3.5px)] px-2 pb-1 text-left align-middle text-[0.875rem] font-normal whitespace-nowrap text-xiv-text-dim [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "h-8 px-2 py-0.5 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(
        "mt-3 text-[0.8125rem] text-xiv-label xiv-outline",
        className
      )}
      {...props}
    />
  )
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
}
