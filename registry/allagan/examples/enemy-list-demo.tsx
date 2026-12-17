import {
  EnemyList,
  EnemyListCast,
  EnemyListEnmity,
  EnemyListHp,
  EnemyListItem,
  EnemyListName,
} from "@/registry/allagan/ui/enemy-list"

const staves = ["M", "N", "O"]
const dummies = ["A", "B"]

export default function EnemyListDemo() {
  return (
    <div className="flex flex-col gap-10">
      <EnemyList aria-label="Enemy list">
        <EnemyListItem rank={4} targeted>
          <EnemyListEnmity />
          <EnemyListName marker="L">Scylla</EnemyListName>
          <EnemyListHp value={48.8} aria-label="Scylla HP" />
        </EnemyListItem>
        {staves.map((marker) => (
          <EnemyListItem key={marker} rank={4}>
            <EnemyListEnmity />
            <EnemyListName marker={marker}>Staff of Eldering</EnemyListName>
            <EnemyListHp
              value={100}
              aria-label={`Staff of Eldering ${marker} HP`}
            />
            <EnemyListCast value={66}>Searing Chain</EnemyListCast>
          </EnemyListItem>
        ))}
      </EnemyList>
      <EnemyList aria-label="Enemy list, holding enmity">
        {dummies.map((marker) => (
          <EnemyListItem key={marker} rank={1}>
            <EnemyListEnmity />
            <EnemyListName marker={marker}>Striking Dummy</EnemyListName>
            <EnemyListHp
              value={100}
              aria-label={`Striking Dummy ${marker} HP`}
            />
          </EnemyListItem>
        ))}
      </EnemyList>
    </div>
  )
}
