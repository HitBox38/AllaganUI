"use client"

import * as React from "react"
import * as TabsPrimitive from "@ui-sdk/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/* UI SDK parts accept className as a function of their state: keep both forms. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
) {
  return typeof className === "function"
    ? (state: State) => cn(base, className(state))
    : cn(base, className)
}

/** The tab outline: a long hexagon with angled ends. */
const tabShape =
  "[--tab-shape:polygon(0.625rem_0,calc(100%-0.625rem)_0,100%_50%,calc(100%-0.625rem)_100%,0.625rem_100%,0_50%)]"

/* The root's `disabled`, which the SDK's tabs have only one by one. */
const TabsDisabledContext = React.createContext(false)

/* `disabled` stops every tab from being opened: they dim but keep focus, and the open page stays.
   Give it a `value` or `defaultValue`: with every tab off, none opens by itself. */
function Tabs({
  className,
  orientation = "horizontal",
  disabled = false,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Tabs> & { disabled?: boolean }) {
  return (
    <TabsDisabledContext.Provider value={disabled}>
      <TabsPrimitive.Tabs
        orientation={orientation}
        data-disabled={disabled ? "" : undefined}
        className={withBase(
          "group/tabs flex gap-2 data-horizontal:flex-col",
          className
        )}
        {...props}
      />
    </TabsDisabledContext.Provider>
  )
}

/*
 * default: the game's angled tabs. line: the flat text tabs of smaller panels,
 * underlined in gold when open (shadcn's line variant).
 */
const tabsListVariants = cva(
  "group/tabs-list flex w-full items-center group-data-vertical/tabs:w-fit group-data-vertical/tabs:flex-col group-data-vertical/tabs:gap-1",
  {
    variants: {
      variant: {
        default: "",
        line: "gap-4 shadow-[0_1px_0_var(--xiv-rule-dark),0_2px_0_var(--xiv-rule-light)]",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function TabsList({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsList> &
  VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.TabsList
      data-variant={variant}
      className={withBase(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

/*
 * The angled tab from Character Configuration and the Armoire: a bevelled
 * hexagon with a small corner mark that turns gold on the open tab. The mark
 * runs along the lower-left bevel; on closed tabs it is the same light grey as
 * the face's top highlight (#5a5c59 in the reference).
 *
 * Neighbouring tabs overlap by a pixel each way so their angled tips meet. The
 * trigger itself takes no pointer: a hit span inset by that pixel does, so each
 * tab's hit area stops at the midpoint of the shared edge.
 */
function TabsTrigger({
  className,
  children,
  disabled = false,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsTab>) {
  const allDisabled = React.useContext(TabsDisabledContext)
  return (
    <TabsPrimitive.TabsTab
      disabled={disabled || allDisabled}
      className={withBase(
        cn(
          tabShape,
          "group/tab pointer-events-none relative isolate inline-flex h-6 min-w-24 flex-1 items-center justify-center px-5 text-[0.875rem] whitespace-nowrap text-(--xiv-tab-text,#ffffff) outline-none select-none [text-shadow:0_1px_1px_var(--xiv-tab-text-shadow,rgb(0_0_0/90%))] group-data-horizontal/tabs:-mx-px data-[selected]:text-(--xiv-tab-active-text,#ffffff) data-[selected]:[text-shadow:0_1px_1px_rgb(0_0_0/90%)]",
          /* The rim: --xiv-tab-edge, softened on a closed tab to --xiv-tab-rest-edge where --xiv-button-gloss is 1 (Dark). */
          "before:absolute before:inset-0 before:-z-20 before:bg-[color-mix(in_srgb,var(--xiv-tab-rest-edge,transparent)_calc(var(--xiv-button-gloss,0)*100%),var(--xiv-tab-edge,rgb(0_0_0/85%)))] before:[clip-path:var(--tab-shape)] data-[selected]:before:bg-(--xiv-tab-edge,rgb(0_0_0/85%))",
          /* The face. Where --xiv-button-gloss is 1 (Dark) a shelf stop breaks it onto a darker lower half under a lit top
             line; at 0 the shelf stop repeats the mid stop and the line is clear. */
          "after:absolute after:inset-px after:-z-10 after:bg-[linear-gradient(in_srgb_to_bottom,var(--xiv-tab-face-top,#5b5c5b),var(--xiv-tab-face-mid,#3a3939)_var(--xiv-tab-face-stop,20%),color-mix(in_srgb,var(--xiv-tab-face-shelf,transparent)_calc(var(--xiv-button-gloss,0)*100%),var(--xiv-tab-face-mid,#3a3939))_max(var(--xiv-tab-face-stop,20%),calc(var(--xiv-tab-face-shelf-stop,0%)*var(--xiv-button-gloss,0))),var(--xiv-tab-face-bottom,#353535))] after:shadow-[inset_0_1px_0_rgb(255_255_255/calc(var(--xiv-button-gloss,0)*22%))] after:[clip-path:var(--tab-shape)]",
          /* Hover lifts the face by the theme's --xiv-tab-hover-lift and lights its rim with
             --xiv-tab-hover-edge; on Clear White the lift would wash out the white label, so only
             the rim lights there. Focus keeps the ring colour on the rim. */
          "hover:before:bg-(--xiv-tab-hover-edge,var(--xiv-tab-edge,rgb(0_0_0/85%))) hover:after:brightness-[var(--xiv-tab-hover-lift,1.2)] focus-visible:before:bg-(--ring) data-[selected]:hover:before:bg-(--xiv-tab-edge,rgb(0_0_0/85%)) data-[selected]:focus-visible:before:bg-(--ring)",
          /* Disabled, the label fades into the tab's own face, which darkens and greys. The rim isn't touched, so
             the focus ring a disabled tab can still take keeps its full strength. */
          "data-disabled:text-[color-mix(in_oklab,var(--xiv-tab-text,#ffffff)_50%,var(--xiv-tab-face-bottom,#353535))] data-disabled:[text-shadow:none] data-disabled:after:[filter:var(--xiv-disabled-filter)] data-disabled:data-[selected]:text-[color-mix(in_oklab,var(--xiv-tab-active-text,#ffffff)_50%,var(--xiv-tab-active-mid,#1d1d1d))] data-disabled:data-[selected]:[text-shadow:none]",
          /* Forced colours drop the painted face: the hexagon keeps a solid edge in every state,
             the open tab fills with Highlight, a disabled tab is GrayText throughout, and keyboard focus gets a solid outline of its own.
             The open angled tab opts out of forced colours, or Chrome would back its HighlightText
             label with a Canvas plate; its gradient and shadow are cleared by hand. A line tab
             keeps its label and only its underline turns Highlight. */
          "forced-colors:before:bg-[CanvasText]! forced-colors:after:bg-[Canvas] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid group-data-[variant=default]/tabs-list:forced-colors:not-data-disabled:data-[selected]:text-[HighlightText] group-data-[variant=default]/tabs-list:forced-colors:not-data-disabled:data-[selected]:forced-color-adjust-none group-data-[variant=default]/tabs-list:forced-colors:not-data-disabled:data-[selected]:[text-shadow:none] forced-colors:not-data-disabled:data-[selected]:after:bg-[Highlight] group-data-[variant=default]/tabs-list:forced-colors:not-data-disabled:data-[selected]:after:bg-none! group-data-[variant=default]/tabs-list:forced-colors:not-data-disabled:data-[selected]:after:filter-none forced-colors:not-data-disabled:data-[selected]:focus-visible:outline-[CanvasText] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:before:bg-[GrayText]! forced-colors:data-disabled:focus-visible:before:bg-[Highlight]! forced-colors:data-disabled:data-[selected]:text-[GrayText] group-data-[variant=default]/tabs-list:forced-colors:data-disabled:data-[selected]:after:inset-[3px]",
          "group-data-[variant=line]/tabs-list:mx-0 group-data-[variant=line]/tabs-list:min-w-0 group-data-[variant=line]/tabs-list:flex-none group-data-[variant=line]/tabs-list:rounded-[2px] group-data-[variant=line]/tabs-list:px-1 group-data-[variant=line]/tabs-list:text-xiv-text group-data-[variant=line]/tabs-list:before:hidden group-data-[variant=line]/tabs-list:after:inset-x-0 group-data-[variant=line]/tabs-list:after:top-auto group-data-[variant=line]/tabs-list:after:bottom-0 group-data-[variant=line]/tabs-list:after:h-0.5 group-data-[variant=line]/tabs-list:after:bg-[linear-gradient(to_right,transparent,#e6b030_20%,#fff2a0_50%,#e6b030_80%,transparent)] group-data-[variant=line]/tabs-list:after:opacity-0 group-data-[variant=line]/tabs-list:after:shadow-none group-data-[variant=line]/tabs-list:after:transition-opacity group-data-[variant=line]/tabs-list:after:duration-100 group-data-[variant=line]/tabs-list:after:[clip-path:none] group-data-[variant=line]/tabs-list:focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_5px_color-mix(in_oklab,var(--ring)_70%,transparent)] group-data-[variant=line]/tabs-list:data-[selected]:text-xiv-text-strong group-data-[variant=line]/tabs-list:data-[selected]:after:opacity-100 group-data-[variant=line]/tabs-list:motion-reduce:after:transition-none group-data-[variant=line]/tabs-list:[&>[data-tab-mark]]:hidden",
          "group-data-[variant=line]/tabs-list:data-disabled:text-xiv-disabled-text group-data-[variant=line]/tabs-list:data-disabled:[text-shadow:none] group-data-[variant=line]/tabs-list:data-disabled:data-[selected]:after:opacity-45 group-data-[variant=line]/tabs-list:forced-colors:data-disabled:text-[GrayText] group-data-[variant=line]/tabs-list:forced-colors:data-disabled:data-[selected]:after:bg-[GrayText] group-data-[variant=line]/tabs-list:forced-colors:data-disabled:data-[selected]:after:opacity-100"
        ),
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          <span
            aria-hidden="true"
            data-tab-hit=""
            className="pointer-events-auto absolute inset-0 group-data-[variant=line]/tabs-list:inset-x-0 group-data-disabled/tab:pointer-events-none group-data-horizontal/tabs:inset-x-px"
          />
          {/* The open tab's darker face, over the resting one, so the change crossfades. */}
          <span
            aria-hidden="true"
            data-tab-face=""
            className="absolute inset-px -z-5 bg-[linear-gradient(to_bottom,var(--xiv-tab-active-top,#3d3d3d),var(--xiv-tab-active-mid,#1d1d1d)_55%,var(--xiv-tab-active-bottom,#0c0c0c))] opacity-0 transition-opacity duration-100 [clip-path:var(--tab-shape)] group-hover/tab:brightness-[var(--xiv-tab-hover-lift,1.2)] group-data-[selected]/tab:opacity-100 group-data-[variant=line]/tabs-list:hidden motion-reduce:transition-none forced-colors:hidden"
          />
          <span
            aria-hidden="true"
            data-tab-mark=""
            className="absolute bottom-[3px] left-[0.3125rem] h-[3px] w-2 rotate-45 rounded-full bg-(--xiv-tab-mark,#5a5c59) group-data-[selected]/tab:bg-[linear-gradient(to_right,#fff2a0,#e6b030)] group-data-[selected]/tab:shadow-[0_0_4px_rgb(255_200_60/80%)] group-data-disabled/tab:opacity-50 group-data-disabled/tab:shadow-none! group-data-disabled/tab:saturate-0 forced-colors:hidden"
          />
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </TabsPrimitive.TabsTab>
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsPanel>) {
  return (
    <TabsPrimitive.TabsPanel
      /* The panel takes focus when it holds nothing focusable: it shows a solid ring when it does. */
      className={withBase(
        "flex-1 text-sm text-xiv-text outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]",
        className
      )}
      {...props}
    />
  )
}

export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants }
