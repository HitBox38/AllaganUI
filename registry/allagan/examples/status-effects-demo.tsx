import {
  DropletIcon,
  FootprintsIcon,
  GlassesIcon,
  MicOffIcon,
  TornadoIcon,
  WandIcon,
  WeightIcon,
  ZapIcon,
} from "lucide-react"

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
} from "@/registry/allagan/ui/party-list"
import {
  StatusEffect,
  StatusEffectIcon,
  StatusEffects,
} from "@/registry/allagan/ui/status-effects"

const debuffs = [
  { name: "Heavy", icon: <WeightIcon />, dispellable: false },
  { name: "Bind", icon: <FootprintsIcon />, dispellable: false },
  { name: "Confused", icon: <TornadoIcon />, dispellable: false },
  { name: "Silence", icon: <MicOffIcon />, dispellable: true },
  { name: "Paralysis", icon: <ZapIcon />, dispellable: true },
  { name: "Blind", icon: <GlassesIcon />, dispellable: true },
  { name: "Poison", icon: <DropletIcon />, dispellable: true },
]

export default function StatusEffectsDemo() {
  return (
    <PartyList aria-labelledby="status-effects-demo-title">
      <PartyListTitle id="status-effects-demo-title">Solo</PartyListTitle>
      <PartyListMembers>
        <PartyListMember number={1} role="healer">
          <PartyListJob icon={<WandIcon />} />
          <PartyListName level={50}>Warrior Light</PartyListName>
          <PartyListHp value={4081} max={4099} marker />
          <PartyListMp value={10000} max={10000} />
          <PartyListStatus>
            <StatusEffects aria-label="Status effects">
              {debuffs.map((debuff) => (
                <StatusEffect
                  key={debuff.name}
                  kind="debuff"
                  dispellable={debuff.dispellable}
                  aria-label={debuff.name}
                >
                  <StatusEffectIcon icon={debuff.icon} />
                </StatusEffect>
              ))}
            </StatusEffects>
          </PartyListStatus>
        </PartyListMember>
      </PartyListMembers>
    </PartyList>
  )
}
