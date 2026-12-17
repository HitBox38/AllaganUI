"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { PlusIcon, SettingsIcon, XIcon } from "lucide-react"

import {
  ChatLog,
  ChatLogBar,
  ChatLogButton,
  ChatLogChannel,
  ChatLogChannelContent,
  ChatLogChannelItem,
  ChatLogChannelTrigger,
  ChatLogField,
  ChatLogInput,
  ChatLogMessage,
  ChatLogPanel,
  ChatLogTab,
  ChatLogTabs,
  ChatLogTime,
} from "@/registry/allagan/ui/chat-log"
import { Button } from "@/registry/allagan/ui/button"
import {
  DropdownMenu,
  DropdownMenuRadioGroup,
} from "@/registry/allagan/ui/dropdown-menu"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

const MODES = [
  "Tell",
  "Say",
  "Party",
  "Alliance",
  "Yell",
  "Shout",
  "Free Company",
]

/*
 * The General log from the chat guide. The open chat mode menu hides the start
 * of each player line there, so only the visible ends are shown, indented to
 * where they appear. null rows are lines the menu hides completely. A sliver
 * is a letter the menu edge cuts in half: it is drawn, mostly under the menu,
 * but not read out.
 */
const SAY_TAILS: ({ sliver?: string; text: string } | null)[] = [
  null,
  { text: "e else new on? I just started today" },
  { text: "ya" },
  { text: "arted yesterday" },
  { text: "guys" },
  { text: "e know if you need help with anything, okay?" },
  { sliver: "t", text: "hanks" },
  null,
  { sliver: "t", text: " mention it" },
]

/* Event: the NPC lines from the Gridania HUD overview. */
const NAOH = [
  "Naoh Gamduhla: I first stumbled into the Carline Canopy after the Calamity, having lost my family, my livelihood, and the will to carry on.",
  "Naoh Gamduhla: There were times when my grief was so crippling, I could barely speak. But Mother Miounne gave me a purpose and a place to heal, and here I've stayed.",
]

/*
 * Battle: the [15:05] block of a Reaper's battle log (grok-ui-themes-classic-ff-layout-03).
 * Damage lines are rose and status lines periwinkle in the default log colors;
 * the arrow marks a line about the player's own action. "hit" is the outgoing
 * damage mark, "hurt" the incoming one, "status" a status icon.
 */
type BattleTone = "action" | "damage" | "effect"
type BattleMark = "hit" | "hurt" | "status"
const BATTLE: {
  tone: BattleTone
  arrow?: boolean
  parts: (string | { mark: BattleMark })[]
}[] = [
  { tone: "action", parts: ["You use Grim Swathe."] },
  {
    tone: "damage",
    arrow: true,
    parts: ["Critical! The center apa takes ", { mark: "hit" }, "6976 damage."],
  },
  {
    tone: "effect",
    arrow: true,
    parts: ["You gain the effect of ", { mark: "status" }, "Soul Reaver."],
  },
  {
    tone: "effect",
    parts: ["You lose the effect of ", { mark: "status" }, "Soul Reaver."],
  },
  {
    tone: "damage",
    parts: [
      "The center apa hits Stubby for ",
      { mark: "hurt" },
      "3343 damage.",
    ],
  },
  { tone: "action", parts: ["You use Slice."] },
  {
    tone: "damage",
    arrow: true,
    parts: ["The center apa takes ", { mark: "hit" }, "9079 damage."],
  },
  {
    tone: "damage",
    parts: [
      "Critical! Stubby hits the center apa for ",
      { mark: "hit" },
      "3647 damage.",
    ],
  },
  {
    tone: "damage",
    parts: ["You hit the center apa for ", { mark: "hit" }, "2705 damage."],
  },
  { tone: "action", parts: ["Stubby begins casting Choco Regen."] },
  {
    tone: "damage",
    parts: [
      "The center apa hits Stubby for ",
      { mark: "hurt" },
      "3340 damage.",
    ],
  },
  { tone: "action", parts: ["You use Slice."] },
  {
    tone: "damage",
    arrow: true,
    parts: [
      "Direct hit! The center apa takes ",
      { mark: "hit" },
      "11696 damage.",
    ],
  },
  { tone: "action", parts: ["Stubby casts Choco Regen."] },
  {
    tone: "effect",
    arrow: true,
    parts: ["Stubby gains the effect of ", { mark: "status" }, "Choco Regen."],
  },
  { tone: "action", parts: ["You defeat the center apa."] },
  {
    tone: "effect",
    parts: ["You lose the effect of ", { mark: "status" }, "Choco Regen."],
  },
  {
    tone: "effect",
    parts: ["Stubby loses the effect of ", { mark: "status" }, "Choco Surge."],
  },
  {
    tone: "effect",
    parts: ["Stubby loses the effect of ", { mark: "status" }, "Choco Regen."],
  },
]

/* Default Log Window battle colors, sampled through the layout overlay. */
const BATTLE_COLOR: Record<BattleTone, string> = {
  action: "var(--xiv-say)",
  damage: "#efa9ab",
  effect: "#b4c7ee",
}

function BattleArrow({ tone }: { tone: BattleTone }) {
  return (
    <svg
      viewBox="0 0 14 10"
      aria-hidden="true"
      className="mx-1.5 inline-block h-[0.55em] align-[0.05em]"
      fill={tone === "damage" ? "#d85a4c" : "#6f9be0"}
    >
      <path d="M0 3.4h7.6V0L14 5 7.6 10V6.6H0z" />
    </svg>
  )
}

function BattleMarkIcon({ mark }: { mark: BattleMark }) {
  if (mark === "status") {
    return (
      <span aria-hidden="true" className="mr-0.5 inline-flex gap-px">
        <span className="inline-block size-[0.55em] rounded-[2px] bg-[#e07a2a] shadow-[inset_0_0_0_1px_#7a3a0c]" />
        <svg
          viewBox="0 0 10 10"
          className="inline-block h-[0.8em] fill-[#7fb3ea]"
        >
          <path d="M5 0 10 3.6V10H0V3.6zM3 5v3h4V5z" />
        </svg>
      </span>
    )
  }
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="mr-1 inline-block h-[0.85em]"
      fill={mark === "hit" ? "#8fb8f2" : "#e48ad8"}
    >
      <path d="M11.6.4 7.2 1.6 1.9 6.9.9 5.9 0 6.8l1.8 1.8L.2 10.2l1.6 1.6 1.6-1.6 1.8 1.8.9-.9-1-1 5.3-5.3z" />
    </svg>
  )
}

const TABS = [
  { value: "general", label: "General" },
  { value: "battle", label: "Battle" },
  { value: "event", label: "Event" },
]

/* The tab + adds: the fourth tab on the housing HUD. The log holds four tabs. */
const EXTRA_TAB = { value: "dialogue", label: "Dialogue" }

/*
 * The note quotes at most this many characters of what was typed, counted as
 * the reader sees them (graphemes), so an emoji or an accented letter is never
 * cut in half. One segmenter serves every quote. Where a runtime has no
 * Intl.Segmenter, characters fall back to code points, as in the other text
 * demos.
 */
const ECHO_LIMIT = 60

const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null

function* graphemes(text: string): Generator<string> {
  if (!segmenter) {
    yield* text
    return
  }
  for (const { segment } of segmenter.segment(text)) yield segment
}

/* Reads no further than grapheme 61: by then the answer is known. */
function quote(text: string) {
  let kept = ""
  let count = 0
  for (const grapheme of graphemes(text)) {
    if (++count > ECHO_LIMIT) return `${kept}…`
    kept += grapheme
  }
  return text
}

export default function ChatLogDemo() {
  const [mode, setMode] = React.useState("Say")
  const [tab, setTab] = React.useState("general")
  const [extraTab, setExtraTab] = React.useState(false)
  const [open, setOpen] = React.useState(true)
  const [draft, setDraft] = React.useState("")
  /* Outside the game composition: what Enter would do. Nothing is sent. */
  const [note, post, revision] = useStageNote()
  /* Adding a tab moves focus to it, since + is then disabled. */
  const extraTabRef = React.useRef<HTMLButtonElement>(null)
  /* Reopening moves focus back into the log, to its close button. */
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const reopened = React.useRef(false)
  React.useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])
  const tabs = extraTab ? [...TABS, EXTRA_TAB] : TABS
  const send = () => {
    const text = draft.trim()
    if (!text) return
    post(
      `"${quote(text)}" would be sent to ${mode}. Chat isn't sent in this example.`
    )
    setDraft("")
  }
  /* The note can quote what was typed, so it goes with the window. */
  const close = () => {
    post("")
    setOpen(false)
  }
  /* A note belongs to the conversation it was posted in: a new tab, or another one, clears it. */
  const changeTab = (next: string) => {
    if (next !== tab) post("")
    setTab(next)
  }
  if (!open)
    return (
      <div className="flex flex-col">
        {/* Mounts only after Close, so focus lands here instead of on the page. */}
        <Button
          autoFocus
          onClick={() => {
            reopened.current = true
            setOpen(true)
          }}
        >
          Log Window
        </Button>
        <StageNote revision={revision}>{note}</StageNote>
      </div>
    )
  /*
   * The reference's 34.5rem, capped to the stage on a narrow screen so both
   * ends of the input line stay in view while typing. The tab strip then
   * scrolls on its own.
   */
  return (
    <div className="flex max-w-full flex-col">
      <ChatLog
        value={tab}
        onValueChange={(value) => changeTab(String(value))}
        className="h-[18.75rem] w-[34.5rem] max-w-full shrink-0"
      >
        <ChatLogPanel value="general">
          {/* Older lines the guide's log has scrolled past: room for the gold scrollbar, no text. */}
          <div aria-hidden="true" className="h-32 shrink-0" />
          <ChatLogMessage channel="system">Screenshot saved.</ChatLogMessage>
          {SAY_TAILS.map((tail, index) =>
            tail === null ? (
              <ChatLogMessage key={index} aria-hidden="true">
                {" "}
              </ChatLogMessage>
            ) : (
              <ChatLogMessage
                key={index}
                className={
                  tail.sliver ? "pl-[calc(9.725rem-5.4px)]" : "pl-[9.725rem]"
                }
              >
                …
                {tail.sliver ? (
                  <span aria-hidden="true">{tail.sliver}</span>
                ) : null}
                {tail.text}
              </ChatLogMessage>
            )
          )}
        </ChatLogPanel>
        <ChatLogPanel value="battle">
          {BATTLE.map((line, index) => (
            <ChatLogMessage
              key={index}
              style={
                {
                  "--chat-color": BATTLE_COLOR[line.tone],
                } as React.CSSProperties
              }
            >
              <ChatLogTime className="mr-0">[15:05]</ChatLogTime>
              {line.arrow ? <BattleArrow tone={line.tone} /> : null}
              {line.parts.map((part, key) =>
                typeof part === "string" ? (
                  <React.Fragment key={key}>{part}</React.Fragment>
                ) : (
                  <BattleMarkIcon key={key} mark={part.mark} />
                )
              )}
            </ChatLogMessage>
          ))}
        </ChatLogPanel>
        <ChatLogPanel value="event">
          {NAOH.map((line) => (
            <ChatLogMessage key={line} channel="npc">
              {line}
            </ChatLogMessage>
          ))}
        </ChatLogPanel>
        {extraTab ? <ChatLogPanel value={EXTRA_TAB.value} /> : null}
        <ChatLogInput>
          <ChatLogChannel>{mode}</ChatLogChannel>
          <DropdownMenu>
            <ChatLogChannelTrigger />
            <ChatLogChannelContent sideOffset={-10}>
              <DropdownMenuRadioGroup value={mode} onValueChange={setMode}>
                {MODES.map((item) => (
                  <ChatLogChannelItem key={item} value={item}>
                    {item}
                  </ChatLogChannelItem>
                ))}
              </DropdownMenuRadioGroup>
            </ChatLogChannelContent>
          </DropdownMenu>
          <ChatLogField
            value={draft}
            onValueChange={(value) => setDraft(String(value))}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault()
                send()
              }
            }}
          />
        </ChatLogInput>
        <ChatLogBar>
          <ChatLogTabs>
            {tabs.map((item) => (
              <ChatLogTab
                key={item.value}
                value={item.value}
                ref={item.value === EXTRA_TAB.value ? extraTabRef : undefined}
              >
                {item.label}
              </ChatLogTab>
            ))}
          </ChatLogTabs>
          <ChatLogButton
            aria-label="Add tab"
            disabled={extraTab}
            onClick={() => {
              flushSync(() => {
                setExtraTab(true)
                changeTab(EXTRA_TAB.value)
              })
              const added = extraTabRef.current
              added?.focus({ preventScroll: true })
              added?.scrollIntoView({ block: "nearest", inline: "nearest" })
            }}
          >
            <PlusIcon />
          </ChatLogButton>
          {/* The cog opens the Log Window settings, which no chat reference shows. */}
          <ChatLogButton
            aria-label="Log window settings"
            onClick={() =>
              post("Opens the log window settings. Not part of this example.")
            }
          >
            <SettingsIcon />
          </ChatLogButton>
          <ChatLogButton ref={closeRef} aria-label="Close" onClick={close}>
            <XIcon />
          </ChatLogButton>
        </ChatLogBar>
      </ChatLog>
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
