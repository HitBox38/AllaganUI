"use client"

import * as React from "react"
import {
  Expand,
  MessagesSquare,
  Plus,
  Shield,
  ShoppingBag,
  Sword,
  UserRound,
} from "lucide-react"
import { cn } from "cn"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/allagan/ui/select"
import { Slider, SliderValue } from "@/registry/allagan/ui/slider"
import { Switch } from "@/registry/allagan/ui/switch"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/allagan/ui/tabs"
import {
  Window,
  WindowClose,
  WindowFooter,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

type Option = { value: string; label: string }

const NAME_DISPLAY: Option[] = [
  { value: "full", label: "Full Name" },
  { value: "surname", label: "Surname Abbreviated" },
  { value: "forename", label: "Forename Abbreviated" },
  { value: "initials", label: "Initials" },
]
const ICON_MAXIMUM: Option[] = Array.from({ length: 11 }, (_, n) => ({
  value: String(n),
  label: String(n),
}))
type Role = "Tank" | "Healer" | "DPS"
const ROLE_ORDERS: Option[] = [
  ["Tank", "Healer", "DPS"],
  ["Tank", "DPS", "Healer"],
  ["Healer", "Tank", "DPS"],
  ["Healer", "DPS", "Tank"],
  ["DPS", "Tank", "Healer"],
  ["DPS", "Healer", "Tank"],
].map((order) => ({ value: order.join(" "), label: order.join(" ") }))
/* no reference: the closed pills read Standard; the game also offers Small and Large. */
const TEXT_SIZE: Option[] = [
  { value: "small", label: "Small" },
  { value: "standard", label: "Standard" },
  { value: "large", label: "Large" },
]
const CLOCK_TYPE: Option[] = [
  { value: "language", label: "Default to Language Setting" },
]

const DEFAULTS = {
  /* The rail rocker: mouse mode on. A draft like the rest, so Close without Apply reverts it. */
  mouseMode: true,
  partyList: true,
  nameDisplay: "full",
  hideSolo: true,
  statusMax: "5",
  statusTime: true,
  alliance1: true,
  alliance2: true,
  sortTank: "Tank Healer DPS",
  sortHealer: "Tank Healer DPS",
  sortDps: "Tank Healer DPS",
  sortOther: "Tank Healer DPS",
  flyingText: true,
  flyingSize: "standard",
  popupText: true,
  popupSize: "standard",
  parameterBars: true,
  expBar: true,
  inventoryGrid: true,
  dutyList: true,
  dutyCount: 5,
  hideInstanced: true,
  hideNonInstanced: false,
  timerDuties: true,
  timerDetails: true,
  minimap: true,
  gil: true,
  serverInfo: true,
  clockType: "language",
  eorzeaTime: false,
  localTime: false,
  serverTime: false,
}
type Settings = typeof DEFAULTS
type Flag = {
  [K in keyof Settings]: Settings[K] extends boolean ? K : never
}[keyof Settings]
/* The settings each page shows. Default restores only the page on screen. */
const PAGES: Record<string, { label: string; keys: (keyof Settings)[] }> = {
  general: { label: "General", keys: [] },
  hud: {
    label: "HUD",
    keys: [
      "flyingText",
      "flyingSize",
      "popupText",
      "popupSize",
      "parameterBars",
      "expBar",
      "inventoryGrid",
      "dutyList",
      "dutyCount",
      "hideInstanced",
      "hideNonInstanced",
      "timerDuties",
      "timerDetails",
      "minimap",
      "gil",
      "serverInfo",
      "clockType",
      "eorzeaTime",
      "localTime",
      "serverTime",
    ],
  },
  "party-list": {
    label: "Party List",
    keys: [
      "partyList",
      "nameDisplay",
      "hideSolo",
      "statusMax",
      "statusTime",
      "alliance1",
      "alliance2",
      "sortTank",
      "sortHealer",
      "sortDps",
      "sortOther",
    ],
  },
}
type Choice = {
  [K in keyof Settings]: Settings[K] extends string ? K : never
}[keyof Settings]

const SettingsContext = React.createContext<{
  settings: Settings
  set: <K extends keyof Settings>(key: K, value: Settings[K]) => void
  /* Posts a note outside the game composition. */
  notify: (note: string) => void
}>({ settings: DEFAULTS, set: () => {}, notify: () => {} })

function useSettings() {
  return React.useContext(SettingsContext)
}

/*
 * Party role art, drawn the game's way: a coloured square with a white emblem.
 * Other is a neutral stone-grey tile under a pale bust (#a29992 at the top,
 * #8b8586 through the middle, #685a4c at the foot, sampled), so it takes the
 * steel tile with that grey in place of steel's blue; its bust is filled
 * cream (#d4c9b3 sampled).
 */
const ROLE_ART: Record<
  Role | "Other",
  {
    tone: IconTone
    icon: React.ReactElement
    background?: string
    glyph?: string
  }
> = {
  Tank: { tone: "tank", icon: <Shield /> },
  Healer: { tone: "healer", icon: <Plus /> },
  DPS: { tone: "dps", icon: <Sword /> },
  Other: {
    tone: "steel",
    icon: <UserRound />,
    background: "linear-gradient(to bottom, #a8a09a, #8b8586 50%, #665c52)",
    glyph: "text-[#e0d6bf] [&>svg]:fill-current [&>svg]:stroke-[#5a5048]",
  },
}

function RoleIcon({
  role,
  className,
}: {
  role: Role | "Other"
  className?: string
}) {
  return (
    <IconTile
      aria-hidden="true"
      tone={ROLE_ART[role].tone}
      icon={ROLE_ART[role].icon}
      style={
        ROLE_ART[role].background
          ? { background: ROLE_ART[role].background }
          : undefined
      }
      className={cn(
        "size-3 shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgb(0_0_0/55%)] [&>svg]:size-[74%]",
        ROLE_ART[role].glyph,
        className
      )}
    />
  )
}

function RoleOrder({ order }: { order: string }) {
  return (
    <span className="flex flex-1 items-center gap-1">
      {order.split(" ").map((role) => (
        <span key={role} className="flex w-[4.5rem] items-center gap-1.5">
          <RoleIcon role={role as Role} />
          {role}
        </span>
      ))}
    </span>
  )
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="flex h-[1.4375rem] items-center pl-0.5 text-base text-xiv-label xiv-outline">
      {children}
    </h3>
  )
}

function Setting({
  name,
  indent = "pl-[23px]",
  disabled,
  children,
}: {
  name: Flag
  indent?: string
  disabled?: boolean
  children: React.ReactNode
}) {
  const { settings, set } = useSettings()
  return (
    <label
      className={cn(
        "flex h-[1.4375rem] w-fit items-center gap-[13px] pr-2 text-base xiv-outline has-data-disabled:text-xiv-text-dim",
        indent
      )}
    >
      <Checkbox
        checked={settings[name]}
        onCheckedChange={(checked) => set(name, checked === true)}
        disabled={disabled}
      />
      {children}
    </label>
  )
}

function Choose({
  name,
  label,
  items,
  indent = "pl-[43px]",
  render,
}: {
  name: Choice
  label: React.ReactNode
  items: Option[]
  indent?: string
  render?: (value: string) => React.ReactNode
}) {
  const { settings, set } = useSettings()
  const id = React.useId()
  return (
    <div
      className={cn(
        "flex h-[1.4375rem] items-center justify-between pr-2",
        indent
      )}
    >
      <span id={id} className="flex items-center gap-2 text-base xiv-outline">
        {label}
      </span>
      <Select
        items={items}
        value={settings[name]}
        onValueChange={(value) => set(name, String(value))}
      >
        <SelectTrigger className="w-[16.875rem]" aria-labelledby={id}>
          <SelectValue>
            {render ? (state) => render(String(state.value)) : undefined}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} label={item.label}>
              {render ? render(item.value) : item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function PartyListPanel() {
  const { notify } = useSettings()
  return (
    <>
      <Heading>Party List</Heading>
      <Setting name="partyList">Display party list.</Setting>
      <Choose
        name="nameDisplay"
        label="Name Display Settings"
        items={NAME_DISPLAY}
      />
      <Setting name="hideSolo" indent="pl-[44px]">
        Hide party list when solo.
      </Setting>
      <Choose
        name="statusMax"
        label="Status Effect Icon Display Maximum"
        items={ICON_MAXIMUM}
      />
      <Setting name="statusTime" indent="pl-[44px]">
        Display remaining time of status effects.
      </Setting>
      <div className="mt-1">
        <Heading>Alliance List</Heading>
      </div>
      <Setting name="alliance1">Display alliance list 1.</Setting>
      <Setting name="alliance2">Display alliance list 2.</Setting>
      <div className="mt-1">
        <Heading>Party List Sorting</Heading>
      </div>
      <p className="flex h-[1.4375rem] items-center pl-[22px] text-base xiv-outline">
        Define party list role order.
      </p>
      <div className="mt-1.5 flex flex-col gap-[3px]">
        {(
          [
            ["Tank", "sortTank"],
            ["Healer", "sortHealer"],
            ["DPS", "sortDps"],
            ["Other", "sortOther"],
          ] as const
        ).map(([role, name]) => (
          <Choose
            key={name}
            name={name}
            indent="pl-[22px]"
            label={
              <>
                <RoleIcon role={role} className="size-4" />
                {role}
              </>
            }
            items={ROLE_ORDERS}
            render={(order) => <RoleOrder order={order} />}
          />
        ))}
      </div>
      {/* Opens the job order window in game, which this demo doesn't recreate. */}
      <Button
        className="mt-2.5 ml-[21px] h-[1.375rem] w-[16.75rem] text-[0.8125rem]"
        size="sm"
        onClick={() =>
          notify("Opens Role Sort Settings. Not part of this example.")
        }
      >
        Role Sort Settings
      </Button>
    </>
  )
}

function HudPanel() {
  const { settings, set } = useSettings()
  return (
    <>
      <Heading>Character Information</Heading>
      <Setting name="flyingText">Display flying text.</Setting>
      <Choose
        name="flyingSize"
        label="Flying Text Size"
        items={TEXT_SIZE}
        indent="pl-[20px]"
      />
      <Setting name="popupText">Display pop-up text.</Setting>
      <Choose
        name="popupSize"
        label="Pop-up Text Size"
        items={TEXT_SIZE}
        indent="pl-[20px]"
      />
      <Setting name="parameterBars">Display parameter bars.</Setting>
      <Setting name="expBar">Display EXP bar.</Setting>
      <Setting name="inventoryGrid">Display inventory grid.</Setting>
      <Setting name="dutyList">Display duty list.</Setting>
      <div className="flex h-[1.875rem] items-center gap-3 pl-[42px]">
        <Slider
          aria-label="Number of Duties Displayed"
          min={1}
          max={10}
          value={settings.dutyCount}
          onValueChange={(value) =>
            set("dutyCount", Array.isArray(value) ? value[0] : value)
          }
          className="data-horizontal:w-[14.875rem]"
        >
          <SliderValue className="min-w-4" />
        </Slider>
        <span className="text-base text-xiv-text-dim xiv-outline">
          Number of Duties Displayed
        </span>
      </div>
      <Setting name="hideInstanced" indent="pl-[44px]">
        Hide duty list during instanced duty.
      </Setting>
      <Setting name="hideNonInstanced" indent="pl-[44px]">
        Hide duty list during non-instanced duty.
      </Setting>
      <Setting name="timerDuties" indent="pl-[44px]">
        Display registered duties in Timers.
      </Setting>
      <Setting name="timerDetails" indent="pl-[44px]">
        Display duty registration details in Timers.
      </Setting>
      <Setting name="minimap">Display minimap.</Setting>
      <Setting name="gil">Display gil.</Setting>
      <Setting name="serverInfo">Display server info.</Setting>
      <Choose
        name="clockType"
        label="Clock Type"
        items={CLOCK_TYPE}
        indent="pl-[42px]"
      />
      {/* The clocks are named without a period, as on screen: "Eorzea Time" at full label colour (#dbcfb5). */}
      <Setting name="eorzeaTime" indent="pl-[66px]">
        Eorzea Time
      </Setting>
      {/* no reference: from the game. The list is clipped after Eorzea Time; the server info clock also offers these two. */}
      <Setting name="localTime" indent="pl-[66px]">
        Local Time
      </Setting>
      <Setting name="serverTime" indent="pl-[66px]">
        Server Time
      </Setting>
    </>
  )
}

/*
 * The open category's art, after the reference: a deep red card (#8a5757)
 * in a pale gold edge, with gold bars, a dot, a block and a zigzag.
 */
function SettingsCardArt() {
  return (
    <svg viewBox="0 0 26 20" aria-hidden="true" fill="none">
      <rect
        x="0.9"
        y="0.9"
        width="24.2"
        height="18.2"
        rx="1.6"
        fill="#8a5656"
        stroke="#e4d394"
        strokeWidth="1.6"
      />
      <path
        d="M4 5h5.6M4 7.8h5.6M4 10.6h4"
        stroke="#f4d77e"
        strokeWidth="1.7"
      />
      <circle cx="20" cy="6.2" r="2.4" fill="#f6dc84" />
      <rect x="4" y="12.6" width="6" height="3.8" rx="0.4" fill="#f7e093" />
      <path
        d="M13.8 13.2l1.4 2.6 1.4-2.6 1.4 2.6 1.4-2.6 1.4 2.6"
        stroke="#f4d77e"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/* The category buttons under the mode switch; UI Settings is open. */
function RailTile({
  icon,
  selected,
  solid,
  tooltip,
}: {
  icon: React.ReactElement
  selected?: boolean
  /* Fill the art in gold with a dark edge, as the game draws closed shapes. */
  solid?: boolean
  /* The category's name, shown above the tile on a soft dark backing, as the open one shows it. */
  tooltip?: string
}) {
  const tile = (
    <IconTile
      icon={icon}
      tone="lacquer"
      style={{
        /*
         * The open category floods ivory over its red: a bright rim (#f8ecc4)
         * warming through cream to a rose wash around the card, as sampled.
         */
        background: selected
          ? "radial-gradient(ellipse 62% 58% at 50% 52%, #c4867a, #d7ad98 52%, #eedcb8 74%, #f8ecc4)"
          : "linear-gradient(to bottom, #c4524c, #a63634 22%, #902a29 70%, #7a2020)",
      }}
      className={cn(
        "size-[2.875rem] rounded-[6px] text-[#e8be5c] shadow-[0_0_0_1px_rgb(0_0_0/80%),inset_0_1px_0_rgb(255_190_170/45%),inset_0_0_0_1px_rgb(255_140_120/18%),0_2px_3px_rgb(0_0_0/60%)] [&>svg]:size-[70%] [&>svg]:[stroke-width:2.75] [&>svg]:[filter:drop-shadow(0_1px_0_rgb(60_10_5/90%))_drop-shadow(0_0_1px_rgb(60_10_5/80%))]",
        solid &&
          "[&>svg]:fill-[#e2b552] [&>svg]:stroke-[#5a2a0c] [&>svg]:[stroke-width:1.75]",
        /* A thin dark keyline outside the bright rim frames the tile on the pale themes; on Dark it sinks into the floor. */
        selected &&
          "shadow-[0_0_0_1.5px_#fff6ca,0_0_0_2.5px_rgb(232_220_170/80%),0_0_0_3.5px_rgb(70_46_24/60%),0_0_9px_4px_rgb(246_232_176/55%),inset_0_0_0_2px_#fff1c9,inset_0_0_4px_2px_rgb(255_248_210/70%)] [&>svg]:size-[86%] [&>svg]:[filter:drop-shadow(0_0_1px_rgb(120_60_40/45%))]"
      )}
    />
  )
  if (!tooltip) return tile
  return (
    <span className="relative">
      {tile}
      <span className="pointer-events-none absolute bottom-[calc(100%+0.625rem)] left-1/2 z-10 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(10_10_10/72%),rgb(10_10_10/50%)_65%,transparent)] px-3 py-px font-xiv-body text-base leading-tight whitespace-nowrap text-[#ececec] xiv-hud-outline">
        {tooltip}
      </span>
    </span>
  )
}

/* The gamepad half's art: a controller sunk into the key, its two sticks picked out. */
function GamepadArt() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-full">
      <path
        stroke="none"
        d="M6.6 6.2h2.2c1.2 0 1.9 1.4 3.2 1.4s2-1.4 3.2-1.4h2.2c2 0 3.2 1.3 3.8 3.3l1.2 5.6c.4 2.1-.6 3.5-2.1 3.5-1.1 0-1.9-.7-2.7-1.8l-.9-1.2c-.4-.5-.9-.7-1.5-.7H8.8c-.6 0-1.1.2-1.5.7l-.9 1.2c-.8 1.1-1.6 1.8-2.7 1.8-1.5 0-2.5-1.4-2.1-3.5l1.2-5.6c.6-2 1.8-3.3 3.8-3.3Z"
      />
      <circle
        cx="8.3"
        cy="12.7"
        r="1.75"
        className="fill-(--xiv-switch-detail)"
        strokeWidth="0.6"
      />
      <circle
        cx="15.7"
        cy="12.7"
        r="1.75"
        className="fill-(--xiv-switch-detail)"
        strokeWidth="0.6"
      />
    </svg>
  )
}

/* The mouse half's art: a tilted mouse trailing its cable to the top left. */
function MouseArt() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-full"
      strokeLinecap="round"
    >
      <path
        d="M4.5 2c.3 2.6 1.6 4.4 4.2 5.6"
        fill="none"
        strokeWidth="1.2"
        className="stroke-(--xiv-switch-ink)"
      />
      <g transform="rotate(-38 13.5 14)">
        <rect
          x="8.25"
          y="6.5"
          width="10.5"
          height="15"
          rx="5.25"
          strokeWidth="0.9"
          strokeOpacity="0.6"
        />
        <path d="M13.5 6.5v2.5M8.4 11.75h10.2" strokeWidth="1.4" />
        <rect
          x="12.6"
          y="9"
          width="1.8"
          height="3"
          rx="0.9"
          stroke="none"
          className="fill-(--xiv-switch-detail)"
        />
      </g>
    </svg>
  )
}

/* Stand-in for the hotbar category's chain of slots. */
function HotbarArt() {
  const cells = [
    [1, 8],
    [5, 6],
    [5, 11],
    [9, 9],
    [9, 14],
    [13, 12],
    [13, 17],
    [17, 15],
    [17, 10],
  ]
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      {cells.map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="4.2"
          height="4.2"
          rx="0.6"
          stroke="none"
        />
      ))}
    </svg>
  )
}

/*
 * At narrow widths the stage pans, and the browser scrolls a focused control
 * into view only when it is wholly hidden. Bring keyboard focus fully on
 * screen, inside the stage and the page.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (target instanceof HTMLElement && target.matches(":focus-visible")) {
    target.scrollIntoView({ block: "nearest", inline: "nearest" })
  }
}

export default function SwitchDemo() {
  const [open, setOpen] = React.useState(true)
  const [applied, setApplied] = React.useState<Settings>(DEFAULTS)
  const [settings, setSettings] = React.useState<Settings>(DEFAULTS)
  const [tab, setTab] = React.useState("party-list")
  /* Outside the game composition: what a control would do. */
  const [note, post, revision] = useStageNote()
  const closeButton = React.useRef<HTMLButtonElement>(null)
  const reopened = React.useRef(false)

  const context = React.useMemo(
    () => ({
      settings,
      set: <K extends keyof Settings>(key: K, value: Settings[K]) =>
        setSettings((current) => ({ ...current, [key]: value })),
      notify: post,
    }),
    [settings, post]
  )

  /* Reopening puts focus on the window's close button. */
  React.useEffect(() => {
    if (open && reopened.current) {
      reopened.current = false
      closeButton.current?.focus()
    }
  }, [open])

  function close() {
    setSettings(applied)
    post("")
    setOpen(false)
  }

  /* Default acts on the page on screen only, as a footer control should. */
  function restoreDefaults() {
    const page = PAGES[tab]
    if (!page.keys.length) {
      post(
        `The ${page.label} page isn't in this example, so it has nothing to restore.`
      )
      return
    }
    setSettings((current) => {
      const next = { ...current }
      for (const key of page.keys) {
        Object.assign(next, { [key]: DEFAULTS[key] })
      }
      return next
    })
    post(
      `The ${page.label} page is back to its defaults. Apply keeps them; Close discards them.`
    )
  }

  return (
    <div className="flex flex-col" onFocusCapture={revealFocus}>
      {open ? (
        <SettingsContext.Provider value={context}>
          <Window className="w-[43.5rem] shrink-0">
            <WindowHeader>
              <WindowTitle>Character Configuration</WindowTitle>
              <WindowClose ref={closeButton} onClick={close} />
            </WindowHeader>
            <div className="flex min-h-0">
              <div className="flex w-[3.875rem] shrink-0 flex-col items-center pt-4 pl-[3px]">
                <Switch
                  size="lg"
                  aria-label="Mouse mode"
                  checked={settings.mouseMode}
                  onCheckedChange={(checked) =>
                    setSettings((current) => ({
                      ...current,
                      mouseMode: checked,
                    }))
                  }
                  uncheckedIcon={<GamepadArt />}
                  checkedIcon={<MouseArt />}
                />
                <div aria-hidden="true" className="mt-7 flex flex-col gap-1">
                  <RailTile icon={<Expand />} />
                  <RailTile icon={<ShoppingBag />} />
                  <RailTile
                    icon={<SettingsCardArt />}
                    selected
                    tooltip="UI Settings"
                  />
                  <RailTile icon={<UserRound />} solid />
                  <RailTile icon={<HotbarArt />} />
                  <RailTile icon={<MessagesSquare />} solid />
                </div>
              </div>
              {/* The rail's divider is warm gold in every theme, unlike the neutral rules in other windows. */}
              <div
                aria-hidden="true"
                className="my-0.5 xiv-rule-vertical [--xiv-rule-dark:#433327] [--xiv-rule-light:#bd9665]"
              />
              <div className="flex min-w-0 flex-1 flex-col pt-[15px] pr-2.5 pl-2">
                <Tabs
                  value={tab}
                  onValueChange={(value) => {
                    /* A note belongs to the page that posted it. */
                    setTab(String(value))
                    post("")
                  }}
                  className="gap-0"
                >
                  <TabsList aria-label="UI Settings">
                    <TabsTrigger value="general">General</TabsTrigger>
                    <TabsTrigger value="hud">HUD</TabsTrigger>
                    <TabsTrigger value="party-list">Party List</TabsTrigger>
                  </TabsList>
                  {/* no reference: the General page isn't shown in any reference, and we aren't sure of its list, so it stays empty. */}
                  <TabsContent
                    value="general"
                    className="flex h-[26.875rem] flex-none flex-col pt-1.5"
                  >
                    {/* Nothing here takes focus, so the page takes it and says why it is empty. */}
                    <p className="pt-1 pl-0.5 text-[0.8125rem] text-xiv-label xiv-outline">
                      {"The General settings aren't in this example."}
                    </p>
                  </TabsContent>
                  <TabsContent
                    value="hud"
                    className="flex h-[26.875rem] flex-none xiv-scrollbar flex-col overflow-y-auto pt-1.5"
                  >
                    <HudPanel />
                  </TabsContent>
                  <TabsContent
                    value="party-list"
                    className="flex h-[26.875rem] flex-none flex-col pt-1.5"
                  >
                    <PartyListPanel />
                  </TabsContent>
                </Tabs>
                <div aria-hidden="true" className="xiv-rule" />
                <WindowFooter className="justify-between px-0.5 pt-2.5 pb-[11px]">
                  <Button className="w-[7.8125rem]" onClick={restoreDefaults}>
                    Default
                  </Button>
                  <div className="flex gap-1.5">
                    {/* Drawn available, as in the reference; with nothing changed it applies nothing. */}
                    <Button
                      className="w-32"
                      onClick={() => {
                        setApplied(settings)
                        post(
                          "Applied. Close now keeps these settings; nothing else in this example reads them."
                        )
                      }}
                    >
                      Apply
                    </Button>
                    <Button className="w-[7.8125rem]" onClick={close}>
                      Close
                    </Button>
                  </div>
                </WindowFooter>
              </div>
            </div>
          </Window>
        </SettingsContext.Provider>
      ) : (
        /* Mounts only after the window closes, so focus lands here rather than on the page. */
        <Button
          autoFocus
          className="self-center"
          onClick={() => {
            reopened.current = true
            setOpen(true)
          }}
        >
          Character Configuration
        </Button>
      )}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
