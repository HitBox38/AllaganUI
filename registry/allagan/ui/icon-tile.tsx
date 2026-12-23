import * as React from "react"
import { cn } from "cn"

/* Gradients that stand in for game icon art, by element or role. Centres stay
   below white so the white glyph on top keeps its contrast. */
const ICON_TONES = {
  fire: "radial-gradient(circle at 50% 35%, #ffc05a, #f0641e 55%, #6e1405)",
  ice: "radial-gradient(circle at 50% 35%, #b4e8fa, #4fb6e8 55%, #0f3f78)",
  wind: "radial-gradient(circle at 50% 35%, #bdeca4, #58bf50 55%, #10501c)",
  earth: "radial-gradient(circle at 50% 35%, #eecf90, #b88236 55%, #4a2a0c)",
  lightning:
    "radial-gradient(circle at 50% 35%, #e2ccff, #a870ec 55%, #2c1268)",
  water: "radial-gradient(circle at 50% 35%, #b2e0ff, #3a8fe0 55%, #0a2456)",
  light: "radial-gradient(circle at 50% 35%, #ffeab0, #eec258 50%, #8a5c0c)",
  dark: "radial-gradient(circle at 50% 35%, #c49cf0, #5a2a8a 55%, #12061f)",
  steel: "linear-gradient(to bottom, #a7b3bf, #4a5663 55%, #161c22)",
  gold: "radial-gradient(circle at 50% 35%, #f4d890, #cc9c34 55%, #5a3a0a)",
  heal: "radial-gradient(circle at 50% 35%, #c4f2cc, #5cd27a 55%, #0e5a2a)",
  poison: "radial-gradient(circle at 50% 35%, #e0b8f8, #a04ad0 55%, #2a0a3a)",
  tank: "radial-gradient(circle at 50% 35%, #b4ccff, var(--xiv-tank) 55%, #0c1c4a)",
  healer:
    "radial-gradient(circle at 50% 35%, #bff0b6, var(--xiv-healer) 55%, #0b2e0c)",
  dps: "radial-gradient(circle at 50% 35%, #ffb8b8, var(--xiv-dps) 55%, #3a0c0c)",
  empty: "linear-gradient(to bottom, #3a3a3a, #1a1a1a)",
  lacquer: "radial-gradient(circle at 50% 30%, #b53a2e, #6e140f 75%)",
  // The dark olive-grey plate behind item and material art, as in the Crafting Log.
  plate: "linear-gradient(to bottom, #3a3a37, #4a4a42 50%, #3a3b36)",
} as const

type IconTone = keyof typeof ICON_TONES

/* Over the art tones: a narrow reflection under the top edge and a darker falloff into the
   corners, so the depth doesn't rest on the bright centre alone. */
const ICON_GLOSS =
  "linear-gradient(to bottom, transparent 3%, rgb(255 255 255 / 26%) 6%, rgb(255 255 255 / 7%) 18%, transparent 26%), radial-gradient(farthest-corner at 50% 42%, transparent 52%, rgb(0 0 0 / 34%))"
const FLAT_TONES = new Set<IconTone>(["empty", "lacquer", "plate"])

type IconTileProps = React.ComponentProps<"span"> & {
  tone?: IconTone
  /* Stand-in art: a lucide icon element (`<Shield />`) or component (`Shield`). Pass the element from Server Components. */
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>> | React.ReactElement
}

/*
 * A glossy, bevelled square in the style of FFXIV action and item icons. Game
 * art can't ship in a registry, so this draws a stand-in from a gradient and any
 * SVG icon; pass your own <img> to ActionSlot or Avatar for real icons. Children
 * (a glyph, a badge) are drawn over the icon, centred in the same cell.
 */
function IconTile({
  className,
  tone = "steel",
  icon,
  children,
  style,
  ...props
}: IconTileProps) {
  const Icon = icon && !React.isValidElement(icon) ? icon : null
  return (
    <span
      data-slot="icon-tile"
      data-tone={tone}
      className={cn(
        "relative isolate inline-grid size-full place-items-center overflow-hidden text-[#fff8e4] *:[grid-area:1/1] [&>svg]:-z-1 [&>svg]:size-[58%] [&>svg]:[stroke-width:2.25] [&>svg]:drop-shadow-[0_1px_1px_rgb(0_0_0/85%)]",
        className
      )}
      style={{
        background: FLAT_TONES.has(tone)
          ? ICON_TONES[tone]
          : `${ICON_GLOSS}, ${ICON_TONES[tone]}`,
        ...style,
      }}
      {...props}
    >
      {React.isValidElement(icon) ? (
        icon
      ) : Icon ? (
        <Icon aria-hidden="true" strokeWidth={2.25} />
      ) : null}
      {children}
    </span>
  )
}

export { ICON_TONES, IconTile, type IconTone }
