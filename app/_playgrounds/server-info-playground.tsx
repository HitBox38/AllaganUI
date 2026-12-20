"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import {
  ServerInfo,
  ServerInfoClock,
  ServerInfoConnection,
  ServerInfoMail,
  ServerInfoWorld,
} from "@/registry/allagan/ui/server-info"

const CLOCKS = [
  { value: "LT", label: "LT (Local time)" },
  { value: "ST", label: "ST (Server time)" },
  { value: "ET", label: "ET (Eorzea time)" },
] as const

export default function ServerInfoPlayground() {
  return (
    <Playground
      states={{
        count: {
          type: "number",
          of: "ServerInfoMail",
          min: 0,
          max: 20,
          default: 1,
          note: "The unread letters beside the envelope.",
        },
        strength: {
          type: "number",
          of: "ServerInfoConnection",
          min: 0,
          max: 3,
          default: 3,
          note: "How many bars of the connection fan are lit. At 0 they are all dark.",
        },
        hidden: hiddenState,
      }}
      controls={{
        world: { type: "text", label: "Home world", default: "Balmung" },
        kind: {
          type: "select",
          label: "Clock",
          options: CLOCKS,
          default: "LT",
        },
        time: { type: "text", default: "9:46 p.m." },
      }}
      render={({ count, strength, hidden, world, kind, time }) => (
        <ServerInfo hidden={hidden}>
          {world ? <ServerInfoWorld>{world}</ServerInfoWorld> : null}
          <ServerInfoMail count={count} />
          <ServerInfoConnection strength={strength as 0 | 1 | 2 | 3} />
          <ServerInfoClock kind={kind}>{time}</ServerInfoClock>
        </ServerInfo>
      )}
      code={({ count, strength, hidden, world, kind, time }) =>
        `<ServerInfo${attrs({ hidden })}>${
          world
            ? `\n  <ServerInfoWorld>${jsxText(world)}</ServerInfoWorld>`
            : ""
        }\n  <ServerInfoMail count={${count}} />\n  <ServerInfoConnection${attrs(
          { strength },
          { strength: 3 }
        )} />\n  <ServerInfoClock${attrs(
          { kind },
          { kind: "LT" }
        )}>${jsxText(time)}</ServerInfoClock>\n</ServerInfo>`
      }
    />
  )
}
