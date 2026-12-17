"use client"

import { Fragment } from "react"

import { Playground } from "@/app/_components/playground"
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
      render={({ command, keys, group, wide }) => {
        const width = wide ? "w-40" : undefined
        return (
          <div className={ROW}>
            <span className={COMMAND}>{command}</span>
            {group ? (
              <KbdGroup>
                {keysOf(keys).map((key, index) => (
                  <Fragment key={index}>
                    {index > 0 ? <span>+</span> : null}
                    <Kbd className={width}>{key}</Kbd>
                  </Fragment>
                ))}
              </KbdGroup>
            ) : (
              <Kbd className={width}>{keys}</Kbd>
            )}
          </div>
        )
      }}
      code={({ command, keys, group, wide }) => {
        const kbd = (key: string) =>
          `<Kbd${wide ? ' className="w-40"' : ""}>${key}</Kbd>`
        const field = group
          ? `  <KbdGroup>\n${keysOf(keys)
              .map((key) => `    ${kbd(key)}`)
              .join("\n    <span>+</span>\n")}\n  </KbdGroup>`
          : `  ${kbd(keys)}`
        return `<div className="${ROW}">\n  <span className="${COMMAND}">${command}</span>\n${field}\n</div>`
      }}
    />
  )
}
