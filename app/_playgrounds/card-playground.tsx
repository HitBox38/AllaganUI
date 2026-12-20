"use client"

import { SnowflakeIcon } from "lucide-react"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/allagan/ui/card"
import {
  ICON_TONES,
  IconTile,
  type IconTone,
} from "@/registry/allagan/ui/icon-tile"

const TONES = Object.keys(ICON_TONES) as IconTone[]

export default function CardPlayground() {
  return (
    <Playground
      states={{
        locked: {
          type: "boolean",
          default: false,
          note: "Dims the icon, as for an action you haven't learned yet. With no icon, a padlock goes before the title.",
        },
        hidden: hiddenState,
      }}
      controls={{
        size: { type: "select", options: ["default", "sm"], default: "sm" },
        title: { type: "text", default: "Blizzard" },
        description: { type: "text", default: "Lv. 1 MP: 400" },
        icon: { type: "boolean", default: true },
        tone: {
          type: "select",
          label: "Icon tone",
          options: TONES,
          default: "ice",
        },
      }}
      render={({ locked, hidden, size, title, description, icon, tone }) => (
        <Card
          size={size}
          locked={locked}
          hidden={hidden}
          className={
            icon ? "w-60 flex-row items-center gap-[0.4375rem] pl-1" : "w-60"
          }
        >
          {icon ? (
            <span className="size-10 shrink-0 overflow-hidden rounded-[0.25rem] border border-black/80 shadow-[inset_0_1px_0_rgb(255_255_255/30%),0_1px_2px_rgb(0_0_0/60%)]">
              <IconTile
                tone={tone}
                icon={<SnowflakeIcon aria-hidden="true" />}
              />
            </span>
          ) : null}
          <CardHeader className={icon ? "px-0" : undefined}>
            <CardTitle>{title}</CardTitle>
            {description ? (
              <CardDescription>{description}</CardDescription>
            ) : null}
          </CardHeader>
        </Card>
      )}
      code={({ locked, hidden, size, title, description, icon, tone }) =>
        [
          `<Card${attrs({ size, locked, hidden }, { size: "default" })}${
            icon
              ? ' className="w-60 flex-row items-center gap-[0.4375rem] pl-1"'
              : ' className="w-60"'
          }>`,
          ...(icon
            ? [
                '  <span className="size-10 shrink-0 overflow-hidden rounded-[0.25rem] border border-black/80">',
                `    <IconTile${attrs({ tone }, { tone: "steel" })} icon={<SnowflakeIcon />} />`,
                "  </span>",
              ]
            : []),
          `  <CardHeader${icon ? ' className="px-0"' : ""}>`,
          `    <CardTitle>${jsxText(title)}</CardTitle>`,
          ...(description
            ? [`    <CardDescription>${jsxText(description)}</CardDescription>`]
            : []),
          "  </CardHeader>",
          "</Card>",
        ].join("\n")
      }
    />
  )
}
