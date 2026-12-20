"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import { Separator } from "@/registry/allagan/ui/separator"

const TEXT = "text-[0.9375rem] text-xiv-text xiv-outline"

export default function SeparatorPlayground() {
  return (
    <Playground
      framed
      states={{
        hidden: hiddenState,
      }}
      controls={{
        orientation: {
          type: "select",
          options: ["horizontal", "vertical"],
          default: "horizontal",
        },
        decorative: { type: "boolean", default: false },
        title: { type: "text", default: "Aethernet" },
        location: { type: "text", default: "Current Location: The Aftcastle" },
      }}
      render={({ hidden, orientation, decorative, title, location }) =>
        orientation === "horizontal" ? (
          <div className="flex w-80 max-w-full flex-col gap-1.5">
            <h2 className="xiv-title">{title}</h2>
            <Separator decorative={decorative} hidden={hidden} />
            <p className={TEXT}>{location}</p>
          </div>
        ) : (
          <div className="flex h-6 items-center gap-3">
            <h2 className="xiv-title">{title}</h2>
            <Separator
              orientation="vertical"
              decorative={decorative}
              hidden={hidden}
            />
            <p className={TEXT}>{location}</p>
          </div>
        )
      }
      code={({ hidden, orientation, decorative, title, location }) => {
        const wrapper =
          orientation === "horizontal"
            ? "flex w-80 max-w-full flex-col gap-1.5"
            : "flex h-6 items-center gap-3"
        return `<div className="${wrapper}">\n  <h2 className="xiv-title">${jsxText(title)}</h2>\n  <Separator${attrs(
          { orientation, decorative, hidden },
          { orientation: "horizontal", decorative: false }
        )} />\n  <p className="${TEXT}">${jsxText(location)}</p>\n</div>`
      }}
    />
  )
}
