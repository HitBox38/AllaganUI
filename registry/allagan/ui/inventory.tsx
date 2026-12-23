"use client"

import * as React from "react"
import * as ListboxPrimitive from "@ui-sdk/react/listbox"
import { mergeProps } from "@ui-sdk/react/primitive"
import * as TabsPrimitive from "@ui-sdk/react/tabs"
import { cn } from "cn"

import { HighQualityIcon } from "@/registry/allagan/ui/item-tooltip"
import {
  Window,
  WindowClose,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* UI SDK takes className as a string or as a function of the part's state; keep both. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

/*
 * The Inventory, Armoury Chest or Saddlebag window: title, close button, then the bag tabs or category
 * column. `onClose` wires the close button; without it the window has none.
 */
function Inventory({
  className,
  title = "Inventory",
  onClose,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Window>, "title"> & {
  title?: React.ReactNode
  onClose?: () => void
}) {
  return (
    <Window data-slot="inventory" className={cn("w-fit", className)} {...props}>
      <WindowHeader>
        <WindowTitle>{title}</WindowTitle>
        {onClose ? <WindowClose onClick={onClose} /> : null}
      </WindowHeader>
      {children}
    </Window>
  )
}

/* The bags or gear categories the window switches between. */
function InventoryTabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Tabs>) {
  return (
    <TabsPrimitive.Tabs
      className={withBase(
        "group/inventory flex gap-[0.6875rem] px-[0.9375rem] pt-1 pb-3.5 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

function InventoryTabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsList>) {
  return (
    <TabsPrimitive.TabsList
      className={withBase(
        "flex items-center gap-0.5 group-data-vertical/inventory:flex-col group-data-vertical/inventory:gap-1.5",
        className
      )}
      {...props}
    />
  )
}

const bagTabShape =
  "[--tab-shape:polygon(0.5rem_0,calc(100%-0.5rem)_0,100%_50%,calc(100%-0.5rem)_100%,0.5rem_100%,0_50%)]"

/*
 * A bag tab: a small hexagon with the bag's number or icon, in the theme's tab colours a shade
 * darker (#6a6a6a to #353535 in Dark); the open bag is near black. Pass `shape="rounded"`
 * for the square-ended buttons at the end of the row, like the currency tab.
 *
 * The label is the theme's tab text, dimmed a step where it is light (#e2e2e2 in Dark) and
 * deepened where it is dark (the light themes), so it reads 4.5:1 or better on the darkened face
 * in every theme. The open bag's fill darkens fast below its lit top edge, so white reads on it
 * on the pale themes too.
 */
function InventoryTab({
  className,
  shape = "angled",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsTab> & {
  shape?: "angled" | "rounded"
}) {
  return (
    <TabsPrimitive.TabsTab
      data-shape={shape}
      className={withBase(
        cn(
          bagTabShape,
          "group/tab relative isolate inline-grid h-5 w-[2.6rem] place-items-center font-xiv-numeric text-[0.6875rem] text-[oklch(from_var(--xiv-tab-text)_calc(l_-_clamp(0,(0.6_-_l)*1000,0.13)_-_clamp(0,(l_-_0.6)*1000,0.06))_c_h)] outline-none select-none [text-shadow:0_1px_1px_var(--xiv-outline)] [&_svg]:size-3.5 [&_svg]:drop-shadow-[0_1px_1px_var(--xiv-outline)]",
          "before:absolute before:inset-0 before:-z-20 before:bg-black/85 before:[clip-path:var(--tab-shape)]",
          "after:absolute after:inset-px after:-z-10 after:bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--xiv-tab-top),black_14%),color-mix(in_srgb,var(--xiv-tab-mid),black_14%)_45%,color-mix(in_srgb,var(--xiv-tab-bottom),black_14%))] after:[clip-path:var(--tab-shape)]",
          "data-[shape=rounded]:ml-1 data-[shape=rounded]:w-[2.875rem] data-[shape=rounded]:before:rounded-[0.4rem] data-[shape=rounded]:before:[clip-path:none] data-[shape=rounded]:after:rounded-[0.35rem] data-[shape=rounded]:after:[clip-path:none]",
          "hover:text-(--xiv-tab-text) hover:after:brightness-110 focus-visible:before:bg-(--ring) data-[selected]:text-white data-[selected]:[text-shadow:0_1px_1px_rgb(0_0_0/90%)] data-[selected]:after:bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--xiv-tab-bottom),black_8%),color-mix(in_srgb,var(--xiv-tab-bottom),black_44%)_15%,color-mix(in_srgb,var(--xiv-tab-bottom),black_58%)_55%,color-mix(in_srgb,var(--xiv-tab-bottom),black_81%))]",
          /* Forced colours drop the drawn faces: the open bag gets a thick Highlight edge (a fill would sit under the numeral's Canvas backplate), and focus a Highlight outline. */
          "forced-colors:rounded-[0.35rem] forced-colors:border forced-colors:border-[CanvasText] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid forced-colors:data-[selected]:border-2 forced-colors:data-[selected]:border-[Highlight]",
          /* Disabled, the label and face fade by colour: the tab can still take focus, and its rim shows the ring. */
          "data-disabled:pointer-events-none data-disabled:text-[color-mix(in_oklab,var(--xiv-tab-text)_45%,var(--xiv-tab-bottom))] data-disabled:[text-shadow:none] data-disabled:after:[filter:saturate(0.5)_brightness(0.85)] data-disabled:data-[selected]:text-white/45 data-disabled:data-[selected]:[text-shadow:none] forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:data-[selected]:border-[GrayText] forced-colors:data-disabled:data-[selected]:text-[GrayText] data-disabled:[&_svg]:drop-shadow-none"
        ),
        className
      )}
      {...props}
    />
  )
}

/*
 * An Armoury Chest category: gold gear art with the item count in orange at its foot. On a dark
 * window they are the game's gold (#e6c77a) and orange (#ff9a3c); on a pale one (Light, Clear White,
 * Clear Pink) the same hues taken dark enough to read on the parchment.
 */
function InventoryCategory({
  className,
  count,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsTab> & {
  count?: React.ReactNode
}) {
  return (
    <TabsPrimitive.TabsTab
      className={withBase(
        cn(
          "relative grid size-12 place-items-center rounded-[0.4rem] border border-transparent text-[oklch(from_var(--xiv-window-bottom)_calc(0.84_-_clamp(0,(l_-_0.65)*1000,0.45))_0.1_88)] outline-none select-none [&_svg]:size-8 [&_svg]:drop-shadow-[0_1px_1px_rgb(0_0_0/90%)]",
          /* Hover lifts the gear art only: a filter on the whole tile would pale the orange count below 4.5:1 on the light themes. */
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid hover:[&_svg]:brightness-125",
          "data-[selected]:border-[#c4a565] data-[selected]:bg-[linear-gradient(to_bottom,rgb(255_235_180/16%),rgb(0_0_0/20%))] data-[selected]:shadow-[inset_0_0_0_1px_rgb(0_0_0/60%),0_0_4px_rgb(230_190_100/40%)]",
          "forced-colors:border-[Canvas] forced-colors:focus-visible:outline-[Highlight] forced-colors:data-[selected]:border-2 forced-colors:data-[selected]:border-[Highlight]",
          /* Disabled, the art and count fade, not the tile, so the focus ring keeps its strength. */
          "data-disabled:pointer-events-none data-disabled:data-[selected]:border-[#c4a565]/45 data-disabled:data-[selected]:not-focus-visible:shadow-[inset_0_0_0_1px_rgb(0_0_0/60%)] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:data-[selected]:border-[GrayText] data-disabled:[&>*]:opacity-45 data-disabled:[&>*]:saturate-0 forced-colors:data-disabled:[&>*]:opacity-100"
        ),
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          {hasContent(count) ? (
            <span className="absolute -bottom-0.5 left-0.5 font-xiv-numeric text-[0.75rem] leading-none font-bold text-[oklch(from_var(--xiv-window-bottom)_calc(0.78_-_clamp(0,(l_-_0.65)*1000,0.31))_0.16_58)] [--count-edge:oklch(from_var(--xiv-window-bottom)_0_0_0/calc(1_-_clamp(0,(l_-_0.65)*1000,0.75)))] [text-shadow:0_0_2px_var(--count-edge),0_1px_1px_var(--count-edge),0_0_1px_var(--count-edge)]">
              {count}
            </span>
          ) : null}
        </>
      )}
    </TabsPrimitive.TabsTab>
  )
}

/* A bag's page. It becomes a keyboard stop only when it holds nothing focusable (an empty page), and then shows an inset ring. */
function InventoryPanel({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsPanel>) {
  return (
    <TabsPrimitive.TabsPanel
      className={withBase(
        "rounded-[0.375rem] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]",
        className
      )}
      {...props}
    />
  )
}

/* A captioned, rounded inset that groups slots, like the Armoury Chest's "Body". */
function InventorySection({
  className,
  title,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
}) {
  return (
    <section
      data-slot="inventory-section"
      className={cn(
        "flex flex-col items-center gap-2 rounded-[0.5rem] bg-black/12 px-3 pt-1.5 pb-3 shadow-[inset_0_0_0_1px_rgb(0_0_0/45%),inset_0_1px_0_1px_rgb(255_255_255/6%)]",
        className
      )}
      {...props}
    >
      {hasContent(title) ? (
        <h3 className="text-[0.9375rem] font-normal text-xiv-message xiv-outline">
          {title}
        </h3>
      ) : null}
      {children}
    </section>
  )
}

/*
 * A bag page with nothing to show (the crystal or currency page of an example without those items):
 * a short line saying so, in the slot grid's footprint (five 40px columns, seven rows, 9px apart).
 */
function InventoryEmpty({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="inventory-empty"
      className={cn(
        "grid min-h-[20.875rem] w-full min-w-[14.75rem] place-items-center px-3 text-center text-[0.875rem] text-xiv-label xiv-outline",
        className
      )}
      {...props}
    />
  )
}

/* Each slot records its value against its element, so the grid can move a row by value through the SDK. */
const InventorySlotValues = React.createContext<Map<Element, unknown> | null>(
  null
)

/*
 * One positive whole number for both the row stride and the CSS column count, so a fractional, zero
 * or negative `columns` can neither step off the list nor stall on a slot. Not a number: the default.
 */
function toColumns(columns: number) {
  if (Number.isNaN(columns)) return 5
  return Math.min(Number.MAX_SAFE_INTEGER, Math.max(1, Math.floor(columns)))
}

const enabled = (option: HTMLElement) =>
  option.getAttribute("aria-disabled") !== "true"

/* Whether a node shows anything: no for null, booleans, "" and lists of those; yes for 0. */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) => child !== "")
}

const sameValues = (a: readonly unknown[], b: readonly unknown[]) =>
  a.length === b.length && a.every((value, index) => Object.is(value, b[index]))

/* Where a Shift range starts, and what was selected before it began (kept by an additive range). */
type Anchor = { value: unknown; base: unknown[] }

/* How far Page Up and Page Down move, as in the list itself. */
const PAGE = 10

/*
 * The slot grid. A listbox in reading order: Left and Right walk the slots, Up and Down move a row
 * by the column count, and the chosen slot gets the pale gold frame. Set the column count with `columns`.
 * Up and Down follow the list's own rules along the column, skipping disabled slots:
 * - They move the cursor from the highlighted slot, also with `virtualFocus`, where focus stays on the
 *   grid and the slot is only highlighted.
 * - They select only where an arrow key would: a single list with automatic activation, or a multiple
 *   one with `activation="automatic"`, without Ctrl or Cmd. They never press the slot.
 *
 * In a multiple grid, every Shift range is the grid's own, so they all share one anchor: Shift with an
 * arrow (a row for Up and Down), Home, End, Page Up, Page Down, Space or Enter, and Shift with a mouse
 * press. Each computes the range from the anchor to the target once, skipping disabled slots, and makes
 * one selection change (with the key or press behind it) and one highlight. As in the list: the anchor is
 * the last slot chosen without Shift, a range replaces the previous one, an additive range (manual
 * activation, or Ctrl or Cmd) keeps what was selected before the anchor was set, ranges never wrap, and
 * Left and Right follow the reading direction.
 */
function InventoryGrid<
  T = string,
  Multiple extends boolean | undefined = false,
>({
  className,
  columns = 5,
  style,
  onKeyDown,
  onClickCapture,
  onValueChange,
  controller,
  ...props
}: ListboxPrimitive.ListboxProps<T, Multiple> & { columns?: number }) {
  const [ownController] = React.useState(() =>
    ListboxPrimitive.createListboxController<T, Multiple>()
  )
  const [values] = React.useState(() => new Map<Element, unknown>())
  const api = controller ?? ownController
  const stride = toColumns(columns)
  const multiple = Boolean(props.multiple)
  const activation = props.activation ?? (multiple ? "manual" : "automatic")
  const anchor = React.useRef<Anchor | null>(null)
  /* The range this grid last asked for, so its own change keeps the anchor. */
  const requested = React.useRef<unknown[] | null>(null)
  /* The value last seen through onValueChange: a controlled value that differs came from elsewhere. */
  const seen = React.useRef<unknown>(props.value)

  React.useEffect(() => {
    if (Object.is(props.value, seen.current)) return
    seen.current = props.value
    anchor.current = null
  }, [props.value])

  const optionsOf = (root: HTMLElement) =>
    Array.from(root.querySelectorAll<HTMLElement>("[role=option]")).filter(
      (option) => option.closest("[role=listbox]") === root
    )
  const selection = () => {
    const value = api.getValue() as unknown
    return Array.isArray(value) ? (value as unknown[]) : []
  }

  /* The slot the cursor is on: the highlighted one, the focused one, or the list's tab stop. */
  const cursorOf = (options: HTMLElement[]) => {
    const highlighted = api.getHighlighted()
    let index =
      highlighted === null
        ? -1
        : options.findIndex((option) =>
            Object.is(values.get(option), highlighted)
          )
    if (index < 0)
      index = options.indexOf(document.activeElement as HTMLElement)
    if (index < 0) index = options.findIndex((option) => option.tabIndex === 0)
    return index
  }

  /* Moves the cursor to a slot: one highlight, and real focus unless the grid keeps it (virtualFocus). */
  const moveTo = (element: HTMLElement) => {
    api.highlight(values.get(element) as T)
    if (!props.virtualFocus && document.activeElement !== element)
      element.focus()
  }

  /*
   * One Shift range: from the anchor (set at `from`, or at the target, when there is none) to `to`,
   * as one selection change and one highlight.
   */
  const extend = (
    event: React.KeyboardEvent | React.MouseEvent,
    options: HTMLElement[],
    from: number,
    to: number
  ) => {
    const list = options.map((option) => values.get(option))
    let start = anchor.current
      ? list.findIndex((value) => Object.is(value, anchor.current?.value))
      : -1
    if (start < 0) {
      start = from >= 0 ? from : to
      anchor.current = { value: list[start], base: [...selection()] }
    }
    const base =
      activation === "manual" || event.ctrlKey || event.metaKey
        ? (anchor.current?.base ?? [])
        : []
    const range: unknown[] = []
    for (let i = Math.min(start, to); i <= Math.max(start, to); i++) {
      if (enabled(options[i]) && !base.some((kept) => Object.is(kept, list[i])))
        range.push(list[i])
    }
    const next = [...base, ...range]
    moveTo(options[to])
    if (sameValues(next, selection())) return
    requested.current = next
    const done = api.setValue(
      next as ListboxPrimitive.ListboxValue<T, Multiple>,
      {
        reason: "key" in event ? "list-navigation" : "item-press",
        event: event.nativeEvent,
      }
    )
    if (!done) requested.current = null
  }

  /* The first enabled slot from `index` stepping by `step`, stopping at the ends; -1 for none. */
  const step = (options: HTMLElement[], index: number, by: number) => {
    for (let next = index + by; next >= 0 && next < options.length; next += by)
      if (enabled(options[next])) return next
    return -1
  }
  /* The enabled slot `count` enabled slots away, or the last one before the end. */
  const page = (options: HTMLElement[], index: number, count: number) => {
    let target = -1
    const by = Math.sign(count)
    for (
      let next = index + by, left = Math.abs(count);
      next >= 0 && next < options.length && left > 0;
      next += by
    ) {
      if (!enabled(options[next])) continue
      target = next
      left--
    }
    return target
  }

  const onKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (
      event.defaultPrevented ||
      event.altKey ||
      props.disabled ||
      props.orientation === "vertical"
    )
      return
    const root = event.currentTarget
    if ((event.target as Element).closest("[role=listbox]") !== root) return
    const options = optionsOf(root)
    const index = cursorOf(options)
    const rtl = getComputedStyle(root).direction === "rtl"
    const extending = event.shiftKey && multiple

    if (extending) {
      let target = -1
      if (event.key === "ArrowDown") target = step(options, index, stride)
      else if (event.key === "ArrowUp") target = step(options, index, -stride)
      else if (event.key === "ArrowRight")
        target = step(options, index, rtl ? -1 : 1)
      else if (event.key === "ArrowLeft")
        target = step(options, index, rtl ? 1 : -1)
      else if (event.key === "Home") target = step(options, -1, 1)
      else if (event.key === "End") target = step(options, options.length, -1)
      else if (event.key === "PageDown") target = page(options, index, PAGE)
      else if (event.key === "PageUp") target = page(options, index, -PAGE)
      else if (event.key === " " || event.key === "Enter") {
        if (index < 0 || !enabled(options[index])) return
        event.preventDefault()
        return extend(event, options, -1, index)
      } else return
      event.preventDefault()
      if (target >= 0) extend(event, options, index, target)
      return
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    if (index < 0) return
    event.preventDefault()
    const target = step(
      options,
      index,
      event.key === "ArrowDown" ? stride : -stride
    )
    if (target < 0) return
    const element = options[target]
    if (!values.has(element)) return
    const value = values.get(element) as T
    moveTo(element)
    if (activation !== "automatic" || event.ctrlKey || event.metaKey) return
    api.setValue(
      (multiple ? [value] : value) as ListboxPrimitive.ListboxValue<
        T,
        Multiple
      >,
      { reason: "list-navigation", event: event.nativeEvent }
    )
  }

  /* Shift with a mouse or pen press selects the grid's range; a touch or a virtual click doesn't. */
  const onPress = (event: React.MouseEvent<HTMLDivElement>) => {
    onClickCapture?.(event)
    if (
      event.defaultPrevented ||
      !multiple ||
      !event.shiftKey ||
      props.disabled ||
      event.detail === 0 ||
      (event.nativeEvent as PointerEvent).pointerType === "touch"
    )
      return
    const root = event.currentTarget
    const option = (event.target as Element).closest<HTMLElement>(
      "[role=option]"
    )
    if (!option || option.closest("[role=listbox]") !== root) return
    if (!enabled(option)) return
    event.preventDefault()
    const options = optionsOf(root)
    extend(event, options, -1, options.indexOf(option))
  }

  /* Follows the anchor as the list sets it: a slot chosen without Shift starts the next range there. */
  const onChange = (
    value: unknown,
    details: { reason: string; event?: Event; canceled: boolean }
  ) => {
    ;(onValueChange as ((...args: unknown[]) => void) | undefined)?.(
      value,
      details
    )
    seen.current = value
    if (!multiple || details.canceled) return
    const next = Array.isArray(value) ? value : []
    const own = requested.current
    requested.current = null
    if (own && sameValues(own, next)) return
    if (!next.length) {
      anchor.current = null
      return
    }
    const event = details.event as KeyboardEvent | MouseEvent | undefined
    if (details.reason === "list-navigation") {
      /* Ctrl or Cmd with A selects everything and keeps the anchor. */
      if (event instanceof KeyboardEvent && event.key.toLowerCase() === "a")
        return
      anchor.current = {
        value: next.length === 1 ? next[0] : api.getHighlighted(),
        base: next,
      }
      return
    }
    if (details.reason === "item-press") {
      const option =
        event?.target instanceof Element
          ? event.target.closest("[role=option]")
          : null
      anchor.current = {
        value:
          option && values.has(option)
            ? values.get(option)
            : api.getHighlighted(),
        base: next,
      }
      return
    }
    anchor.current = null
  }

  const merged = {
    orientation: "horizontal",
    ...props,
    controller: api,
    onKeyDown: onKey,
    onClickCapture: onPress,
    onValueChange: onChange,
    className: withBase(
      cn(
        "group/inventory-grid grid w-fit grid-cols-[repeat(var(--inventory-columns),2.5rem)] gap-[0.5625rem] rounded-[0.375rem] outline-none",
        /* With virtualFocus the grid itself holds focus: it shows the ring, and the highlighted slot its own (on InventorySlot). */
        "focus-visible:outline-2 focus-visible:outline-offset-[0.625rem] focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]"
      ),
      className
    ),
    style: (state: ListboxPrimitive.ListboxState) =>
      ({
        "--inventory-columns": stride,
        ...(typeof style === "function" ? style(state) : style),
      }) as React.CSSProperties,
  } as ListboxPrimitive.ListboxProps<T, Multiple>
  return (
    <InventorySlotValues.Provider value={values}>
      <ListboxPrimitive.Listbox<T, Multiple> {...merged} />
    </InventorySlotValues.Provider>
  )
}

/*
 * What each slot render resolved its children to, keyed by the state object the SDK hands to both the
 * element (render) and the children of one render, so a callback runs once per render.
 */
const resolvedSlots = new WeakMap<
  object,
  { children: unknown; content: React.ReactNode; empty: boolean }
>()

type InventorySlotProps = React.ComponentProps<
  typeof ListboxPrimitive.ListboxItem
> & {
  /* Stack size, drawn bottom right in white with a dark edge, as over item art in every theme. */
  count?: React.ReactNode
  /* High quality: a golden light over the top of the item's art, on an occupied slot. */
  hq?: boolean
}

/*
 * One bag slot: an empty recess, or the item's icon art with its stack count and HQ mark. What the slot
 * holds is resolved once per render, after calling a render callback with the slot's state, and that one
 * result decides everything: `data-empty`, the recess or the art, and whether the count and HQ mark show.
 * Nothing (null, false, true, "", a list of those, or a callback returning one) is an empty slot; 0 is
 * content.
 */
function InventorySlot({
  className,
  count,
  hq = false,
  children,
  render,
  ref,
  ...props
}: InventorySlotProps) {
  const resolve = (state: ListboxPrimitive.ListboxItemState) => {
    const cached = resolvedSlots.get(state)
    if (cached && cached.children === children) return cached
    const content = typeof children === "function" ? children(state) : children
    const entry = { children, content, empty: !hasContent(content) }
    resolvedSlots.set(state, entry)
    return entry
  }
  const values = React.useContext(InventorySlotValues)
  const hqId = React.useId()
  const { value } = props
  /*
   * Records the slot's value against its element and passes the element on to the caller's
   * ref. React runs the returned cleanup on detach: it forgets the element and runs the
   * caller's own cleanup, or clears the caller's ref.
   */
  const composedRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      if (!element) return
      values?.set(element, value)
      let release: (() => void) | undefined
      if (typeof ref === "function") {
        const cleanup = ref(element)
        release = typeof cleanup === "function" ? cleanup : () => ref(null)
      } else if (ref) {
        ref.current = element
        release = () => {
          ref.current = null
        }
      }
      return () => {
        values?.delete(element)
        release?.()
      }
    },
    [values, value, ref]
  )
  return (
    <ListboxPrimitive.ListboxItem
      ref={composedRef}
      /* The slot's element, marked empty from the same resolved content its children draw. A caller's `render` still decides the element. */
      render={(rendered, state) => {
        const { empty } = resolve(state)
        /* A description, since an aria-label on the slot would hide the mark's own text. It joins any the slot or its element has. */
        const describe = (own: unknown) =>
          [own, hq && !empty ? hqId : undefined].filter(Boolean).join(" ") ||
          undefined
        const marked = {
          ...rendered,
          "data-empty": empty ? "" : undefined,
          "aria-describedby": describe(rendered["aria-describedby"]),
        }
        if (typeof render === "function") return render(marked, state)
        if (React.isValidElement<Record<string, unknown>>(render)) {
          const merged = mergeProps(marked, render.props)
          const own = render.props["aria-describedby"]
          return React.cloneElement(
            render,
            own ? { ...merged, "aria-describedby": describe(own) } : merged
          )
        }
        return <div {...marked} />
      }}
      className={withBase(
        cn(
          "group/slot relative isolate grid size-10 place-items-center rounded-[0.375rem] outline-none select-none",
          "data-[empty]:bg-[color-mix(in_oklab,var(--xiv-inset)_90%,black)] data-[empty]:shadow-[inset_0_0_0_1px_rgb(0_0_0/45%),inset_0_1px_0_1px_rgb(255_255_255/5%),0_1px_0_rgb(255_255_255/4%)]",
          "data-highlighted:before:absolute data-highlighted:before:inset-0 data-highlighted:before:z-10 data-highlighted:before:rounded-[inherit] data-highlighted:before:shadow-[0_0_0_1px_rgb(255_250_225/55%)]",
          /*
           * The keyboard cursor is an outline of its own, clear of the selection glow, so a chosen slot still shows
           * focus. With virtualFocus the slot doesn't take focus: the same outline marks the highlighted slot while
           * the grid holds keyboard focus.
           */
          "focus-visible:outline-2 focus-visible:outline-offset-[0.375rem] focus-visible:outline-(--ring) focus-visible:outline-solid group-focus-visible/inventory-grid:data-highlighted:outline-2 group-focus-visible/inventory-grid:data-highlighted:outline-offset-[0.375rem] group-focus-visible/inventory-grid:data-highlighted:outline-(--ring) group-focus-visible/inventory-grid:data-highlighted:outline-solid",
          "data-[selected]:after:absolute data-[selected]:after:-inset-[3px] data-[selected]:after:rounded-[0.55rem] data-[selected]:after:shadow-[0_0_0_2px_#efe6b8,0_0_7px_2px_rgb(255_236_160/65%),inset_0_0_4px_rgb(255_236_160/55%)]",
          /* Forced colours drop the glow and the recess: the chosen slot gets a solid frame, the cursor a Highlight outline, and every slot its edge. */
          "forced-colors:border forced-colors:border-[CanvasText] forced-colors:focus-visible:outline-[Highlight] forced-colors:group-focus-visible/inventory-grid:data-highlighted:outline-[Highlight] forced-colors:data-[selected]:after:border-2 forced-colors:data-[selected]:after:border-solid forced-colors:data-[selected]:after:border-[Highlight]",
          /* An item you can't use here, such as one that can't be traded, greys out. */
          "data-disabled:pointer-events-none data-disabled:opacity-45 data-disabled:saturate-0 forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100 forced-colors:data-disabled:data-[selected]:after:border-[GrayText] forced-colors:data-disabled:[&_*]:text-[GrayText]"
        ),
        className
      )}
      {...props}
    >
      {(state) => {
        const { content, empty } = resolve(state)
        if (empty) return null
        return (
          <>
            <span className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit] border border-black/85 bg-[#1b1b1b] shadow-[0_1px_2px_rgb(0_0_0/70%)] [&>img]:size-full [&>img]:object-cover">
              {content}
              {hq ? (
                // The light on a high-quality item in grok-inventory-items-02: a pale yellow glow at the
                // left, a white one at the top, a spark below them, and gold fading out by mid-height.
                <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,#ffffa8_5%,transparent_17%),radial-gradient(26%_16%_at_47%_1%,#fff_35%,transparent),radial-gradient(circle_at_24%_46%,rgb(255_255_240/90%)_2%,transparent_13%),radial-gradient(circle_at_4%_36%,rgb(235_165_145/55%),transparent_26%),linear-gradient(to_bottom,rgb(240_228_165/85%),rgb(222_182_105/62%)_24%,transparent_48%)]" />
              ) : null}
              <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(to_bottom,rgb(255_255_255/30%),transparent_38%,transparent_70%,rgb(0_0_0/30%))] shadow-[inset_0_0_0_1px_rgb(255_255_255/18%)]" />
            </span>
            {hq ? (
              <>
                <span id={hqId} hidden>
                  High quality
                </span>
                {/* Forced colours drop the light, so the game's HQ swirl stands in for it. */}
                <HighQualityIcon className="absolute top-0.5 right-0.5 hidden h-3 w-2.5 forced-colors:block" />
              </>
            ) : null}
            {hasContent(count) ? (
              <span className="pointer-events-none absolute -right-0.5 -bottom-1 font-xiv-numeric text-[0.6875rem] leading-none text-white xiv-hud-outline">
                {count}
              </span>
            ) : null}
          </>
        )
      }}
    </ListboxPrimitive.ListboxItem>
  )
}

/*
 * The item's name, floating in white over a smoky band, the way the game labels the slot under the
 * cursor. The band is 62% black under every letter and runs a further 1rem past the last one before it
 * fades, so whatever the name ends against (the next bag tab's numeral, in the Inventory) sits dimmed
 * under it, as in hover-card-demo. The name reads 4.5:1 or better over whatever it floats on, pale tabs
 * and item art included, in every theme. In forced colours, which drop the band, it floats on a Canvas
 * face instead, ending just past the name so the tab after it stays in view.
 */
function InventoryItemLabel({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="inventory-item-label"
      className={cn(
        "pointer-events-none w-fit rounded-full bg-[linear-gradient(to_right,transparent,rgb(0_0_0/62%)_1rem,rgb(0_0_0/62%)_calc(100%_-_0.5rem),transparent)] py-0.5 pr-6 pl-4 text-[1rem] whitespace-nowrap text-[#f0f0f0] [text-shadow:0_0_2px_#000,0_0_4px_#000,0_1px_1px_#000] forced-colors:bg-[Canvas] forced-colors:pr-1",
        className
      )}
      {...props}
    />
  )
}

export {
  Inventory,
  InventoryCategory,
  InventoryEmpty,
  InventoryGrid,
  InventoryItemLabel,
  InventoryPanel,
  InventorySection,
  InventorySlot,
  InventoryTab,
  InventoryTabs,
  InventoryTabsList,
}
