"use client"

import * as React from "react"
import * as PaginationPrimitive from "@ui-sdk/react/pagination"
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/*
 * Two ways to drive it. Page-driven: give Pagination a pageCount (or total and
 * pageSize) and each PaginationLink a page, and the SDK tracks the current
 * page. Link-driven, as in shadcn: leave the pages out, give each part an href
 * and mark the current link with isActive. `disabled` on the root stills
 * both kinds: the SDK's pages and steps, and the plain links.
 *
 * The parts read the root's `disabled` and whether it has getHref (its
 * pages are then anchors rather than buttons) from this context.
 */
type PaginationScope = { disabled: boolean; links: boolean }

const PaginationScopeContext = React.createContext<PaginationScope>({
  disabled: false,
  links: false,
})

function Pagination({
  className,
  disabled = false,
  getHref,
  "aria-label": ariaLabel = "Pagination",
  ...props
}: React.ComponentProps<typeof PaginationPrimitive.Pagination>) {
  const base = "group/pagination flex w-full items-center justify-center gap-4"
  const links = getHref !== undefined
  const scope = React.useMemo(() => ({ disabled, links }), [disabled, links])
  return (
    <PaginationScopeContext.Provider value={scope}>
      <PaginationPrimitive.Pagination
        aria-label={ariaLabel}
        disabled={disabled}
        getHref={getHref}
        data-disabled={disabled ? "" : undefined}
        className={
          typeof className === "function"
            ? (state) => cn(base, className(state))
            : cn(base, className)
        }
        {...props}
      />
    </PaginationScopeContext.Provider>
  )
}

const cancel = (event: React.SyntheticEvent) => event.preventDefault()

/*
 * Whether children, already resolved from a state function, draw anything:
 * null, undefined, true, false, "" and lists of those are empty, so a part
 * falls back to its own content (a page's number, a step's arrow); 0 is
 * content.
 */
const hasContent = (node: React.ReactNode) =>
  React.Children.toArray(node).some((child) => child !== "")

type KeyHandler = React.KeyboardEventHandler<HTMLElement> | undefined

/* The function form of a render prop, which is what these hosts hand the SDK. */
type RenderFunction<State> = Extract<
  RenderProp<State>,
  (...args: never[]) => unknown
>

/*
 * Enter and Space would activate the host: a link on Enter's press, a button
 * on Enter's press and on Space's release. They are stopped on press and on
 * release, so a handler a custom host wires to either never runs; every
 * other key still reaches it.
 */
const activationKeysOff =
  (handler: KeyHandler) => (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      return
    }
    handler?.(event)
  }

type HostProps = React.HTMLAttributes<HTMLElement> & {
  type?: string
  href?: string
}

/* Hosts whose Space press is waiting for its release, as a native button's is. */
const spaceHeld = new WeakSet<EventTarget>()

/*
 * A button's keys for a host that isn't one: Enter clicks on its press (once,
 * not on repeats), Space on its release after a press on the same host. The
 * click is the one the SDK pages on, so each key press activates once. A
 * caller's handler runs first and can cancel it with preventDefault.
 */
const buttonKeyDown =
  (handler: KeyHandler) => (event: React.KeyboardEvent<HTMLElement>) => {
    handler?.(event)
    if (event.defaultPrevented || event.target !== event.currentTarget) return
    if (event.key === "Enter") {
      event.preventDefault()
      if (!event.repeat) event.currentTarget.click()
    } else if (event.key === " ") {
      event.preventDefault()
      spaceHeld.add(event.currentTarget)
    }
  }

const buttonKeyUp =
  (handler: KeyHandler) => (event: React.KeyboardEvent<HTMLElement>) => {
    handler?.(event)
    if (event.key !== " " || !spaceHeld.delete(event.currentTarget)) return
    if (event.defaultPrevented || event.target !== event.currentTarget) return
    event.currentTarget.click()
  }

/*
 * Settles the element a page or step renders on, after `render` has had its
 * say. An anchor with an href and a native button act on their own: the
 * anchor is left alone, and the button drops any href and link role (it can't
 * follow one) and defaults to type="button" (an explicit type is kept). Any
 * other host — an anchor without an href, a span, a div — can't be reached
 * or pressed on its own, so it takes a button's semantics: role="button"
 * unless the caller gave a role, a tab stop unless the caller gave a
 * tabIndex, and Enter and Space activation that clicks once. A component host
 * (a router link) is left to itself.
 */
function asHost(element: React.ReactElement): React.ReactElement {
  if (typeof element.type !== "string") return element
  const own = element.props as HostProps
  if (element.type === "a" && typeof own.href === "string") return element
  if (element.type === "button") {
    return React.cloneElement(element, {
      href: undefined,
      role: own.role === "link" ? undefined : own.role,
      type: own.type ?? "button",
    } as HostProps)
  }
  return React.cloneElement(element, {
    href: undefined,
    type: undefined,
    role: own.role === undefined || own.role === "link" ? "button" : own.role,
    tabIndex: own.tabIndex ?? 0,
    onKeyDown: buttonKeyDown(own.onKeyDown),
    onKeyUp: buttonKeyUp(own.onKeyUp),
  } as HostProps)
}

/*
 * The host of a plain link: a page or step with an href and no SDK paging
 * behind it. The href is its only action, so a `render` that resolves to an
 * element that can't follow it (a button, a span) is swapped for an anchor
 * with the same props, and the link survives. A component host (a router
 * link) navigates on its own and is kept. An anchor left without an href but
 * given an onClick acts as a button; one with neither stays a placeholder
 * anchor, as in shadcn.
 */
function asLink(element: React.ReactElement): React.ReactElement {
  if (typeof element.type !== "string") return element
  const own = element.props as HostProps
  if (typeof own.href === "string") {
    if (element.type === "a") return element
    const { type: _type, ...rest } = own
    void _type
    return React.createElement("a", {
      ...rest,
      role: own.role === "button" ? undefined : own.role,
    })
  }
  return own.onClick ? asHost(element) : element
}

/* A plain link's render, settled by asLink; inert wraps it when disabled. */
function linkHost<State>(
  render: RenderProp<State> | undefined
): RenderFunction<State> {
  return (props, state) => asLink(renderElement("a", props, render, state))
}

/*
 * What a disabled page or step renders: the final element, after `render`
 * has had its say, with no href and no way to activate it. None of its click,
 * auxiliary click, or Enter and Space handlers run, on press or release, in
 * the capture phase or the bubble phase; other keys still reach it. A host
 * element the caller rendered (`render={<a href="/x" />}`) keeps its tag and
 * other props; a router link or any other component, which could navigate on
 * its own, is swapped for a plain element of the part's tag.
 *
 * It stays focusable, so focus never drops to the page when a step reaches
 * its end: a button natively, any other host through tabIndex. It keeps the
 * role it has while enabled: a link where the part is one (`tag` "a") or
 * the caller's anchor has an href, a button otherwise, so an anchor without
 * one stays a button in action mode.
 * A link stays in the tab order where the SDK keeps its steps there
 * (buttons), and leaves it where the SDK takes them out (links), as -1 still
 * holds focus it already has.
 */
function inert<State>(
  tag: string,
  render: RenderProp<State> | undefined,
  tabbable = false
): RenderFunction<State> {
  return (props, state) => {
    const rendered = renderElement(tag, props, render, state)
    const element =
      typeof rendered.type === "string"
        ? rendered
        : React.createElement(tag, props)
    const { href } = element.props as HostProps
    const link =
      element.type === "a" && (tag === "a" || typeof href === "string")
    const host = link ? element : asHost(element)
    const own = host.props as HostProps
    return React.cloneElement(host, {
      href: undefined,
      type: host.type === "button" ? own.type : undefined,
      role: link ? "link" : own.role,
      tabIndex: link ? (own.tabIndex ?? (tabbable ? 0 : -1)) : own.tabIndex,
      "aria-disabled": "true",
      "data-disabled": "",
      onClick: cancel,
      onClickCapture: cancel,
      onAuxClick: cancel,
      onAuxClickCapture: cancel,
      onKeyDown: activationKeysOff(own.onKeyDown),
      onKeyDownCapture: activationKeysOff(own.onKeyDownCapture),
      onKeyUp: activationKeysOff(own.onKeyUp),
      onKeyUpCapture: activationKeysOff(own.onKeyUpCapture),
    } as React.HTMLAttributes<HTMLElement>)
  }
}

/*
 * The host of a page or step the SDK drives. While `off` says it's disabled
 * (the root's flag for a page, the SDK's state.disabled for a step, which also
 * covers a step at its end), it renders inert, so a custom
 * `render={<a href />}` loses its destination too. Otherwise it renders as
 * the SDK would. The tag is the SDK's: an anchor under getHref, otherwise a
 * button, or an anchor when the part was given an href of its own. In link
 * mode a host that resolves to something other than an anchor is settled by
 * asHost.
 */
function sdkHost<State>(
  scope: PaginationScope,
  render: RenderProp<State> | undefined,
  off: (state: State) => boolean
): RenderFunction<State> {
  return (props, state) => {
    const tag =
      scope.links || (props as { href?: unknown }).href !== undefined
        ? "a"
        : "button"
    if (off(state)) return inert(tag, render, !scope.links)(props, state)
    const host =
      tag === "a" && render === undefined
        ? { ...props, type: undefined }
        : props
    return asHost(renderElement(tag, host, render, state))
  }
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<typeof PaginationPrimitive.PaginationList>) {
  const base = "flex items-center gap-2.5"
  return (
    <PaginationPrimitive.PaginationList
      className={
        typeof className === "function"
          ? (state) => cn(base, className(state))
          : cn(base, className)
      }
      {...props}
    />
  )
}

function PaginationItem({
  className,
  ...props
}: React.ComponentProps<typeof PaginationPrimitive.PaginationItem>) {
  return (
    <PaginationPrimitive.PaginationItem
      className={
        typeof className === "function"
          ? (state) => cn("flex", className(state))
          : cn("flex", className)
      }
      {...props}
    />
  )
}

/* A page number. The game pages with arrows alone; the current number takes the count's orange glow. Disabled,
   it fades by colour: disabled pages can keep focus, and their ring keeps its strength. */
const paginationLinkVariants = cva(
  "inline-flex items-center justify-center gap-1 rounded-sm font-xiv-numeric text-xiv-text tabular-nums outline-none select-none xiv-outline hover:not-data-disabled:not-aria-disabled:text-xiv-text-strong focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_5px_var(--ring)] aria-disabled:cursor-default aria-disabled:text-xiv-disabled-text aria-disabled:[text-shadow:none] aria-[current=page]:xiv-glow-orange forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-[current=page]:underline forced-colors:aria-[current=page]:decoration-2 forced-colors:aria-[current=page]:underline-offset-2 data-disabled:cursor-default data-disabled:text-xiv-disabled-text data-disabled:[text-shadow:none] aria-[current=page]:data-disabled:text-[color-mix(in_oklab,var(--xiv-notice)_50%,var(--xiv-window-bottom))] aria-[current=page]:data-disabled:[text-shadow:none] forced-colors:data-disabled:text-[GrayText] forced-colors:aria-[current=page]:data-disabled:text-[GrayText] [&_svg]:shrink-0",
  {
    variants: {
      size: {
        default: "h-6 min-w-6 px-2 text-[0.75rem]",
        xs: "h-4 min-w-4 px-1 text-[0.5625rem]",
        sm: "h-5 min-w-5 px-1.5 text-[0.6875rem]",
        lg: "h-7 min-w-7 px-2.5 text-[0.8125rem]",
        icon: "h-5 min-w-5 px-1 text-[0.6875rem]",
        "icon-xs": "h-4 min-w-4 px-0.5 text-[0.5625rem]",
        "icon-sm": "h-[1.125rem] min-w-[1.125rem] px-0.5 text-[0.625rem]",
        "icon-lg": "h-7 min-w-7 px-1 text-[0.8125rem]",
      },
    },
    defaultVariants: { size: "icon" },
  }
)

/*
 * A page is either the SDK's (page, no href: it pages the root's state, and
 * links come from the root's getHref) or a plain link (href, no page). The
 * type keeps the two apart.
 */
type PaginationLinkProps = Omit<
  React.ComponentProps<typeof PaginationPrimitive.PaginationLink>,
  "page" | "href"
> & {
  isActive?: boolean
} & VariantProps<typeof paginationLinkVariants> &
  ({ page: number; href?: never } | { page?: undefined; href?: string })

/*
 * A page link. With a page, the SDK renders it and its className, style and
 * children functions get the SDK's state. Without one it's a plain link, and
 * they get the same shape: `current` from isActive, and page 0. Given both
 * anyway (from untyped code), it is the SDK's page on an anchor host.
 */
function PaginationLink({
  className,
  page,
  isActive,
  size = "icon",
  render,
  children,
  ...props
}: PaginationLinkProps) {
  const scope = React.useContext(PaginationScopeContext)
  const { disabled } = scope
  const base = paginationLinkVariants({ size })
  const classes =
    typeof className === "function"
      ? (state: PaginationPrimitive.PaginationLinkState) =>
          cn(base, className(state))
      : cn(base, className)
  const active =
    isActive === undefined
      ? {}
      : {
          "aria-current": isActive ? ("page" as const) : undefined,
          "data-active": isActive,
        }

  if (page === undefined) {
    const state: PaginationPrimitive.PaginationLinkState = {
      page: 0,
      current: isActive ?? false,
    }
    const host = linkHost(render)
    return renderElement(
      "a",
      mergeProps(
        { "data-slot": "pagination-link", "data-size": size, ...active },
        { className: classes, children },
        props
      ),
      disabled ? inert("a", host) : host,
      state
    )
  }

  // Empty children show the page number, as leaving them out does.
  const content =
    children === undefined
      ? undefined
      : (state: PaginationPrimitive.PaginationLinkState) => {
          const own =
            typeof children === "function" ? children(state) : children
          return hasContent(own) ? own : state.page
        }

  return (
    <PaginationPrimitive.PaginationLink
      page={page}
      data-size={size}
      className={classes}
      render={sdkHost(scope, render, () => disabled)}
      {...active}
      {...props}
    >
      {content}
    </PaginationPrimitive.PaginationLink>
  )
}

/*
 * The flat olive triangle FFXIV pages with: #676657 outlined in dark bronze
 * on the dark themes (Party Finder), a paler #807e68 with no visible outline
 * on the pale ones (Glamour Dresser). Both come from the lightness of the
 * nearest theme's window floor, so a named theme decides whatever the root's
 * light or dark class says. --xiv-arrow overrides the fill.
 */
const PALE = "clamp(0, (l - 0.6) * 10, 1)"
const arrowFill = `var(--xiv-arrow, oklch(from var(--xiv-window-bottom) calc(0.507 + ${PALE} * 0.082 + var(--xiv-arrow-lift, 0) * 0.11) 0.027 104))`
const arrowStroke = `oklch(from var(--xiv-window-bottom) 0.285 0.028 71 / calc(1 - ${PALE}))`

function PaginationArrow({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 28 20"
      aria-hidden="true"
      data-slot="pagination-arrow"
      className={cn("h-5 w-[1.875rem] overflow-visible", className)}
      {...props}
    >
      <path
        d="M27 1.5v17L1.5 10z"
        strokeWidth="1.25"
        strokeLinejoin="round"
        className="transition-[fill] motion-reduce:transition-none"
        style={{ fill: arrowFill, stroke: arrowStroke }}
      />
    </svg>
  )
}

/* At its end the arrow itself fades, not the step, which stays focusable: its ring keeps full strength.
   In forced colours the arrow takes the button text colour, and GrayText at its end. */
const stepClassName =
  "hover:not-data-disabled:not-aria-disabled:drop-shadow-[0_0_3px_rgb(255_240_200/35%)] hover:not-data-disabled:not-aria-disabled:[--xiv-arrow-lift:1] data-disabled:[&_[data-slot=pagination-arrow]]:opacity-40 data-disabled:[&_[data-slot=pagination-arrow]]:saturate-0 aria-disabled:[&_[data-slot=pagination-arrow]]:opacity-40 aria-disabled:[&_[data-slot=pagination-arrow]]:saturate-0 forced-colors:data-disabled:[&_[data-slot=pagination-arrow]]:opacity-100 forced-colors:aria-disabled:[&_[data-slot=pagination-arrow]]:opacity-100 forced-colors:[&_[data-slot=pagination-arrow]_path]:fill-[ButtonText]! forced-colors:[&_[data-slot=pagination-arrow]_path]:stroke-[ButtonText]! forced-colors:aria-disabled:[&_[data-slot=pagination-arrow]_path]:fill-[GrayText]! forced-colors:aria-disabled:[&_[data-slot=pagination-arrow]_path]:stroke-[GrayText]! [&>[data-slot=pagination-step-text]]:font-xiv-body"

type PaginationStepProps = React.ComponentProps<
  typeof PaginationPrimitive.PaginationPrevious
> & {
  text?: string
  isActive?: boolean
} & VariantProps<typeof paginationLinkVariants>

/*
 * Previous and Next are links like PaginationLink, sized and marked the same
 * way. The game pages with the bare arrow; pass text to show it beside the
 * arrow from the sm breakpoint up, as shadcn does. With an href the step is a
 * plain link whose state functions get page 0 and the root's disabled; without
 * one it pages the SDK state, and at its end it turns inert: aria-disabled,
 * still focusable, and with no href even on a custom anchor host.
 */
function PaginationStep({
  primitive,
  direction,
  className,
  text,
  isActive,
  children,
  size = "icon",
  render,
  ...props
}: PaginationStepProps & {
  primitive: typeof PaginationPrimitive.PaginationPrevious
  direction: "previous" | "next"
}) {
  const scope = React.useContext(PaginationScopeContext)
  const { disabled } = scope
  const arrow = (
    <PaginationArrow
      className={direction === "next" ? "-scale-x-100" : undefined}
    />
  )
  const label = text ? (
    <span data-slot="pagination-step-text" className="hidden sm:block">
      {text}
    </span>
  ) : null
  const fallback =
    direction === "previous" ? (
      <>
        {arrow}
        {label}
      </>
    ) : (
      <>
        {label}
        {arrow}
      </>
    )
  // Empty children show the arrow, as leaving them out does.
  const content =
    children === undefined
      ? fallback
      : (state: PaginationPrimitive.PaginationStepState) => {
          const own =
            typeof children === "function" ? children(state) : children
          return hasContent(own) ? own : fallback
        }
  const ariaLabel = `Go to ${direction} page`
  const active =
    isActive === undefined
      ? {}
      : {
          "aria-current": isActive ? ("page" as const) : undefined,
          "data-active": isActive,
        }
  const base = cn(paginationLinkVariants({ size }), stepClassName)
  const classes =
    typeof className === "function"
      ? (state: PaginationPrimitive.PaginationStepState) =>
          cn(base, className(state))
      : cn(base, className)

  if (props.href !== undefined) {
    const state: PaginationPrimitive.PaginationStepState = {
      page: 0,
      disabled,
    }
    const host = linkHost(render)
    return renderElement(
      "a",
      mergeProps(
        {
          "data-slot": `pagination-${direction}`,
          "data-size": size,
          "aria-label": ariaLabel,
          children: content,
          ...active,
        },
        { className: classes },
        props
      ),
      disabled ? inert("a", host) : host,
      state
    )
  }

  const Part = primitive
  return (
    <Part
      aria-label={ariaLabel}
      data-size={size}
      className={classes}
      render={sdkHost(scope, render, (state) => state.disabled)}
      {...active}
      {...props}
    >
      {content}
    </Part>
  )
}

function PaginationPrevious(props: PaginationStepProps) {
  return (
    <PaginationStep
      primitive={PaginationPrimitive.PaginationPrevious}
      direction="previous"
      {...props}
    />
  )
}

function PaginationNext(props: PaginationStepProps) {
  return (
    <PaginationStep
      primitive={PaginationPrimitive.PaginationNext}
      direction="next"
      {...props}
    />
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<typeof PaginationPrimitive.PaginationEllipsis>) {
  const base =
    "inline-grid h-5 min-w-5 place-items-center text-xiv-label xiv-outline group-data-disabled/pagination:text-xiv-disabled-text group-data-disabled/pagination:[text-shadow:none] forced-colors:group-data-disabled/pagination:text-[GrayText]"
  return (
    <PaginationPrimitive.PaginationEllipsis
      className={
        typeof className === "function"
          ? (state) => cn(base, className(state))
          : cn(base, className)
      }
      {...props}
    />
  )
}

/* The orange range or tally beside the arrows: "1-10" in the Party Finder, "6/200" in the Glamour Dresser. */
function PaginationCount({
  className,
  ...props
}: React.ComponentProps<"output">) {
  return (
    <output
      data-slot="pagination-count"
      className={cn(
        "xiv-wide text-[0.8125rem] leading-none tracking-normal xiv-glow-orange tabular-nums group-data-disabled/pagination:opacity-45 group-data-disabled/pagination:saturate-50 forced-colors:group-data-disabled/pagination:text-[GrayText] forced-colors:group-data-disabled/pagination:opacity-100",
        className
      )}
      {...props}
    />
  )
}

export {
  Pagination,
  PaginationArrow,
  PaginationContent,
  PaginationCount,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  paginationLinkVariants,
}
