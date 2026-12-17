"use client"

import * as React from "react"
import {
  CrossIcon,
  FlameIcon,
  HandIcon,
  SettingsIcon,
  ShieldIcon,
  SunIcon,
  SwordsIcon,
  TargetIcon,
  UserCogIcon,
  WandIcon,
} from "lucide-react"

import { cn } from "cn"

import { Button } from "@/registry/allagan/ui/button"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/allagan/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/allagan/ui/tabs"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowFooter,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

/*
 * Kain Highwind is a level 17 Lancer, too low for the Dragoon job: the
 * reference draws his class as a lance laid from top left to bottom right,
 * its head at the lower end. Lucide has no spear, so it's drawn here.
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
      {...props}
    >
      <path d="M3 3l11 11M11.5 15.5l4-4" />
      <path d="M13.4 15.6l2.2-2.2L21 21z" fill="currentColor" />
    </svg>
  )
}

/*
 * The member mark: a pennant and a stout pole drawn as one solid shape, pale
 * cyan (#c8fbfd at the core in the reference) in a blue glow (#5590b3 at its
 * edge), with a darker blue dot where the pennant meets the pole, about a
 * third of the way down. The leader's pennant is shorter, with a square at
 * its foot. A blue rim keeps it 3:1 or better on the pale floors, where the
 * glow alone would vanish.
 */
function PartyFlag({
  leader = false,
  ...props
}: React.ComponentProps<"svg"> & { leader?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      role="img"
      aria-label={leader ? "Party leader" : "Party member"}
      strokeLinejoin="round"
      className="size-4 shrink-0 fill-[#cbf9fd] stroke-[#2a74aa] [filter:drop-shadow(0_0_1.5px_rgb(56_160_235/95%))]"
      {...props}
    >
      <path
        d={
          leader
            ? "M2.2 1.4H5L11.4 4.7 5 8V14.6H2.2Z"
            : "M2.2 1.4H5L14.2 6 5 10.6V14.6H2.2Z"
        }
        strokeWidth={0.9}
      />
      <rect
        x="4.3"
        y={leader ? "3.9" : "4.9"}
        width="1.5"
        height="1.5"
        rx="0.3"
        fill="#4d93c6"
        stroke="none"
      />
      {leader ? (
        <rect
          x="7.6"
          y="8"
          width="6.6"
          height="6.6"
          rx="0.6"
          strokeWidth={0.9}
        />
      ) : null}
    </svg>
  )
}

/* The client cuts long locations at a fixed length, as here, not at the column edge. */
const MEMBERS = [
  {
    name: "Square Enix",
    job: WandIcon,
    location: "Mizzenmast Inn",
    leader: true,
  },
  {
    name: "Kain Highwind",
    job: SpearIcon,
    location: "Limsa Lominsa Upper Decks",
    shown: "Limsa Lominsa Upper D...",
  },
  { name: "Warrior Light", job: SwordsIcon, location: "Middle La Noscea" },
  {
    name: "Vivi Ornitier",
    job: FlameIcon,
    location: "Limsa Lominsa Lower Decks",
    shown: "Limsa Lominsa Lower D...",
  },
]

const ROLES = [
  { label: "Tank", tone: "tank", icon: ShieldIcon },
  { label: "Healer", tone: "healer", icon: CrossIcon },
  { label: "Melee", tone: "dps", icon: HandIcon },
  { label: "Physical Ranged", tone: "dps", icon: TargetIcon },
  { label: "Magical Ranged", tone: "dps", icon: WandIcon },
] as const

type Member = (typeof MEMBERS)[number]

/*
 * The unavailable role row: the label mixed 30% into the floor on the dark
 * themes (#5d5c5d on Dark against the reference's #565455), and further, to
 * about 48%, on the pale floors, where 30% left Light at 1.4:1.
 */
const ROLE_OFF = {
  "--role-off":
    "color-mix(in oklab, var(--xiv-label) 30%, oklch(from var(--xiv-window-bottom) calc(l - clamp(0, (l - 0.6) * 10, 1) * 0.16) c h))",
} as React.CSSProperties

/*
 * The party list display button (≡). Dark draws it as a brown face (#4a3c29,
 * a dark #291808 band above the bars) in a grey #5a554d rim; the pale themes
 * keep the slot face in the theme's button edge. The Dark layers fade out by
 * the lightness of the nearest theme's floor, so a named theme decides
 * whatever class the root carries.
 */
const ON_DARK_FLOOR = "calc(1 - clamp(0, (l - 0.6) * 10, 1))"
const darkStop = (l: string, c: string, h: string) =>
  `oklch(from var(--xiv-window-bottom) ${l} ${c} ${h} / ${ON_DARK_FLOOR})`
const DISPLAY_BUTTON = {
  "--display-face": `linear-gradient(to bottom, ${darkStop("0.228", "0.038", "62.3")}, ${darkStop("0.258", "0.035", "66.9")} 20%, ${darkStop("0.366", "0.036", "74.7")} 32%, ${darkStop("0.353", "0.034", "75.3")} 75%, ${darkStop("0.346", "0.038", "84")})`,
  "--display-rim": darkStop("0.452", "0.014", "79.7"),
} as React.CSSProperties

/* The Social window's list: the same columns on every tab. */
function SocialTable({
  members,
  ...props
}: React.ComponentProps<typeof Table> & { members: readonly Member[] }) {
  return (
    <Table className="table-fixed" {...props}>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[13.9375rem] pl-[1.875rem]">Name</TableHead>
          <TableHead className="w-[6.0625rem] text-center">Class/Job</TableHead>
          <TableHead className="w-[11.5rem]">Location</TableHead>
          <TableHead className="w-[6.375rem] text-center">Company</TableHead>
          <TableHead className="pr-2.5 text-right">Lang.</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={5}
              className="pl-[1.875rem] text-[0.875rem] text-xiv-label"
            >
              This list isn&apos;t part of this example.
            </TableCell>
          </TableRow>
        ) : null}
        {members.map((member) => (
          <TableRow
            key={member.name}
            className="text-[1.0625rem] [&>td]:h-[1.6875rem] [&>td]:py-0"
          >
            <TableCell className="pl-1.5">
              <span className="flex items-center gap-2">
                <PartyFlag leader={member.leader} />
                {/* On the hover wash the name takes the row's selected lettering. */}
                <span
                  className={cn(
                    member.leader ? "text-xiv-leader" : "text-xiv-text-strong",
                    "[tr:hover_&]:text-xiv-selected-text"
                  )}
                >
                  {member.name}
                </span>
              </span>
            </TableCell>
            <TableCell>
              <span className="flex items-center justify-center gap-2">
                <member.job
                  aria-hidden="true"
                  className="size-3.5 text-xiv-gold"
                />
                <span className="tabular-nums">17</span>
              </span>
            </TableCell>
            <TableCell
              title={member.shown ? member.location : undefined}
              className="truncate pr-0 text-[0.9375rem]"
            >
              {member.shown ? (
                <>
                  <span aria-hidden="true">{member.shown}</span>
                  <span className="sr-only">{member.location}</span>
                </>
              ) : (
                member.location
              )}
            </TableCell>
            <TableCell />
            <TableCell className="pr-2.5 text-right">
              <span className="sr-only">English</span>
              <span className="inline-flex items-baseline justify-end gap-px leading-none whitespace-nowrap">
                {/*
                 * The four letters share one size (a 10.5px cap at this
                 * scale); the lit language's bar sits 3.5px under its
                 * baseline, leaving 11px clear above the next row.
                 */}
                <span
                  aria-hidden="true"
                  className="text-[0.9375rem] text-[color-mix(in_oklab,var(--xiv-text-dim)_45%,var(--xiv-window-bottom))]"
                >
                  J
                </span>
                <span
                  aria-hidden="true"
                  className="relative text-[0.9375rem] font-bold text-xiv-text-strong after:absolute after:inset-x-px after:-bottom-[0.125rem] after:h-0.5 after:rounded-full after:bg-white after:shadow-[0_0_3px_1px_rgb(224_160_48/70%)]"
                >
                  E
                </span>
                <span
                  aria-hidden="true"
                  className="text-[0.9375rem] text-[color-mix(in_oklab,var(--xiv-text-dim)_45%,var(--xiv-window-bottom))]"
                >
                  DF
                </span>
              </span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/*
 * What each footer control would do. None of those windows or party changes
 * are in this example, so each posts a note and the roster stays as the
 * reference shows it.
 */
const NOTES = {
  display: "Opens the party list display settings. Not part of this example.",
  sort: "Sorts the party list. Not part of this example.",
  leave: "Leaves the party. Not part of this example.",
  disband: "Disbands the party. Not part of this example.",
  list: "Opens the party list settings. Not part of this example.",
  member: "Opens the party member settings. Not part of this example.",
} as const

export default function TableDemo() {
  const [open, setOpen] = React.useState(true)
  const [tab, setTab] = React.useState("party")
  const [note, post, revision] = useStageNote()
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const reopened = React.useRef(false)
  const titleId = React.useId()

  React.useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])

  if (!open) {
    return (
      <div className="flex flex-col">
        <Button
          autoFocus
          className="self-start"
          onClick={() => {
            reopened.current = true
            post("")
            setOpen(true)
          }}
        >
          Social
        </Button>
        <StageNote revision={revision}>{note}</StageNote>
      </div>
    )
  }

  // The footer's party controls belong to Party Members: the other tabs
  // don't show them, so they can't act on a list that isn't on screen.
  const onParty = tab === "party"

  return (
    <div className="flex shrink-0 flex-col">
      <Window className="h-[36.5rem] w-[45rem] shrink-0">
        <WindowHeader>
          <WindowTitle id={titleId} className="text-[1.375rem]">
            Social
          </WindowTitle>
          {/*
           * The royal-blue pill beside the close button, sampled down its
           * middle in the reference: a #82b4e5 top line, then #5a8cbf through
           * #37699a at 56% and back up to #4678a9 at the foot (average #4576a6).
           */}
          <span
            aria-hidden="true"
            className="grid h-[1.375rem] w-[4.25rem] place-items-center rounded-full border border-[#24476b] bg-[linear-gradient(to_bottom,#5a8cbf_4%,#5486b7_28%,#4a7cad_44%,#37699a_56%,#3a6c9d_68%,#3e70a1_80%,#4678a9_94%)] shadow-[inset_0_1px_0_#82b4e5,0_1px_2px_rgb(0_0_0/60%)]"
          >
            <span className="grid size-4 place-items-center rounded-full bg-[radial-gradient(circle_at_40%_35%,#fff4c0,#e2b440_55%,#8a5a10)] shadow-[0_0_0_1px_#5a3a08]">
              <SunIcon className="size-3 text-[#7a4a08]" strokeWidth={2.5} />
            </span>
          </span>
          <WindowClose
            ref={closeRef}
            onClick={() => {
              post("")
              setOpen(false)
            }}
          />
        </WindowHeader>
        <WindowContent className="gap-1.5 pt-1.5 pb-0">
          <Tabs
            value={tab}
            onValueChange={(value) => {
              // A note posted on one tab belongs to it.
              post("")
              setTab(value ?? "party")
            }}
            className="min-h-0 flex-1 gap-1.5"
          >
            <TabsList aria-labelledby={titleId} className="px-4">
              <TabsTrigger value="party">Party Members</TabsTrigger>
              <TabsTrigger value="friends">Friend List</TabsTrigger>
              <TabsTrigger value="search">Player Search</TabsTrigger>
            </TabsList>
            <TabsContent value="party" className="flex flex-col gap-1.5">
              <div className="flex h-5 items-center justify-between pl-0.5">
                <h3
                  id="social-light-party"
                  className="xiv-wide text-[0.9375rem] leading-none xiv-glow-orange"
                >
                  Light Party
                </h3>
                <Button
                  variant="slot"
                  size="icon"
                  aria-label="Party list display"
                  onClick={() => post(NOTES.display)}
                  style={DISPLAY_BUTTON}
                  className="border-0 bg-[image:var(--display-face),linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-inset),white_12%),color-mix(in_oklab,var(--xiv-inset-edge),var(--xiv-inset)_40%))] shadow-[inset_0_0_0_1px_var(--display-rim),inset_0_0_0_1px_var(--xiv-button-edge),inset_0_-1px_0_rgb(255_235_200/8%),0_1px_1px_rgb(0_0_0/50%)]"
                >
                  {/*
                   * Three cream bars (#fffbce) parted by crisp amber lines
                   * (#9c6910) on a brown face (#4a3c29 in a grey #5a5859 rim, a dark
                   * #291808 band above the bars in the reference), with no glow.
                   */}
                  <span
                    aria-hidden="true"
                    className="block size-[0.9375rem] rounded-[1px] bg-[linear-gradient(to_bottom,#fffbce_0_21%,#9c6910_21%_37%,#fffbce_37%_63%,#9c6910_63%_77%,#fffbce_77%)] shadow-[0_0_0_1px_#3a2c1a]"
                  />
                </Button>
              </div>
              <SocialTable
                aria-labelledby="social-light-party"
                members={MEMBERS}
              />
              <div className="mt-auto flex flex-col items-center gap-0.5">
                <div aria-hidden="true" className="xiv-rule w-full" />
                <p className="text-[0.875rem] font-bold tracking-wide xiv-glow-orange">
                  STR/DEX/VIT/…
                </p>
                {/*
                 * The role row is drawn unavailable (#565455 on #303030 in the
                 * reference, 1.8:1): a picture of the filter, hidden from
                 * assistive technology, in a solid dim colour rather than
                 * faded text. On the pale floors the mix leans further toward
                 * the label so the row reads as faintly as it does on Dark.
                 */}
                <ul
                  aria-hidden="true"
                  className="flex w-full justify-around text-(--role-off)"
                  style={ROLE_OFF}
                >
                  {ROLES.map(({ label, tone, icon: Icon }) => (
                    <li
                      key={label}
                      className="flex items-center gap-1.5 font-xiv-title text-[1.0625rem]"
                    >
                      <IconTile
                        tone={tone}
                        icon={<Icon aria-hidden="true" />}
                        className="size-[1.375rem] rounded-[0.1875rem] opacity-40 saturate-50"
                      />
                      {label}
                    </li>
                  ))}
                </ul>
                <div aria-hidden="true" className="xiv-rule w-full" />
              </div>
            </TabsContent>
            {/* No reference: from the game. Both tabs list players in the same columns; these lists are empty. */}
            <TabsContent value="friends" className="flex flex-col">
              <SocialTable aria-label="Friend List" members={[]} />
            </TabsContent>
            <TabsContent value="search" className="flex flex-col">
              <SocialTable aria-label="Player Search" members={[]} />
            </TabsContent>
          </Tabs>
        </WindowContent>
        <WindowFooter className="justify-start gap-1 pt-1.5 pr-3 pb-2.5 pl-4">
          <span
            aria-hidden="true"
            className="mr-2.5 h-9 w-[1.8125rem] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-text-dim)_58%,var(--xiv-window-bottom)),color-mix(in_oklab,var(--xiv-text-dim)_46%,var(--xiv-window-bottom)))] [clip-path:polygon(50%_0,100%_45%,0_45%,0_55%,100%_55%,50%_100%,0_55%,0_45%)]"
          />
          {onParty ? (
            <>
              <Button
                onClick={() => post(NOTES.sort)}
                className="h-[1.5625rem] w-[6.8125rem]"
              >
                Sort
              </Button>
              <Button
                className="h-[1.5625rem] w-[6.25rem]"
                onClick={() => post(NOTES.leave)}
              >
                Leave
              </Button>
              <Button
                className="h-[1.5625rem] w-[6.625rem]"
                onClick={() => post(NOTES.disband)}
              >
                Disband
              </Button>
              <Button className="h-[1.5625rem] w-[6.6875rem]" disabled>
                Convert
              </Button>
              <Button
                size="icon"
                aria-label="Party list settings"
                onClick={() => post(NOTES.list)}
                className="ml-0.5 size-[1.5625rem]"
              >
                <SettingsIcon />
              </Button>
              <Button
                size="icon"
                aria-label="Party member settings"
                onClick={() => post(NOTES.member)}
                className="size-[1.5625rem]"
              >
                <UserCogIcon />
              </Button>
              <span className="ml-auto xiv-wide text-[0.875rem] xiv-glow-orange">
                {MEMBERS.length}/8
              </span>
            </>
          ) : null}
        </WindowFooter>
      </Window>
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
