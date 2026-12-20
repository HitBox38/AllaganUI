"use client"

import * as React from "react"
import { Input as InputPrimitive } from "@ui-sdk/react/input"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const inputVariants = cva(
  "w-full min-w-0 px-1.5 font-xiv-body text-[0.75rem] transition-[box-shadow,filter] duration-100 outline-none selection:[text-shadow:none] file:mr-2 file:h-full file:border-0 file:bg-transparent file:text-xs file:text-xiv-text placeholder:text-xiv-placeholder disabled:cursor-not-allowed disabled:opacity-50 not-focus-visible:aria-invalid:shadow-[inset_0_0_0_1px_var(--xiv-error),0_0_4px_var(--xiv-error)] aria-invalid:focus-visible:outline-1 aria-invalid:focus-visible:outline-offset-[3px] aria-invalid:focus-visible:outline-(--xiv-error) aria-invalid:focus-visible:outline-solid motion-reduce:transition-none forced-colors:outline-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:disabled:text-[GrayText] forced-colors:disabled:opacity-100 forced-colors:disabled:outline-[GrayText] forced-colors:disabled:placeholder:text-[GrayText] forced-colors:aria-invalid:outline-dashed forced-colors:aria-invalid:focus-visible:outline-2 forced-colors:aria-invalid:focus-visible:outline-offset-2 forced-colors:aria-invalid:focus-visible:outline-[Highlight]",
  {
    variants: {
      variant: {
        /*
         * The flat grey field of configuration windows. While you type it is
         * ringed inside its edge by four bands of about 1.5px each: a dim gold
         * line, a cream core (#ffffe3 at its brightest), then grey and a dark
         * band before the flat interior, as sampled from the Term Filter
         * Editor; the window just outside stays dark. In forced colours, where
         * shadows are dropped, a solid Highlight outline takes their place.
         * Selected text takes the theme's field-selection pair: ink 5.6–10.6:1
         * on its fill, and the fill 3.06:1 or more against the field, also
         * while hovered.
         */
        default:
          "h-[1.375rem] rounded-[3px] bg-input text-xiv-input-text shadow-[inset_0_1px_2px_rgb(0_0_0/40%),0_1px_0_rgb(255_255_255/5%)] [text-shadow:0_1px_1px_rgb(0_0_0/45%)] selection:bg-(--xiv-field-selection) selection:text-(--xiv-field-selection-text) not-disabled:hover:brightness-110 focus-visible:shadow-[inset_0_0_0_1.5px_oklch(from_color-mix(in_oklab,var(--ring),#5a4818_55%)_clamp(0.36,(l_-_0.52)*1000,l)_c_h),inset_0_0_0_3.25px_color-mix(in_oklab,var(--ring),white_76%),inset_0_0_0_4.5px_color-mix(in_oklab,var(--input),white_34%),inset_0_0_0_5.75px_color-mix(in_oklab,var(--input),black_16%),0_0_0_1px_rgb(0_0_0/30%)]",
        /*
         * The chat log's black input line, the same in every theme. Its focus
         * ring is two-tone, a pale band of the theme's ring colour between black
         * edges, so it reads over dark and bright scenery alike. Selected text
         * is the chat pair, the same in every theme like the line itself:
         * dark ink 9.6:1 on a gold fill that stands 9.5:1 off the black.
         */
        chat: "h-5 rounded-[4px] bg-black/90 px-[7px] text-[0.9375rem] text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/9%),inset_0_1px_3px_rgb(0_0_0/80%)] [text-shadow:0_1px_1px_rgb(0_0_0/90%)] selection:bg-(--xiv-chat-selection) selection:text-(--xiv-chat-selection-text) placeholder:text-[#8f8f8f] focus-visible:shadow-[inset_0_0_0_1px_rgb(255_255_255/16%),inset_0_1px_3px_rgb(0_0_0/80%),0_0_0_1px_#000,0_0_0_2.5px_color-mix(in_oklab,var(--ring),white_55%),0_0_0_3.5px_rgb(0_0_0/70%),0_0_5px_1px_color-mix(in_oklab,var(--ring)_45%,transparent)]",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

/* UI SDK takes className as a string or as a function of the part's state; keep both. */
function withBase<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined
): string | ((state: State) => string) {
  return typeof className === "function"
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

function Input({
  className,
  type,
  variant = "default",
  ...props
}: React.ComponentProps<typeof InputPrimitive> &
  VariantProps<typeof inputVariants>) {
  return (
    <InputPrimitive
      type={type}
      data-variant={variant}
      className={withBase(inputVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Input, inputVariants }
