"use client"

import type * as React from "react"
import {
  AxeIcon,
  CrosshairIcon,
  FlameIcon,
  MusicIcon,
  ShieldIcon,
  SparklesIcon,
  SwordIcon,
  WandIcon,
  ZapIcon,
} from "lucide-react"

import { Playground, attrs, hiddenState } from "@/app/_components/playground"
import {
  PartyList,
  PartyListHp,
  PartyListJob,
  PartyListMember,
  PartyListMembers,
  PartyListMp,
  PartyListName,
  PartyListStatus,
  PartyListTitle,
  type PartyRole,
} from "@/registry/allagan/ui/party-list"
import {
  StatusEffect,
  StatusEffectIcon,
  StatusEffects,
} from "@/registry/allagan/ui/status-effects"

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
      states={{
        hp: {
          type: "number",
          prop: "value",
          of: "PartyListHp",
          min: 0,
          max: 100,
          default: 100,
          note: "Each member's HP, set here as a percentage of max. A hit leaves a pale trail that drains away.",
        },
        mp: {
          type: "number",
          prop: "value",
          of: "PartyListMp",
          min: 0,
          max: 100,
          default: 100,
          note: "The same for MP.",
        },
        self: {
          type: "boolean",
          of: "PartyListMember",
          default: true,
          note: "Turns the number box gold on your own row, here the first.",
        },
        leader: {
          type: "boolean",
          of: "PartyListMember",
          default: true,
          note: "Draws the leader's mark on a member's job icon: yours, or the second member's when this is off.",
        },
        outOfRange: {
          type: "boolean",
          of: "PartyListMember",
          default: false,
          note: "Dims a member who is too far away or in another zone, here the last one.",
        },
        hidden: hiddenState,
      }}
      controls={{
        size: { type: "number", label: "Members", min: 1, max: 8, default: 4 },
        level: { type: "number", min: 1, max: 100, default: 50 },
        effects: { type: "boolean", label: "Status effects", default: false },
      }}
      stageClassName="min-h-[36rem]"
      render={({
        hp,
        mp,
        self,
        leader,
        outOfRange,
        hidden,
        size,
        level,
        effects,
      }) => {
        const members = MEMBERS.slice(0, size)
        return (
          <PartyList
            aria-labelledby="party-list-playground-title"
            hidden={hidden}
          >
            <PartyListTitle id="party-list-playground-title">
              {titleFor(size)}
            </PartyListTitle>
            <PartyListMembers>
              {members.map((member, index) => (
                <PartyListMember
                  key={member.name}
                  number={index + 1}
                  role={member.role}
                  self={self && index === 0}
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
                  {effects ? (
                    <PartyListStatus>
                      <StatusEffects aria-label="Status effects">
                        <StatusEffect aria-label="Protect">
                          <StatusEffectIcon icon={<ShieldIcon />} />
                        </StatusEffect>
                        <StatusEffect aria-label="Regen">
                          <StatusEffectIcon icon={<SparklesIcon />} />
                        </StatusEffect>
                      </StatusEffects>
                    </PartyListStatus>
                  ) : null}
                </PartyListMember>
              ))}
            </PartyListMembers>
          </PartyList>
        )
      }}
      code={({
        hp,
        mp,
        self,
        leader,
        outOfRange,
        hidden,
        size,
        level,
        effects,
      }) => {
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
] as const

<PartyList aria-labelledby="party-title"${attrs({ hidden })}>
  <PartyListTitle id="party-title">${titleFor(size)}</PartyListTitle>
  <PartyListMembers>
    {members.map((member, index) => (
      <PartyListMember
        key={member.name}
        number={index + 1}
        role={member.role}${self ? "\n        self={index === 0}" : ""}
        leader={${lead}}${away}
      >
        <PartyListJob icon={member.icon} />
        <PartyListName${attrs({ level })}>{member.name}</PartyListName>
        <PartyListHp value={member.hp} max={member.maxHp} />
        <PartyListMp value={${mp * 100}} max={10000} />${
          effects
            ? `
        <PartyListStatus>
          <StatusEffects aria-label="Status effects">
            <StatusEffect aria-label="Protect">
              <StatusEffectIcon icon={<ShieldIcon />} />
            </StatusEffect>
            <StatusEffect aria-label="Regen">
              <StatusEffectIcon icon={<SparklesIcon />} />
            </StatusEffect>
          </StatusEffects>
        </PartyListStatus>`
            : ""
        }
      </PartyListMember>
    ))}
  </PartyListMembers>
</PartyList>`
      }}
    />
  )
}
