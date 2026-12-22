import * as React from "react"
import {
  Button as ButtonPrimitive,
  type ButtonState,
} from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/* Forced colours drop the faces, washes and focus shadows: keyboard focus becomes a Highlight
   outline, a pressed toggle fills with Highlight, and a disabled button's label and edge turn GrayText (a pressed one keeps a thicker edge). The pressed
   toggle opts out of forced colours, or Chrome would back its HighlightText label with a Canvas
   plate; its face, filter and shadows are cleared by hand and everything inside takes its ink.
   Opting out also stops forcing the pressed focus ring, so its Highlight outline is set by hand. */
const forcedPressed =
  "forced-colors:not-data-disabled:aria-pressed:forced-color-adjust-none forced-colors:not-data-disabled:aria-pressed:bg-none forced-colors:not-data-disabled:aria-pressed:bg-[Highlight] forced-colors:not-data-disabled:aria-pressed:border-[Highlight] forced-colors:not-data-disabled:aria-pressed:text-[HighlightText] forced-colors:not-data-disabled:aria-pressed:[&_*]:text-[HighlightText] forced-colors:not-data-disabled:aria-pressed:shadow-none forced-colors:not-data-disabled:aria-pressed:[text-shadow:none] forced-colors:not-data-disabled:aria-pressed:filter-none forced-colors:not-data-disabled:data-pressed:forced-color-adjust-none forced-colors:not-data-disabled:data-pressed:bg-none forced-colors:not-data-disabled:data-pressed:bg-[Highlight] forced-colors:not-data-disabled:data-pressed:border-[Highlight] forced-colors:not-data-disabled:data-pressed:text-[HighlightText] forced-colors:not-data-disabled:data-pressed:[&_*]:text-[HighlightText] forced-colors:not-data-disabled:data-pressed:shadow-none forced-colors:not-data-disabled:data-pressed:[text-shadow:none] forced-colors:not-data-disabled:data-pressed:filter-none forced-colors:not-data-disabled:aria-pressed:focus-visible:outline-offset-2! forced-colors:not-data-disabled:aria-pressed:focus-visible:outline-[Highlight]! forced-colors:not-data-disabled:data-pressed:focus-visible:outline-offset-2! forced-colors:not-data-disabled:data-pressed:focus-visible:outline-[Highlight]!"

/* A disabled pill: the label fades into the face, which the theme's filter darkens and greys. The
   filter would mute the focus ring too, so a focusable disabled pill drops it while focused. */
const disabledPill =
  "not-data-pending:data-disabled:text-[color-mix(in_oklab,var(--xiv-button-text)_50%,var(--xiv-button-bottom))] not-data-pending:data-disabled:[filter:var(--xiv-disabled-filter)] not-data-pending:data-disabled:aria-pressed:[filter:var(--xiv-disabled-filter)_brightness(0.9)] not-data-pending:data-disabled:data-pressed:[filter:var(--xiv-disabled-filter)_brightness(0.9)] not-data-pending:data-disabled:focus-visible:[filter:none]!"

/* While pending, a turning ring in the label's ink stands where the label was, so the button keeps
   its width and its name. UI SDK's own pending state, a Promise returned from onClick, draws it too.
   With reduced motion the ring stands still.
   Forced colours bring the label back, so there a plate in the button's own colour covers it. */
const pendingRing =
  "data-pending:[-webkit-text-fill-color:transparent] data-pending:[text-shadow:none] data-pending:[&>*]:opacity-0 data-pending:after:absolute data-pending:after:size-3 data-pending:after:animate-spin data-pending:after:rounded-full data-pending:after:border-2 data-pending:after:border-current data-pending:after:border-r-transparent data-pending:after:[animation-duration:0.9s] motion-reduce:data-pending:after:animate-none forced-colors:data-pending:before:absolute forced-colors:data-pending:before:inset-0 forced-colors:data-pending:before:rounded-[inherit] forced-colors:data-pending:before:bg-[ButtonFace] forced-colors:data-pending:after:border-[ButtonText] forced-colors:data-pending:after:border-r-[ButtonFace]"

/* A pending button takes no press, so each variant also drops its hover and pressed looks, all but those of a toggle that is already on or a trigger whose list is open. */
/* Pressing sinks the face with an inner shadow along its top edge, so the label keeps its contrast. */
const pressedShadow =
  "aria-pressed:shadow-[inset_0_1px_3px_rgb(0_0_0/55%),inset_0_0_0_1px_rgb(0_0_0/18%)] data-pressed:shadow-[inset_0_1px_3px_rgb(0_0_0/55%),inset_0_0_0_1px_rgb(0_0_0/18%)] active:shadow-[inset_0_1px_3px_rgb(0_0_0/55%),inset_0_0_0_1px_rgb(0_0_0/18%)]"

/* The shadow a pending button keeps under the pointer: its resting one, or its ring while it has keyboard focus.
   It is the same shadow in more layers, so it isn't eased, which would make it flicker. */
const pendingShadow =
  "data-pending:transition-[filter,color] data-pending:focus-visible:[--xiv-button-shadow:0_0_0_1px_var(--ring),0_0_6px_1px_color-mix(in_oklab,var(--ring)_70%,transparent)] data-pending:not-aria-pressed:not-data-pressed:[&:is(:hover,:active)]:shadow-(--xiv-button-shadow)"

const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 items-center justify-center gap-1.5 font-xiv-body whitespace-nowrap transition-[filter,box-shadow,color] duration-100 outline-none select-none focus-visible:shadow-[0_0_0_1px_var(--ring),0_0_6px_1px_color-mix(in_oklab,var(--ring)_70%,transparent)] aria-pressed:focus-visible:outline-2 aria-pressed:focus-visible:outline-offset-1 aria-pressed:focus-visible:outline-(--ring) aria-pressed:focus-visible:outline-solid data-pressed:focus-visible:outline-2 data-pressed:focus-visible:outline-offset-1 data-pressed:focus-visible:outline-(--ring) data-pressed:focus-visible:outline-solid motion-reduce:transition-none forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid not-data-pending:data-disabled:pointer-events-none not-data-pending:data-disabled:[text-shadow:none] forced-colors:not-data-pending:data-disabled:border-[GrayText] forced-colors:not-data-pending:data-disabled:text-[GrayText] forced-colors:not-data-pending:data-disabled:[filter:none] forced-colors:not-data-pending:data-disabled:aria-pressed:border-2 forced-colors:not-data-pending:data-disabled:data-pressed:border-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
    forcedPressed,
    pendingRing,
  ],
  {
    variants: {
      variant: {
        default: cn(
          "xiv-button-face hover:brightness-[var(--xiv-button-hover-lift,1.15)] active:brightness-90 aria-pressed:brightness-90 data-pending:not-aria-pressed:not-data-pressed:hover:brightness-100 data-pending:active:translate-y-0 data-pending:not-aria-pressed:not-data-pressed:active:brightness-100 data-pressed:brightness-90 motion-safe:active:translate-y-px",
          disabledPill
        ),
        /* Darker and greyer than default. Pressed keeps the resting filter and sinks instead, so the
           label stays 4.6:1 or better on every theme's face. */
        secondary: cn(
          "xiv-button-face brightness-90 saturate-75 hover:brightness-105 data-pending:hover:brightness-90 data-pending:active:translate-y-0 motion-safe:active:translate-y-px",
          disabledPill,
          pressedShadow,
          pendingShadow
        ),
        outline:
          "rounded-full border border-[color-mix(in_oklab,var(--xiv-frame-hi)_70%,transparent)] bg-[color-mix(in_oklab,var(--xiv-inset-edge)_35%,var(--xiv-window-bottom))] text-xiv-menu-text shadow-[inset_0_1px_2px_rgb(0_0_0/45%)] xiv-outline hover:brightness-125 aria-expanded:brightness-125 aria-pressed:border-[#e8c66e] data-pending:not-aria-expanded:hover:brightness-100 data-pending:active:translate-y-0 data-pressed:border-[#e8c66e] motion-safe:active:translate-y-px not-data-pending:data-disabled:border-[color-mix(in_oklab,var(--xiv-frame-hi)_35%,transparent)] not-data-pending:data-disabled:text-[color-mix(in_oklab,var(--xiv-menu-text)_50%,var(--xiv-window-bottom))] not-data-pending:data-disabled:aria-pressed:border-[#e8c66e]/50 not-data-pending:data-disabled:data-pressed:border-[#e8c66e]/50",
        /* No brightness filter in any state: it would dim or wash the red label with the face.
           Hover lights the rim red; pressing sinks the face. */
        destructive: cn(
          "xiv-button-face text-xiv-destructive-text hover:shadow-[inset_0_1px_0_rgb(255_255_255/14%),0_0_0_1px_rgb(255_90_74/55%),0_0_5px_1px_rgb(255_90_74/40%)] focus-visible:shadow-[0_0_0_1px_#ff5a4a,0_0_6px_1px_rgb(255_90_74/60%)] data-pending:active:translate-y-0 motion-safe:active:translate-y-px",
          disabledPill,
          pressedShadow,
          pendingShadow,
          "data-pending:focus-visible:[--xiv-button-shadow:0_0_0_1px_#ff5a4a,0_0_6px_1px_rgb(255_90_74/60%)]"
        ),
        /* Hover and keyboard focus light the pill (xiv-lobby-lit): a cyan edge round a field dark
           enough for the pale label. At rest, as in neon-title-screen-charselect-patch71-02, the
           white border sits in a saturated blue glow about 3px deep (#0271a6, #045e8c, #053c5b
           going out) with a 1px #0272a8 line inside it. */
        lobby:
          "rounded-full border-2 border-white bg-xiv-lobby-fill/85 text-xiv-lobby-text shadow-(--xiv-button-shadow) [--xiv-button-shadow:0_0_0_1px_#0271a6,0_0_0_2px_#045e8c,0_0_2px_3px_rgb(5_70_110/60%),inset_0_0_0_1px_#0272a8,inset_0_0_3px_2px_rgb(5_97_146/70%)] [text-shadow:0_0_2px_#51a2d9,0_0_4px_#185685,0_1px_1px_rgb(0_0_0/80%)] hover:xiv-lobby-lit data-pending:not-focus-visible:hover:bg-xiv-lobby-fill/85 data-pending:not-focus-visible:hover:bg-none data-pending:not-focus-visible:hover:shadow-(--xiv-button-shadow) data-pending:active:translate-y-0 motion-safe:active:translate-y-px not-data-pending:data-disabled:border-white/40 not-data-pending:data-disabled:text-[color-mix(in_oklab,var(--xiv-lobby-text)_50%,var(--xiv-lobby-fill))] not-data-pending:data-disabled:not-focus-visible:shadow-[0_0_0_1px_rgb(2_113_166/45%),0_0_0_2px_rgb(4_94_140/35%),inset_0_0_0_1px_rgb(2_114_168/45%)] [&:is(:not([data-disabled]),[data-pending])]:focus-visible:xiv-lobby-lit",
        ghost:
          "rounded-full text-xiv-text xiv-outline hover:bg-[linear-gradient(to_right,transparent,var(--xiv-select)_20%,var(--xiv-select)_80%,transparent)] hover:text-xiv-selected-text aria-pressed:bg-[linear-gradient(to_right,transparent,var(--xiv-select)_20%,var(--xiv-select)_80%,transparent)] aria-pressed:text-xiv-selected-text data-pending:not-aria-pressed:not-data-pressed:hover:bg-none data-pending:not-aria-pressed:not-data-pressed:hover:text-xiv-text data-pending:active:translate-y-0 data-pressed:bg-[linear-gradient(to_right,transparent,var(--xiv-select)_20%,var(--xiv-select)_80%,transparent)] data-pressed:text-xiv-selected-text motion-safe:active:translate-y-px not-data-pending:data-disabled:text-xiv-disabled-text not-data-pending:data-disabled:aria-pressed:text-[color-mix(in_oklab,var(--xiv-selected-text)_50%,var(--xiv-select))] not-data-pending:data-disabled:data-pressed:text-[color-mix(in_oklab,var(--xiv-selected-text)_50%,var(--xiv-select))]",
        /* A sunken square well: its text uses the field colour, which passes on the pale wells too. */
        slot: "rounded-[0.3125rem] border border-black/70 bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-inset),white_12%),color-mix(in_oklab,var(--xiv-inset-edge),var(--xiv-inset)_40%))] text-xiv-input-text shadow-[inset_0_1px_0_rgb(255_255_255/16%),0_1px_1px_rgb(0_0_0/50%)] hover:brightness-[var(--xiv-slot-hover-lift,1.2)] aria-pressed:border-[#e8c66e] aria-pressed:shadow-[inset_0_0_0_1px_#a07a32,0_0_4px_#e8c66e] data-pending:hover:brightness-100 data-pending:active:translate-y-0 data-pressed:border-[#e8c66e] data-pressed:shadow-[inset_0_0_0_1px_#a07a32,0_0_4px_#e8c66e] motion-safe:active:translate-y-px not-data-pending:data-disabled:text-[color-mix(in_oklab,var(--xiv-input-text)_45%,var(--xiv-inset))] not-data-pending:data-disabled:aria-pressed:border-[#e8c66e]/50 not-data-pending:data-disabled:aria-pressed:not-focus-visible:shadow-none not-data-pending:data-disabled:data-pressed:border-[#e8c66e]/50 not-data-pending:data-disabled:data-pressed:not-focus-visible:shadow-none not-data-pending:data-disabled:[&>[data-slot=icon-tile]]:opacity-45 not-data-pending:data-disabled:[&>[data-slot=icon-tile]]:saturate-0 not-data-pending:data-disabled:[&>img]:opacity-45 not-data-pending:data-disabled:[&>img]:saturate-0",
        link: "rounded-sm text-xiv-notice underline-offset-2 xiv-outline hover:underline data-pending:hover:no-underline not-data-pending:data-disabled:text-[color-mix(in_oklab,var(--xiv-notice)_50%,var(--xiv-window-bottom))]",
      },
      size: {
        default: "h-6 min-w-24 px-5 text-[0.8125rem]",
        xs: "h-[1.125rem] min-w-12 px-2 text-[0.6875rem] [&_svg:not([class*='size-'])]:size-3",
        sm: "h-5 min-w-16 px-3 text-xs",
        lg: "h-8 min-w-32 px-7 text-sm",
        icon: "size-6 p-0",
        "icon-xs": "size-[1.125rem] p-0 [&_svg:not([class*='size-'])]:size-2.5",
        "icon-sm": "size-5 p-0 [&_svg:not([class*='size-'])]:size-3",
        "icon-lg": "size-8 p-0 [&_svg:not([class*='size-'])]:size-4.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = React.ComponentProps<typeof ButtonPrimitive> &
  VariantProps<typeof buttonVariants> & {
    /* Waiting on an answer: it ignores presses but keeps its focus. */
    pending?: boolean
  }

function Button({
  className,
  variant = "default",
  size = "default",
  pending = false,
  style,
  render,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const base = buttonVariants({ variant, size })
  /* The SDK's state covers only a Promise it waits on itself; yours goes into what your functions get. */
  const seen = (state: ButtonState): ButtonState =>
    pending ? { ...state, pending: true } : state
  return (
    <ButtonPrimitive
      data-variant={variant}
      // The SDK accepts className as a function of the button's state; keep both forms.
      className={
        typeof className === "function"
          ? (state) => cn(base, className(seen(state)))
          : cn(base, className)
      }
      style={
        typeof style === "function" ? (state) => style(seen(state)) : style
      }
      render={
        typeof render === "function"
          ? (element, state) => render(element, seen(state))
          : render
      }
      {...props}
      /* A press while pending does nothing: no handler, no submit, no link followed. */
      onClick={pending ? (event) => event.preventDefault() : onClick}
      {...(pending && {
        /* It says it is disabled, but the SDK isn't told so: its state keeps to `disabled` and a fieldset's. */
        "aria-disabled": true,
        "data-disabled": "",
        "data-pending": "",
        "aria-busy": true,
      })}
    >
      {typeof children === "function"
        ? (state) => children(seen(state))
        : children}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
