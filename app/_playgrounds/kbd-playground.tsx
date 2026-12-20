"use client"

import { Fragment } from "react"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import { Kbd, KbdGroup } from "@/registry/allagan/ui/kbd"

const ROW = "flex items-center gap-4"
/* The outline stays on the command: text-shadow inherits, and would blur the key's dark type. */
const COMMAND = "text-base text-xiv-text-strong xiv-outline"

/* A combination split on "+" into one key field per key. */
const keysOf = (keys: string) =>
  keys
    .split("+")
    .map((key) => key.trim())
    .filter(Boolean)

export default function KbdPlayground() {
  return (
    <Playground
      framed
      states={{
        hidden: hiddenState,
      }}
      controls={{
        command: { type: "text", default: "Target Enemy Attacking You" },
        keys: { type: "text", default: "Shift+T" },
        group: {
          type: "boolean",
          label: "Split into a group",
          default: false,
        },
        wide: {
          type: "boolean",
          label: "Key Setting field",
          default: false,
        },
      }}
      render={({ hidden, command, keys, group, wide }) => {
        const width = wide ? "w-40" : undefined
        return (
          <div className={ROW}>
            <span className={COMMAND}>{command}</span>
            {group ? (
              <KbdGroup hidden={hidden}>
                {keysOf(keys).map((key, index) => (
                  <Fragment key={index}>
                    {index > 0 ? <span>+</span> : null}
                    <Kbd className={width}>{key}</Kbd>
                  </Fragment>
                ))}
              </KbdGroup>
            ) : (
              <Kbd hidden={hidden} className={width}>
                {keys}
              </Kbd>
            )}
          </div>
        )
      }}
      code={({ hidden, command, keys, group, wide }) => {
        const kbd = (key: string, props = "") =>
          `<Kbd${props}${wide ? ' className="w-40"' : ""}>${jsxText(key)}</Kbd>`
        const field = group
          ? `  <KbdGroup${attrs({ hidden })}>\n${keysOf(keys)
              .map((key) => `    ${kbd(key)}`)
              .join("\n    <span>+</span>\n")}\n  </KbdGroup>`
          : `  ${kbd(keys, attrs({ hidden }))}`
        return `<div className="${ROW}">\n  <span className="${COMMAND}">${jsxText(command)}</span>\n${field}\n</div>`
      }}
    />
  )
}
