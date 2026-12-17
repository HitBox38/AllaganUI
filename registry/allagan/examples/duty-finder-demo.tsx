"use client"

import * as React from "react"
import {
  ArrowDownUpIcon,
  BookOpenIcon,
  ClubIcon,
  CoinsIcon,
  CrownIcon,
  QuestionMarkIcon,
  RefreshCwIcon,
  ScrollIcon,
  SearchIcon,
  SettingsIcon,
  ShieldIcon,
  SwordIcon,
  SwordsIcon,
  WavesIcon,
  ZapIcon,
} from "lucide-react"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import {
  DutyFinder,
  DutyFinderCategory,
  DutyFinderCategoryList,
  DutyFinderDetail,
  DutyFinderDetailBanner,
  DutyFinderDetailClose,
  DutyFinderDetailHeader,
  DutyFinderDetailHeading,
  DutyFinderDetailText,
  DutyFinderDuty,
  DutyFinderEmpty,
  DutyFinderFooter,
  DutyFinderGroup,
  DutyFinderGroupLabel,
  DutyFinderIconButton,
  DutyFinderList,
  DutyFinderPanel,
  DutyFinderProfile,
  DutyFinderReward,
  DutyFinderRewardItem,
  DutyFinderRoleBonus,
  DutyFinderSelection,
  DutyFinderSettings,
  DutyFinderStat,
  DutyFinderTab,
  DutyFinderTabs,
  DutyFinderTabsList,
} from "@/registry/allagan/ui/duty-finder"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/allagan/ui/tooltip"

const ROULETTES = [
  { value: "expert", name: "Expert", level: 100, count: 0, role: "tank" },
  {
    value: "high-level",
    name: "High-level Dungeons",
    level: 50,
    count: 1,
    role: "tank",
  },
  { value: "leveling", name: "Leveling", level: 16, count: 0, role: "tank" },
  { value: "trials", name: "Trials", level: 50, count: 0, role: "tank" },
  { value: "msq", name: "Main Scenario", level: 50, count: 0, role: "tank" },
  {
    value: "guildhests",
    name: "Guildhests",
    level: 10,
    count: 0,
    role: "tank",
  },
  {
    value: "alliance",
    name: "Alliance Raids",
    level: 50,
    count: 0,
    role: "healer",
  },
  {
    value: "normal-raids",
    name: "Normal Raids",
    level: 60,
    count: 0,
    role: "tank",
  },
] as const

const CATEGORIES = [
  {
    value: "roulette",
    label: "Duty Roulette",
    tone: "dark",
    icon: <QuestionMarkIcon />,
  },
  {
    value: "dungeons-1",
    label: "Dungeons",
    tone: "water",
    icon: <WavesIcon />,
    badge: 1,
  },
  {
    value: "dungeons-2",
    label: "Dungeons",
    tone: "water",
    icon: <WavesIcon />,
    badge: 2,
  },
  {
    value: "guildhests",
    label: "Guildhests",
    tone: "ice",
    icon: <ScrollIcon />,
  },
  {
    value: "trials-1",
    label: "Trials",
    tone: "dps",
    icon: <ZapIcon />,
    badge: 1,
  },
  {
    value: "trials-2",
    label: "Trials",
    tone: "dps",
    icon: <ZapIcon />,
    badge: 2,
  },
  {
    value: "raids-1",
    label: "Raids",
    tone: "gold",
    icon: <CrownIcon />,
    badge: 1,
  },
  {
    value: "raids-2",
    label: "Raids",
    tone: "gold",
    icon: <CrownIcon />,
    badge: 2,
  },
  { value: "pvp", label: "PvP", tone: "dps", icon: <SwordsIcon /> },
  {
    value: "gold-saucer",
    label: "Gold Saucer",
    tone: "wind",
    icon: <ClubIcon />,
  },
] as const

/* The bust struck on the coin, facing left: crown, back of the head, nape, shoulders, chest, chin, lips, nose and brow. */
const COIN_BUST =
  "M12.6 5.3c2.9-.3 5.6.8 7.2 3 1 1.5 1.2 3.4.6 5.1-.4 1.1-1.2 1.9-1.6 2.9-.3.8 0 1.6.7 2.2 1.4 1 3.1 1.6 4.4 2.6L22 23.6c-2.4 1.4-5.2 2-8 1.9-1.9-.1-3.7-.5-5.4-1.3l.7-1.6c1-.4 1.9-1 2.4-2-.5-.6-.6-1.4-.4-2.1-.6-.1-1.2-.5-1.3-1.1-.1-.5.2-.9.1-1.4-.4-.3-1-.4-1.2-1-.2-.5.2-1 .5-1.5.4-.6.3-1.4.4-2.1.3-2.2 2.2-4.1 4.5-4.3Z"
/* Its face edge, from the crown down the brow, nose, lips and chin to the throat: the lit ridge. */
const COIN_PROFILE =
  "M12.6 5.3c-2.3.2-4.2 2.1-4.5 4.3-.1.7 0 1.5-.4 2.1-.3.5-.7 1-.5 1.5.2.6.8.7 1.2 1 .1.5-.2.9-.1 1.4.1.6.7 1 1.3 1.1-.2.7-.1 1.5.4 2.1-.5 1-1.4 1.6-2.4 2"

/*
 * Stand-in gil: a gold coin with a dark rim, a raised inner ring and a filled bust struck in relief
 * inside it, lit from the top left: the bust a shade paler than the face, its back edge in shadow and
 * its profile a lit ridge, as in the reference (the face samples #8a7245 to #967c48). `glow` is the yellow halo
 * the reference draws round the first reward, the bonus.
 */
function Coin({ glow = false }: { glow?: boolean }) {
  const id = React.useId()
  return (
    <svg
      viewBox="0 0 28 28"
      aria-hidden="true"
      className={
        glow
          ? "drop-shadow-[0_0_3px_rgb(232_220_72/85%)]"
          : "drop-shadow-[0_1px_1px_rgb(0_0_0/55%)]"
      }
    >
      <defs>
        <radialGradient id={id} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#d6bb74" />
          <stop offset="0.5" stopColor="#a2854a" />
          <stop offset="1" stopColor="#6a5126" />
        </radialGradient>
        <linearGradient id={`${id}-bust`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c9ad6a" />
          <stop offset="1" stopColor="#8a6e3a" />
        </linearGradient>
        <clipPath id={`${id}-field`}>
          <circle cx="14" cy="14" r="10.3" />
        </clipPath>
      </defs>
      <circle cx="14" cy="14" r="13.3" fill="#2a1e0c" />
      <circle cx="14" cy="14" r="12.3" fill={`url(#${id})`} />
      {/* The struck bust, inside the ring: its shadow, the raised bust, then the lit ridge of its profile. */}
      <g clipPath={`url(#${id}-field)`}>
        <path d={COIN_BUST} fill="#5c451e" transform="translate(0.7 0.5)" />
        <path d={COIN_BUST} fill={`url(#${id}-bust)`} />
        <path
          d={COIN_PROFILE}
          fill="none"
          stroke="#f0dc9c"
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      {/* The raised ring: a lit edge outside, a shaded one inside. */}
      <circle
        cx="14"
        cy="14"
        r="11.3"
        fill="none"
        stroke="#ead48e"
        strokeWidth="0.8"
        opacity="0.7"
      />
      <circle
        cx="14"
        cy="14"
        r="10.3"
        fill="none"
        stroke="#5c451e"
        strokeWidth="0.9"
      />
    </svg>
  )
}

/*
 * Stand-in tomestone art, the half-dome stone the Currency demo draws: dome to the upper left, a
 * gold band along its straight edge, here in dark slate with the reward's coloured inlay and two
 * gold-ringed studs, as in the reference (cyan for the first, magenta for the second).
 */
function Tomestone({ color }: { color: string }) {
  const id = React.useId()
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="drop-shadow-[0_1px_1px_rgb(0_0_0/60%)]"
    >
      <defs>
        <radialGradient id={id} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#3a3f46" />
          <stop offset="0.6" stopColor="#1e2226" />
          <stop offset="1" stopColor="#101214" />
        </radialGradient>
      </defs>
      <path
        d="M12.5 44.5C5.4 37 3.2 25 8 15.6 12.8 6.4 25.6 2.6 35.4 6.4 41.6 8.8 45 14.4 45 20.6v2.2z"
        fill={`url(#${id})`}
        stroke="#0a0b0c"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M44.2 22.6 13.6 44"
        stroke="#3a2a10"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M44.2 22.6 13.6 44"
        stroke="#c9a45e"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <g fill="none" stroke={color} strokeWidth="3" strokeLinecap="round">
        <path d="M8.6 30.4C12.8 22.4 21 18 33.6 17.4" />
        <path d="M17 8.6C21.6 16.6 22.4 27.4 18.2 39.4" />
        <path d="M27.2 5.2C32.4 9.4 37.4 12.6 43.6 14.2" />
      </g>
      <circle
        cx="19.6"
        cy="23.6"
        r="3.4"
        fill="#1a1c1e"
        stroke="#b08a3e"
        strokeWidth="1.6"
      />
      <circle cx="19.6" cy="23.6" r="1.3" fill={color} />
      <circle
        cx="33.6"
        cy="13.4"
        r="3.4"
        fill="#1a1c1e"
        stroke="#b08a3e"
        strokeWidth="1.6"
      />
      <circle cx="33.6" cy="13.4" r="1.3" fill={color} />
    </svg>
  )
}

const DUTY_NAMES: Record<string, string> = {
  ...Object.fromEntries(ROULETTES.map((duty) => [duty.value, duty.name])),
  frontline: "Frontline",
}

/*
 * Stand-in art for the Expert banner, not the game's: a muted crag line behind a dark foreground
 * along the lower third, with a few cream rim lights, so the warm card reads as a scene.
 */
function ExpertArt() {
  return (
    <svg
      viewBox="0 0 372 115"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 size-full forced-colors:hidden"
    >
      <path
        d="M0 115L0 72L8 69L15 71L22 62L27 64L33 55L38 58L44 52L50 57L55 56L60 46L63 45L66 48L69 44L72 47L74 58L82 60L90 57L97 63L106 60L114 66L124 62L131 64L140 57L147 59L156 52L163 55L170 48L176 50L184 43L190 45L197 37L203 39L208 30L212 31L216 24L219 26L222 22L226 27L230 33L236 32L241 40L249 43L256 41L263 49L272 47L279 54L288 52L296 58L305 55L313 61L322 58L330 63L340 60L348 65L357 62L365 66L372 64L372 115Z"
        fill="#a64d28"
        opacity="0.92"
      />
      <path
        d="M0 115L0 80L6 76L12 70L17 72L22 68L28 74L36 79L46 83L58 86L70 84L82 88L96 87L108 90L122 88L136 91L150 89L164 92L178 90L192 87L206 89L220 86L234 88L248 84L260 85L272 81L284 82L296 78L306 79L316 74L324 75L331 69L337 71L343 66L350 70L357 73L364 72L372 75L372 115Z"
        fill="#502819"
        opacity="0.45"
      />
      <g fill="#fbe8c0">
        <path
          d="M176 50L184 43L190 45L197 37L203 39L208 30L212 31L216 24L219 26L222 22L219 26.8L216 25.2L212 32.7L208 32L203 41L197 38.7L190 46.2L184 43.8Z"
          opacity="0.6"
        />
        <path
          d="M44 52L50 57L55 56L60 46L63 45L66 48L69 44L66 48.8L63 46.4L60 47.8L55 57.4L50 57.8Z"
          opacity="0.5"
        />
        <path
          d="M124 62L131 64L140 57L147 59L156 52L163 55L170 48L163 55.6L156 53.1L147 60.4L140 58.1L131 64.6Z"
          opacity="0.35"
        />
        <path
          d="M0 80L6 76L12 70L17 72L22 68L17 73L12 71.6L6 77Z"
          opacity="0.4"
        />
        <path
          d="M306 79L316 74L324 75L331 69L337 71L343 66L337 71.8L331 70.4L324 76.4L316 74.8Z"
          opacity="0.35"
        />
      </g>
    </svg>
  )
}

/*
 * The badge beside the settings button: a gold swallowtail ribbon behind a blue pennant, drawn from the
 * reference at 22px. Icon art, so it keeps the game's colours in every theme.
 */
function PennantBadge(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" {...props}>
      <path
        d="M.5.9 5.2 3 11 1.2 8.8 6l-.4 4.4H3.2L2.8 5.6Z"
        fill="#fff3b4"
        stroke="#c4632a"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M8.4 4.4 19.4 10.1 11.7 13.5 11.1 19.2H8.6Z"
        fill="#a4f0ff"
        stroke="#3b8edb"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="11.4" cy="9.6" r="1" fill="#4b9be6" />
    </svg>
  )
}

/* An icon-only button, named by the floating white label the game shows on hover. */
function Labelled({
  label,
  children,
}: {
  label: string
  children: React.ReactElement
}) {
  return (
    <Tooltip type="label">
      <TooltipTrigger render={children} />
      <TooltipContent sideOffset={4}>{label}</TooltipContent>
    </Tooltip>
  )
}

/* Notes about what the game does outside this example, shown under the scene only after activation. */
const NOTES = {
  settings: "Opens Duty Finder Settings. Not part of this example.",
  /* Neither reference names the up-down button, and Duty Roulette's order is fixed. */
  arrows: "Not part of this example.",
  join: "Registers for the selected duties. Not part of this example.",
  joinNone: "Select at least one duty to join.",
  limit: "You can select up to five duties.",
  update:
    "Updates the Other Parties Recruiting count. Not part of this example.",
  help: "Opens the Duty Finder help. Not part of this example.",
}

/* The duty whose details the card shows; the reference has only Expert's. */
const DETAILED = "expert"

/*
 * On a stage that shows only part of the scene, a control reached with the keyboard is scrolled fully into
 * view, also when the stage has panned it half out of sight. A duty row wider than the stage shows its
 * leading edge, where its checkbox and name are.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (!event.currentTarget.contains(target)) return
  if (!target.matches(":focus-visible")) return
  const stage = target.closest<HTMLElement>("[data-slot=stage]")
  const wide = target.offsetWidth > (stage?.clientWidth ?? window.innerWidth)
  target.scrollIntoView({
    block: "nearest",
    inline: wide ? "start" : "nearest",
  })
}

export default function DutyFinderDemo() {
  const [open, setOpen] = React.useState(true)
  /*
   * The current row: the duty last ticked or unticked, as the game's cursor row. The card shows
   * its details, and only Expert has details here, so any other current row closes the card.
   * Closing the card leaves no current row.
   */
  const [current, setCurrent] = React.useState<string | null>(DETAILED)
  /* The Regular / High-end bar and the category row. The card belongs to Duty Roulette, so it shows only there. */
  const [type, setType] = React.useState("regular")
  const [category, setCategory] = React.useState("roulette")
  const detailOpen =
    type === "regular" && category === "roulette" && current === DETAILED
  const [selected, setSelected] = React.useState<string[]>([])
  const [note, post, revision] = useStageNote()
  /*
   * A validation note lasts while it is still true: "select at least one" until a duty is ticked, the
   * five-duty limit until one is unticked. The selection change that makes it untrue clears it.
   */
  const select = (value: string[]) => {
    if (
      (note === NOTES.joinNone && value.length > 0) ||
      (note === NOTES.limit && value.length < 5)
    )
      post("")
    setSelected(value)
  }
  const rootRef = React.useRef<HTMLDivElement>(null)
  const reopened = React.useRef(false)

  /* Reopening moves focus into the window, to its close button. */
  React.useEffect(() => {
    if (!open || !reopened.current) return
    reopened.current = false
    rootRef.current
      ?.querySelector<HTMLElement>(
        "[data-slot=duty-finder] [data-window-close]"
      )
      ?.focus()
  }, [open])

  if (!open) {
    /* Mounted only after a close, so closing hands focus to it. */
    return (
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          post("")
          setOpen(true)
          setType("regular")
          setCategory("roulette")
          setCurrent(DETAILED)
        }}
      >
        Duty Finder
      </Button>
    )
  }

  return (
    <div
      ref={rootRef}
      className="flex w-max shrink-0 flex-col"
      onFocusCapture={revealFocus}
    >
      <div className="flex items-start gap-1.5">
        <div className="flex w-[28.25rem] flex-col gap-1">
          <DutyFinderSettings>
            <Labelled label="Duty Finder Settings">
              <DutyFinderIconButton
                className="size-6 [&_svg]:size-4"
                onClick={() => post(NOTES.settings)}
              >
                <SettingsIcon />
              </DutyFinderIconButton>
            </Labelled>
            <PennantBadge className="size-[1.375rem] drop-shadow-[0_1px_1px_#000]" />
          </DutyFinderSettings>
          <DutyFinder
            onClose={() => {
              post("")
              setOpen(false)
            }}
          >
            <DutyFinderProfile
              level="100"
              itemLevel="726"
              job="Dark Knight"
              jobIcon={<SwordIcon />}
              role="Tank"
              roleIcon={
                <IconTile
                  tone="tank"
                  icon={<ShieldIcon />}
                  className="size-6 rounded-[0.2rem] shadow-[0_0_0_1px_#a9c1ff]"
                />
              }
            />
            <DutyFinderTabs
              value={type}
              onValueChange={(value) => {
                /* A note belongs to the view it was posted in. */
                post("")
                setType(String(value))
              }}
            >
              <DutyFinderTabsList aria-label="Duty type">
                <DutyFinderTab value="regular">
                  <SearchIcon aria-hidden="true" />
                  Regular Duty
                </DutyFinderTab>
                <DutyFinderTab value="high-end">
                  <SearchIcon aria-hidden="true" />
                  High-end Duty
                </DutyFinderTab>
              </DutyFinderTabsList>
              <DutyFinderPanel value="regular">
                <DutyFinderTabs
                  value={category}
                  onValueChange={(value) => {
                    post("")
                    setCategory(String(value))
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <DutyFinderCategoryList aria-label="Duty category">
                      {CATEGORIES.map((category) => (
                        <DutyFinderCategory
                          key={category.value}
                          value={category.value}
                          aria-label={
                            "badge" in category
                              ? `${category.label} ${category.badge}`
                              : category.label
                          }
                          badge={
                            "badge" in category ? category.badge : undefined
                          }
                        >
                          <IconTile tone={category.tone} icon={category.icon} />
                        </DutyFinderCategory>
                      ))}
                    </DutyFinderCategoryList>
                    {/* Neither reference names this button, so it shows no label and is named for its arrows; Duty Roulette's order is fixed. */}
                    <DutyFinderIconButton
                      aria-label="Up-down arrows"
                      className="ml-auto"
                      onClick={() => post(NOTES.arrows)}
                    >
                      <ArrowDownUpIcon />
                    </DutyFinderIconButton>
                    <Labelled label="Update">
                      <DutyFinderIconButton onClick={() => post(NOTES.update)}>
                        <RefreshCwIcon />
                      </DutyFinderIconButton>
                    </Labelled>
                  </div>
                  <DutyFinderPanel value="roulette">
                    <DutyFinderList
                      aria-label="Duty Roulette"
                      value={selected}
                      onValueChange={(value) => {
                        /* Five at most: a sixth tick changes nothing, and says why. */
                        if (value.length > 5) {
                          post(NOTES.limit)
                          return
                        }
                        /* The row ticked or unticked becomes the current row, which the card follows. */
                        const changed =
                          value.find((duty) => !selected.includes(duty)) ??
                          selected.find((duty) => !value.includes(duty))
                        if (changed) setCurrent(changed)
                        select(value)
                      }}
                    >
                      <DutyFinderGroup>
                        <DutyFinderGroupLabel>
                          Duty Roulette
                        </DutyFinderGroupLabel>
                        {ROULETTES.map((duty) => (
                          <DutyFinderDuty
                            key={duty.value}
                            value={duty.value}
                            level={duty.level}
                            count={duty.count}
                            bonus={<DutyFinderRoleBonus role={duty.role} />}
                            current={detailOpen && duty.value === DETAILED}
                          >
                            {duty.name}
                          </DutyFinderDuty>
                        ))}
                        <DutyFinderDuty
                          value="mentor"
                          level={100}
                          count="-"
                          bonus={<DutyFinderRoleBonus role="tank" />}
                          locked
                        >
                          Mentor
                        </DutyFinderDuty>
                      </DutyFinderGroup>
                      <DutyFinderGroup>
                        <DutyFinderGroupLabel>
                          Daily Challenges
                        </DutyFinderGroupLabel>
                        <DutyFinderDuty value="frontline" level={30} count={0}>
                          Frontline
                        </DutyFinderDuty>
                      </DutyFinderGroup>
                    </DutyFinderList>
                  </DutyFinderPanel>
                  {/* No reference shows these lists: each panel says so in the list's footprint and takes focus with a ring. */}
                  {CATEGORIES.filter(
                    (category) => category.value !== "roulette"
                  ).map((category) => (
                    <DutyFinderPanel
                      key={category.value}
                      value={category.value}
                    >
                      <DutyFinderEmpty>
                        This category isn&apos;t part of this example.
                      </DutyFinderEmpty>
                    </DutyFinderPanel>
                  ))}
                </DutyFinderTabs>
              </DutyFinderPanel>
              {/* No reference shows this tab's contents: the panel says so where its list would be. */}
              <DutyFinderPanel value="high-end" className="mt-9">
                <DutyFinderEmpty>
                  High-end Duty isn&apos;t part of this example.
                </DutyFinderEmpty>
              </DutyFinderPanel>
            </DutyFinderTabs>
            <DutyFinderStat label="Other Parties Recruiting">25</DutyFinderStat>
            <DutyFinderSelection
              label={`${selected.length}/5 Selected`}
              aria-label={`Duties selected, ${selected.length} of 5`}
            >
              {selected.map((value) => (
                <p key={value}>{DUTY_NAMES[value]}</p>
              ))}
            </DutyFinderSelection>
            <DutyFinderFooter>
              <Labelled label="Help">
                <DutyFinderIconButton
                  className="ml-1.5 [&_svg]:size-3.5"
                  onClick={() => post(NOTES.help)}
                >
                  <QuestionMarkIcon />
                </DutyFinderIconButton>
              </Labelled>
              {/* Stays focusable once the selection is empty, so pressing it from the keyboard keeps focus on it. */}
              <Button
                disabled={selected.length === 0}
                focusableWhenDisabled
                onClick={() => select([])}
                className="ml-auto min-w-[8.6875rem]"
              >
                Clear Selection
              </Button>
              {/* Join keeps its face at 0/5, as in the reference: it registers the checked duties, or says to pick one. */}
              <Button
                className="min-w-[8.6875rem]"
                onClick={() =>
                  post(selected.length > 0 ? NOTES.join : NOTES.joinNone)
                }
              >
                Join
              </Button>
            </DutyFinderFooter>
          </DutyFinder>
        </div>
        {detailOpen ? (
          <DutyFinderDetail className="mt-[1.5625rem] h-[37.5rem] pb-[3.5625rem]">
            <DutyFinderDetailClose
              onClick={() => {
                /* The card's close button goes away with it: focus moves first, to the row the card belongs to. */
                const root = rootRef.current
                ;(
                  root?.querySelector<HTMLElement>(
                    "[role=option][data-current]"
                  ) ??
                  root?.querySelector<HTMLElement>(
                    "[data-slot=duty-finder] [data-window-close]"
                  )
                )?.focus()
                setCurrent(null)
              }}
            />
            <DutyFinderDetailHeader
              level="100"
              emblem={
                <IconTile
                  icon={<QuestionMarkIcon />}
                  className="[&>svg]:size-[86%] [&>svg]:[stroke-width:3.25] [&>svg]:drop-shadow-[0_0_2px_rgb(255_140_230/90%)]"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 70%, #2f7fd0, #101850 55%, #05060f)",
                    color: "#ffb4ee",
                  }}
                />
              }
            >
              Duty Roulette: Expert
            </DutyFinderDetailHeader>
            <DutyFinderDetailBanner stars={3}>
              <ExpertArt />
            </DutyFinderDetailBanner>
            <DutyFinderDetailHeading icon={<CoinsIcon />}>
              Reward
            </DutyFinderDetailHeading>
            <DutyFinderReward>
              <span className="flex items-end gap-3">
                <DutyFinderRewardItem icon={<Coin glow />} />
                <svg
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  className="-ml-2 size-6 self-center drop-shadow-[0_0_2px_rgb(120_200_255/80%)]"
                >
                  <path
                    d="M8 1.5 14 8h-3.5v6h-5V8H2z"
                    fill="#e2f4ff"
                    stroke="#4a9ad8"
                    strokeLinejoin="round"
                  />
                </svg>
                <DutyFinderRewardItem icon={<Tomestone color="#3ad0c0" />}>
                  60
                </DutyFinderRewardItem>
                <DutyFinderRewardItem icon={<Tomestone color="#ff5aa8" />}>
                  40
                </DutyFinderRewardItem>
              </span>
              <span>Adventurer in Need (Tank)</span>
              <DutyFinderRewardItem icon={<Coin />}>7200</DutyFinderRewardItem>
            </DutyFinderReward>
            <DutyFinderDetailHeading
              icon={<BookOpenIcon />}
              className="mt-[0.8125rem]"
            >
              Description
            </DutyFinderDetailHeading>
            <DutyFinderDetailText className="min-h-0 flex-1 xiv-scrollbar overflow-y-auto">
              <p>
                An expert dungeon will be selected at random from among those
                you have unlocked. Successful completion will earn you far
                greater rewards.
              </p>
              <p>
                ※Bonus gil will be awarded to compensate for the discrepancy
                between character and duty levels. A further percentage will
                then be added based on character level.
              </p>
              {/* The reference runs this line straight on from the last, with no blank line, and the rule clips it. */}
              <p className="-mt-5">
                ※The standard reward for this duty roulette…
              </p>
            </DutyFinderDetailText>
            {/* The etched rule under the text, 5px below where the text is cut off, as in the reference: a grey line over a white one. */}
            <div
              aria-hidden="true"
              className="mt-[5px] h-0.5 shrink-0 bg-[linear-gradient(to_bottom,#93918c_1px,#f2efea_1px)]"
            />
          </DutyFinderDetail>
        ) : null}
      </div>
      {/* Outside the game composition: empty at rest, so captures don't change. */}
      <StageNote revision={revision} className="scroll-mb-2">
        {note}
      </StageNote>
    </div>
  )
}
