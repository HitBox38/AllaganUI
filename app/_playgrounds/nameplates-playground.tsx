"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  NAMEPLATE_KINDS,
  Nameplate,
  NameplateHealth,
  NameplateIcon,
  NameplateLevel,
  NameplateMarker,
  NameplateName,
  NameplateRow,
  NameplateTitle,
  type NameplateKind,
} from "@/registry/allagan/ui/nameplates"

const KINDS = Object.keys(NAMEPLATE_KINDS) as NameplateKind[]
const ICONS = ["none", "enemy", "sprout"] as const
const MARKERS = ["none", "A", "B", "C"] as const

export default function NameplatesPlayground() {
  return (
    <Playground
      controls={{
        kind: { type: "select", options: KINDS, default: "engaged" },
        name: { type: "text", default: "Lost Lamb" },
        level: {
          type: "number",
          label: "Level (0 hides it)",
          min: 0,
          max: 100,
          default: 3,
        },
        icon: { type: "select", options: ICONS, default: "enemy" },
        marker: {
          type: "select",
          label: "Target marker",
          options: MARKERS,
          default: "A",
        },
        title: { type: "text", default: "" },
        hp: {
          type: "number",
          label: "HP % (engaged)",
          min: 0,
          max: 100,
          default: 72,
        },
      }}
      render={({ kind, name, level, icon, marker, title, hp }) => (
        <Nameplate kind={kind}>
          <NameplateTitle>{title}</NameplateTitle>
          <NameplateRow>
            {icon === "none" ? null : <NameplateIcon icon={icon} />}
            <NameplateLevel>{level || null}</NameplateLevel>
            <NameplateName>{name}</NameplateName>
            <NameplateMarker>
              {marker === "none" ? null : marker}
            </NameplateMarker>
          </NameplateRow>
          {kind === "engaged" ? (
            <NameplateHealth value={hp} aria-label={`${name} HP`} />
          ) : null}
        </Nameplate>
      )}
      code={({ kind, name, level, icon, marker, title, hp }) => {
        const lines = [
          title ? `  <NameplateTitle>${title}</NameplateTitle>` : null,
          "  <NameplateRow>",
          icon === "none"
            ? null
            : `    <NameplateIcon${attrs({ icon }, { icon: "enemy" })} />`,
          level ? `    <NameplateLevel>${level}</NameplateLevel>` : null,
          `    <NameplateName>${name}</NameplateName>`,
          marker === "none"
            ? null
            : `    <NameplateMarker>${marker}</NameplateMarker>`,
          "  </NameplateRow>",
          kind === "engaged"
            ? `  <NameplateHealth${attrs({ value: hp, "aria-label": `${name} HP` })} />`
            : null,
        ].filter(Boolean)
        return `<Nameplate${attrs({ kind }, { kind: "enemy" })}>\n${lines.join("\n")}\n</Nameplate>`
      }}
    />
  )
}
