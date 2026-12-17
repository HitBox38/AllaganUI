"use client"

import { Playground, attrs } from "@/app/_components/playground"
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
      controls={{
        world: { type: "text", label: "Home world", default: "Balmung" },
        mail: {
          type: "number",
          label: "Unread mail",
          min: 0,
          max: 20,
          default: 1,
        },
        strength: {
          type: "number",
          label: "Connection",
          min: 0,
          max: 3,
          default: 3,
        },
        kind: {
          type: "select",
          label: "Clock",
          options: CLOCKS,
          default: "LT",
        },
        time: { type: "text", default: "9:46 p.m." },
      }}
      render={({ world, mail, strength, kind, time }) => (
        <ServerInfo>
          {world ? <ServerInfoWorld>{world}</ServerInfoWorld> : null}
          <ServerInfoMail count={mail} />
          <ServerInfoConnection strength={strength as 0 | 1 | 2 | 3} />
          <ServerInfoClock kind={kind}>{time}</ServerInfoClock>
        </ServerInfo>
      )}
      code={({ world, mail, strength, kind, time }) =>
        `<ServerInfo>${
          world ? `\n  <ServerInfoWorld>${world}</ServerInfoWorld>` : ""
        }\n  <ServerInfoMail count={${mail}} />\n  <ServerInfoConnection${attrs(
          { strength },
          { strength: 3 }
        )} />\n  <ServerInfoClock${attrs(
          { kind },
          { kind: "LT" }
        )}>${time}</ServerInfoClock>\n</ServerInfo>`
      }
    />
  )
}
