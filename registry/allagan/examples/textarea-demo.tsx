"use client"

import * as React from "react"
import { Check, Plus, RefreshCcw, Shield, Sword } from "lucide-react"
import { cn } from "cn"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import { NameplateIcon } from "@/registry/allagan/ui/nameplates"
import { Input } from "@/registry/allagan/ui/input"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/allagan/ui/number-field"
import { RadioGroup, RadioGroupItem } from "@/registry/allagan/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/allagan/ui/select"
import { Textarea } from "@/registry/allagan/ui/textarea"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/allagan/ui/toggle-group"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowFooter,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const LIMIT = 192
const LEVEL_MIN = 1
const LEVEL_MAX = 999
const MAX_LINES = 2
const PASSWORD_DIGITS = 4
/* The greeting is an auto-translate entry, which counts as a single six-character token. */
const AUTO_TRANSLATE = "{Nice to meet you.}"
const AUTO_TRANSLATE_CHARACTERS = 6
/* How long typing pauses before the characters left are read out. */
const ANNOUNCE_DELAY = 900
const KINDS = ["Normal", "Alliance", "Custom Match"]
/* The party type the reference shows; the example has this page only. */
const KIND = "Alliance"
const OBJECTIVES = ["None", "Duty Completion", "Practice", "Loot"]
const CATEGORIES = [{ value: "raids", label: "Raids" }]
const DUTIES = [{ value: "dun-scaith", label: "Dun Scaith" }]
const LANGUAGES = ["J", "E", "D", "F"]
const ALLIANCES = ["Alliance A", "Alliance B", "Alliance C"]
/* Each alliance party: one tank, two healers, five DPS. Alliance A's tank slot is the leader's. */
const SLOTS = [
  "tank",
  "healer",
  "healer",
  "dps",
  "dps",
  "dps",
  "dps",
  "dps",
] as const

const DATA_CENTER_NOTE =
  'Selecting "Recruit Members Across Data Center" allows for participation in parties with players from any World server in your data center.'
const CONDITIONS_NOTE =
  'Selecting "Duty Complete" signifies that only players who have completed a certain duty may join the party. Selecting "Duty Incomplete" signifies the opposite.'

/*
 * A chosen square button (the Alliance tab, a lit language), on a bronze rim.
 * The reference (Dark) samples a #797b79 upper third over a #5a565a body and a
 * warm #8d7e68 lower edge. Built from the theme's button colours: on the
 * dark-style themes (a pill darker than oklch L 0.72) the body behind the
 * letters is held at L --chosen-cap (0.40 under gold, since the reference's own
 * #5a565a leaves its gold at 4.0:1), with the lift above the letters, and the
 * theme's gold warms the lower edge. The pale themes keep their light faces,
 * with the same warm edge. CHOSEN_STOPS defines the stops on any button that
 * may be chosen; CHOSEN_FACE paints them.
 */
const CHOSEN_STOPS = [
  "[--chosen-top:oklch(from_color-mix(in_oklab,var(--xiv-button-top),white_30%)_calc(l_-_clamp(0,(0.72_-_l)_*_1000,1)_*_max(0,l_-_var(--chosen-cap,0.4)_-_0.2))_c_h)]",
  "[--chosen-high:oklch(from_color-mix(in_oklab,var(--xiv-button-top),white_14%)_calc(l_-_clamp(0,(0.72_-_l)_*_1000,1)_*_max(0,l_-_var(--chosen-cap,0.4)_-_0.08))_c_h)]",
  "[--chosen-body:oklch(from_color-mix(in_oklab,var(--xiv-button-bottom),white_25%)_calc(l_-_clamp(0,(0.72_-_l)_*_1000,1)_*_max(0,l_-_var(--chosen-cap,0.4)))_c_h)]",
].join(" ")
const CHOSEN_FACE =
  "bg-[linear-gradient(to_bottom,var(--chosen-top),var(--chosen-high)_18%,var(--chosen-body)_30%,var(--chosen-body)_82%,color-mix(in_oklab,var(--chosen-body),var(--xiv-gold)_60%)_94%)]"
/* A soft gold in every theme: the pale themes' gold is a dark brown, lifted here so the rim stays gold. */
const CHOSEN_RIM =
  "oklch(from var(--xiv-gold) calc(l * 0.72 + clamp(0, (0.6 - l) * 1000, 1) * max(0, 0.62 - l * 0.72)) c h)"
/*
 * Gold lettering on the chosen party type: where the theme's gold is a light
 * one, lifted to L 0.85 (Dark #e7ca8b; the reference peaks at #dec286). The
 * dark golds of the pale themes stay as they are.
 */
const CHOSEN_GOLD =
  "text-[oklch(from_var(--xiv-gold)_calc(l_+_clamp(0,(l_-_0.6)_*_1000,1)_*_max(0,0.85_-_l))_calc(c_*_1.1)_h)]"
/*
 * The bands' heading ink. The band is the theme's dark rule, mid-tone on the
 * pale themes, so a dark heading is deepened (same hue) to read 4.9:1 there.
 */
const BAND_INK =
  "text-[oklch(from_var(--xiv-heading)_calc(l_-_clamp(0,(0.6_-_l)_*_1000,1)_*_max(0,l_-_0.34))_c_h)]"
/*
 * The auto-translate marks, as the game draws them: a green chevron opens an
 * entry and a red one closes it, each in a dark halo (cores #72ff2e and
 * #ff4141). Their lightness is keyed to the field: light on the dark fields,
 * deep on the pale ones, so each reads 4.6:1 or better on it in every theme.
 */
const MARK_INK = {
  open: "text-[oklch(from_var(--input)_calc(l_+_0.41_-_clamp(0,(l_-_0.65)_*_1000,1)_*_0.85)_0.21_142)]",
  close:
    "text-[oklch(from_var(--input)_calc(clamp(0,(0.65_-_l)_*_1000,1)_*_min(1,l_*_2.2_-_0.08)_+_clamp(0,(l_-_0.65)_*_1000,1)_*_(l_-_0.4))_0.13_27)]",
}
/*
 * The Avg. Item Lv. steppers: 20 x 23 beside a 22px field (the reference: 12 x
 * 14 and 13). The reference sinks them below the field (face #4a4a4a beside
 * #525552), so the face is the number field's, lowered and nearly flat, to the
 * floor where its dark glyph still reads 3:1 in every theme (Dark #5f5e5f,
 * 3.08:1, beside the field's #55514f). The reference's own #4a4a4a would leave
 * the glyph at 2.2:1.
 */
const STEPPER =
  "h-[1.4375rem] w-5 bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-inset),white_15%),color-mix(in_oklab,var(--xiv-inset),white_14%)_50%,color-mix(in_oklab,var(--xiv-inset),white_8%))]"

/*
 * Selected glyphs in the comment overlay: the theme's field selection ink, the
 * pair of the fill the field paints under them (5.6:1 or better in every theme).
 */
const SELECTED_INK = "text-xiv-field-selection-text [text-shadow:none]"

/*
 * A horseshoe arch on the 30px tile, fitted to the reference: round-topped
 * bands centred 20px down (red outside, gold peaking 28% down (#f8da82 there) and
 * 4–7px in from each side, then salmon) that run straight down to the lower
 * edge, round a dark gate 13px wide whose top is 45% down and which lightens
 * toward its floor (#30151c to #8c3e42). Layers, top first: gate cap, gate
 * body, band legs, band arc, tile.
 */
const DUTY_EMBLEM = [
  "radial-gradient(circle at 50% 66.7%, #2c1519 0 6.25px, transparent 6.75px)",
  "linear-gradient(to bottom, #2c1519, #4a2228 50%, #7a3438) 50% 100% / 13px 10px no-repeat",
  "linear-gradient(to right, #b8513d 0.75px, #cc7f4d 2px, #f0c85e 3px, #fcdc78 4.5px, #ffae84 6px, #a65a50 7.5px, #6a2a2c 8.5px 21.5px, #a65a50 22.5px, #ffae84 24px, #fcdc78 25.5px, #f0c85e 27px, #cc7f4d 28px, #b8513d 29.25px) 0 100% / 100% 10px no-repeat",
  "radial-gradient(circle at 50% 66.7%, #6a2a2c 0 6.5px, #a65a50 7.5px, #ffae84 9px, #fcdc78 10.5px, #f0c85e 12px, #cc7f4d 13px, #b8513d 14.25px, transparent 15.5px)",
  "linear-gradient(to bottom, #b06a44, #9a5a3c 60%, #8a4a3a)",
].join(", ")

type Role = "tank" | "healer" | "dps"

const SLOT_ART: Record<Role, { color: string; icon: React.ReactElement }> = {
  tank: { color: "var(--xiv-tank)", icon: <Shield /> },
  healer: { color: "var(--xiv-healer)", icon: <Plus /> },
  dps: { color: "var(--xiv-dps)", icon: <Sword /> },
}
const ROLE_NAMES: Record<Role, [one: string, many: string]> = {
  tank: ["tank", "tanks"],
  healer: ["healer", "healers"],
  dps: ["DPS", "DPS"],
}

/* What a party's row says to a screen reader: its slots by role, and whose slot leads. */
function describeParty(leader: boolean) {
  const counts = new Map<Role, number>()
  for (const role of SLOTS) counts.set(role, (counts.get(role) ?? 0) + 1)
  const roles = [...counts]
    .map(([role, count]) => `${count} ${ROLE_NAMES[role][count === 1 ? 0 : 1]}`)
    .join(", ")
  return leader
    ? `${roles}. The party leader holds the ${ROLE_NAMES[SLOTS[0]][0]} slot.`
    : roles
}

/*
 * The limit counts characters as the player sees them: a letter with its
 * accents, or an emoji with its modifiers, is one (grapheme clusters, not
 * UTF-16 units). One segmenter serves every count.
 */
const graphemes =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null

/*
 * Characters used, with every copy of the auto-translate entry counting six,
 * as each is drawn highlighted. Counting stops as soon as it passes `budget`,
 * so a long paste is refused after its first budget + 1 characters are read.
 */
function charactersUsed(text: string, budget = Infinity) {
  let used = 0
  let from = 0
  while (used <= budget) {
    const entry = text.indexOf(AUTO_TRANSLATE, from)
    const part = text.slice(from, entry === -1 ? undefined : entry)
    const characters: Iterator<unknown> = graphemes
      ? graphemes.segment(part)[Symbol.iterator]()
      : part[Symbol.iterator]()
    while (!characters.next().done) {
      if (++used > budget) return used
    }
    if (entry === -1) break
    used += AUTO_TRANSLATE_CHARACTERS
    from = entry + AUTO_TRANSLATE.length
  }
  return used
}

/* What a refused edit was, for the message that says why: "Not pasted: …". */
function refusedVerb(event: Event | undefined) {
  const type = event instanceof InputEvent ? event.inputType : ""
  if (type === "insertFromPaste") return "pasted"
  if (type === "insertFromDrop") return "dropped"
  if (type.startsWith("delete")) return "deleted"
  return "entered"
}

type Selection = [number, number, "forward" | "backward" | "none"]

/*
 * Keeps a field's selection through a refused edit. The SDK puts the old text
 * back with the caret at the end of the selection; this puts back the whole
 * selection the edit would have replaced, so the player can correct it.
 */
function useKeptSelection<
  Field extends HTMLInputElement | HTMLTextAreaElement,
>() {
  const ref = React.useRef<Field>(null)
  const before = React.useRef<Selection | null>(null)
  React.useEffect(() => {
    const field = ref.current
    if (!field) return
    const remember = () => {
      const { selectionStart, selectionEnd, selectionDirection } = field
      before.current =
        selectionStart === null
          ? null
          : [
              selectionStart,
              selectionEnd ?? selectionStart,
              selectionDirection ?? "none",
            ]
    }
    field.addEventListener("beforeinput", remember)
    return () => field.removeEventListener("beforeinput", remember)
  }, [])
  const restore = React.useCallback(() => {
    const field = ref.current
    const selection = before.current
    if (!field || !selection) return
    /* Runs once the SDK has put the old text back, after this change handler. */
    queueMicrotask(() => field.setSelectionRange(...selection))
  }, [])
  return [ref, restore] as const
}

/* A message for screen readers; the counter makes each one new, so a repeat is read again. */
type Announcement = { text: string; count: number }

/*
 * An auto-translate mark. The brace stays in the text, transparent, so the
 * overlay keeps the field's own advances and its caret lines up; the chevron is
 * drawn over it, overflowing away from the entry's words so its halo never
 * covers them.
 */
function Mark({
  side,
  selected,
}: {
  side: keyof typeof MARK_INK
  selected: boolean
}) {
  const points = "4.9,0.9 1.7,4.5 1.7,6.5 4.9,10.1"
  return (
    <span className="relative">
      <span className="text-transparent [text-shadow:none]">
        {side === "open" ? "{" : "}"}
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 6.5 11"
        className={cn(
          /* 11.3px tall over 8.5px caps, a 3.6px stroke (the reference: 7px over 5.5px caps, 2px of 3). */
          "absolute top-[52%] h-[0.9375rem] w-[0.5rem] -translate-y-1/2 overflow-visible",
          selected ? SELECTED_INK : MARK_INK[side],
          side === "open" ? "right-0" : "left-0 -scale-x-100"
        )}
      >
        {/* The halo keeps the mark off the field; on the selection fill the ink reads by itself. */}
        {!selected && (
          <polyline
            points={points}
            fill="none"
            stroke="var(--xiv-outline)"
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
        )}
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.9}
        />
      </svg>
    </span>
  )
}

/* A stretch of the comment: plain text, or an auto-translate entry's opening or closing brace. */
type Run = { start: number; end: number; mark?: keyof typeof MARK_INK }

function runsOf(text: string) {
  const runs: Run[] = []
  let from = 0
  for (
    let entry = text.indexOf(AUTO_TRANSLATE);
    entry !== -1;
    entry = text.indexOf(AUTO_TRANSLATE, from)
  ) {
    const end = entry + AUTO_TRANSLATE.length
    runs.push(
      { start: from, end: entry },
      { start: entry, end: entry + 1, mark: "open" },
      { start: entry + 1, end: end - 1 },
      { start: end - 1, end, mark: "close" }
    )
    from = end
  }
  runs.push({ start: from, end: text.length })
  return runs.filter((run) => run.end > run.start)
}

/*
 * The comment as the overlay draws it. Auto-translate entries sit between a
 * green and a red chevron. The field paints only the selection's fill (its own
 * glyphs stay transparent), and the overlay draws the selected glyphs, once,
 * in the selection's ink.
 */
function Highlighted({
  text,
  selection,
}: {
  text: string
  selection: readonly [number, number] | null
}) {
  const [from, to] = selection ?? [0, 0]
  return runsOf(text).map((run) => {
    if (run.mark) {
      return (
        <Mark
          key={run.start}
          side={run.mark}
          selected={from <= run.start && run.end <= to}
        />
      )
    }
    const cuts = [
      run.start,
      Math.min(Math.max(from, run.start), run.end),
      Math.min(Math.max(to, run.start), run.end),
      run.end,
    ]
    return (
      <React.Fragment key={run.start}>
        {text.slice(cuts[0], cuts[1])}
        {cuts[2] > cuts[1] && (
          <span className={SELECTED_INK}>{text.slice(cuts[1], cuts[2])}</span>
        )}
        {text.slice(cuts[2], cuts[3])}
      </React.Fragment>
    )
  })
}

function SectionLabel({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <h4 className="text-[0.8125rem] leading-[0.9375rem] text-xiv-heading xiv-outline">
        {children}
      </h4>
      <div aria-hidden="true" className="xiv-rule" />
    </div>
  )
}

/* The dark pill the form's section headings sit in. */
function Band({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <h3
      className={cn(
        "rounded-full bg-(--xiv-rule-dark) px-1.5 text-[0.9375rem] leading-4 xiv-outline",
        BAND_INK,
        className
      )}
    >
      {children}
    </h3>
  )
}

function Choice({
  value,
  className,
  children,
}: {
  value: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <label
      className={cn(
        "flex h-[1.125rem] w-fit items-center gap-2 pr-1 text-[0.875rem] xiv-outline has-data-disabled:text-xiv-text-dim",
        className
      )}
    >
      <RadioGroupItem value={value} />
      {children}
    </label>
  )
}

function Toggle({
  className,
  checked,
  defaultChecked,
  onCheckedChange,
  children,
}: {
  className?: string
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  children: React.ReactNode
}) {
  return (
    <label
      className={cn(
        "flex h-[1.125rem] w-fit items-center gap-2 pr-1 text-[0.875rem] xiv-outline",
        className
      )}
    >
      <Checkbox
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={(next) => onCheckedChange?.(next === true)}
      />
      {children}
    </label>
  )
}

function Note({
  tone = "dim",
  className,
  children,
}: {
  tone?: "dim" | "notice"
  className?: string
  children: React.ReactNode
}) {
  return (
    <p
      className={cn(
        "text-[0.8125rem] leading-[0.9375rem] xiv-outline",
        tone === "dim" ? "text-xiv-text-dim" : "text-xiv-notice",
        className
      )}
    >
      {children}
    </p>
  )
}

/* A party slot: the role's colour behind its emblem. Its row carries the text alternative. */
function Slot({ role, leader = false }: { role: Role; leader?: boolean }) {
  const { color, icon } = SLOT_ART[role]
  return (
    <span className="relative grid size-[1.6875rem] place-items-center">
      <IconTile
        tone="empty"
        icon={icon}
        style={{
          background: leader
            ? "linear-gradient(to bottom, #2a3558, #141a30)"
            : `linear-gradient(to bottom, color-mix(in oklab, ${color}, white 12%), color-mix(in oklab, ${color}, black ${role === "dps" ? 45 : 22}%))`,
        }}
        className={cn(
          "size-full rounded-[4px] shadow-[0_0_0_1px_rgb(0_0_0/75%),inset_0_1px_0_rgb(255_255_255/25%)] [&>svg]:size-[64%]",
          role === "healer" && "text-[#c8ffb8] [&>svg]:[stroke-width:3.5]",
          /* The reference's DPS blade runs corner to corner, tip at the top left. */
          role === "dps" &&
            "text-[#f4dcc0] [&>svg]:size-[76%] [&>svg]:-scale-x-100",
          leader &&
            "text-[#d6c79a] shadow-[0_0_0_1px_rgb(0_0_0/80%),inset_0_0_0_1.5px_#b89a5a] [&>svg]:fill-none"
        )}
      />
      {leader && (
        <Check
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 size-3.5 text-[#efe6c4] drop-shadow-[0_1px_1px_rgb(0_0_0/90%)]"
          strokeWidth={3}
        />
      )}
    </span>
  )
}

/* Which control takes focus when the form mounts: after reopening, or after Reset rebuilds it. */
type Focus = "kind" | "reset" | null

function RecruitmentCriteria({
  focus,
  onReset,
  onRecruit,
  onClose,
  onNote,
}: {
  focus: Focus
  onReset: () => void
  onRecruit: () => void
  onClose: () => void
  onNote: (text: string) => void
}) {
  const [comment, setComment] = React.useState(AUTO_TRANSLATE)
  /* The greeting takes one line of the field, as in the reference's 1/2. */
  const [lines, setLines] = React.useState(1)
  const [commentError, setCommentError] = React.useState("")
  const [privateParty, setPrivateParty] = React.useState(false)
  const [password, setPassword] = React.useState("")
  const [passwordError, setPasswordError] = React.useState("")
  const [itemLevel, setItemLevel] = React.useState(true)
  const overlayRef = React.useRef<HTMLDivElement>(null)
  const [commentRef, keepCommentSelection] =
    useKeptSelection<HTMLTextAreaElement>()
  const [passwordRef, keepPasswordSelection] =
    useKeptSelection<HTMLInputElement>()

  /* What screen readers hear as the fields change: line counts, characters left, refusals. */
  const [announcement, setAnnouncement] = React.useState<Announcement>({
    text: "",
    count: 0,
  })
  /*
   * The characters left are read once typing pauses, not on every key. Any
   * newer message (a refusal in either field, a line count) or leaving the
   * field cancels a pending count, so it never talks over what came after it.
   */
  const remainingTimer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(remainingTimer.current), [])
  const announce = React.useCallback((text: string) => {
    window.clearTimeout(remainingTimer.current)
    setAnnouncement((current) => ({ text, count: current.count + 1 }))
  }, [])
  const used = React.useMemo(() => charactersUsed(comment), [comment])

  /*
   * The comment's selection while the field has focus (a field without focus
   * shows none), so the overlay can draw the selected glyphs in the
   * selection's ink.
   */
  const [selection, setSelection] = React.useState<
    readonly [number, number] | null
  >(null)
  React.useEffect(() => {
    const field = commentRef.current
    if (!field) return
    const read = () => {
      const { selectionStart: start, selectionEnd: end } = field
      const next =
        document.activeElement === field && end > start
          ? ([start, end] as const)
          : null
      setSelection((current) =>
        current?.[0] === next?.[0] && current?.[1] === next?.[1]
          ? current
          : next
      )
    }
    const events = ["focus", "blur", "select", "input"] as const
    document.addEventListener("selectionchange", read)
    for (const type of events) field.addEventListener(type, read)
    return () => {
      document.removeEventListener("selectionchange", read)
      for (const type of events) field.removeEventListener(type, read)
    }
  }, [commentRef])

  function changeComment(
    value: string,
    details: { cancel: () => void; event?: Event }
  ) {
    /* Over budget, the count stops early and the wrapping is never measured. */
    const nextUsed = charactersUsed(value, LIMIT)
    const next = nextUsed > LIMIT ? lines : measureLines(value)
    const refusal =
      nextUsed > LIMIT
        ? `the comment can't run past ${LIMIT} characters.`
        : next > MAX_LINES
          ? `the comment can't run past ${MAX_LINES} lines.`
          : ""
    if (refusal) {
      details.cancel()
      keepCommentSelection()
      const message = `Not ${refusedVerb(details.event)}: ${refusal}`
      setCommentError(message)
      announce(message)
      return
    }
    setComment(value)
    setCommentError("")
    if (next !== lines) {
      setLines(next)
      announce(`${next} of ${MAX_LINES} lines used.`)
    }
    window.clearTimeout(remainingTimer.current)
    remainingTimer.current = window.setTimeout(
      () => announce(`${LIMIT - nextUsed} characters remaining.`),
      ANNOUNCE_DELAY
    )
  }

  /* Zero to four digits, kept as text so leading zeros stay. */
  function changePassword(
    value: string,
    details: { cancel: () => void; event?: Event }
  ) {
    const refusal = !/^\d*$/.test(value)
      ? "the password takes the digits 0–9 only."
      : value.length > PASSWORD_DIGITS
        ? `the password is up to ${PASSWORD_DIGITS} digits.`
        : ""
    if (refusal) {
      details.cancel()
      keepPasswordSelection()
      const message = `Not ${refusedVerb(details.event)}: ${refusal}`
      setPasswordError(message)
      announce(message)
      return
    }
    setPassword(value)
    setPasswordError("")
  }

  /*
   * Lines the text takes in the field, counting the ones it wraps onto: the
   * overlay has the field's box and font, so a hidden copy of it wraps the same.
   */
  function measureLines(text: string) {
    const overlay = overlayRef.current
    if (!overlay) return text.split("\n").length
    const copy = overlay.cloneNode(false) as HTMLDivElement
    copy.style.visibility = "hidden"
    copy.style.bottom = "auto"
    copy.style.height = "auto"
    /* A trailing break still opens a line. */
    copy.textContent = `${text}​`
    overlay.after(copy)
    /* The computed style is live: read it before the copy leaves the page. */
    const style = getComputedStyle(copy)
    const content =
      copy.scrollHeight -
      parseFloat(style.paddingTop) -
      parseFloat(style.paddingBottom)
    const lineHeight = parseFloat(style.lineHeight)
    copy.remove()
    return Math.max(1, Math.round(content / lineHeight))
  }

  return (
    <>
      <div className="flex">
        {/*
         * The reference splits the window 400 : 398 around its rule, with 10px
         * before it and 13px after (scaled from 241 : 240, 6 and 8 at 530px).
         */}
        <WindowContent className="w-[26.4375rem] flex-none gap-0 pt-1.5 pr-2.5 pb-2.5 pl-[13px]">
          <div
            role="group"
            aria-label="Party type"
            className="grid grid-cols-3 gap-px [&>*]:h-[1.375rem]"
          >
            {/*
             * One capsule cut in three: only its outer ends are round, and the
             * segments' own dark edges make the 3px seams of the reference.
             * The example has the Alliance page only, so the other types say so.
             */}
            {KINDS.map((item, index) => (
              <Button
                key={item}
                size="sm"
                autoFocus={focus === "kind" && item === KIND}
                aria-pressed={item === KIND}
                onClick={() => {
                  if (item !== KIND) {
                    onNote(
                      `The ${item} page isn't part of this example, so ${KIND} stays chosen.`
                    )
                  }
                }}
                style={item === KIND ? { borderColor: CHOSEN_RIM } : undefined}
                className={cn(
                  "min-w-0",
                  index > 0 && "rounded-l-none",
                  index < KINDS.length - 1 && "rounded-r-none",
                  item === KIND &&
                    `${CHOSEN_STOPS} ${CHOSEN_FACE} ${CHOSEN_GOLD} shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--xiv-gold)_40%,rgb(0_0_0/50%)),inset_0_2px_0_rgb(255_255_255/12%)] hover:brightness-110 aria-pressed:brightness-100`
                )}
              >
                {item}
              </Button>
            ))}
          </div>
          <Band className="mt-[3px]">Details</Band>
          <SectionLabel className="mt-[3px]">Duty</SectionLabel>
          <div className="mt-2 flex items-center gap-2 pl-[1.1875rem]">
            {/*
             * The raid's emblem, drawn in CSS: tall arches standing on the
             * tile's lower edge, a gold band round a red one round a dark
             * crimson gate, on a muted brick tile in a grey rim (sampled: tile
             * #ab674c–#b77049, arches #e1b164–#efbb6d, gate #261418–#401e23,
             * rim #85766a). Icon art, so the same in every theme.
             */}
            <IconTile
              aria-hidden="true"
              style={{ background: DUTY_EMBLEM }}
              className="size-[1.875rem] shrink-0 rounded-[4px] shadow-[0_0_0_1px_rgb(0_0_0/70%),inset_0_0_0_1px_rgb(154_160_158/90%),inset_0_0_0_2px_rgb(0_0_0/30%)]"
            />
            <div className="flex flex-1 flex-col gap-1 [&>*]:data-[size=sm]:h-[1.125rem]">
              <Select defaultValue="raids" items={CATEGORIES} disabled>
                {/*
                 * Locked, the game sinks the capsule into the window: near-black
                 * (#1c1c1c–#222 in the reference) with grey letters (#747774).
                 * The theme's inset well draws it (Dark #222 to #2a2a2b; a pale
                 * sunken tan on the light themes).
                 */}
                <SelectTrigger
                  size="sm"
                  aria-label="Duty category"
                  className="w-[11.75rem] data-disabled:shadow-[inset_0_1px_2px_rgb(0_0_0/55%),0_1px_0_rgb(255_255_255/7%)] data-disabled:[background:linear-gradient(to_bottom,var(--xiv-inset-from),var(--xiv-inset-to))]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="raids">Raids</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="dun-scaith" items={DUTIES}>
                <SelectTrigger size="sm" aria-label="Duty" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dun-scaith">Dun Scaith</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <SectionLabel className="mt-1.5">Objective</SectionLabel>
          <RadioGroup
            defaultValue="None"
            aria-label="Objective"
            className="mt-px grid-cols-[10rem_1fr] gap-x-0 gap-y-0 pl-6"
          >
            {OBJECTIVES.map((objective) => (
              <Choice key={objective} value={objective}>
                {objective}
              </Choice>
            ))}
          </RadioGroup>
          <SectionLabel className="mt-[3px]">Play Style</SectionLabel>
          <Toggle className="mt-px h-5 pl-5">
            <NameplateIcon icon="sprout" aria-label="" className="size-3.5" />
            Beginners/first-timers welcome
          </Toggle>
          <SectionLabel className="mt-1.5">
            <label htmlFor="pf-comment">Comment</label>
          </SectionLabel>
          <div className="mt-0.5 flex flex-col">
            <div className="relative">
              {/*
               * The field's text is transparent, selected or not, and the
               * overlay draws it, so each glyph and its shadow is painted once.
               * The field paints only the selection's fill, under the overlay.
               * Forced colours would force the field's ink visible, so there the
               * overlay steps aside and the field draws its own text and
               * selection in system colours, braces and all.
               */}
              <Textarea
                ref={commentRef}
                id="pf-comment"
                value={comment}
                rows={MAX_LINES}
                aria-describedby={cn(
                  commentError && "pf-comment-error",
                  "pf-comment-left pf-comment-lines pf-comment-limits"
                )}
                className="peer pr-8 text-transparent caret-xiv-input-text [text-shadow:none] selection:text-transparent forced-colors:text-[CanvasText] forced-colors:selection:text-[HighlightText]"
                onValueChange={changeComment}
                onBlur={() => {
                  setCommentError("")
                  window.clearTimeout(remainingTimer.current)
                }}
              />
              <span id="pf-comment-limits" className="sr-only">
                Up to {LIMIT} characters, each counted as you see it, with an
                auto-translate entry counting as {AUTO_TRANSLATE_CHARACTERS};
                and up to {MAX_LINES} lines, counting wrapped ones.
              </span>
              <div
                ref={overlayRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden px-1.5 py-0.5 pr-8 font-xiv-body text-[0.75rem] leading-[1.3] wrap-break-word whitespace-pre-wrap text-xiv-input-text transition-[filter] duration-100 [text-shadow:0_1px_1px_rgb(0_0_0/45%)] peer-hover:brightness-110 peer-disabled:opacity-50 forced-colors:hidden"
              >
                <Highlighted text={comment} selection={selection} />
              </div>
              <span
                id="pf-comment-lines"
                className="pointer-events-none absolute right-1.5 bottom-0.5 font-xiv-body text-[0.875rem] leading-none tracking-[0.08em] text-xiv-placeholder tabular-nums transition-[filter] duration-100 peer-hover:brightness-110"
              >
                <span aria-hidden="true">
                  {lines}/{MAX_LINES}
                </span>
                <span className="sr-only">
                  {lines} of {MAX_LINES} lines used
                </span>
              </span>
            </div>
            <div className="relative -mt-0.5 flex justify-end">
              {/* Why an edit was refused, in the space left of the count; empty at rest. */}
              <p
                id="pf-comment-error"
                className="absolute top-1 left-0 text-[0.75rem] leading-4 text-xiv-menu-error xiv-outline"
              >
                {commentError}
              </p>
              <span
                id="pf-comment-left"
                className="pr-0.5 font-xiv-body text-[1.1875rem] leading-tight text-xiv-message tabular-nums xiv-outline"
              >
                {LIMIT - used}
                <span className="sr-only"> characters remaining</span>
              </span>
            </div>
            <p aria-live="polite" className="sr-only">
              <span key={announcement.count}>{announcement.text}</span>
            </p>
          </div>
          <SectionLabel className="-mt-1">Role(s)</SectionLabel>
          <p
            id="pf-party-size"
            className="mt-1 ml-[calc(1.5rem+5.5rem+8.5px)] text-[0.75rem] leading-none text-xiv-message xiv-outline"
          >
            Full Party
          </p>
          {/* Each party is a row: its name, then its slots, named by role for screen readers. */}
          <ul
            aria-label="Party slots"
            aria-describedby="pf-party-size"
            className="mt-px flex flex-col gap-y-[7px] pl-6"
          >
            {ALLIANCES.map((alliance, row) => (
              <li key={alliance} className="flex items-center gap-x-[8.5px]">
                <span className="w-[5.5rem] shrink-0 text-[0.9375rem] text-xiv-text xiv-outline">
                  {alliance}
                </span>
                <span
                  role="img"
                  aria-label={describeParty(row === 0)}
                  className="flex gap-x-[8.5px]"
                >
                  {SLOTS.map((role, index) => (
                    <Slot
                      key={index}
                      role={role}
                      leader={row === 0 && index === 0}
                    />
                  ))}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-1.5 flex h-5 items-center gap-1.5 pl-2.5 text-[0.875rem] text-xiv-text xiv-outline">
            <span
              aria-hidden="true"
              className="grid size-[1.0625rem] place-items-center rounded-full bg-[radial-gradient(circle_at_45%_35%,#6a6a6a,#333_70%)] text-[#d8d8d8] shadow-[0_0_0_1px_rgb(0_0_0/70%)]"
            >
              <RefreshCcw className="size-2.5" strokeWidth={3} />
            </span>
            Remove role restrictions for all remaining openings.
          </p>
          <Toggle className="mt-0.5 pl-[11px] text-xiv-text">
            Unselect Classes
          </Toggle>
          <Note tone="notice" className="mt-0.5 pl-[3px]">
            Party matching is unavailable for alliances. To form an alliance,
            three full parties are required (or three parties of at least one
            member each if using undersized parties).
          </Note>
        </WindowContent>
        <div aria-hidden="true" className="mt-1.5 mb-1 xiv-rule-vertical" />
        <WindowContent className="min-w-0 gap-0 pt-1.5 pr-4 pb-2.5 pl-[13px]">
          <Band>Search Area</Band>
          <RadioGroup
            defaultValue="data-center"
            aria-label="Search Area"
            className="mt-0.5 gap-0 pl-[9px]"
          >
            <Choice value="data-center">
              Recruit Members Across Data Center
            </Choice>
            <Note>{DATA_CENTER_NOTE}</Note>
            <Choice value="world">Recruit Members Across World Server</Choice>
          </RadioGroup>
          <Toggle
            className="pl-[9px]"
            checked={privateParty}
            onCheckedChange={(checked) => {
              setPrivateParty(checked)
              if (!checked) setPasswordError("")
            }}
          >
            Form a Private Party
          </Toggle>
          <div className="flex items-center justify-end gap-2.5 pr-[3.75rem]">
            {/* The reference keeps this label at full ink while the field is off (#bdb39d, as "Form a Private Party"). */}
            <label
              htmlFor="pf-password"
              className="text-[0.875rem] xiv-outline"
            >
              Party Password (Up to {PASSWORD_DIGITS} digits)
            </label>
            <div className="relative">
              {/*
               * Digits only, checked on every edit (typing, paste, drop), not
               * just hinted by the keyboard. Disabled, it keeps the reference's
               * sunken well: a dark top edge over a flat grey barely dimmed
               * (#525552 there); only the label dims.
               */}
              <Input
                ref={passwordRef}
                id="pf-password"
                inputMode="numeric"
                pattern={`[0-9]{0,${PASSWORD_DIGITS}}`}
                autoComplete="off"
                spellCheck={false}
                value={password}
                disabled={!privateParty}
                aria-describedby={
                  passwordError ? "pf-password-error" : undefined
                }
                onValueChange={changePassword}
                onBlur={() => setPasswordError("")}
                className="h-5 w-[4.25rem] disabled:opacity-90 disabled:shadow-[inset_0_1px_2px_rgb(0_0_0/70%),inset_0_-1px_0_rgb(255_255_255/9%),0_0_0_1px_rgb(0_0_0/40%)]"
              />
              {/* Why an edit was refused, on a plate under the field; nothing at rest. */}
              <p
                id="pf-password-error"
                className={cn(
                  "absolute top-full right-0 z-10 mt-1 w-max max-w-[18rem] text-[0.75rem] leading-4",
                  passwordError &&
                    "xiv-menu px-2 py-1 text-xiv-menu-error xiv-outline"
                )}
              >
                {passwordError}
              </p>
            </div>
          </div>
          <Band className="mt-1">Conditions</Band>
          <RadioGroup
            defaultValue="none"
            aria-label="Conditions"
            className="mt-0.5 grid-cols-[10.25rem_1fr] gap-0 pl-[9px]"
          >
            <Choice value="none" className="col-span-2">
              None
            </Choice>
            <Choice value="complete">Duty Complete</Choice>
            <Choice value="incomplete">Duty Incomplete</Choice>
          </RadioGroup>
          <Note className="pl-[9px]">{CONDITIONS_NOTE}</Note>
          <div className="mt-[13px] flex items-center gap-1 pl-[9px]">
            <Toggle
              className="mr-auto"
              checked={itemLevel}
              onCheckedChange={setItemLevel}
            >
              Avg. Item Lv.
            </Toggle>
            <NumberField
              defaultValue={235}
              min={LEVEL_MIN}
              max={LEVEL_MAX}
              disabled={!itemLevel}
            >
              <NumberFieldGroup aria-label="Minimum average item level">
                <NumberFieldInput
                  aria-label="Minimum average item level"
                  className="h-[1.375rem] w-[2.875rem]"
                />
                <NumberFieldIncrement
                  aria-label="Increase minimum average item level"
                  className={STEPPER}
                />
                <NumberFieldDecrement
                  aria-label="Decrease minimum average item level"
                  className={STEPPER}
                />
              </NumberFieldGroup>
            </NumberField>
            <span className="pr-[0.9375rem] text-[0.8125rem] xiv-outline">
              or Above
            </span>
          </div>
          <Band className="mt-1.5">Duty Finder Settings</Band>
          <Toggle className="mt-0.5 pl-[9px]">Undersized Party</Toggle>
          <Toggle className="mt-[3px] pl-[9px]">Minimum IL</Toggle>
          <Note tone="notice" className="pl-[9px]">
            ※Settings assigned here are for display only. To change actual
            settings, you must access the Duty Finder interface.
          </Note>
          <Band className="mt-[1.125rem]">Loot Rules</Band>
          <RadioGroup
            defaultValue="none"
            aria-label="Loot Rules"
            disabled
            className="mt-0.5 grid-cols-[8.875rem_1fr] gap-0 pl-[9px]"
          >
            <Choice value="none">None</Choice>
            <Choice value="greed">Greed Only</Choice>
            <Choice value="lootmaster">Lootmaster</Choice>
          </RadioGroup>
          <Note tone="notice" className="pl-[9px]">
            ※Settings assigned here are for display only. To change actual
            settings, you must access the Duty Finder or Exploratory Missions
            interface.
          </Note>
          <Band className="mt-1">Language</Band>
          <ToggleGroup
            variant="outline"
            size="sm"
            multiple
            defaultValue={LANGUAGES}
            aria-label="Language"
            spacing={0.375}
            className="mt-1 pl-3"
          >
            {LANGUAGES.map((language) => (
              <ToggleGroupItem
                key={language}
                value={language}
                /*
                 * 30 x 31 tiles 1.5px apart in a two-tone gold rim (the reference:
                 * 18 x 19 at a 19px pitch, rim #96815c over #7a6648). Lit letters are cream on the chosen face (the reference
                 * samples #e4dabe to #fbf5e7); a resting tile keeps the dimmer
                 * pill letters.
                 */
                className={cn(
                  "h-[1.9375rem] min-h-0 w-[1.875rem] min-w-0 rounded-[4px] bg-[linear-gradient(to_bottom,var(--xiv-button-top),var(--xiv-button-bottom))] p-0 text-[0.9375rem] font-bold text-xiv-button-text-dim shadow-[inset_0_0_0_1px_rgb(255_255_255/8%),0_0_0_1px_var(--xiv-button-edge)] hover:brightness-110 [&>[data-slot=toggle-group-item-mark]]:hidden",
                  "data-pressed:text-[#f4ead2] data-pressed:shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--xiv-gold),black_14%),inset_0_0_0_2.5px_color-mix(in_oklab,var(--xiv-gold),black_38%),inset_0_-3.5px_0_rgb(0_0_0/40%),inset_0_3.5px_0_rgb(255_255_255/12%),0_0_0_1px_var(--xiv-button-edge)] data-pressed:[text-shadow:0_1px_1px_rgb(0_0_0/80%)]",
                  CHOSEN_STOPS,
                  /*
                   * Cream letters allow a lighter body than gold does (L 0.50; the
                   * reference is #5a5a5b to #625e65). The reference face is glossy:
                   * a bright top fifth (#929392, L +0.15), a dip under it (#525155),
                   * the body, a lift (#6e6d6e) and a dark base line (#444851).
                   */
                  "[--chosen-cap:0.5] data-pressed:bg-[linear-gradient(to_bottom,oklch(from_var(--chosen-body)_calc(l_+_0.15)_c_h),oklch(from_var(--chosen-body)_calc(l_+_0.13)_c_h)_20%,oklch(from_var(--chosen-body)_calc(l_-_0.05)_c_h)_26%,var(--chosen-body)_44%,var(--chosen-body)_78%,oklch(from_var(--chosen-body)_calc(l_+_0.05)_c_h)_90%)]"
                )}
              >
                {language}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </WindowContent>
      </div>
      <WindowFooter className="justify-between px-5 pt-1.5 pb-[13px]">
        <Button
          size="sm"
          autoFocus={focus === "reset"}
          className="min-w-[8.25rem]"
          onClick={onReset}
        >
          Reset
        </Button>
        <div className="flex gap-6">
          <Button size="sm" className="min-w-[8.75rem]" onClick={onRecruit}>
            Recruit Members
          </Button>
          <Button size="sm" className="min-w-[8.5rem]" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </WindowFooter>
    </>
  )
}

export default function TextareaDemo() {
  const [open, setOpen] = React.useState(true)
  const [form, setForm] = React.useState(0)
  const [focus, setFocus] = React.useState<Focus>(null)
  /* Outside the game composition: what a control would do. */
  const [note, post, revision] = useStageNote()
  /* The title bar's cross and Cancel both close the window. */
  const close = () => {
    post("")
    setOpen(false)
  }

  return (
    <div className="flex flex-col">
      {open ? (
        <Window className="w-[53.5rem] shrink-0">
          <WindowHeader>
            <WindowTitle>Recruitment Criteria</WindowTitle>
            <WindowClose onClick={close} />
          </WindowHeader>
          <RecruitmentCriteria
            key={form}
            focus={focus}
            onReset={() => {
              post("")
              setFocus("reset")
              setForm((current) => current + 1)
            }}
            onRecruit={() =>
              post(
                "Recruit Members would list your party in the Party Finder with these criteria. Recruiting isn't part of this example, so the criteria stay as entered."
              )
            }
            onClose={close}
            onNote={post}
          />
        </Window>
      ) : (
        /* Mounts only after a close, so focus lands here rather than on the page. */
        <Button
          autoFocus
          className="self-center"
          onClick={() => {
            setFocus("kind")
            setForm((current) => current + 1)
            setOpen(true)
          }}
        >
          Recruitment Criteria
        </Button>
      )}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
