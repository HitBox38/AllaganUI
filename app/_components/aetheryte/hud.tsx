"use client"

import * as React from "react"
import Link from "next/link"
import {
  DropletsIcon,
  FlameIcon,
  GlobeIcon,
  OrbitIcon,
  ShieldIcon,
  SnowflakeIcon,
  SparkleIcon,
  TimerIcon,
  WandIcon,
  ZapIcon,
} from "lucide-react"
import { cn } from "cn"

import {
  ACTIONS,
  DUMMY_HP,
  GCD_MS,
  MAX_MP,
  clearFly,
  performAction,
  useCombat,
  type ActionId,
  type Fly,
  type LogLine,
} from "@/app/_components/aetheryte/combat"
import { useTour } from "@/app/_components/aetheryte/tour"
import {
  Banner,
  BannerEmblem,
  BannerRule,
  BannerTitle,
} from "@/registry/allagan/ui/banners"
import {
  CastBar,
  CastBarName,
  CastBarTime,
} from "@/registry/allagan/ui/cast-bar"
import {
  ChatLog,
  ChatLogBar,
  ChatLogMessage,
  ChatLogPanel,
  ChatLogTab,
  ChatLogTabs,
} from "@/registry/allagan/ui/chat-log"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/registry/allagan/ui/dropdown-menu"
import {
  DutyList,
  DutyListObjective,
  DutyListQuest,
  DutyListTitle,
} from "@/registry/allagan/ui/duty-list"
import {
  Flytext,
  FlytextDamageType,
  FlytextIcon,
  FlytextLabel,
  FlytextUnit,
  FlytextValue,
} from "@/registry/allagan/ui/flytext"
import {
  Hotbar,
  HotbarCycle,
  HotbarLock,
  HotbarSlot,
  HotbarSlots,
} from "@/registry/allagan/ui/hotbar"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"
import { LimitBreak, LimitBreakLabel } from "@/registry/allagan/ui/limit-break"
import {
  MainMenu,
  MainMenuButton,
  MainMenuIcon,
  type MainMenuIconName,
} from "@/registry/allagan/ui/main-menu"
import {
  Minimap,
  MinimapControls,
  MinimapCoordinates,
  MinimapMap,
  MinimapMarker,
  MinimapPin,
  MinimapPlayer,
  MinimapTerrain,
  MinimapWeather,
  MinimapZoom,
  MinimapZoomIn,
  MinimapZoomOut,
} from "@/registry/allagan/ui/minimap"
import {
  Nameplate,
  NameplateHealth,
  NameplateIcon,
  NameplateLevel,
  NameplateMarker,
  NameplateName,
  NameplateRow,
} from "@/registry/allagan/ui/nameplates"
import {
  ParameterBar,
  ParameterBars,
  ParameterBarsExp,
  ParameterBarsTag,
} from "@/registry/allagan/ui/parameter-bars"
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
import {
  ServerInfo,
  ServerInfoClock,
  ServerInfoConnection,
} from "@/registry/allagan/ui/server-info"
import {
  TargetBar,
  TargetBarHeader,
  TargetBarHp,
  TargetBarMarker,
  TargetBarName,
  TargetBarPercent,
  TargetBarTarget,
} from "@/registry/allagan/ui/target-bar"

const worldLink =
  "rounded-sm underline decoration-current/50 decoration-1 underline-offset-4 outline-none hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1d99a] focus-visible:outline-solid"

/* ── The dummy ─────────────────────────────────────────────────────────── */

/* Offsets from the dummy's middle, in percent of its box, so a run of numbers spreads out. */
const LANES = [
  { left: "78%", top: "18%" },
  { left: "6%", top: "26%" },
  { left: "88%", top: "44%" },
  { left: "0%", top: "52%" },
  { left: "50%", top: "2%" },
  { left: "20%", top: "66%" },
]

function FlyingText({ fly }: { fly: Fly }) {
  return (
    <span
      className="absolute -translate-x-1/2 [zoom:0.62] max-md:[zoom:0.5]"
      style={LANES[fly.lane]}
    >
      <Flytext
        kind={fly.kind}
        animated="fly"
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) clearFly(fly.id)
        }}
      >
        {fly.kind === "damage-dealt" ? (
          <FlytextDamageType type="magical" />
        ) : null}
        {fly.kind === "buff" ? (
          <>
            <FlytextIcon shape="enhancement">
              <IconTile tone="light" icon={<TimerIcon />} />
            </FlytextIcon>
            <FlytextLabel>+ {fly.label}</FlytextLabel>
          </>
        ) : (
          <FlytextValue critical={fly.critical} directHit={fly.directHit}>
            {fly.amount}
          </FlytextValue>
        )}
        {fly.kind === "mp" ? <FlytextUnit>MP</FlytextUnit> : null}
        {fly.kind === "exp" ? <FlytextUnit>EXP</FlytextUnit> : null}
      </Flytext>
    </span>
  )
}

function StrikingDummy({ className }: { className?: string }) {
  const down = useCombat((combat) => combat.downAt !== null)
  const started = useCombat((combat) => combat.started)
  const share = useCombat((combat) => Math.ceil((combat.hp / DUMMY_HP) * 100))
  const fly = useCombat((combat) => combat.fly)

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-end",
        className
      )}
    >
      <Nameplate
        kind={started ? "engaged" : "enemy"}
        className={cn(
          "[zoom:0.8] transition-opacity duration-300",
          down && "opacity-0"
        )}
      >
        <NameplateRow>
          <NameplateIcon />
          <NameplateLevel>50</NameplateLevel>
          <NameplateName>Striking Dummy</NameplateName>
          {started ? <NameplateMarker>A</NameplateMarker> : null}
        </NameplateRow>
        <NameplateHealth
          value={share}
          aria-label="Striking Dummy HP"
          aria-hidden={!started || undefined}
          className={cn(!started && "invisible")}
        />
      </Nameplate>
      {/* Empty on purpose: the scene behind stands its dummy in this box. */}
      <div
        data-dummy-stage=""
        role="img"
        aria-label="3D Striking Dummy"
        className="relative mt-1 aspect-[100/103] min-h-0 w-auto max-w-[min(100%,32rem)] flex-1"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
        >
          {fly.map((item) => (
            <FlyingText key={item.id} fly={item} />
          ))}
        </div>
      </div>
    </div>
  )
}

function Target({ className }: { className?: string }) {
  const share = useCombat(
    (combat) => Math.ceil((combat.hp / DUMMY_HP) * 1000) / 10
  )
  return (
    <TargetBar aria-label="Target" className={className}>
      <TargetBarTarget className="max-w-[calc(100vw-3rem)]">
        <TargetBarHeader>
          <TargetBarPercent value={share} />
          <TargetBarMarker>A</TargetBarMarker>
          <TargetBarName>Striking Dummy</TargetBarName>
        </TargetBarHeader>
        <TargetBarHp value={share} />
      </TargetBarTarget>
    </TargetBar>
  )
}

/* ── The player ────────────────────────────────────────────────────────── */

type Slot = { id: ActionId; tone: IconTone; icon: React.ReactElement }

const SLOTS: (Slot | null)[] = [
  { id: "fire", tone: "fire", icon: <FlameIcon /> },
  { id: "blizzard", tone: "ice", icon: <SnowflakeIcon /> },
  { id: "thunder", tone: "lightning", icon: <ZapIcon /> },
  { id: "scathe", tone: "dark", icon: <SparkleIcon /> },
  { id: "flare", tone: "fire", icon: <OrbitIcon /> },
  { id: "swiftcast", tone: "light", icon: <TimerIcon /> },
  { id: "manafont", tone: "water", icon: <DropletsIcon /> },
  { id: "limit-break", tone: "gold", icon: <GlobeIcon /> },
  null,
  null,
  null,
  null,
]
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="]

/* Each slot's tooltip: the spell, then what it does to MP. */
function slotTitle(id: ActionId) {
  const { name, mp, restore } = ACTIONS[id]
  if (id === "limit-break") return `${name} (Limit Break): no MP cost`
  if (mp) return `${name}: ${mp.toLocaleString("en-US")} MP`
  if (restore) return `${name}: restores ${restore.toLocaleString("en-US")} MP`
  return `${name}: no MP cost`
}

function ActionButton({
  slot,
  keybind,
  ref,
}: {
  slot: Slot
  keybind: string
  ref: React.Ref<HTMLButtonElement>
}) {
  const { id, tone, icon } = slot
  const action = ACTIONS[id]
  const sweep = useCombat((combat) => {
    const ready = combat.readyAt[id] ?? 0
    const left =
      action.recast && ready > combat.now
        ? (ready - combat.now) / action.recast
        : action.gcd && combat.gcdEnd > combat.now
          ? (combat.gcdEnd - combat.now) / GCD_MS
          : 0
    return Math.ceil(left * 90) / 90
  })
  const recast = useCombat((combat) => {
    const left = (combat.readyAt[id] ?? 0) - combat.now
    return action.recast && left > 0 ? Math.ceil(left / 1000) : null
  })
  const unavailable = useCombat(
    (combat) =>
      (id === "limit-break" && combat.limit < 1) ||
      (action.mp ?? 0) > combat.mp ||
      (combat.downAt !== null && action.damage !== undefined)
  )
  const proc = useCombat(
    (combat) =>
      (id === "fire" && !combat.started) ||
      (id === "limit-break" && combat.limit >= 1) ||
      (id === "flare" && combat.swift)
  )
  return (
    <HotbarSlot
      ref={ref}
      keybind={keybind}
      aria-label={id === "limit-break" ? "Limit Break" : action.name}
      aria-description={slotTitle(id)}
      aria-keyshortcuts={keybind}
      title={slotTitle(id)}
      cost={action.mp}
      cooldown={sweep}
      recast={recast}
      proc={proc}
      unavailable={unavailable}
      className="max-md:size-14 max-md:[--slot-label:0.8125rem]"
      onClick={() => performAction(id)}
    >
      <IconTile tone={tone} icon={icon} />
    </HotbarSlot>
  )
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  )
}

/*
 * The number keys press the slots, so each press flashes its icon as a click does. They work only while
 * the bar is on screen, never while typing, and the padlock turns them off.
 */
function PlayerHotbar({ className }: { className?: string }) {
  const [locked, setLocked] = React.useState(false)
  const slots = React.useRef<(HTMLButtonElement | null)[]>([])
  const bar = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (locked) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isTyping(event.target)) return
      const slot = slots.current[KEYS.indexOf(event.key)]
      const box = bar.current?.getBoundingClientRect()
      if (!slot || !box || box.bottom < 0 || box.top > window.innerHeight)
        return
      event.preventDefault()
      slot.click()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [locked])

  return (
    <div ref={bar} className={className}>
      <Hotbar aria-label="Hotbar 1">
        <HotbarCycle className="max-md:hidden">1</HotbarCycle>
        <HotbarSlots
          aria-label="Actions"
          className="max-md:grid-cols-[repeat(4,max-content)] max-md:gap-2"
        >
          {SLOTS.map((slot, index) =>
            slot ? (
              <ActionButton
                key={slot.id}
                slot={slot}
                keybind={KEYS[index]}
                ref={(node) => {
                  slots.current[index] = node
                }}
              />
            ) : (
              <HotbarSlot
                key={KEYS[index]}
                keybind={KEYS[index]}
                aria-label={`Empty slot ${KEYS[index]}`}
                disabled
                className="max-md:hidden"
              />
            )
          )}
        </HotbarSlots>
        <HotbarLock
          aria-label="Turn off number keys"
          aria-description={
            locked ? "Number keys are off" : "Number keys are on"
          }
          title={locked ? "Number keys are off" : "Number keys are on"}
          pressed={locked}
          onPressedChange={setLocked}
          className="max-md:hidden"
        />
      </Hotbar>
    </div>
  )
}

const cue =
  "flex items-center gap-2 rounded-full border border-[#e6cc98]/35 bg-[#0a0e0c]/75 whitespace-nowrap text-[#f3efe4]"

/* How to start. It fades once the first action is used. */
function CombatPrompt({ className }: { className?: string }) {
  const started = useCombat((combat) => combat.started)
  return (
    <p
      aria-hidden={started || undefined}
      className={cn(
        cue,
        "pointer-events-none px-4 py-1 text-[1.0625rem] leading-6 transition-opacity duration-300 max-md:text-[0.9375rem]",
        started && "opacity-0",
        className
      )}
    >
      <span className="max-md:hidden">
        Press 1–8 or click a spell to strike the dummy
      </span>
      <span className="md:hidden">Tap a spell to strike the dummy</span>
    </p>
  )
}

/* What is running now: the next spell made instant, or Thunder still burning. */
function CombatCues({ className }: { className?: string }) {
  const swift = useCombat((combat) => combat.swift)
  const thunder = useCombat((combat) => combat.dot !== null)
  const chip = cn(
    cue,
    "py-0.5 pr-3 pl-2 text-[0.9375rem] leading-6 motion-safe:animate-[xiv-fade-in_200ms_ease-out]"
  )
  return (
    <div
      role="status"
      className={cn(
        "pointer-events-none flex flex-col items-end gap-1",
        className
      )}
    >
      {swift ? (
        <span className={chip}>
          <TimerIcon aria-hidden="true" className="size-4 text-[#f1d99a]" />
          Swiftcast
          <span className="max-md:hidden">: next spell is instant</span>
        </span>
      ) : null}
      {thunder ? (
        <span className={chip}>
          <ZapIcon aria-hidden="true" className="size-4 text-[#c9a8ff]" />
          Thunder active
        </span>
      ) : null}
    </div>
  )
}

function PlayerCast({ className }: { className?: string }) {
  const id = useCombat((combat) => combat.cast?.id)
  const share = useCombat((combat) =>
    combat.cast
      ? ((combat.now - combat.cast.start) / combat.cast.duration) * 100
      : 0
  )
  const left = id ? ((ACTIONS[id].cast ?? 0) * (1 - share / 100)) / 1000 : 0
  return (
    <CastBar
      variant="player"
      value={Math.min(100, share)}
      indicatorClassName="transition-none"
      aria-hidden={id ? undefined : true}
      className={cn(!id && "invisible", className)}
    >
      <CastBarName>{id ? ACTIONS[id].name : "Cast"}</CastBarName>
      <CastBarTime seconds={left} />
    </CastBar>
  )
}

function PlayerBars({ className }: { className?: string }) {
  const mp = useCombat((combat) => combat.mp)
  const exp = useCombat((combat) => combat.exp)
  return (
    <ParameterBars aria-label="Your parameters" className={className}>
      <ParameterBarsTag>ALL</ParameterBarsTag>
      <ParameterBar kind="hp" value={2646} max={2646} />
      <ParameterBar kind="mp" value={mp} max={MAX_MP} />
      <ParameterBarsExp job="BLM" level={50} value={exp} max={1940} rested />
    </ParameterBars>
  )
}

/* The comet a Black Mage's job icon trails. */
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

const PARTY = [
  { name: "Vivi Ornitier", role: "dps", icon: <CometIcon />, hp: 2646 },
  { name: "Warrior Light", role: "tank", icon: <ShieldIcon />, hp: 4099 },
  { name: "Square Enix", role: "healer", icon: <WandIcon />, hp: 2646 },
] as const

function Party({ className }: { className?: string }) {
  const mp = useCombat((combat) => combat.mp)
  const limit = useCombat((combat) => combat.limit)
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <LimitBreak value={limit} bars={1}>
        <LimitBreakLabel>Limit Break</LimitBreakLabel>
      </LimitBreak>
      <PartyList aria-label="Light Party">
        <PartyListTitle>Light Party</PartyListTitle>
        <PartyListMembers>
          {PARTY.map((member, index) => (
            <PartyListMember
              key={member.name}
              number={index + 1}
              role={member.role}
              self={index === 0}
              leader={index === 0}
            >
              <PartyListJob icon={member.icon} />
              <PartyListName level={50}>{member.name}</PartyListName>
              <PartyListHp value={member.hp} max={member.hp} />
              <PartyListMp value={index === 0 ? mp : MAX_MP} max={MAX_MP} />
            </PartyListMember>
          ))}
        </PartyListMembers>
      </PartyList>
    </div>
  )
}

/* ── The log ───────────────────────────────────────────────────────────── */

/* Default Log Window battle colours. */
const LOG_COLORS: Record<LogLine["tone"], string> = {
  action: "var(--xiv-say)",
  damage: "#efa9ab",
  effect: "#b4c7ee",
}

function LogMark({ mark }: { mark: "hit" | "status" }) {
  return mark === "hit" ? (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="mr-1 inline-block h-[0.85em]"
      fill="#8fb8f2"
    >
      <path d="M11.6.4 7.2 1.6 1.9 6.9.9 5.9 0 6.8l1.8 1.8L.2 10.2l1.6 1.6 1.6-1.6 1.8 1.8.9-.9-1-1 5.3-5.3z" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 10 10"
      aria-hidden="true"
      className="mr-1 inline-block h-[0.8em] fill-[#7fb3ea]"
    >
      <path d="M5 0 10 3.6V10H0V3.6zM3 5v3h4V5z" />
    </svg>
  )
}

function BattleLines() {
  const log = useCombat((combat) => combat.log)
  return log.map((line) => (
    <ChatLogMessage
      key={line.id}
      style={{ "--chat-color": LOG_COLORS[line.tone] } as React.CSSProperties}
    >
      {line.arrow ? (
        <svg
          viewBox="0 0 14 10"
          aria-hidden="true"
          className="mr-1.5 inline-block h-[0.55em] align-[0.05em]"
          fill={line.tone === "damage" ? "#d85a4c" : "#6f9be0"}
        >
          <path d="M0 3.4h7.6V0L14 5 7.6 10V6.6H0z" />
        </svg>
      ) : null}
      {line.parts.map((part, index) =>
        typeof part === "string" ? (
          part
        ) : (
          <LogMark key={index} mark={part.mark} />
        )
      )}
    </ChatLogMessage>
  ))
}

function Log({ className, count }: { className?: string; count: number }) {
  return (
    <ChatLog defaultValue="general" className={className}>
      <ChatLogPanel value="general">
        <ChatLogMessage channel="system">Welcome to AllaganUI.</ChatLogMessage>
        <ChatLogMessage channel="system">
          This screen is built from the registry: {count} components, eight
          themes.
        </ChatLogMessage>
        <ChatLogMessage channel="npc">
          Press 1 to 8, or click the hotbar, to fight the striking dummy.
        </ChatLogMessage>
        <BattleLines />
      </ChatLogPanel>
      <ChatLogPanel value="battle">
        <BattleLines />
      </ChatLogPanel>
      <ChatLogBar>
        <ChatLogTabs>
          <ChatLogTab value="general">General</ChatLogTab>
          <ChatLogTab value="battle">Battle</ChatLogTab>
        </ChatLogTabs>
      </ChatLogBar>
    </ChatLog>
  )
}

/* ── Top right: clocks, minimap, duty list ─────────────────────────────── */

/* An Eorzean day passes in 70 real minutes, so one of its minutes lasts 2 11/12 seconds. */
const EORZEA = 1440 / 70
const ET_MINUTE_MS = 60000 / EORZEA

function subscribeClock(listener: () => void) {
  const timer = window.setInterval(listener, ET_MINUTE_MS)
  return () => window.clearInterval(timer)
}

function clock(hours: number, minutes: number) {
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "a.m." : "p.m."}`
}

function Clocks({ className }: { className?: string }) {
  const eorzea = React.useSyncExternalStore(
    subscribeClock,
    () => Math.floor((Date.now() * EORZEA) / 60000) % 1440,
    () => null
  )
  const local = React.useSyncExternalStore(
    subscribeClock,
    () => {
      const now = new Date()
      return now.getHours() * 60 + now.getMinutes()
    },
    () => null
  )
  const ready = eorzea !== null && local !== null
  return (
    <ServerInfo className={cn(!ready && "invisible", className)}>
      <ServerInfoConnection />
      <ServerInfoClock kind="ET">
        {clock(Math.floor((eorzea ?? 0) / 60), (eorzea ?? 0) % 60)}
      </ServerInfoClock>
      <ServerInfoClock kind="LT">
        {clock(Math.floor((local ?? 0) / 60), (local ?? 0) % 60)}
      </ServerInfoClock>
    </ServerInfo>
  )
}

function Map({ className }: { className?: string }) {
  return (
    <Minimap className={className}>
      <MinimapMap description="Facing the striking dummy to the north.">
        <MinimapTerrain />
        <MinimapMarker x={50} y={34}>
          <MinimapPin tone="msq" />
        </MinimapMarker>
        <MinimapMarker x={50} y={50}>
          <MinimapPlayer heading={0} />
        </MinimapMarker>
      </MinimapMap>
      <MinimapControls>
        <MinimapWeather aria-label="Clear Skies" role="img" />
        <MinimapZoom>
          <MinimapZoomIn />
          <MinimapZoomOut />
        </MinimapZoom>
      </MinimapControls>
      <MinimapCoordinates x={12.6} y={13.2} />
    </Minimap>
  )
}

function Tour({ className }: { className?: string }) {
  const done = useTour()
  const finished = done.length === 3
  return (
    <DutyList className={className}>
      <DutyListQuest>
        <DutyListTitle kind={finished ? "report" : "msq"}>
          An Interface Reborn
        </DutyListTitle>
        {finished ? (
          <DutyListObjective>
            <Link href="/components" className={worldLink}>
              Browse the components.
            </Link>
          </DutyListObjective>
        ) : (
          <>
            <DutyListObjective complete={done.includes("defeat")}>
              Defeat the striking dummy.
            </DutyListObjective>
            <DutyListObjective complete={done.includes("theme")}>
              <a href="#themes" className={worldLink}>
                Choose an in-game theme.
              </a>
            </DutyListObjective>
            <DutyListObjective complete={done.includes("copy")}>
              <a href="#install" className={worldLink}>
                Copy an install command.
              </a>
            </DutyListObjective>
          </>
        )}
      </DutyListQuest>
    </DutyList>
  )
}

const BANNER_MS = 2600

/* Shown over the page wherever the last objective was completed. */
function QuestComplete() {
  const finished = useTour().length === 3
  const [phase, setPhase] = React.useState<"waiting" | "closing" | "gone">(
    "waiting"
  )
  React.useEffect(() => {
    if (!finished) return
    const timer = window.setTimeout(() => setPhase("closing"), BANNER_MS)
    return () => window.clearTimeout(timer)
  }, [finished])
  if (!finished || phase === "gone") return null
  return (
    <div
      data-ui=""
      className="pointer-events-none fixed inset-x-0 top-[26svh] z-50 flex justify-center"
    >
      <Banner
        variant="quest"
        open={phase === "waiting"}
        onOpenChangeComplete={() => setPhase("gone")}
        className="text-[1.375rem] sm:text-[2.75rem]"
      >
        <BannerEmblem />
        <BannerTitle>Quest Complete</BannerTitle>
        <BannerRule />
      </Banner>
    </div>
  )
}

/* ── Main menu: the game's seven menus, holding this site's pages ──────── */

type SiteMenu = {
  name: MainMenuIconName
  label: string
  items: { label: string; href: string }[]
}

function SiteMainMenu({
  menus,
  className,
}: {
  menus: SiteMenu[]
  className?: string
}) {
  return (
    <MainMenu className={className}>
      {menus.map((menu) => (
        <DropdownMenu key={menu.name}>
          <MainMenuButton aria-label={menu.label}>
            <MainMenuIcon name={menu.name} />
          </MainMenuButton>
          <DropdownMenuContent
            side="top"
            align="end"
            sideOffset={10}
            aria-label={menu.label}
            className="min-w-48"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>{menu.label}</DropdownMenuLabel>
              {menu.items.map((item) => (
                <DropdownMenuItem
                  key={item.href}
                  render={<Link href={item.href} />}
                  className="text-[0.9375rem] leading-6"
                >
                  {item.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
    </MainMenu>
  )
}

export {
  Clocks,
  CombatCues,
  CombatPrompt,
  Log,
  Map,
  Party,
  PlayerBars,
  PlayerCast,
  PlayerHotbar,
  QuestComplete,
  SiteMainMenu,
  StrikingDummy,
  Target,
  Tour,
  type SiteMenu,
}
