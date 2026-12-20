"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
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

/* Each enemy ranks you on its own. The rank state drives the first; these are the rest. */
const OTHER_RANKS: EnmityRank[] = [2, 4, 3, 4, 1, 4, 2]
const rankOf = (index: number, first: string) =>
  index === 0 ? (Number(first) as EnmityRank) : OTHER_RANKS[index - 1]

export default function EnemyListPlayground() {
  return (
    <Playground
      states={{
        rank: {
          type: "select",
          of: "EnemyListItem",
          options: RANKS,
          default: "1",
          note: "Your place on the enemy's enmity table: it colors the gem, and the top one turns square. Each enemy has its own, and this is the first row's.",
        },
        targeted: {
          type: "boolean",
          of: "EnemyListItem",
          default: true,
          note: "Lights a plate behind your current target, here the first row.",
        },
        hp: {
          type: "number",
          prop: "value",
          of: "EnemyListHp",
          min: 0,
          max: 100,
          default: 100,
          note: "How full each HP bar is. A drop leaves a pale trail that drains away.",
        },
        cast: {
          type: "number",
          prop: "value",
          of: "EnemyListCast",
          min: 0,
          max: 100,
          default: 66,
          note: "How far each enemy's cast has got.",
        },
        hidden: hiddenState,
      }}
      controls={{
        name: { type: "text", default: "Staff of Eldering" },
        count: { type: "number", label: "Enemies", min: 1, max: 8, default: 3 },
        casting: {
          type: "boolean",
          label: "Casting Searing Chain",
          default: true,
        },
      }}
      render={({ rank, targeted, hp, cast, hidden, name, count, casting }) => (
        <EnemyList aria-label="Enemy list" hidden={hidden}>
          {Array.from({ length: count }, (_, index) => (
            <EnemyListItem
              key={index}
              rank={rankOf(index, rank)}
              targeted={targeted && index === 0}
            >
              <EnemyListEnmity />
              <EnemyListName marker={letter(index)}>{name}</EnemyListName>
              <EnemyListHp
                value={hp}
                aria-label={`${name} ${letter(index)} HP`}
              />
              {casting ? (
                <EnemyListCast value={cast}>Searing Chain</EnemyListCast>
              ) : null}
            </EnemyListItem>
          ))}
        </EnemyList>
      )}
      code={({ rank, targeted, hp, cast, hidden, name, count, casting }) => {
        const enemies = Array.from(
          { length: count },
          (_, index) =>
            `  { marker: "${letter(index)}", rank: ${rankOf(index, rank)} },`
        ).join("\n")
        return `const enemies: { marker: string; rank: EnmityRank }[] = [\n${enemies}\n]\n\n<EnemyList aria-label="Enemy list"${attrs({ hidden })}>\n  {enemies.map(({ marker, rank }${
          targeted ? ", index" : ""
        }) => (\n    <EnemyListItem key={marker} rank={rank}${
          targeted ? " targeted={index === 0}" : ""
        }>\n      <EnemyListEnmity />\n      <EnemyListName marker={marker}>${jsxText(name)}</EnemyListName>\n      <EnemyListHp value={${hp}} aria-label={\`${name.replace(/[\\`]|\$\{/g, "\\$&")} \${marker} HP\`} />${
          casting
            ? `\n      <EnemyListCast value={${cast}}>Searing Chain</EnemyListCast>`
            : ""
        }\n    </EnemyListItem>\n  ))}\n</EnemyList>`
      }}
    />
  )
}
