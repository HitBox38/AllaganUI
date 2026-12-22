"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import * as MenuPrimitive from "@ui-sdk/react/menu"
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"
import * as TabsPrimitive from "@ui-sdk/react/tabs"
import { cn } from "cn"

import {
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/registry/allagan/ui/dropdown-menu"

/* Default chat colors from Log Window settings. They don't follow the UI theme. */
const CHAT_CHANNELS = {
  say: "var(--xiv-say)",
  shout: "var(--xiv-shout)",
  yell: "var(--xiv-yell)",
  tell: "var(--xiv-tell)",
  party: "var(--xiv-party)",
  alliance: "var(--xiv-alliance)",
  "free-company": "var(--xiv-fc)",
  linkshell: "var(--xiv-linkshell)",
  "novice-network": "var(--xiv-novice-network)",
  npc: "var(--xiv-npc)",
  emote: "var(--xiv-emote)",
  system: "var(--xiv-system)",
  echo: "var(--xiv-echo)",
  error: "var(--xiv-error)",
} as const

type ChatChannel = keyof typeof CHAT_CHANNELS

/*
 * Whether rendered children show anything. null, undefined, true, false, a
 * blank string and arrays of those don't; 0 and any element do. Call a render
 * callback first and pass its result, so every part decides the same way.
 */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) =>
    typeof child === "string" ? child.trim() !== "" : true
  )
}

const chatLogClassName =
  "group/chat-log flex min-h-0 flex-col gap-1 font-xiv-body"

/* The log window: tab panels above, the input line, then the tab bar. */
function ChatLog({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Tabs>) {
  return (
    <TabsPrimitive.Tabs
      className={
        typeof className === "function"
          ? (state) => cn(chatLogClassName, className(state))
          : cn(chatLogClassName, className)
      }
      {...props}
    />
  )
}

/*
 * Keyboard focus on the HUD: a pale band between two dark ones (#0b0b0b,
 * #fff4d6, #0b0b0b), so one of them stands out at 3:1 or more on any scenery
 * behind the translucent log, dark or bright. In forced colours, where the
 * dark bands (shadows) drop, the band is a Highlight outline.
 */
const hudFocusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#fff4d6] focus-visible:outline-solid focus-visible:ring-4 focus-visible:ring-[#0b0b0b] forced-colors:focus-visible:outline-[Highlight]"

/*
 * One tab's messages. It scrolls like the game's log: pinned to the newest
 * line, with the thin scrollbar on the left edge.
 *
 * The log itself (the element that scrolls) is the keyboard stop, so Page Up,
 * Page Down, Home and End move it. The panel around it is never a stop. A tab
 * with no messages has nothing to scroll or read, so it takes no focus: the
 * children (after calling a render callback) are checked once, with
 * hasContent, and that one answer sets the stop.
 */
const chatLogPanelClassName =
  "relative min-h-0 flex-1 rounded-[0.3125rem] bg-[linear-gradient(to_right,rgb(0_0_0/42%),rgb(0_0_0/30%))] outline-none"

function ChatLogPanel({
  className,
  children,
  "aria-label": ariaLabel = "Chat messages",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsPanel>) {
  return (
    <TabsPrimitive.TabsPanel
      tabIndex={-1}
      className={
        typeof className === "function"
          ? (state) => cn(chatLogPanelClassName, className(state))
          : cn(chatLogPanelClassName, className)
      }
      {...props}
    >
      {(state) => {
        const content =
          typeof children === "function" ? children(state) : children
        const filled = hasContent(content)
        return (
          <>
            <ScrollArea
              stickToEnd
              className="relative size-full rounded-[inherit]"
            >
              <ScrollAreaViewport
                role="log"
                aria-label={ariaLabel}
                tabIndex={filled ? 0 : -1}
                data-empty={filled ? undefined : ""}
                className="size-full overscroll-contain rounded-[inherit] outline-none focus-visible:shadow-[inset_0_0_0_5px_#0b0b0b] focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-[#fff4d6] focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]"
              >
                <ScrollAreaContent className="flex min-h-full flex-col justify-end py-1.5 pr-7 pl-4">
                  {filled ? content : null}
                </ScrollAreaContent>
              </ScrollAreaViewport>
              <ScrollAreaScrollbar
                orientation="vertical"
                className="absolute! inset-y-1.5! right-auto! left-1! flex w-[3px] justify-center bg-[linear-gradient(to_right,transparent_0.5px,rgb(150_124_62/45%)_0.5px,rgb(150_124_62/45%)_2.5px,transparent_2.5px)]"
              >
                <ScrollAreaThumb className="w-[3px] rounded-full bg-[linear-gradient(to_right,#8a6a2a,#f0d590,#8a6a2a)] shadow-[0_0_3px_1px_rgb(214_160_60/45%)]" />
              </ScrollAreaScrollbar>
            </ScrollArea>
            <ChatLogGrip />
          </>
        )
      }}
    </TabsPrimitive.TabsPanel>
  )
}

/* The striped corner the log window resizes from. */
function ChatLogGrip({
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children">) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-slot="chat-log-grip"
      className={cn(
        "pointer-events-none absolute top-1.5 right-1.5 size-3.5 stroke-[#5d5d5d]",
        className
      )}
      {...props}
    >
      <path
        d="M1.5 1.5 11 11M5 1.5 11 7.5M8.5 1.5 11 4"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

type ChatLogMessageProps = React.ComponentProps<"p"> & {
  channel?: ChatChannel
}

/* A line of chat in its channel's color. Wrapped lines hang under the first. */
function ChatLogMessage({
  className,
  channel = "say",
  style,
  ...props
}: ChatLogMessageProps) {
  return (
    <p
      data-slot="chat-log-message"
      data-channel={channel}
      className={cn(
        "pl-3 -indent-3 text-[1.0625rem] leading-[1.2] break-words text-(--chat-color) xiv-hud-outline",
        className
      )}
      style={
        {
          "--chat-color": CHAT_CHANNELS[channel] ?? CHAT_CHANNELS.say,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

/* The speaker, before the message text. */
function ChatLogSender({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="chat-log-sender" className={className} {...props} />
}

/* An optional timestamp such as [21:46]. */
function ChatLogTime({ className, ...props }: React.ComponentProps<"time">) {
  return (
    <time
      data-slot="chat-log-time"
      className={cn("mr-1 text-(--xiv-say) tabular-nums", className)}
      {...props}
    />
  )
}

/* The input row: the chat mode button, the field, and the current mode above it. */
function ChatLogInput({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-log-input"
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-1.5",
        className
      )}
      {...props}
    />
  )
}

/* The current chat mode, in white with a warm glow above the field. */
function ChatLogChannel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="chat-log-channel"
      className={cn(
        "relative z-1 col-start-2 row-start-1 -mb-1.5 pl-4 text-[1.125rem] leading-tight text-white [text-shadow:0_0_2px_#b5780e,0_0_4px_rgb(214_150_40/70%),0_1px_1px_#3a2600]",
        className
      )}
      {...props}
    />
  )
}

/* Keyboard focus keeps the well and adds the HUD's two-tone ring around it. */
const chatLogFieldClassName = cn(
  "col-start-2 row-start-2 h-7 w-full min-w-0 rounded-[0.5625rem] bg-black/45 px-3 text-[0.9375rem] text-[#f4f4f4] shadow-[inset_0_0_0_1px_rgb(255_255_255/13%),inset_0_2px_3px_rgb(0_0_0/60%),0_0_0_1px_rgb(0_0_0/55%)] outline-none xiv-outline placeholder:text-[#8f8f8f] disabled:cursor-not-allowed disabled:opacity-50 forced-colors:disabled:text-[GrayText] forced-colors:disabled:opacity-100 forced-colors:disabled:outline-1 forced-colors:disabled:outline-[GrayText] forced-colors:disabled:outline-solid forced-colors:disabled:placeholder:text-[GrayText]",
  hudFocusRing
)

function ChatLogField({
  className,
  "aria-label": ariaLabel = "Chat message",
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      aria-label={ariaLabel}
      autoComplete="off"
      className={
        typeof className === "function"
          ? (state) => cn(chatLogFieldClassName, className(state))
          : cn(chatLogFieldClassName, className)
      }
      {...props}
    />
  )
}

/* A grey sphere with a white glyph: the chat mode, new tab, settings and close buttons. Disabled, the sphere
   darkens and the glyph fades, as colours, so the focus ring keeps its full strength. */
const chatLogButtonClassName = cn(
  "inline-grid shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_50%_28%,#b9b9b9,#7a7a7a_45%,#3e3e3e_90%)] text-white shadow-[0_0_0_1px_#0b0b0b,inset_0_1px_0_rgb(255_255_255/35%),0_1px_2px_rgb(0_0_0/60%)] outline-none hover:brightness-120 active:brightness-90 forced-colors:border forced-colors:border-solid forced-colors:border-[ButtonText] data-open:brightness-120 data-disabled:pointer-events-none data-disabled:bg-[radial-gradient(circle_at_50%_28%,#626262,#464646_45%,#2a2a2a_90%)] data-disabled:text-white/40 data-disabled:not-focus-visible:shadow-[0_0_0_1px_#0b0b0b,inset_0_1px_0_rgb(255_255_255/14%)] forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText] [&_svg]:drop-shadow-[0_1px_1px_rgb(0_0_0/80%)]",
  hudFocusRing
)

const chatLogChannelTriggerClassName = cn(
  chatLogButtonClassName,
  "col-start-1 row-start-2 size-[1.5625rem] self-end"
)

/* The speech bubble, unless the caller's children (rendered once) show something. */
function ChatLogChannelTrigger({
  className,
  children,
  "aria-label": ariaLabel = "Chat mode",
  ...props
}: React.ComponentProps<typeof DropdownMenuTrigger>) {
  return (
    <DropdownMenuTrigger
      aria-label={ariaLabel}
      className={
        typeof className === "function"
          ? (state) => cn(chatLogChannelTriggerClassName, className(state))
          : cn(chatLogChannelTriggerClassName, className)
      }
      {...props}
    >
      {(state) => {
        const content =
          typeof children === "function" ? children(state) : children
        return hasContent(content) ? (
          content
        ) : (
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="size-4 fill-[#f2f2f2] in-data-disabled:fill-[#f2f2f2]/40 forced-colors:fill-[ButtonText] forced-colors:in-data-disabled:fill-[GrayText]"
          >
            <path d="M8 2.2c3.6 0 6.3 2.1 6.3 4.8S11.6 11.8 8 11.8c-.6 0-1.2 0-1.7-.2l-2.9 2 .7-2.8C2.6 9.9 1.7 8.6 1.7 7 1.7 4.3 4.4 2.2 8 2.2z" />
          </svg>
        )
      }}
    </DropdownMenuTrigger>
  )
}

/*
 * The chat mode list is a lighter grey than other menus: the window colour
 * lifted 25% toward white (Dark: #5b5a5b, as sampled #5e5e5e on
 * neon-chat-log-uiguide-02). On the dark-floored palettes the lift is capped
 * at oklch L 0.47, so light text keeps 4.5:1 (Clear Green and Clear Grey lifted
 * past it). Pale lists (L above 0.75) keep their lift and their dark text.
 *
 * The highlighted row's warm wash (sampled #887964 at its peak) rises 0.065 in
 * lightness over a dark floor and drops 0.075 under a pale one, and its text
 * moves 0.09 the other way (Dark: #fff6dc on #786b5a at the peak). The tick is the reference's gold on a
 * dark floor and a deep gold on a pale one.
 */
const PALE = "clamp(0, (l - 0.75) * 1000, 1)"
const channelMenuVars = {
  "--chat-menu-floor": `oklch(from color-mix(in oklab, var(--xiv-window-bottom), white 25%) calc(min(l, 0.47) + ${PALE} * (l - min(l, 0.47))) c h)`,
  "--chat-menu-wash": `oklch(from var(--chat-menu-floor) calc(l + 0.065 - ${PALE} * 0.14) calc(c * 0.5 + 0.035) 75)`,
  "--chat-menu-highlight-text": `oklch(from var(--xiv-text) calc(l + 0.09 - clamp(0, (0.6 - l) * 1000, 1) * 0.15) c h)`,
  "--chat-menu-tick": `oklch(from var(--chat-menu-floor) calc(0.87 - ${PALE} * 0.4) 0.13 95)`,
} as React.CSSProperties

const chatLogChannelContentClassName =
  "min-w-0 rounded-[0.3125rem] px-0 py-1 shadow-[0_0_0_1px_rgb(0_0_0/55%),0_4px_12px_rgb(0_0_0/50%)]! [background:var(--chat-menu-floor)]!"

/* The chat mode list: a lighter grey panel than other menus. */
function ChatLogChannelContent({
  className,
  style,
  side = "top",
  align = "start",
  sideOffset = -2,
  alignOffset = 14,
  "aria-label": ariaLabel = "Chat mode",
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      side={side}
      align={align}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      aria-label={ariaLabel}
      className={
        typeof className === "function"
          ? (state) => cn(chatLogChannelContentClassName, className(state))
          : cn(chatLogChannelContentClassName, className)
      }
      style={(state) => ({
        ...channelMenuVars,
        ...(typeof style === "function" ? style(state) : style),
      })}
      {...props}
    />
  )
}

/*
 * The pointer gets the warm wash alone. A keyboard highlight adds a solid bar
 * at the left edge in the highlight ink, at least 4.8:1 against the wash and
 * the floor in every theme, and well clear of the tick that marks the current
 * mode. In forced colours the highlighted row is outlined in Highlight.
 */
const chatLogChannelItemClassName = cn(
  "group/chat-channel relative flex cursor-default items-center pr-3 pl-[1.9rem] text-[1.0625rem] leading-[1.9rem] whitespace-nowrap text-xiv-text outline-none select-none xiv-outline not-data-disabled:data-highlighted:bg-[radial-gradient(ellipse_62%_58%_at_24%_50%,var(--chat-menu-wash),color-mix(in_oklab,var(--chat-menu-wash)_45%,transparent)_55%,transparent)] not-data-disabled:data-highlighted:text-(--chat-menu-highlight-text) data-disabled:pointer-events-none data-disabled:text-[color-mix(in_oklab,var(--xiv-text)_50%,var(--chat-menu-floor))] data-disabled:[text-shadow:none]",
  "before:absolute before:inset-y-1 before:left-1 before:hidden before:w-[3px] before:rounded-full before:bg-(--chat-menu-highlight-text) before:content-[''] in-data-[modality=keyboard]:data-highlighted:before:block",
  "forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight] forced-colors:data-highlighted:outline-solid forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:not-focus-visible:outline-none"
)

function ChatLogChannelItem({
  className,
  children,
  closeOnSelect = true,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuRadioItem>) {
  return (
    <MenuPrimitive.MenuRadioItem
      closeOnSelect={closeOnSelect}
      className={
        typeof className === "function"
          ? (state) => cn(chatLogChannelItemClassName, className(state))
          : cn(chatLogChannelItemClassName, className)
      }
      {...props}
    >
      {(state) => (
        <>
          <MenuPrimitive.MenuItemIndicator className="absolute left-2.5 flex">
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="size-4 stroke-(--chat-menu-tick) drop-shadow-[0_1px_1px_rgb(0_0_0/80%)] group-data-disabled/chat-channel:opacity-45 group-data-disabled/chat-channel:drop-shadow-none forced-colors:stroke-[CanvasText] forced-colors:group-data-disabled/chat-channel:stroke-[GrayText] forced-colors:group-data-disabled/chat-channel:opacity-100"
            >
              <path
                d="M1.8 8.6 5.6 12.2 14.4 3.6"
                fill="none"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </MenuPrimitive.MenuItemIndicator>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </MenuPrimitive.MenuRadioItem>
  )
}

/* The bar under the input: tab strip, then round buttons. */
function ChatLogBar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-log-bar"
      className={cn("flex items-center gap-1.5", className)}
      {...props}
    />
  )
}

const chatLogTabsClassName = cn(
  "relative flex h-[1.5625rem] min-w-0 [scrollbar-width:none] items-stretch overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-full bg-[linear-gradient(to_bottom,#a3a4a3,#838583_8%,#696a69_18%,#626362_28%,#5f605f_46%,#4f4d51_52%,#4a4b49_86%,#605f60)] pl-6 shadow-[0_0_0_1px_#050505,0_1px_2px_rgb(0_0_0/50%)] [&::-webkit-scrollbar]:hidden",
  "after:relative after:w-6 after:shrink-0 after:bg-[linear-gradient(to_right,rgb(160_162_160/75%)_33%,#262527_33%_66%,rgb(160_162_160/75%)_66%)] after:[background-size:3px_100%] after:bg-no-repeat after:content-['']"
)

/*
 * The metal tab strip, with an empty end cap on either side. The bright bevel
 * stays above the letters: the reference field behind them samples
 * #737572–#6f6f6d, deepened here to #626362–#5f605f so the tab text keeps
 * 4.5:1 without its shadow.
 */
function ChatLogTabs({
  className,
  "aria-label": ariaLabel = "Chat tabs",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsList>) {
  return (
    <TabsPrimitive.TabsList
      aria-label={ariaLabel}
      className={
        typeof className === "function"
          ? (state) => cn(chatLogTabsClassName, className(state))
          : cn(chatLogTabsClassName, className)
      }
      {...props}
    />
  )
}

/*
 * Keyboard focus is an inset ring, dark outside and pale inside, so it reads
 * on the metal and isn't cut off where the strip scrolls.
 */
const chatLogTabClassName = cn(
  "group/chat-tab relative flex shrink-0 items-center justify-center px-[1.2rem] text-[1.0625rem] whitespace-nowrap text-[#ece3ce] outline-none select-none [text-shadow:0_1px_1px_rgb(0_0_0/85%),0_0_1px_rgb(0_0_0/70%)]",
  "before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-[linear-gradient(to_right,rgb(160_162_160/75%)_33%,#262527_33%_66%,rgb(160_162_160/75%)_66%)]",
  /* Hover brightens only the bevel above the letters, so the field behind them keeps its contrast. */
  "hover:bg-[linear-gradient(to_bottom,rgb(255_255_255/18%),transparent_0.25rem)] focus-visible:shadow-[inset_0_0_0_2px_#0b0b0b,inset_0_0_0_4px_#fff4d6] data-[selected]:text-[#f6efdd] data-disabled:pointer-events-none data-disabled:text-[#97948d] data-disabled:[text-shadow:none] data-disabled:data-[selected]:text-[#97948d]",
  "forced-colors:focus-visible:outline-2 forced-colors:focus-visible:-outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid forced-colors:data-disabled:text-[GrayText]"
)

function ChatLogTab({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsTab>) {
  return (
    <TabsPrimitive.TabsTab
      className={
        typeof className === "function"
          ? (state) => cn(chatLogTabClassName, className(state))
          : cn(chatLogTabClassName, className)
      }
      {...props}
    >
      {(state) => (
        <>
          <span
            aria-hidden="true"
            className="absolute top-[0.35rem] left-2.5 hidden size-1.5 rounded-full bg-[#fffaf0] shadow-[0_0_2px_1px_#f0a42a,0_0_5px_1px_rgb(240_164_42/55%)] group-data-[selected]/chat-tab:block group-data-disabled/chat-tab:opacity-45 group-data-disabled/chat-tab:shadow-none forced-colors:bg-[CanvasText] forced-colors:group-data-disabled/chat-tab:bg-[GrayText] forced-colors:group-data-disabled/chat-tab:opacity-100"
          />
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </TabsPrimitive.TabsTab>
  )
}

const chatLogRoundButtonClassName = cn(
  chatLogButtonClassName,
  "size-[1.5625rem] [&_svg]:size-4 [&_svg]:stroke-[2.75]"
)

function ChatLogButton({
  className,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      className={
        typeof className === "function"
          ? (state) => cn(chatLogRoundButtonClassName, className(state))
          : cn(chatLogRoundButtonClassName, className)
      }
      {...props}
    />
  )
}

export {
  CHAT_CHANNELS,
  ChatLog,
  ChatLogBar,
  ChatLogButton,
  ChatLogChannel,
  ChatLogChannelContent,
  ChatLogChannelItem,
  ChatLogChannelTrigger,
  ChatLogField,
  ChatLogGrip,
  ChatLogInput,
  ChatLogMessage,
  ChatLogPanel,
  ChatLogSender,
  ChatLogTab,
  ChatLogTabs,
  ChatLogTime,
  type ChatChannel,
}
