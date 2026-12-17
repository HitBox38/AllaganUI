"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  ENMITY_RANKS,
  EnemyList,
  EnemyListCast,
  EnemyListEnmity,
  EnemyListHp,
  EnemyListItem,
  EnemyListName,
  type EnmityRank,
} from "@/registry/allagan/ui/enemy-list"

const RANKS = Object.entries(ENMITY_RANKS).map(([value, { label }]) => ({
  value,
  label: `${value} · ${label}`,
}))

/* Enemies are lettered in the order you engaged them. */
const letter = (index: number) => String.fromCharCode(65 + index)

export default function EnemyListPlayground() {
  return (
    <Playground
      controls={{
        name: { type: "text", default: "Staff of Eldering" },
        count: { type: "number", label: "Enemies", min: 1, max: 8, default: 3 },
        hp: { type: "number", label: "HP %", min: 0, max: 100, default: 100 },
        rank: { type: "select", label: "Enmity", options: RANKS, default: "4" },
        targeted: { type: "boolean", label: "Target the first", default: true },
        casting: {
          type: "boolean",
          label: "Casting Searing Chain",
          default: true,
        },
      }}
      render={({ name, count, hp, rank, targeted, casting }) => (
        <EnemyList aria-label="Enemy list">
          {Array.from({ length: count }, (_, index) => (
            <EnemyListItem
              key={index}
              rank={Number(rank) as EnmityRank}
              targeted={targeted && index === 0}
            >
              <EnemyListEnmity />
              <EnemyListName marker={letter(index)}>{name}</EnemyListName>
              <EnemyListHp
                value={hp}
                aria-label={`${name} ${letter(index)} HP`}
              />
              {casting ? (
                <EnemyListCast value={66}>Searing Chain</EnemyListCast>
              ) : null}
            </EnemyListItem>
          ))}
        </EnemyList>
      )}
      code={({ name, count, hp, rank, targeted, casting }) => {
        const letters = Array.from({ length: count }, (_, index) =>
          JSON.stringify(letter(index))
        ).join(", ")
        const props = attrs({ rank: Number(rank) }, { rank: 4 })
        return `<EnemyList aria-label="Enemy list">\n  {[${letters}].map((marker${
          targeted ? ", index" : ""
        }) => (\n    <EnemyListItem key={marker}${props}${
          targeted ? " targeted={index === 0}" : ""
        }>\n      <EnemyListEnmity />\n      <EnemyListName marker={marker}>${name}</EnemyListName>\n      <EnemyListHp value={${hp}} aria-label={\`${name} \${marker} HP\`} />${
          casting
            ? "\n      <EnemyListCast value={66}>Searing Chain</EnemyListCast>"
            : ""
        }\n    </EnemyListItem>\n  ))}\n</EnemyList>`
      }}
    />
  )
}
