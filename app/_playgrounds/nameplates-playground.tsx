"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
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
      states={{
        kind: {
          type: "select",
          options: KINDS,
          default: "engaged",
          note: "Who the name belongs to and whether they are fighting: it sets the color of the name.",
        },
        value: {
          type: "number",
          of: "NameplateHealth",
          min: 0,
          max: 100,
          default: 72,
          note: "How much HP the bar shows. Only an engaged enemy has the bar here.",
        },
        hidden: hiddenState,
      }}
      controls={{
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
      }}
      render={({ kind, value, hidden, name, level, icon, marker, title }) => (
        <Nameplate kind={kind} hidden={hidden}>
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
            <NameplateHealth value={value} aria-label={`${name} HP`} />
          ) : null}
        </Nameplate>
      )}
      code={({ kind, value, hidden, name, level, icon, marker, title }) => {
        const lines = [
          title ? `  <NameplateTitle>${jsxText(title)}</NameplateTitle>` : null,
          "  <NameplateRow>",
          icon === "none"
            ? null
            : `    <NameplateIcon${attrs({ icon }, { icon: "enemy" })} />`,
          level ? `    <NameplateLevel>${level}</NameplateLevel>` : null,
          `    <NameplateName>${jsxText(name)}</NameplateName>`,
          marker === "none"
            ? null
            : `    <NameplateMarker>${marker}</NameplateMarker>`,
          "  </NameplateRow>",
          kind === "engaged"
            ? `  <NameplateHealth${attrs({ value, "aria-label": `${name} HP` })} />`
            : null,
        ].filter(Boolean)
        return `<Nameplate${attrs({ kind, hidden }, { kind: "enemy" })}>\n${lines.join("\n")}\n</Nameplate>`
      }}
    />
  )
}
