"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import * as ListboxPrimitive from "@ui-sdk/react/listbox"
import { cn } from "cn"

/* UI SDK parts take className as a string or as a function of their state: keep both. */
function partClass<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
) {
  return typeof className === "function"
    ? (state: State) => cn(base, className(state))
    : cn(base, className)
}

/*
 * Whether a value draws anything. null, undefined, true, false, "" and arrays holding only those draw
 * nothing; the number 0 does. Decided once per value, after any render callback has run.
 */
function hasContent(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some((child) => child !== "")
}

/*
 * Lets a click on the box, or the arrow, finish the line that is still typing. The typing line keeps its
 * finisher in a ref: it is read only when clicked, so typing a line re-renders nothing but the line.
 */
const TalkWindowContext = React.createContext<{
  isTyping: () => boolean
  complete: () => void
  register: (complete: () => void) => () => void
} | null>(null)

/*
 * The spoken dialogue box: a wide, dark translucent panel near the bottom of the screen,
 * the speaker's name on a tab over its top-left edge and a bouncing arrow when there's more.
 * A click anywhere on it finishes a line that is still typing out; only a click on a finished line reaches onClick.
 */
function TalkWindow({
  className,
  onClick,
  ...props
}: React.ComponentProps<"section">) {
  const finisher = React.useRef<(() => void) | null>(null)
  const context = React.useMemo(
    () => ({
      isTyping: () => finisher.current !== null,
      complete: () => finisher.current?.(),
      register: (complete: () => void) => {
        finisher.current = complete
        return () => {
          if (finisher.current === complete) finisher.current = null
        }
      },
    }),
    []
  )
  return (
    <TalkWindowContext.Provider value={context}>
      <section
        data-slot="talk-window"
        aria-live="polite"
        className={cn(
          "group/talk-window relative isolate flex min-h-36 w-[46rem] max-w-full flex-col rounded-[0.6rem] border border-[#d9d2c0]/70 bg-[linear-gradient(to_bottom,rgb(18_16_14/82%),rgb(8_8_8/88%))] px-8 pt-6 pb-5 shadow-[0_0_0_1px_rgb(0_0_0/80%),inset_0_0_0_1px_rgb(0_0_0/60%),inset_0_0_0_3px_rgb(255_255_255/6%),0_6px_20px_rgb(0_0_0/60%)]",
          className
        )}
        onClick={(event) => {
          if (context.isTyping()) {
            context.complete()
            return
          }
          onClick?.(event)
        }}
        {...props}
      />
    </TalkWindowContext.Provider>
  )
}

/* The name tab that sits across the box's top edge. With no name (null, false, "") there is no tab. */
function TalkWindowSpeaker({
  className,
  ...props
}: React.ComponentProps<"h2">) {
  if (!hasContent(props.children) && !props.dangerouslySetInnerHTML) return null
  return (
    <h2
      data-slot="talk-window-speaker"
      className={cn(
        "absolute -top-3.5 left-6 rounded-[0.35rem] border border-[#d9d2c0]/60 bg-[linear-gradient(to_bottom,#3a3631,#1c1a18)] px-4 text-[1.0625rem] leading-7 font-normal text-[#f4efe2] shadow-[0_0_0_1px_rgb(0_0_0/80%),0_2px_4px_rgb(0_0_0/55%)] [text-shadow:0_0_2px_#000,0_1px_1px_#000]",
        className
      )}
      {...props}
    />
  )
}

/* The game types a line out at about 50 characters a second. */
const CHARACTERS_PER_MS = 0.05

function textLength(node: React.ReactNode): number {
  let length = 0
  React.Children.forEach(node, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      length += Array.from(String(child)).length
    } else if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
      length += textLength(child.props.children)
    }
  })
  return length
}

function textOf(node: React.ReactNode): string {
  let text = ""
  React.Children.forEach(node, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      text += String(child)
    } else if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
      text += textOf(child.props.children)
    }
  })
  return text
}

/* The line with its first `budget.left` characters drawn and the rest held invisible, so it wraps
   exactly as the finished line will. An element not reached yet is hidden whole, with its own styling. */
function reveal(
  node: React.ReactNode,
  budget: { left: number }
): React.ReactNode {
  return React.Children.map(node, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      const characters = Array.from(String(child))
      const shown = Math.min(characters.length, Math.max(0, budget.left))
      budget.left -= characters.length
      if (shown === characters.length) return child
      return (
        <>
          {characters.slice(0, shown).join("")}
          <span className="invisible">{characters.slice(shown).join("")}</span>
        </>
      )
    }
    if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
      if (budget.left <= 0) {
        budget.left -= textLength(child)
        return <span className="invisible">{child}</span>
      }
      if (child.props.children === undefined) return child
      return React.cloneElement(
        child,
        undefined,
        reveal(child.props.children, budget)
      )
    }
    return child
  })
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

const noSubscription = () => () => {}

/*
 * The spoken line. It types out when its text changes; a click on the window or its arrow finishes
 * it at once. Assistive technology gets the whole line once: only a hidden copy over it types.
 */
function TalkWindowText({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  const register = React.useContext(TalkWindowContext)?.register
  const text = textOf(children)
  const length = textLength(children)
  const reduced = React.useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true
  )
  /* True on the server and while hydrating: a line already in the page is shown whole, not typed again. */
  const hydrating = React.useSyncExternalStore(
    noSubscription,
    () => false,
    () => true
  )
  const [progress, setProgress] = React.useState(() => ({
    text,
    shown: hydrating ? Infinity : 0,
  }))
  const shown = progress.text === text ? progress.shown : 0
  const typing = !reduced && shown < length

  const complete = React.useCallback(
    () => setProgress({ text, shown: Infinity }),
    [text]
  )

  React.useEffect(() => {
    if (!typing) return
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const next = Math.floor(Math.max(0, now - start) * CHARACTERS_PER_MS)
      setProgress((current) =>
        current.text === text && current.shown >= next
          ? current
          : { text, shown: next }
      )
      if (next < length) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [typing, text, length])

  React.useEffect(() => {
    if (typing && register) return register(complete)
  }, [typing, complete, register])

  return (
    <p
      data-slot="talk-window-text"
      data-typing={typing ? "" : undefined}
      className={cn(
        "grid text-[1.125rem] leading-[1.75rem] text-[#f4f4f4] [text-shadow:0_0_2px_#000,0_1px_1px_#000]",
        className
      )}
      {...props}
    >
      <span className={cn("col-start-1 row-start-1", typing && "opacity-0")}>
        {children}
      </span>
      {typing ? (
        <span aria-hidden="true" inert className="col-start-1 row-start-1">
          {reveal(children, { left: shown })}
        </span>
      ) : null}
    </p>
  )
}

/*
 * The small filled triangle that bobs at the bottom right while more lines are waiting. Pass children to
 * draw your own glyph instead (empty children, such as null, false or "", keep the triangle); it keeps its
 * "Next" name unless you give it another. A press while the line types only finishes the line.
 */
function TalkWindowNext({
  className,
  children,
  onClick,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  const talk = React.useContext(TalkWindowContext)
  return (
    <ButtonPrimitive
      aria-label="Next"
      data-talk-window-next=""
      className={partClass(
        /* While the line types out the triangle is hidden and still. */
        "absolute right-5 bottom-3 grid size-5 place-items-center rounded-full outline-none group-has-[[data-slot=talk-window-text][data-typing]]/talk-window:animate-none focus-visible:shadow-[0_0_6px_var(--ring)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ring) focus-visible:outline-solid motion-safe:animate-[xiv-bob_0.6s_ease-in-out_infinite] forced-colors:focus-visible:outline-[Highlight] data-disabled:pointer-events-none data-disabled:animate-none data-disabled:text-xiv-disabled-text forced-colors:data-disabled:text-[GrayText] motion-safe:group-has-[[data-slot=talk-window-text][data-typing]]/talk-window:[&>*]:opacity-0 data-disabled:[&>*]:opacity-35 data-disabled:[&>*]:saturate-0 forced-colors:data-disabled:[&>*]:opacity-100 forced-colors:data-disabled:[&>svg_path]:fill-[GrayText] forced-colors:data-disabled:[&>svg_path]:stroke-[GrayText]",
        className
      )}
      onClick={(event, details) => {
        if (talk?.isTyping()) {
          event.stopPropagation()
          talk.complete()
          return
        }
        return onClick?.(event, details)
      }}
      {...props}
    >
      {(state) => {
        const own = typeof children === "function" ? children(state) : children
        return hasContent(own) ? (
          own
        ) : (
          <svg
            viewBox="0 0 12 10"
            aria-hidden="true"
            className="h-2.5 w-3 drop-shadow-[0_0_2px_rgb(255_230_160/80%)]"
          >
            <path
              d="M1 1.5h10L6 8.5z"
              fill="#f6eed6"
              stroke="#3a2c14"
              strokeWidth=".8"
              strokeLinejoin="round"
            />
          </svg>
        )
      }}
    </ButtonPrimitive>
  )
}

/*
 * The option list an NPC or retainer offers: a gold-rimmed panel with no title bar. In
 * neon-talk-window-retainer-choice-patch71-01 the prompt starts 22px inside the rim at the top and left,
 * the options 31px in, and the frame is 392px tall for the thirteen retainer options.
 */
function TalkChoices({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="talk-choices"
      className={cn(
        "xiv-window flex w-fit max-w-full flex-col gap-2.5 pt-[0.9375rem] pr-[0.9375rem] pb-[0.875rem] pl-[1.125rem]",
        className
      )}
      {...props}
    />
  )
}

/* The prompt above the options, in white. */
function TalkChoicesHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="talk-choices-header"
      className={cn(
        "flex flex-col text-[0.9375rem] leading-[1.3125rem] tracking-[0.02em] text-xiv-message xiv-outline",
        className
      )}
      {...props}
    />
  )
}

/*
 * The options. As in the game, arrow keys only move the cursor (`activation="manual"`); a press, Enter or
 * Space chooses the option and calls `onValueChange`. Keep `value` at null to answer without leaving a
 * row selected, as the game does.
 */
function TalkChoicesList({
  className,
  activation = "manual",
  ...props
}: ListboxPrimitive.ListboxProps<string>) {
  return (
    <ListboxPrimitive.Listbox
      activation={activation}
      className={partClass(
        "flex flex-col pl-[0.3125rem] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]",
        className
      )}
      {...props}
    />
  )
}

/* An option. It keeps to one line while the list has room and wraps when the screen is narrow. */
function TalkChoicesItem({
  className,
  ...props
}: React.ComponentProps<typeof ListboxPrimitive.ListboxItem>) {
  return (
    <ListboxPrimitive.ListboxItem
      className={partClass(
        "xiv-menu-item cursor-default px-1 text-[0.9375rem] leading-[1.375rem] tracking-[0.02em] text-pretty select-none",
        className
      )}
      {...props}
    />
  )
}

export {
  TalkChoices,
  TalkChoicesHeader,
  TalkChoicesItem,
  TalkChoicesList,
  TalkWindow,
  TalkWindowNext,
  TalkWindowSpeaker,
  TalkWindowText,
}
