"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { Separator } from "@ui-sdk/react/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { PanelLeftIcon } from "lucide-react"

import { Button } from "@/registry/allagan/ui/button"
import { Input } from "@/registry/allagan/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/registry/allagan/ui/sheet"

/*
 * The category column inside a window: Actions & Traits' serif list, or the
 * icon rail of Character Configuration (variant="rail"). As in shadcn,
 * `collapsible` defaults to "offcanvas": the column folds inside its window
 * rather than against the viewport, and on narrow screens every foldable
 * column of a provider opens together in one Sheet. Game sidebars never slide
 * away, so pass collapsible="none" for a column that stays put.
 * variant="floating" draws the column as its own sunken panel; variant="inset"
 * raises the SidebarInset beside it instead.
 */
const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "11.5rem"
const SIDEBAR_WIDTH_MOBILE = "16rem"
const SIDEBAR_WIDTH_ICON = "4.25rem"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"
const MOBILE_QUERY = "(max-width: 767px)"

function subscribeMobile(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function useIsMobile() {
  return React.useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false
  )
}

/*
 * UI SDK parts, and the registry parts built on them (Button, Input), take
 * className as a string or as a function of the part's state. Resolve the
 * function inside the part, with this part's own classes merged in.
 */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

/*
 * A part that renders a native <button>, by default or through `render`
 * (`render={<button />}`, or a function that returns one), defaults it to
 * type="button", so it never submits a form it sits in. An explicit type is
 * kept, and anchors and components are left as they are.
 */
function withButtonType(element: React.ReactElement): React.ReactElement {
  const { type } = element.props as { type?: unknown }
  return element.type === "button" && type === undefined
    ? React.cloneElement(element as React.ReactElement<{ type?: string }>, {
        type: "button",
      })
    : element
}

/* Typing in a field or editor keeps Ctrl/Cmd+B for itself (bold, and so on). */
/*
 * Whether resolved children draw anything: null, undefined, true, false, ""
 * and lists of those are empty, and a part falls back to its own content (the
 * trigger's icon) or leaves its tooltip out; 0 is content.
 */
const hasContent = (node: React.ReactNode) =>
  React.Children.toArray(node).some((child) => child !== "")

function isEditable(target: EventTarget | null) {
  if (!(target instanceof Element)) return false
  if (
    target.closest(
      "input, textarea, select, [contenteditable]:not([contenteditable=false])"
    )
  )
    return true
  return (
    target.closest("[role=textbox], [role=combobox], [role=searchbox]") !== null
  )
}

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean | ((open: boolean) => boolean)) => void
  openMobile: boolean
  setOpenMobile: (open: boolean | ((open: boolean) => boolean)) => void
  isMobile: boolean
  toggleSidebar: () => void
}

/* A column as it registers with its provider: its id, its element, whether it can fold and how it's drawn. */
type SidebarColumn = {
  id: string
  ref: React.RefObject<HTMLElement | null>
  collapsible: boolean
  side: "left" | "right"
  variant: string
}

/*
 * What the parts tell the provider: every column inside it, where each
 * foldable column draws itself in the mobile Sheet, and the triggers focus can
 * return to.
 */
type SidebarRegistry = {
  columns: SidebarColumn[]
  registerColumn: (column: SidebarColumn) => () => void
  mobileSlots: Record<string, HTMLElement>
  registerTrigger: (node: HTMLElement) => () => void
  setOpener: (node: HTMLElement) => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)
const SidebarRegistryContext = React.createContext<SidebarRegistry | null>(null)
/* Whether the column an entry stands in can fold, and so hide its text. */
const SidebarFoldsContext = React.createContext(true)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }

  return context
}

function useSidebarRegistry() {
  const registry = React.useContext(SidebarRegistryContext)
  if (!registry) {
    throw new Error("Sidebar parts must be used within a SidebarProvider.")
  }
  return registry
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const isMobile = useIsMobile()
  const [openMobile, _setOpenMobile] = React.useState(false)
  const [columns, setColumns] = React.useState<SidebarColumn[]>([])
  const columnsRef = React.useRef(columns)
  // The trigger that last opened or folded the columns, and every mounted trigger.
  const opener = React.useRef<HTMLElement | null>(null)
  const triggers = React.useRef(new Set<HTMLElement>())
  const returnFocus = React.useRef(false)

  React.useEffect(() => {
    columnsRef.current = columns
  }, [columns])

  // Uncontrolled, the provider keeps its own state and still tells onOpenChange.
  const [_open, _setOpen] = React.useState(defaultOpen)
  const open = openProp ?? _open
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value
      if (openState === open) return

      // Closing from inside a column hands focus back to the trigger once it folds.
      if (!openState) {
        returnFocus.current = columnsRef.current.some(
          (column) =>
            column.collapsible &&
            (column.ref.current?.contains(document.activeElement) ?? false)
        )
      }
      if (openProp === undefined) _setOpen(openState)
      setOpenProp?.(openState)
    },
    [open, openProp, setOpenProp]
  )

  // The cookie keeps the state the column actually took: a controlled parent
  // that refuses a change leaves it as it was.
  const persisted = React.useRef(open)
  React.useEffect(() => {
    if (persisted.current === open) return
    persisted.current = open
    document.cookie = `${SIDEBAR_COOKIE_NAME}=${open}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
  }, [open])

  const setOpenMobile = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      _setOpenMobile(value)
    },
    []
  )

  // Folding from inside a column returns focus to the trigger that was used,
  // or, if that one is gone, to any trigger still on screen.
  React.useEffect(() => {
    if (open || !returnFocus.current) return
    returnFocus.current = false
    const target = [opener.current, ...triggers.current].find(
      (node) => node?.isConnected && !node.closest("[inert]")
    )
    target?.focus()
  }, [open])

  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open)
  }, [isMobile, setOpen, setOpenMobile])

  const collapsible = columns.some((column) => column.collapsible)

  // Ctrl/Cmd+B folds a sidebar that can fold, unless something else took the key.
  React.useEffect(() => {
    if (!collapsible) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== SIDEBAR_KEYBOARD_SHORTCUT ||
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey ||
        event.defaultPrevented ||
        isEditable(event.target)
      ) {
        return
      }
      event.preventDefault()
      toggleSidebar()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [collapsible, toggleSidebar])

  const state = open ? "expanded" : "collapsed"

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar]
  )

  const registerColumn = React.useCallback((column: SidebarColumn) => {
    setColumns((list) => [...list, column])
    return () => setColumns((list) => list.filter((entry) => entry !== column))
  }, [])

  const registerTrigger = React.useCallback((node: HTMLElement) => {
    triggers.current.add(node)
    return () => {
      triggers.current.delete(node)
      if (opener.current === node) opener.current = null
    }
  }, [])
  const setOpener = React.useCallback((node: HTMLElement) => {
    opener.current = node
  }, [])

  const [mobileSlots, setMobileSlots] = React.useState<
    Record<string, HTMLElement>
  >({})
  const attachSlot = React.useCallback(
    (id: string, node: HTMLElement | null) =>
      setMobileSlots((slots) => {
        if (node ? slots[id] === node : !(id in slots)) return slots
        const next = { ...slots }
        if (node) next[id] = node
        else delete next[id]
        return next
      }),
    []
  )

  const registry = React.useMemo<SidebarRegistry>(
    () => ({
      columns,
      registerColumn,
      mobileSlots,
      registerTrigger,
      setOpener,
    }),
    [columns, registerColumn, mobileSlots, registerTrigger, setOpener]
  )

  // On narrow screens the foldable columns share one Sheet, stacked in the
  // order they mounted, so one open flag never opens two modal sheets.
  const foldable = columns.filter((column) => column.collapsible)
  const mobileSheet =
    isMobile && foldable.length > 0 ? (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          data-sidebar="sidebar"
          data-mobile="true"
          data-variant={foldable[0].variant}
          side={foldable[0].side}
          className="group/sidebar gap-0 p-0 pt-2 text-xiv-text data-[side=left]:w-(--sidebar-width) data-[side=right]:w-(--sidebar-width)"
          style={
            { "--sidebar-width": SIDEBAR_WIDTH_MOBILE } as React.CSSProperties
          }
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Sidebar</SheetTitle>
            <SheetDescription>Displays the mobile sidebar.</SheetDescription>
          </SheetHeader>
          {foldable.map((column) => (
            <SidebarMobileSlot
              key={column.id}
              id={column.id}
              attach={attachSlot}
            />
          ))}
        </SheetContent>
      </Sheet>
    ) : null

  return (
    <SidebarContext.Provider value={contextValue}>
      <SidebarRegistryContext.Provider value={registry}>
        <div
          data-slot="sidebar-wrapper"
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH,
              "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
              ...style,
            } as React.CSSProperties
          }
          className={cn("group/sidebar-wrapper flex min-h-0 w-full", className)}
          {...props}
        >
          {children}
          {mobileSheet}
        </div>
      </SidebarRegistryContext.Provider>
    </SidebarContext.Provider>
  )
}

/* Where one foldable column draws itself inside the shared mobile Sheet. */
function SidebarMobileSlot({
  id,
  attach,
}: {
  id: string
  attach: (id: string, node: HTMLElement | null) => void
}) {
  const ref = React.useCallback(
    (node: HTMLDivElement | null) => {
      attach(id, node)
      return () => attach(id, null)
    },
    [id, attach]
  )
  return <div ref={ref} className="flex min-h-0 flex-1 flex-col" />
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  id,
  ref,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right"
  variant?: "sidebar" | "floating" | "inset" | "rail"
  collapsible?: "offcanvas" | "icon" | "none"
}) {
  const { isMobile, state } = useSidebar()
  const { registerColumn, mobileSlots } = useSidebarRegistry()
  const canCollapse = collapsible !== "none"
  const generatedId = React.useId()
  const sidebarId = id ?? generatedId
  const columnRef = React.useRef<HTMLElement | null>(null)

  // Each column registers itself, so two columns in one provider keep their own ids.
  React.useEffect(
    () =>
      registerColumn({
        id: sidebarId,
        ref: columnRef,
        collapsible: canCollapse,
        side,
        variant,
      }),
    [sidebarId, canCollapse, side, variant, registerColumn]
  )

  const attachColumn = React.useCallback((node: HTMLElement | null) => {
    columnRef.current = node
  }, [])
  // Composed inside a stable callback, so the caller's ref is never read
  // during render and each ref keeps its own cleanup.
  const setRef = React.useCallback(
    (node: HTMLElement | null) =>
      (
        mergeProps({ ref: attachColumn }, { ref })
          .ref as React.RefCallback<HTMLElement>
      )(node),
    [attachColumn, ref]
  )

  // On narrow screens the provider's Sheet holds this column while it's open.
  if (isMobile && canCollapse) {
    const slot = mobileSlots[sidebarId]
    return slot
      ? createPortal(
          <div
            ref={setRef}
            id={sidebarId}
            data-slot="sidebar-inner"
            data-sidebar="sidebar-inner"
            data-side={side}
            className={cn("flex min-h-0 w-full flex-1 flex-col", className)}
            {...props}
          >
            {children}
          </div>,
          slot
        )
      : null
  }

  const collapsed = canCollapse && state === "collapsed"
  const framed = variant === "floating" || variant === "inset"

  return (
    <div
      ref={setRef}
      id={sidebarId}
      data-slot="sidebar"
      data-sidebar="sidebar"
      data-state={canCollapse ? state : undefined}
      data-collapsible={collapsed ? collapsible : ""}
      data-side={side}
      data-variant={variant}
      className={cn(
        "group/sidebar peer relative flex shrink-0 flex-col text-xiv-text transition-[width] duration-200 ease-linear data-[side=right]:order-last motion-reduce:transition-none",
        "after:pointer-events-none after:absolute after:inset-y-0 after:w-0.5 data-[side=left]:after:right-0 data-[side=right]:after:left-0",
        "w-(--sidebar-width) data-[variant=sidebar]:after:bg-[linear-gradient(to_right,var(--xiv-rule-dark)_50%,var(--xiv-rule-light)_50%)]",
        "data-[variant=rail]:w-(--sidebar-width-icon) data-[variant=rail]:items-center data-[variant=rail]:after:w-px data-[variant=rail]:after:bg-(--xiv-frame-hi) data-[variant=rail]:after:shadow-[1px_0_0_var(--xiv-frame-shadow)]",
        "data-[variant=floating]:p-2 data-[variant=inset]:p-2 data-[variant=inset]:pr-0",
        framed
          ? "data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1rem)]"
          : "data-[collapsible=icon]:w-(--sidebar-width-icon)",
        "data-[collapsible=offcanvas]:w-0 data-[collapsible=offcanvas]:overflow-hidden data-[collapsible=offcanvas]:p-0 data-[collapsible=offcanvas]:after:hidden",
        className
      )}
      {...props}
    >
      <div
        data-slot="sidebar-inner"
        data-sidebar="sidebar-inner"
        inert={collapsed && collapsible === "offcanvas"}
        className="flex min-h-0 w-full flex-1 flex-col group-data-[collapsible=icon]/sidebar:items-center group-data-[collapsible=offcanvas]/sidebar:w-(--sidebar-width) group-data-[collapsible=offcanvas]/sidebar:shrink-0 group-data-[variant=floating]/sidebar:xiv-panel group-data-[variant=floating]/sidebar:shadow-[inset_0_0_0_1px_var(--xiv-inset-edge),0_0_0_1px_color-mix(in_oklab,var(--xiv-frame-hi)_45%,transparent),0_2px_4px_rgb(0_0_0/35%)] group-data-[variant=rail]/sidebar:items-center"
      >
        <SidebarFoldsContext.Provider value={canCollapse}>
          {children}
        </SidebarFoldsContext.Provider>
      </div>
    </div>
  )
}

/*
 * Composes a caller's click with the sidebar's toggle: calling preventDefault
 * keeps it open. The control that was used becomes the one focus returns to.
 * With no column that can fold there is nothing to toggle.
 */
function useToggleOnClick<E extends React.MouseEvent<HTMLElement>, D>(
  onClick: ((event: E, details: D) => unknown) | undefined
) {
  const { toggleSidebar } = useSidebar()
  const { columns, setOpener } = useSidebarRegistry()
  const canFold = columns.some((column) => column.collapsible)
  return (event: E, details: D) => {
    const result = onClick?.(event, details)
    if (canFold && !event.defaultPrevented) {
      setOpener(event.currentTarget)
      toggleSidebar()
    }
    return result
  }
}

/*
 * The fold button. It shows the panel icon with a hidden "Toggle Sidebar"
 * label; pass children to draw something else, and give them a name of their
 * own. className and children may be functions of the button's state.
 */
function SidebarTrigger({
  className,
  onClick,
  ref,
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { isMobile, open, openMobile } = useSidebar()
  const { columns, registerTrigger } = useSidebarRegistry()
  const handleClick = useToggleOnClick(onClick)
  // Empty children draw the panel icon and its hidden name, as leaving them out does.
  const fallback = (
    <>
      <PanelLeftIcon />
      <span className="sr-only">Toggle Sidebar</span>
    </>
  )
  const content =
    typeof children === "function"
      ? (state: Parameters<typeof children>[0]) => {
          const own = children(state)
          return hasContent(own) ? own : fallback
        }
      : hasContent(children)
        ? children
        : fallback
  // The trigger folds every column that can fold, so it names all of them.
  // On narrow screens they exist only while the Sheet is open.
  const foldable = columns.filter((column) => column.collapsible)
  const expanded = isMobile ? openMobile : open
  const controls =
    isMobile && !openMobile ? "" : foldable.map((column) => column.id).join(" ")
  const attachTrigger = React.useCallback(
    (node: HTMLButtonElement | null) =>
      node ? registerTrigger(node) : undefined,
    [registerTrigger]
  )
  const setRef = React.useCallback(
    (node: HTMLButtonElement | null) =>
      (
        mergeProps({ ref: attachTrigger }, { ref })
          .ref as React.RefCallback<HTMLButtonElement>
      )(node),
    [attachTrigger, ref]
  )

  return (
    <Button
      ref={setRef}
      data-sidebar="trigger"
      variant="ghost"
      size="icon-sm"
      aria-expanded={foldable.length > 0 ? expanded : undefined}
      aria-controls={controls || undefined}
      className={className}
      onClick={handleClick}
      {...props}
    >
      {content}
    </Button>
  )
}

/*
 * Takes shadcn's button props, so a stock SidebarRail's props drop in: its
 * native click handler is called with the SDK button's event, as is an SDK
 * handler with its details.
 */
type SidebarRailProps = Omit<
  React.ComponentProps<typeof ButtonPrimitive>,
  "onClick"
> & {
  onClick?:
    | React.MouseEventHandler<HTMLButtonElement>
    | React.ComponentProps<typeof ButtonPrimitive>["onClick"]
}

/* The etched divider doubles as a grab line: hover lights it, a press folds the column. */
function SidebarRail({ className, onClick, ...props }: SidebarRailProps) {
  const handleClick = useToggleOnClick(
    (
      event: React.MouseEvent<HTMLElement>,
      details: Parameters<
        NonNullable<React.ComponentProps<typeof ButtonPrimitive>["onClick"]>
      >[1]
    ) => onClick?.(event as React.MouseEvent<HTMLButtonElement>, details)
  )

  return (
    <ButtonPrimitive
      data-sidebar="rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={handleClick}
      title="Toggle Sidebar"
      className={withBase(
        cn(
          "absolute inset-y-0 z-20 hidden w-3 outline-none group-data-[side=left]/sidebar:-right-1.5 group-data-[side=right]/sidebar:-left-1.5 after:absolute after:inset-y-1 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:rounded-full after:transition-[background-color,box-shadow] after:duration-150 hover:after:bg-(--xiv-frame-hi) hover:after:shadow-[0_0_4px_var(--xiv-frame-hi)] motion-reduce:after:transition-none sm:flex data-disabled:pointer-events-none",
          "group-data-[side=left]/sidebar:cursor-w-resize group-data-[side=right]/sidebar:cursor-e-resize group-[[data-side=left][data-state=collapsed]]/sidebar:cursor-e-resize group-[[data-side=right][data-state=collapsed]]/sidebar:cursor-w-resize",
          "group-data-[collapsible=offcanvas]/sidebar:hidden"
        ),
        className
      )}
      {...props}
    />
  )
}

/*
 * The pane beside the column. Next to variant="inset" it is raised as its
 * own panel, with a margin that closes up on the column's side.
 */
function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex min-w-0 flex-1 flex-col",
        "peer-data-[variant=inset]:m-2 peer-data-[variant=inset]:xiv-panel peer-data-[variant=inset]:shadow-[inset_0_0_0_1px_var(--xiv-inset-edge),0_0_0_1px_color-mix(in_oklab,var(--xiv-frame-hi)_45%,transparent),0_2px_4px_rgb(0_0_0/35%)] peer-data-[variant=inset]:peer-data-[side=left]:ml-0 peer-data-[variant=inset]:peer-data-[side=right]:mr-0 peer-data-[variant=inset]:peer-data-[state=collapsed]:peer-data-[collapsible=offcanvas]:mx-2",
        className
      )}
      {...props}
    />
  )
}

/* A search field at the top of the column, in the window's sunken input. */
function SidebarInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-sidebar="input"
      className={withBase("h-[1.375rem] w-full text-[0.8125rem]", className)}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex w-full flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("mt-auto flex w-full flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-sidebar="separator"
      className={withBase("mx-2 xiv-rule w-auto shrink-0", className)}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "flex min-h-0 w-full flex-1 xiv-scrollbar flex-col overflow-y-auto py-1.5 group-data-[collapsible=icon]/sidebar:items-center group-data-[collapsible=icon]/sidebar:overflow-hidden group-data-[variant=rail]/sidebar:items-center group-data-[variant=rail]/sidebar:gap-2",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn(
        "relative flex w-full min-w-0 flex-col py-0.5 pr-2 pl-2.5 group-data-[collapsible=icon]/sidebar:items-center group-data-[collapsible=icon]/sidebar:px-0 group-data-[variant=rail]/sidebar:items-center group-data-[variant=rail]/sidebar:px-0",
        className
      )}
      {...props}
    />
  )
}

/* A small wide-caps label over a group, like "LIGHT PARTY" or "DISPLAY MODE". */
function SidebarGroupLabel({
  className,
  render,
  ...props
}: React.ComponentProps<"div"> & { render?: RenderProp }) {
  return withButtonType(
    renderElement(
      "div",
      mergeProps(
        { "data-slot": "sidebar-group-label", "data-sidebar": "group-label" },
        {
          className: cn(
            "flex h-6 shrink-0 items-center rounded-l-full px-2.5 xiv-wide text-[0.625rem] text-xiv-label outline-none xiv-outline group-data-[collapsible=icon]/sidebar:sr-only group-data-[variant=rail]/sidebar:sr-only focus-visible:shadow-[0_0_0_1px_var(--ring)] [&>svg]:size-3.5 [&>svg]:shrink-0",
            forcedFocus,
            className
          ),
        },
        props
      ),
      render
    )
  )
}

/* A small round button at the end of a group label, like a "+" beside a list. */
function SidebarGroupAction({
  className,
  render,
  ...props
}: React.ComponentProps<"button"> & { render?: RenderProp }) {
  return withButtonType(
    renderElement(
      "button",
      mergeProps(
        {
          "data-slot": "sidebar-group-action",
          "data-sidebar": "group-action",
        },
        {
          className: cn(
            "absolute top-1 right-2 flex size-[1.125rem] items-center justify-center xiv-button-face rounded-full p-0 outline-none group-data-[collapsible=icon]/sidebar:hidden group-data-[variant=rail]/sidebar:hidden after:absolute after:-inset-x-1.5 after:-inset-y-0.5 hover:brightness-115 focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_6px_var(--ring)] forced-colors:border-[ButtonText] [&>svg]:size-2.5 [&>svg]:shrink-0",
            forcedFocus,
            disabledPill,
            className
          ),
        },
        props
      ),
      render
    )
  )
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full", className)}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn(
        "flex w-full min-w-0 flex-col group-data-[collapsible=icon]/sidebar:items-center group-data-[variant=rail]/sidebar:items-center group-data-[variant=rail]/sidebar:gap-2",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  )
}

/*
 * Icon buttons are frames: put an IconTile (the "lacquer" tone for command
 * categories) or an <img> inside and the frame adds the bevel and active ring.
 * Disabled, the art inside dims, not the frame, so a focused link keeps its ring.
 */
const iconFrame =
  "relative justify-center overflow-hidden bg-black/60 p-0 text-[#ecc165] shadow-[0_0_0_1px_#260706,0_1px_2px_rgb(0_0_0/60%)] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_1px_0_rgb(255_196_160/35%),inset_0_-2px_2px_rgb(40_0_0/50%)] hover:brightness-125 disabled:text-[#ecc165]/40 disabled:[&>*]:brightness-50 disabled:[&>*]:saturate-50 aria-disabled:text-[#ecc165]/40 aria-disabled:[&>*]:brightness-50 aria-disabled:[&>*]:saturate-50 [&>[data-slot=icon-tile]]:size-full [&_[data-slot=icon-tile]>svg]:size-[72%]"

/*
 * Forced colours drop shadows, gradients and filters, so every state drawn
 * with them gets a solid stand-in there: a Highlight outline for keyboard
 * focus, and for the active entry a system-coloured band (text entries) or
 * border (icon frames) that the focus outline never replaces.
 */
const forcedFocus =
  "forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid"
const forcedActiveText =
  "forced-colors:not-disabled:not-aria-disabled:data-active:bg-none forced-colors:not-disabled:not-aria-disabled:data-active:bg-[SelectedItem] forced-colors:not-disabled:not-aria-disabled:data-active:text-[SelectedItemText] forced-colors:not-disabled:not-aria-disabled:data-active:[forced-color-adjust:none]"
const forcedActiveFrame =
  "forced-colors:border forced-colors:border-[ButtonText] forced-colors:data-active:border-[3px] forced-colors:data-active:border-[SelectedItem]"

/*
 * Disabled, by the native attribute or aria-disabled (a link stays focusable):
 * everything fades by colour, so the focus ring keeps its full strength.
 */
const forcedDisabled =
  "forced-colors:disabled:border-[GrayText] forced-colors:disabled:text-[GrayText] forced-colors:disabled:data-active:text-[GrayText] forced-colors:disabled:[&_*]:text-[GrayText] forced-colors:disabled:[&>*]:[filter:none] forced-colors:aria-disabled:border-[GrayText] forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:data-active:text-[GrayText] forced-colors:aria-disabled:[&_*]:text-[GrayText] forced-colors:aria-disabled:[&>*]:[filter:none]"
const disabledText = cn(
  "disabled:text-xiv-disabled-text disabled:[text-shadow:none] aria-disabled:text-xiv-disabled-text aria-disabled:[text-shadow:none] disabled:data-active:text-[color-mix(in_oklab,var(--xiv-selected-text)_55%,var(--xiv-select))] aria-disabled:data-active:text-[color-mix(in_oklab,var(--xiv-selected-text)_55%,var(--xiv-select))] disabled:[&_[data-slot=icon-tile]]:opacity-45 disabled:[&_[data-slot=icon-tile]]:saturate-0 aria-disabled:[&_[data-slot=icon-tile]]:opacity-45 aria-disabled:[&_[data-slot=icon-tile]]:saturate-0",
  forcedDisabled
)
const disabledPill =
  "disabled:pointer-events-none disabled:text-[color-mix(in_oklab,var(--xiv-button-text)_50%,var(--xiv-button-bottom))] disabled:[filter:var(--xiv-disabled-filter)] disabled:[text-shadow:none] aria-disabled:pointer-events-none aria-disabled:text-[color-mix(in_oklab,var(--xiv-button-text)_50%,var(--xiv-button-bottom))] aria-disabled:not-focus-visible:[filter:var(--xiv-disabled-filter)] aria-disabled:[text-shadow:none] forced-colors:disabled:border-[GrayText] forced-colors:disabled:text-[GrayText] forced-colors:disabled:[filter:none] forced-colors:aria-disabled:border-[GrayText] forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:[filter:none]"

/* Keyboard focus gets its own gold ring, apart from the amber wash of the active entry. */
const textFocusRing = cn(
  "focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_6px_1px_color-mix(in_oklab,var(--ring)_60%,transparent)]",
  forcedFocus,
  forcedActiveText
)

/*
 * The idle heading lifts on hover and focus only where it is light lettering
 * on a dark floor: there it brightens, as in the game (×1.2 in lightness, as
 * brightness(1.25) did), and gains a soft glow. On the pale themes the heading
 * is dark on a light floor, where any lift would lower its contrast (Clear
 * White's #7b3a1c on #c5c4c9 fell from 4.92 to 3.61), so it keeps its colour
 * and the focus ring alone marks it. A token's lightness says which kind of
 * theme it is: clamp(0, (l - 0.55) * 100, 1) is 1 for a light heading and 0
 * for a dark one.
 */
const headingLift =
  "[--heading-lift:oklch(from_var(--xiv-heading)_calc(l_*_(1_+_clamp(0,_(l_-_0.55)_*_100,_1)_*_0.2))_c_h)] [--heading-glow:oklch(from_var(--xiv-heading)_l_c_h_/_calc(clamp(0,_(l_-_0.55)_*_100,_1)_*_0.45))] not-data-active:hover:text-(--heading-lift) not-data-active:not-aria-disabled:focus-visible:text-(--heading-lift) hover:[text-shadow:0_1px_1px_var(--xiv-outline),0_0_6px_var(--heading-glow)]"

const sidebarMenuButtonVariants = cva(
  cn(
    "peer/menu-button group/menu-button relative flex w-full items-center gap-2 text-left outline-none select-none group-has-data-[sidebar=menu-action]/menu-item:pr-7 disabled:pointer-events-none aria-disabled:pointer-events-none [&_svg]:shrink-0",
    "group-data-[collapsible=icon]/sidebar:size-9! group-data-[collapsible=icon]/sidebar:justify-center group-data-[collapsible=icon]/sidebar:overflow-hidden group-data-[collapsible=icon]/sidebar:rounded-[0.375rem]! group-data-[collapsible=icon]/sidebar:p-0! group-data-[collapsible=icon]/sidebar:[&>span]:sr-only"
  ),
  {
    variants: {
      variant: {
        default: "",
        /* A sunken field around the entry, like the Duty Finder's rows. */
        outline:
          "bg-[color-mix(in_oklab,var(--xiv-inset)_55%,transparent)] shadow-[inset_0_1px_1px_rgb(0_0_0/40%),0_1px_0_rgb(255_255_255/6%)]",
      },
      size: {
        /*
         * The active heading stays gold on the amber wash, as in the game, at
         * the selected text's lightness: mixed most of the way to it, with the
         * heading's chroma put back. That keeps 4.5:1 at the wash's brightest
         * stop in every theme; hover only glows there, since brightening would
         * lift the wash too.
         */
        default: cn(
          "min-h-[1.4rem] rounded-l-full px-2.5 xiv-heading text-[1.3125rem] leading-[1.4rem] tracking-[-0.04em] data-active:xiv-selected data-active:text-[oklch(from_color-mix(in_oklch,var(--xiv-heading),var(--xiv-selected-text)_88%)_l_calc(c*1.5)_h)] [&_svg]:size-4 [&>span:last-child]:truncate",
          headingLift,
          textFocusRing,
          disabledText
        ),
        sm: cn(
          "min-h-6 rounded-l-full px-2.5 text-[0.875rem] xiv-outline hover:text-xiv-text-strong focus-visible:text-xiv-text-strong data-active:xiv-selected data-active:text-xiv-selected-text [&_svg]:size-3.5 [&>span:last-child]:truncate",
          textFocusRing,
          disabledText
        ),
        lg: cn(
          "min-h-11 rounded-l-full px-2 text-[0.9375rem] leading-tight xiv-outline hover:text-xiv-text-strong focus-visible:text-xiv-text-strong data-active:xiv-selected data-active:text-xiv-selected-text [&_svg]:size-5 [&>span:last-child]:truncate",
          textFocusRing,
          disabledText
        ),
        icon: cn(
          iconFrame,
          "size-12 rounded-[0.375rem] transition-[filter,box-shadow] focus-visible:shadow-[0_0_0_2px_var(--ring),0_0_8px_var(--ring)] motion-reduce:transition-none data-active:shadow-[0_0_0_1px_#3a1c06,0_0_0_3px_#f6e3b4,0_0_9px_3px_rgb(255_226_150/75%)] data-active:focus-visible:shadow-[0_0_0_1px_#3a1c06,0_0_0_3px_#f6e3b4,0_0_0_5px_var(--ring),0_0_9px_3px_rgb(255_226_150/75%)] [&>svg]:size-7",
          forcedFocus,
          forcedActiveFrame,
          forcedDisabled
        ),
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function SidebarMenuButton({
  render,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  render?: RenderProp
  isActive?: boolean
  tooltip?: string | React.ComponentProps<typeof TooltipContent>
} & VariantProps<typeof sidebarMenuButtonVariants>) {
  const { isMobile, state } = useSidebar()
  const folds = React.useContext(SidebarFoldsContext)
  const [tooltipOpen, setTooltipOpen] = React.useState(false)
  // Icon-only buttons always name themselves on hover; text entries only once
  // a collapsed column hides their text.
  const tooltipDisabled =
    size !== "icon" && (!folds || state !== "collapsed" || isMobile)
  // The tooltip, decided once: a string, or TooltipContent props whose
  // children draw something (a state function counts). An empty one is none.
  const tip = typeof tooltip === "string" ? { children: tooltip } : tooltip
  const hasTip =
    tip !== undefined &&
    (typeof tip.children === "function" || hasContent(tip.children))

  // A disabled tooltip stays open, so close it when the column expands.
  if (tooltipDisabled && tooltipOpen) {
    setTooltipOpen(false)
  }

  /*
   * isActive draws the active state and marks the entry as the current page.
   * Where the state drawn is a remembered choice rather than the page shown
   * (a group heading, a sub-entry kept from a previous visit), pass
   * aria-current={false}: the look stays and only the page shown is current.
   */
  const buttonProps = mergeProps(
    {
      "data-slot": "sidebar-menu-button",
      "data-sidebar": "menu-button",
      "data-size": size,
      "data-active": isActive ? "" : undefined,
      "aria-current": isActive ? "page" : undefined,
    },
    {
      className: cn(sidebarMenuButtonVariants({ variant, size }), className),
    },
    props
  )
  // With a tooltip the trigger renders the host, so the button type is
  // settled inside its render function, on whatever host that turns out to be.
  const button = hasTip
    ? renderElement(
        "button",
        buttonProps,
        <TooltipTrigger
          render={(hostProps: Record<string, unknown>, state: object) =>
            withButtonType(renderElement("button", hostProps, render, state))
          }
        />
      )
    : withButtonType(renderElement("button", buttonProps, render))

  if (!hasTip) return button

  return (
    <Tooltip
      delay={150}
      disabled={tooltipDisabled}
      open={tooltipOpen}
      onOpenChange={setTooltipOpen}
    >
      {button}
      <SidebarTooltipContent side="right" align="center" {...tip} />
    </Tooltip>
  )
}

/* The hover label beside a rail icon: white text on a soft dark shadow. */
function SidebarTooltipContent({
  className,
  sideOffset = -10,
  ...props
}: React.ComponentProps<typeof TooltipContent>) {
  return (
    <TooltipContent
      sideOffset={sideOffset}
      className={withBase(
        "z-50 rounded-full bg-[radial-gradient(closest-side,rgb(0_0_0/80%),rgb(0_0_0/55%)_70%,transparent)] px-3 py-0.5 text-[0.9375rem] whitespace-nowrap text-white [text-shadow:0_0_2px_#000,0_1px_1px_#000]",
        className
      )}
      {...props}
    />
  )
}

/* A small control at the end of an entry, like the cog beside a gear set. */
function SidebarMenuAction({
  className,
  render,
  showOnHover = false,
  ...props
}: React.ComponentProps<"button"> & {
  render?: RenderProp
  showOnHover?: boolean
}) {
  return withButtonType(
    renderElement(
      "button",
      mergeProps(
        {
          "data-slot": "sidebar-menu-action",
          "data-sidebar": "menu-action",
        },
        {
          className: cn(
            "absolute top-1/2 right-1 flex size-5 -translate-y-1/2 items-center justify-center rounded-full p-0 text-xiv-text outline-none xiv-outline group-data-[collapsible=icon]/sidebar:hidden group-data-[variant=rail]/sidebar:hidden after:absolute after:-inset-x-1.5 after:-inset-y-px hover:text-xiv-text-strong focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_6px_var(--ring)] disabled:pointer-events-none aria-disabled:pointer-events-none [&>svg]:size-3.5 [&>svg]:shrink-0",
            forcedFocus,
            disabledText,
            showOnHover &&
              "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 aria-expanded:opacity-100 md:opacity-0",
            className
          ),
        },
        props
      ),
      render
    )
  )
}

/*
 * The count well, as Badge's outline variant draws it: on the dark themes the
 * inset shaded down (#434343 to #323232 in Dark), fading out over the pale
 * themes' own inset gradient, and the lettering taken darker where it sits
 * on a pale well. A token's lightness says which kind of theme it belongs to.
 */
const PALE_WELL = "clamp(0, (l - 0.62) * 10, 1)"
const countWell = (by: number) =>
  `oklch(from var(--xiv-inset) calc(l * ${by}) calc(c * ${by}) h / calc(1 - ${PALE_WELL}))`
const COUNT_WELL = {
  "--count-well": `linear-gradient(to bottom, ${countWell(0.93)}, ${countWell(0.74)})`,
  "--count-text":
    "oklch(from var(--xiv-label) calc(l - clamp(0, (0.6 - l) * 10, 1) * 0.15) c h)",
  /* Its crisp rim, as Badge draws it: a step below a dark floor at the sides, darker on top, a lit line under it; the inset edge on a pale one. */
  "--count-rim":
    "oklch(from var(--xiv-window-bottom) calc(l * 0.92) c h / calc(1 - clamp(0, (l - 0.6) * 10, 1)))",
  "--count-rim-top":
    "oklch(from var(--xiv-window-bottom) calc(l * 0.76) c h / calc(1 - clamp(0, (l - 0.6) * 10, 1)))",
  "--count-rim-pale":
    "oklch(from var(--xiv-inset-edge) l c h / calc(0.65 * clamp(0, (l - 0.5) * 10, 1)))",
} as React.CSSProperties

/* A count after an entry, in the sunken box the Duty Finder uses. */
function SidebarMenuBadge({
  className,
  style,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      style={{ ...COUNT_WELL, ...style }}
      className={cn(
        "pointer-events-none absolute top-1/2 right-1 flex h-[1.0625rem] min-w-6 -translate-y-1/2 items-center justify-end rounded-[0.25rem] bg-[image:var(--count-well),linear-gradient(to_bottom,var(--xiv-inset-from),var(--xiv-inset-to))] px-1.5 text-[0.75rem] text-(--count-text) tabular-nums shadow-[inset_0_1px_1px_rgb(0_0_0/45%),0_1px_0_rgb(255_255_255/18%),0_-1px_0_var(--count-rim-top),0_0_0_1px_var(--count-rim),0_0_0_1px_var(--count-rim-pale)] select-none group-data-[collapsible=icon]/sidebar:hidden group-data-[variant=rail]/sidebar:hidden forced-colors:border forced-colors:border-[CanvasText]",
        className
      )}
      {...props}
    />
  )
}

/* A list entry while it loads: a dim bar where the label will be. */
function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean
}) {
  // A width between 50 and 90% that stays the same on the server and client.
  const id = React.useId()
  const width = React.useMemo(() => {
    let hash = 0
    for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) % 997
    return `${50 + (hash % 41)}%`
  }, [id])

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-[1.4rem] items-center gap-2 px-2.5", className)}
      {...props}
    >
      {showIcon && (
        <div
          data-sidebar="menu-skeleton-icon"
          className="size-4 shrink-0 animate-pulse rounded-[0.1875rem] bg-[color-mix(in_oklab,var(--xiv-text)_16%,transparent)] motion-reduce:animate-none"
        />
      )}
      <div
        data-sidebar="menu-skeleton-text"
        className="h-2.5 max-w-(--skeleton-width) flex-1 animate-pulse rounded-full bg-[color-mix(in_oklab,var(--xiv-text)_16%,transparent)] motion-reduce:animate-none"
        style={{ "--skeleton-width": width } as React.CSSProperties}
      />
    </div>
  )
}

/*
 * Entries under a category. With icon buttons it wraps into the three-across
 * grid of command icons under Orders and Main Commands.
 */
function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "flex min-w-0 flex-col pl-3 group-data-[collapsible=icon]/sidebar:hidden has-data-[size=icon]:grid has-data-[size=icon]:grid-cols-[repeat(3,1.3125rem)] has-data-[size=icon]:gap-x-[1.75rem] has-data-[size=icon]:gap-y-1 has-data-[size=icon]:pt-1 has-data-[size=icon]:pb-2 has-data-[size=icon]:pl-[1.25rem]",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSubItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative flex", className)}
      {...props}
    />
  )
}

function SidebarMenuSubButton({
  render,
  size = "md",
  isActive = false,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  render?: RenderProp
  size?: "sm" | "md" | "icon"
  isActive?: boolean
}) {
  // isActive also marks the current page; see SidebarMenuButton for aria-current={false}.
  return withButtonType(
    renderElement(
      "a",
      mergeProps(
        {
          "data-slot": "sidebar-menu-sub-button",
          "data-sidebar": "menu-sub-button",
          "data-size": size,
          "data-active": isActive ? "" : undefined,
          "aria-current": isActive ? "page" : undefined,
        },
        {
          className: cn(
            "flex min-w-0 items-center gap-2 outline-none select-none disabled:pointer-events-none aria-disabled:pointer-events-none [&>svg]:shrink-0",
            size !== "icon" &&
              cn(
                "h-6 rounded-l-full px-2 text-xiv-text xiv-outline hover:text-xiv-text-strong focus-visible:text-xiv-text-strong data-[size=md]:text-[0.875rem] data-[size=sm]:text-[0.8125rem] data-active:xiv-selected data-active:text-xiv-selected-text [&>span:last-child]:truncate [&>svg]:size-3.5",
                textFocusRing,
                disabledText
              ),
            size === "icon" &&
              cn(
                iconFrame,
                "size-[1.3125rem] rounded-[0.25rem] focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_6px_var(--ring)] data-active:shadow-[0_0_0_1px_#1c1206,0_0_0_2.5px_#a0804a,0_0_3px_2px_rgb(160_128_74/45%)] data-active:focus-visible:shadow-[0_0_0_1px_#1c1206,0_0_0_2.5px_#a0804a,0_0_0_4px_var(--ring)] [&>svg]:size-3.5",
                forcedFocus,
                forcedActiveFrame,
                forcedDisabled
              ),
            className
          ),
        },
        props
      ),
      render
    )
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTooltipContent,
  SidebarTrigger,
  useSidebar,
}
