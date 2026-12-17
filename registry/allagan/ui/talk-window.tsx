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
 * The spoken dialogue box: a wide, dark translucent panel near the bottom of the screen,
 * the speaker's name on a tab over its top-left edge and a bouncing arrow when there's more.
 */
function TalkWindow({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="talk-window"
      aria-live="polite"
      className={cn(
        "relative isolate flex min-h-36 w-[46rem] max-w-full flex-col rounded-[0.6rem] border border-[#d9d2c0]/70 bg-[linear-gradient(to_bottom,rgb(18_16_14/82%),rgb(8_8_8/88%))] px-8 pt-6 pb-5 shadow-[0_0_0_1px_rgb(0_0_0/80%),inset_0_0_0_1px_rgb(0_0_0/60%),inset_0_0_0_3px_rgb(255_255_255/6%),0_6px_20px_rgb(0_0_0/60%)]",
        className
      )}
      {...props}
    />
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

function TalkWindowText({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="talk-window-text"
      className={cn(
        "text-[1.125rem] leading-[1.75rem] text-[#f4f4f4] [text-shadow:0_0_2px_#000,0_1px_1px_#000]",
        className
      )}
      {...props}
    />
  )
}

/*
 * The small arrow that bobs at the bottom right while more lines are waiting. Pass children to draw your
 * own glyph instead of the arrow (empty children, such as null, false or "", keep the arrow); it keeps its
 * "Next" name unless you give it another.
 */
function TalkWindowNext({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive>) {
  return (
    <ButtonPrimitive
      aria-label="Next"
      data-talk-window-next=""
      className={partClass(
        "absolute right-5 bottom-3 grid size-5 place-items-center rounded-full outline-none focus-visible:shadow-[0_0_6px_var(--ring)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ring) focus-visible:outline-solid motion-safe:animate-bounce forced-colors:focus-visible:outline-[Highlight]",
        className
      )}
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
