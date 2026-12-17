"use client"

import type * as React from "react"
import {
  AxeIcon,
  CrosshairIcon,
  FlameIcon,
  MusicIcon,
  ShieldIcon,
  SwordIcon,
  WandIcon,
  ZapIcon,
} from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
import {
  PartyList,
  PartyListHp,
  PartyListJob,
  PartyListMember,
  PartyListMembers,
  PartyListMp,
  PartyListName,
  PartyListTitle,
  type PartyRole,
} from "@/registry/allagan/ui/party-list"

type Member = {
  name: string
  role: PartyRole
  icon: React.ReactElement
  iconName: string
  hp: number
}

/*
 * The light party guide's four, then the rest of the full-party crop. HP
 * maxima are the light party's at Lv50; the others borrow theirs by role.
 */
const MEMBERS: Member[] = [
  {
    name: "Square Enix",
    role: "healer",
    icon: <WandIcon />,
    iconName: "WandIcon",
    hp: 2646,
  },
  {
    name: "Warrior Light",
    role: "tank",
    icon: <ShieldIcon />,
    iconName: "ShieldIcon",
    hp: 4099,
  },
  {
    name: "Kain Highwind",
    role: "dps",
    icon: <SwordIcon />,
    iconName: "SwordIcon",
    hp: 3032,
  },
  {
    name: "Vivi Ornitier",
    role: "dps",
    icon: <FlameIcon />,
    iconName: "FlameIcon",
    hp: 2646,
  },
  {
    name: "Clouden Lawliet",
    role: "tank",
    icon: <AxeIcon />,
    iconName: "AxeIcon",
    hp: 4099,
  },
  {
    name: "Deva Orphanim",
    role: "healer",
    icon: <ZapIcon />,
    iconName: "ZapIcon",
    hp: 2646,
  },
  {
    name: "Misa Sakura",
    role: "dps",
    icon: <MusicIcon />,
    iconName: "MusicIcon",
    hp: 3032,
  },
  {
    name: "Leo Firenze",
    role: "dps",
    icon: <CrosshairIcon />,
    iconName: "CrosshairIcon",
    hp: 3032,
  },
]

/* What the list calls a party of each size. */
function titleFor(size: number) {
  if (size === 1) return "Solo"
  if (size === 4) return "Light Party"
  if (size === 8) return "Full Party"
  return "Party"
}

export default function PartyListPlayground() {
  return (
    <Playground
      controls={{
        size: { type: "number", label: "Members", min: 1, max: 8, default: 4 },
        level: { type: "number", min: 1, max: 100, default: 50 },
        hp: { type: "number", label: "HP %", min: 0, max: 100, default: 100 },
        mp: { type: "number", label: "MP %", min: 0, max: 100, default: 100 },
        leader: { type: "boolean", label: "You lead", default: true },
        outOfRange: {
          type: "boolean",
          label: "Last member out of range",
          default: false,
        },
      }}
      stageClassName="min-h-[36rem]"
      render={({ size, level, hp, mp, leader, outOfRange }) => {
        const members = MEMBERS.slice(0, size)
        return (
          <PartyList aria-labelledby="party-list-playground-title">
            <PartyListTitle id="party-list-playground-title">
              {titleFor(size)}
            </PartyListTitle>
            <PartyListMembers>
              {members.map((member, index) => (
                <PartyListMember
                  key={member.name}
                  number={index + 1}
                  role={member.role}
                  self={index === 0}
                  leader={leader ? index === 0 : index === 1}
                  outOfRange={outOfRange && size > 1 && index === size - 1}
                >
                  <PartyListJob icon={member.icon} />
                  <PartyListName level={level}>{member.name}</PartyListName>
                  <PartyListHp
                    value={Math.round((member.hp * hp) / 100)}
                    max={member.hp}
                  />
                  <PartyListMp value={mp * 100} max={10000} />
                </PartyListMember>
              ))}
            </PartyListMembers>
          </PartyList>
        )
      }}
      code={({ size, level, hp, mp, leader, outOfRange }) => {
        const rows = MEMBERS.slice(0, size).map(
          (member) =>
            `  { name: ${JSON.stringify(member.name)}, role: ${JSON.stringify(member.role)}, icon: <${member.iconName} />, hp: ${Math.round((member.hp * hp) / 100)}, maxHp: ${member.hp} },`
        )
        const lead = leader ? "index === 0" : "index === 1"
        const away =
          outOfRange && size > 1
            ? `\n        outOfRange={index === ${size - 1}}`
            : ""
        return `const members = [
${rows.join("\n")}
]

<PartyList aria-labelledby="party-title">
  <PartyListTitle id="party-title">${titleFor(size)}</PartyListTitle>
  <PartyListMembers>
    {members.map((member, index) => (
      <PartyListMember
        key={member.name}
        number={index + 1}
        role={member.role}
        self={index === 0}
        leader={${lead}}${away}
      >
        <PartyListJob icon={member.icon} />
        <PartyListName${attrs({ level })}>{member.name}</PartyListName>
        <PartyListHp value={member.hp} max={member.maxHp} />
        <PartyListMp value={${mp * 100}} max={10000} />
      </PartyListMember>
    ))}
  </PartyListMembers>
</PartyList>`
      }}
    />
  )
}
