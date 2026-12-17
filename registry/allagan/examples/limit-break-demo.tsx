import {
  DiamondIcon,
  PersonStandingIcon,
  ShieldIcon,
  SparkleIcon,
  UmbrellaIcon,
  WandIcon,
} from "lucide-react"
import type * as React from "react"

import { type IconTone } from "@/registry/allagan/ui/icon-tile"
import { LimitBreak, LimitBreakLabel } from "@/registry/allagan/ui/limit-break"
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

/*
 * Kain Highwind is a Dragoon. The guide draws his job as a lance head
 * pointing down: two prongs, a crossbar and a long V. Lucide has no spear,
 * so it's drawn here.
 */
function SpearIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M9.5 3v5.5M14.5 3v5.5M6 8.5h12" />
      <path d="M7.5 8.5 12 21l4.5-12.5M12 12.5v4" />
    </svg>
  )
}

/*
 * Ryaze O'on's job, on the full-party crop: a blade standing straight up over
 * a round guard and a short wrapped hilt, a katana. Lucide's swords lie
 * diagonally, so it's drawn here.
 */
function KatanaIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 2c1 2.6 1 6.2.3 9.6" />
      <circle cx="12" cy="15.2" r="3.6" />
      <path d="M12 18.8V22.5" />
    </svg>
  )
}

/*
 * Black Mage, on both crops: a ring at the lower left trailing a flame up to
 * the upper right, a comet. Lucide's flame is a teardrop, so it's drawn here.
 */
function CometIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="8.5" cy="15.5" r="5.5" />
      <path d="M3.3 13.4C4 8.4 8 4.4 13.8 3c-1.2 1.4-1.8 2.8-1.9 4 2-1.9 4.8-3.2 8.6-3.4-1.7 1.3-2.6 2.7-2.9 4.1 1.2-.6 2.6-.9 4.2-.7-3.2 1.4-5.6 3.5-7.2 6.6" />
    </svg>
  )
}

/*
 * Warrior, on the full-party crop: a double-bit axe head, its two curved
 * bits back to back and its waist pinched top and bottom. Lucide's axe has
 * one bit.
 */
function DoubleAxeIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M3.5 7C6 4.5 8 9.8 12 9.8S18 4.5 20.5 7c2 2.5 2 7.5 0 10-2.5 2.5-4.5-2.8-8.5-2.8S6 19.5 3.5 17c-2-2.5-2-7.5 0-10Z" />
    </svg>
  )
}

/*
 * Bard, on the full-party crop: a harp, its top arm ending in a knob at the
 * right over three strings, and its pillar curving round the foot.
 */
function HarpIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M5.5 4.5h13c1 0 1.7.6 1.7 1.5" />
      <path d="M6.5 4.5v9.5a6.5 6.5 0 0 0 13 0v-1.5" />
      <path d="M10 8v9.5M13 8v10.5M16 8v9.5" strokeWidth={1.6} />
    </svg>
  )
}

/*
 * Machinist, on the full-party crop: a pistol laid diagonally, its barrel
 * two lines from the upper left, its trigger curl and grip at the lower
 * right.
 */
function PistolIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M7.5 3.5l11 10.5M5 7l9 8" />
      <path d="M14 15c-1.6.9-2.1 2.4-1.2 3.3.8.8 2.2.4 2.6-.8" />
      <path d="M18.5 14c-1.4 1.2-2 2.6-1.4 4l1.6 3 2.4-1.3-1.5-2.8" />
    </svg>
  )
}

const members = [
  {
    number: 1,
    name: "Square Enix",
    role: "healer",
    icon: <WandIcon />,
    hp: 2646,
  },
  {
    number: 2,
    name: "Warrior Light",
    role: "tank",
    icon: <ShieldIcon />,
    hp: 4099,
  },
  {
    number: 3,
    name: "Kain Highwind",
    role: "dps",
    icon: <SpearIcon />,
    hp: 3032,
  },
  {
    number: 4,
    name: "Vivi Ornitier",
    role: "dps",
    icon: <CometIcon />,
    hp: 2646,
  },
] as const

type FullPartyMember = {
  name: string
  role: PartyRole
  icon: React.ReactElement
  outOfRange?: boolean
  /* Buff art only: the reference doesn't name these effects. */
  buffs?: { tone: IconTone; icon: React.ReactElement }[]
}

/* The eight members of the full-party crop, every one at 0 HP and 0 MP. */
const fullParty: FullPartyMember[] = [
  { name: "Thamissa Lunaria", role: "dps", icon: <CometIcon /> },
  {
    name: "Cendi Mendi",
    role: "tank",
    icon: <ShieldIcon />,
    buffs: [{ tone: "light", icon: <PersonStandingIcon /> }],
  },
  {
    name: "Clouden Lawliet",
    role: "tank",
    icon: <DoubleAxeIcon />,
    buffs: [
      { tone: "heal", icon: <DiamondIcon /> },
      { tone: "fire", icon: <UmbrellaIcon /> },
    ],
  },
  {
    name: "Lordess Jenova",
    role: "healer",
    icon: <WandIcon />,
    outOfRange: true,
  },
  {
    name: "Deva Orphanim",
    role: "healer",
    icon: <WandIcon />,
    outOfRange: true,
    buffs: [{ tone: "heal", icon: <SparkleIcon /> }],
  },
  { name: "Misa Sakura", role: "dps", icon: <HarpIcon /> },
  { name: "Leo Firenze", role: "dps", icon: <PistolIcon /> },
  {
    name: "Ryaze O'on",
    role: "dps",
    icon: <KatanaIcon />,
    outOfRange: true,
  },
]

export default function LimitBreakDemo() {
  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-[2.0625rem]">
        <LimitBreak value={1} bars={1} className="-ml-5">
          <LimitBreakLabel>Limit Break</LimitBreakLabel>
        </LimitBreak>
        <PartyList aria-labelledby="limit-break-demo-party">
          <PartyListTitle id="limit-break-demo-party">
            Light Party
          </PartyListTitle>
          <PartyListMembers>
            {members.map((member) => (
              <PartyListMember
                key={member.number}
                number={member.number}
                role={member.role}
                self={member.number === 1}
                leader={member.number === 1}
              >
                <PartyListJob icon={member.icon} />
                <PartyListName level={50}>{member.name}</PartyListName>
                <PartyListHp value={member.hp} max={member.hp} />
                <PartyListMp value={10000} max={10000} />
              </PartyListMember>
            ))}
          </PartyListMembers>
        </PartyList>
      </div>
      {/* A full party's three bars over its list: the first bar full, the
          second half charged. Members 4, 5 and 8 are out of range. Member 2
          leads: the crop draws the blue-white leader mark on Cendi Mendi's
          icon corner (#a1c2cd at x63, y170). The buffs on rows 2, 3 and 5
          are unnamed in the crop, so they carry art only. */}
      <div className="flex flex-col gap-[2.0625rem]">
        <LimitBreak value={1.5} bars={3} className="-ml-5">
          <LimitBreakLabel>Limit Break</LimitBreakLabel>
        </LimitBreak>
        <PartyList aria-labelledby="limit-break-demo-full-party">
          <PartyListTitle id="limit-break-demo-full-party">
            Full Party
          </PartyListTitle>
          <PartyListMembers>
            {fullParty.map((member, index) => (
              <PartyListMember
                key={member.name}
                number={index + 1}
                role={member.role}
                self={index === 0}
                leader={index === 1}
                outOfRange={member.outOfRange}
              >
                <PartyListJob icon={member.icon} />
                <PartyListName level={100}>{member.name}</PartyListName>
                <PartyListHp value={0} marker />
                <PartyListMp value={0} />
                {member.buffs ? (
                  <PartyListStatus
                    role="img"
                    aria-label={`${member.buffs.length} status ${member.buffs.length === 1 ? "effect" : "effects"}`}
                  >
                    <StatusEffects>
                      {member.buffs.map((buff, buffIndex) => (
                        <StatusEffect key={buffIndex}>
                          <StatusEffectIcon tone={buff.tone} icon={buff.icon} />
                        </StatusEffect>
                      ))}
                    </StatusEffects>
                  </PartyListStatus>
                ) : null}
              </PartyListMember>
            ))}
          </PartyListMembers>
        </PartyList>
      </div>
    </div>
  )
}
