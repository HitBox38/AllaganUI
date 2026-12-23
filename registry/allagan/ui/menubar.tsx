"use client"

import * as React from "react"
import { Menubar as MenubarPrimitive } from "@ui-sdk/react/menubar"
import { mergeProps } from "@ui-sdk/react/primitive"
import { cn } from "cn"

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/registry/allagan/ui/dropdown-menu"

/* SDK parts take className as a string or as a function of their state. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
) {
  return typeof className === "function"
    ? (state: State) => cn(base, className(state))
    : cn(base, className)
}

/*
 * FFXIV has no desktop menu bar. The closest thing is the controller Main
 * Menu: a row of category pills (Character, Duty, Logs...) that each drop a
 * list of commands. "default" draws those pills in the window's button face
 * so a menubar can sit inside any window; "gamepad" is the Main Menu itself,
 * glowing blue pills on a translucent band with the command list beside them.
 *
 * The SDK names the rendered parts itself (menubar, menu-trigger,
 * menu-content, menu-item...). Each part also carries data-menubar with its
 * own name, for selectors that must tell a menubar's menus from other menus.
 */
function Menubar({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof MenubarPrimitive> & {
  variant?: MenubarVariant
}) {
  return (
    <MenubarVariantContext.Provider value={variant}>
      <MenubarPrimitive
        data-menubar="menubar"
        data-variant={variant}
        className={withBase(
          cn(
            "group/menubar flex items-center gap-1",
            "data-[variant=gamepad]:justify-center data-[variant=gamepad]:gap-2.5 data-[variant=gamepad]:bg-[linear-gradient(to_bottom,transparent,rgb(4_30_53/92%)_14%,rgb(4_30_53/92%)_86%,transparent)] data-[variant=gamepad]:pt-8 data-[variant=gamepad]:pb-[1.625rem]"
          ),
          className
        )}
        {...props}
      />
    </MenubarVariantContext.Provider>
  )
}

type MenubarVariant = "default" | "gamepad"

const MenubarVariantContext = React.createContext<MenubarVariant>("default")

function MenubarMenu(props: React.ComponentProps<typeof DropdownMenu>) {
  return <DropdownMenu {...props} />
}

function MenubarGroup(props: React.ComponentProps<typeof DropdownMenuGroup>) {
  return <DropdownMenuGroup data-menubar="group" {...props} />
}

/*
 * Gamepad pills: a white-hot rim in a blue glow. The open category lifts above
 * the row and its rim turns cream gold. Keyboard focus adds an outer gold ring
 * of its own, so it reads on the open pill too. Forced colours drop the
 * glows: the pill keeps a ButtonText rim, the open one a Highlight rim, and
 * focus a Highlight outline. A disabled trigger can still be focused: it fades
 * by colour, and keeps the focus ring at full strength.
 */
function MenubarTrigger({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuTrigger>) {
  return (
    <DropdownMenuTrigger
      data-menubar="trigger"
      className={withBase(
        cn(
          "inline-flex h-6 min-w-20 items-center justify-center rounded-full px-4 text-[0.8125rem] whitespace-nowrap transition-[filter,box-shadow,color] duration-100 outline-none select-none motion-reduce:transition-none",
          "group-data-[variant=default]/menubar:xiv-button-face group-data-[variant=default]/menubar:hover:brightness-115 group-data-[variant=default]/menubar:focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_6px_var(--ring)] group-data-[variant=default]/menubar:motion-safe:active:translate-y-px group-data-[variant=default]/menubar:data-open:shadow-[0_0_0_1px_#3a2a0c,0_0_0_2px_#e8c66e,0_0_6px_1px_rgb(232_198_110/65%)] group-data-[variant=default]/menubar:data-open:focus-visible:shadow-[0_0_0_1px_#3a2a0c,0_0_0_2px_#e8c66e,0_0_0_3px_var(--ring),0_0_6px_1px_rgb(232_198_110/65%)]",
          "group-data-[variant=gamepad]/menubar:relative group-data-[variant=gamepad]/menubar:h-6 group-data-[variant=gamepad]/menubar:w-[7.5rem] group-data-[variant=gamepad]/menubar:bg-[#06213a]/90 group-data-[variant=gamepad]/menubar:text-[0.9375rem] group-data-[variant=gamepad]/menubar:font-semibold group-data-[variant=gamepad]/menubar:text-[#e6f5fe] group-data-[variant=gamepad]/menubar:[text-shadow:0_0_3px_rgb(64_170_240/70%),0_1px_1px_rgb(0_0_0/80%)]",
          "group-data-[variant=gamepad]/menubar:shadow-[0_0_0_2px_#e8f3f8,0_0_0_3px_rgb(110_190_235/80%),0_0_8px_3px_rgb(40_150_235/65%),inset_0_0_6px_2px_rgb(30_120_200/50%)] group-data-[variant=gamepad]/menubar:hover:brightness-125",
          "group-data-[variant=gamepad]/menubar:focus-visible:shadow-[0_0_0_2px_#e8f3f8,0_0_0_3px_rgb(110_190_235/80%),0_0_8px_3px_rgb(40_150_235/65%),inset_0_0_6px_2px_rgb(30_120_200/50%),0_0_0_5px_var(--ring)]",
          "group-data-[variant=gamepad]/menubar:data-open:-top-[1.1875rem] group-data-[variant=gamepad]/menubar:data-open:bg-transparent group-data-[variant=gamepad]/menubar:data-open:text-[#fefdfa] group-data-[variant=gamepad]/menubar:data-open:shadow-[0_0_0_2px_#fff7d2,0_0_0_3px_rgb(196_160_92/90%),0_0_8px_3px_rgb(214_160_70/60%),inset_0_0_6px_2px_rgb(214_160_70/35%)] group-data-[variant=gamepad]/menubar:data-open:[text-shadow:0_0_3px_rgb(230_180_90/70%),0_1px_1px_rgb(0_0_0/80%)]",
          "group-data-[variant=gamepad]/menubar:data-open:focus-visible:shadow-[0_0_0_2px_#fff7d2,0_0_0_3px_rgb(196_160_92/90%),0_0_8px_3px_rgb(214_160_70/60%),inset_0_0_6px_2px_rgb(214_160_70/35%),0_0_0_5px_var(--ring)]",
          "forced-colors:border forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid forced-colors:data-open:border-2 forced-colors:data-open:border-[Highlight]",
          "data-disabled:pointer-events-none group-data-[variant=default]/menubar:data-disabled:text-[color-mix(in_oklab,var(--xiv-button-text)_50%,var(--xiv-button-bottom))] group-data-[variant=default]/menubar:data-disabled:[text-shadow:none] group-data-[variant=default]/menubar:data-disabled:not-focus-visible:[filter:var(--xiv-disabled-filter)]",
          "group-data-[variant=gamepad]/menubar:data-disabled:text-[#7c8b95] group-data-[variant=gamepad]/menubar:data-disabled:shadow-[0_0_0_2px_#6f7b83,0_0_0_3px_rgb(70_88_100/70%)] group-data-[variant=gamepad]/menubar:data-disabled:[text-shadow:none] group-data-[variant=gamepad]/menubar:data-disabled:focus-visible:shadow-[0_0_0_2px_#6f7b83,0_0_0_3px_rgb(70_88_100/70%),0_0_0_5px_var(--ring)]",
          "forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:[filter:none] group-data-[variant=default]/menubar:forced-colors:data-disabled:text-[GrayText] group-data-[variant=gamepad]/menubar:forced-colors:data-disabled:text-[GrayText]"
        ),
        className
      )}
      {...props}
    />
  )
}

/* The white glove the controller cursor points with. */
const GAMEPAD_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='-1 -1 58 40'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff'/><stop offset='.6' stop-color='#ececec'/><stop offset='1' stop-color='#b9b9b9'/></linearGradient></defs><g fill='url(#g)' stroke='#5e5e5e' stroke-width='1.3' stroke-linejoin='round'><rect x='.5' y='13.5' width='12' height='20' rx='5'/><path d='M11 15c4-4 9-5.5 14-5.5 4 0 8 2 11 5.5v14c0 4-3 7-7 7H15c-2.5 0-4-1.5-4-4z'/><rect x='29' y='11.5' width='26' height='7' rx='3.5'/><rect x='33' y='18.5' width='10' height='5' rx='2.5'/><rect x='33' y='23.5' width='9' height='5' rx='2.5'/><rect x='32' y='28.5' width='8' height='5' rx='2.5'/><path d='M24.5 12.5c-1-4 1-9.5 4.5-11.5 2.5-1.5 5 0 4.8 2.6-.2 3-1.3 6.2-3.3 9.4z'/></g></svg>"
)}")`

/*
 * The gamepad list stands to the left of its pill (alignOffset) and scrolls
 * within the space the SDK reports. Rows above the band's lower edge sit
 * behind it in the game: they fade, and the lifted pill covers them. A
 * negative sideOffset wraps the list up behind the band so that a row lands
 * just under it: sideOffset = 51 - row * 29 puts that row there.
 *
 * The keyboard cursor never goes behind the band. The fade and the pill's
 * cutout are drawn in the list's own box, so the check is made there: when
 * the keyboard highlights a row whose top is above the cursor line, after the
 * SDK has scrolled it into view, the list scrolls back until the row sits on
 * the line, and grows a top padding by what scrolling can't cover. The
 * padding stays until the menu closes. Pointer highlights leave it alone.
 */
const GAMEPAD_CURSOR_LINE = 51

function MenubarContent({
  className,
  align = "start",
  alignOffset,
  sideOffset,
  style,
  ref,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  const gamepad = React.useContext(MenubarVariantContext) === "gamepad"
  // Offsets are settled once: a value that isn't a finite number takes the default.
  const side = Number.isFinite(sideOffset)
    ? (sideOffset as number)
    : gamepad
      ? GAMEPAD_CURSOR_LINE
      : 6
  const along = Number.isFinite(alignOffset)
    ? (alignOffset as number)
    : gamepad
      ? -48
      : 0
  // The cursor line, from the top of the list's box.
  const line = gamepad ? GAMEPAD_CURSOR_LINE - side : 0

  const followCursor = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || line <= 0) return
      const observer = new MutationObserver((changes) => {
        // A list kept mounted opens as if new: the lowering ends with the visit that needed it.
        if (
          "open" in node.dataset &&
          changes.some(({ attributeName }) => attributeName === "data-open")
        )
          node.style.paddingTop = ""
        if (node.dataset.modality !== "keyboard") return
        const row = node.querySelector("[role^=menuitem][data-highlighted]")
        if (!row) return
        const top =
          row.getBoundingClientRect().top - node.getBoundingClientRect().top
        if (top >= line - 0.5) return
        const offset = top + node.scrollTop
        const pad = Math.max(0, line - offset)
        if (pad > 0) {
          const padding = Number.parseFloat(node.style.paddingTop) || 0
          node.style.paddingTop = `${padding + pad}px`
        }
        node.scrollTop = offset + pad - line
      })
      observer.observe(node, {
        subtree: true,
        attributes: true,
        attributeFilter: ["data-highlighted", "data-modality", "data-open"],
      })
      return () => {
        observer.disconnect()
        node.style.paddingTop = ""
      }
    },
    [line]
  )

  // Composed inside a stable callback, so the caller's ref is never read
  // during render and each ref keeps its own cleanup.
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) =>
      (
        mergeProps({ ref: followCursor }, { ref })
          .ref as React.RefCallback<HTMLDivElement>
      )(node),
    [followCursor, ref]
  )

  const vars = {
    "--menubar-side-offset": `${side}px`,
    "--menubar-align-offset": `${along}px`,
    "--menubar-cursor": GAMEPAD_CURSOR,
  } as React.CSSProperties

  return (
    <DropdownMenuContent
      ref={setRef}
      data-menubar="content"
      align={align}
      alignOffset={along}
      sideOffset={side}
      style={
        typeof style === "function"
          ? (state) => ({ ...vars, ...style(state) })
          : { ...vars, ...style }
      }
      className={withBase(
        cn(
          "min-w-36",
          "group-data-[variant=gamepad]/menubar:w-[17rem] group-data-[variant=gamepad]/menubar:[scrollbar-width:none] group-data-[variant=gamepad]/menubar:rounded-none group-data-[variant=gamepad]/menubar:p-0 group-data-[variant=gamepad]/menubar:shadow-none group-data-[variant=gamepad]/menubar:backdrop-blur-none group-data-[variant=gamepad]/menubar:[background:none]",
          "group-data-[variant=gamepad]/menubar:[mask-image:linear-gradient(to_bottom,rgb(0_0_0/66%)_calc(3.0625rem_-_var(--menubar-side-offset)),#000_calc(3.0625rem_-_var(--menubar-side-offset))),linear-gradient(#000,#000)] group-data-[variant=gamepad]/menubar:[mask-composite:subtract] group-data-[variant=gamepad]/menubar:[mask-size:100%_100%,var(--anchor-width)_var(--anchor-height)] group-data-[variant=gamepad]/menubar:[mask-position:0_0,calc(-1_*_var(--menubar-align-offset))_calc(-1_*_var(--menubar-side-offset)_-_var(--anchor-height))] group-data-[variant=gamepad]/menubar:[mask-repeat:no-repeat]"
        ),
        className
      )}
      {...props}
    />
  )
}

/*
 * In the controller menu commands are bright white, unavailable ones a dull
 * tan. The cursor row sits on a soft amber band (#8a5505 at its core, about
 * 19px high with feathered edges) that rises from the glove's fingertip and
 * fades out to the right, with the white glove pointing at it.
 */
const gamepadItemClassName = cn(
  "group-data-[variant=gamepad]/menubar:rounded-none group-data-[variant=gamepad]/menubar:pl-[4.4375rem] group-data-[variant=gamepad]/menubar:text-[0.875rem] group-data-[variant=gamepad]/menubar:leading-[1.8125rem] group-data-[variant=gamepad]/menubar:font-semibold group-data-[variant=gamepad]/menubar:text-[#fbf4e6] group-data-[variant=gamepad]/menubar:[text-shadow:0_1px_2px_rgb(0_0_0/90%)] group-data-[variant=gamepad]/menubar:data-highlighted:text-[#fcf6ec] group-data-[variant=gamepad]/menubar:data-disabled:text-[#c8b28c] group-data-[variant=gamepad]/menubar:data-disabled:[text-shadow:none] group-data-[variant=gamepad]/menubar:data-disabled:data-highlighted:text-[#c8b28c]",
  "group-data-[variant=gamepad]/menubar:isolate group-data-[variant=gamepad]/menubar:data-highlighted:[background:none]",
  "group-data-[variant=gamepad]/menubar:data-highlighted:after:pointer-events-none group-data-[variant=gamepad]/menubar:data-highlighted:after:absolute group-data-[variant=gamepad]/menubar:data-highlighted:after:inset-y-0 group-data-[variant=gamepad]/menubar:data-highlighted:after:right-0 group-data-[variant=gamepad]/menubar:data-highlighted:after:left-[3.375rem] group-data-[variant=gamepad]/menubar:data-highlighted:after:-z-10 group-data-[variant=gamepad]/menubar:data-highlighted:after:bg-[linear-gradient(to_right,transparent,#8a5505_1rem,#875307_40%,#623f07_56%,#3d2606_68%,#231708_80%,transparent_94%)] group-data-[variant=gamepad]/menubar:data-highlighted:after:[mask-image:linear-gradient(to_bottom,transparent_2%,#000_30%,#000_70%,transparent_98%)]",
  "group-data-[variant=gamepad]/menubar:data-highlighted:before:absolute group-data-[variant=gamepad]/menubar:data-highlighted:before:top-[calc(50%_+_1px)] group-data-[variant=gamepad]/menubar:data-highlighted:before:left-[0.4375rem] group-data-[variant=gamepad]/menubar:data-highlighted:before:h-[1.375rem] group-data-[variant=gamepad]/menubar:data-highlighted:before:w-8 group-data-[variant=gamepad]/menubar:data-highlighted:before:-translate-y-1/2 group-data-[variant=gamepad]/menubar:data-highlighted:before:bg-(image:--menubar-cursor) group-data-[variant=gamepad]/menubar:data-highlighted:before:bg-contain group-data-[variant=gamepad]/menubar:data-highlighted:before:bg-no-repeat group-data-[variant=gamepad]/menubar:data-highlighted:before:drop-shadow-[0_1px_2px_rgb(0_0_0/80%)]",
  "group-data-[variant=gamepad]/menubar:focus-visible:shadow-[inset_0_0_0_1px_var(--ring)]",
  /* The band and the glove follow the pointer past a disabled row: only the keyboard cursor rests on one. */
  "group-data-[variant=gamepad]/menubar:data-disabled:not-focus-visible:before:hidden group-data-[variant=gamepad]/menubar:data-disabled:not-focus-visible:after:hidden",
  /* Forced colours drop the amber band: the cursor row is outlined in Highlight. */
  "group-data-[variant=gamepad]/menubar:forced-colors:data-highlighted:outline-2 group-data-[variant=gamepad]/menubar:forced-colors:data-highlighted:-outline-offset-2 group-data-[variant=gamepad]/menubar:forced-colors:data-highlighted:outline-[Highlight] group-data-[variant=gamepad]/menubar:forced-colors:data-highlighted:outline-solid group-data-[variant=gamepad]/menubar:forced-colors:data-disabled:text-[GrayText] group-data-[variant=gamepad]/menubar:forced-colors:data-disabled:not-focus-visible:outline-none group-data-[variant=gamepad]/menubar:forced-colors:data-disabled:data-highlighted:text-[GrayText]"
)

function MenubarItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuItem>) {
  return (
    <DropdownMenuItem
      data-menubar="item"
      inset={inset}
      variant={variant}
      className={withBase(
        cn("group/menubar-item", gamepadItemClassName),
        className
      )}
      {...props}
    />
  )
}

function MenubarCheckboxItem({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuCheckboxItem>) {
  return (
    <DropdownMenuCheckboxItem
      data-menubar="checkbox-item"
      className={withBase(gamepadItemClassName, className)}
      {...props}
    />
  )
}

function MenubarRadioGroup(
  props: React.ComponentProps<typeof DropdownMenuRadioGroup>
) {
  return <DropdownMenuRadioGroup data-menubar="radio-group" {...props} />
}

function MenubarRadioItem({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuRadioItem>) {
  return (
    <DropdownMenuRadioItem
      data-menubar="radio-item"
      className={withBase(gamepadItemClassName, className)}
      {...props}
    />
  )
}

function MenubarLabel({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuLabel>) {
  return (
    <DropdownMenuLabel data-menubar="label" className={className} {...props} />
  )
}

function MenubarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuSeparator>) {
  return (
    <DropdownMenuSeparator
      data-menubar="separator"
      className={className}
      {...props}
    />
  )
}

function MenubarShortcut({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuShortcut>) {
  return (
    <DropdownMenuShortcut
      data-menubar="shortcut"
      className={cn(
        "ml-auto pl-4 text-[0.8125rem] text-xiv-label group-data-disabled/menu-item:text-inherit",
        className
      )}
      {...props}
    />
  )
}

function MenubarSub(props: React.ComponentProps<typeof DropdownMenuSub>) {
  return <DropdownMenuSub {...props} />
}

function MenubarSubTrigger({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuSubTrigger>) {
  return (
    <DropdownMenuSubTrigger
      data-menubar="sub-trigger"
      className={withBase(gamepadItemClassName, className)}
      {...props}
    />
  )
}

function MenubarSubContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuSubContent>) {
  return (
    <DropdownMenuSubContent
      data-menubar="sub-content"
      className={className}
      {...props}
    />
  )
}

export {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
}
