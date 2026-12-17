import type * as React from "react"
import { ShieldIcon, WandIcon } from "lucide-react"

import {
  PartyList,
  PartyListHp,
  PartyListJob,
  PartyListMember,
  PartyListMembers,
  PartyListMp,
  PartyListName,
  PartyListTitle,
} from "@/registry/allagan/ui/party-list"

/*
 * In the light party Kain Highwind is a Lv50 Dragoon. The guide draws his job
 * as a lance head pointing down: two prongs, a crossbar and a long V. Lucide
 * has no spear, so it's drawn here.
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
 * At Lv10 he is still a Lancer, before the job stone. A Lancer's mark is the
 * lance laid diagonally, its head at the lower right, as the Social window
 * draws his Lv17 self in table-demo.
 */
function LanceIcon(props: React.ComponentProps<"svg">) {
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
      <path d="M3 3l11 11M11.5 15.5l4-4" />
      <path d="M13.4 15.6l2.2-2.2L21 21z" fill="currentColor" />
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

export default function PartyListDemo() {
  return (
    <div className="flex flex-col gap-12">
      <PartyList aria-labelledby="party-list-demo-title">
        <PartyListTitle id="party-list-demo-title">Light Party</PartyListTitle>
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
      {/* The two-member party from the labelled Gridania HUD: the player, a
          Lv2 Conjurer, and the party leader, a Lv10 Lancer out of range. The
          crop draws both: the leader mark at Kain's icon corner (#f1f6f7 at
          x58, y238) and his bars dimmed to #9ba4ae against the player's
          #ffffff. */}
      <PartyList aria-labelledby="party-list-demo-pair">
        <PartyListTitle id="party-list-demo-pair">Party</PartyListTitle>
        <PartyListMembers>
          <PartyListMember number={1} role="healer" self>
            <PartyListJob icon={<WandIcon />} />
            <PartyListName level={2}>Square Enix</PartyListName>
            <PartyListHp value={84} max={84} />
            <PartyListMp value={10000} max={10000} />
          </PartyListMember>
          <PartyListMember number={2} role="dps" leader outOfRange>
            <PartyListJob icon={<LanceIcon />} />
            <PartyListName level={10}>Kain Highwind</PartyListName>
            <PartyListHp value={211} max={211} />
            <PartyListMp value={10000} max={10000} />
          </PartyListMember>
        </PartyListMembers>
      </PartyList>
    </div>
  )
}
