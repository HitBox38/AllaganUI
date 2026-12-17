import * as React from "react"
import { cn } from "cn"

/*
 * The pale grey key field from the Keybind window: a bevelled bar with the key
 * set in dark type at its left. It keeps the same light face in every theme.
 */
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-start gap-1 rounded-[3px] bg-[linear-gradient(to_bottom,#7a797a,#a9a8a9_1px,#c4c3c4_2.5px,#cfcfcf_4px,#d0d0d0_50%,#cdcdcd_78%,#c3c2c4_90%,#a5a4a6)] px-1.5 font-xiv-body text-[0.8125rem] leading-none font-medium text-[#424242] shadow-[0_0_0_1px_rgb(0_0_0/28%),0_1px_2px_rgb(0_0_0/45%)] select-none forced-colors:outline-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid [&_svg:not([class*='size-'])]:size-3",
        className
      )}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn(
        "inline-flex items-center gap-1 font-xiv-body text-xiv-text-dim",
        className
      )}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
