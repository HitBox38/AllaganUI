"use client"

import type * as React from "react"
import { PlusIcon, SettingsIcon, XIcon } from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  heldOpen,
  hiddenState,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
import {
  CHAT_CHANNELS,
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
  ChatLogSender,
  ChatLogTab,
  ChatLogTabs,
  ChatLogTime,
  type ChatChannel,
} from "@/registry/allagan/ui/chat-log"
import {
  DropdownMenu,
  DropdownMenuRadioGroup,
} from "@/registry/allagan/ui/dropdown-menu"

const CHANNELS = Object.keys(CHAT_CHANNELS) as ChatChannel[]

const MODES = [
  "Tell",
  "Say",
  "Party",
  "Alliance",
  "Yell",
  "Shout",
  "Free Company",
] as const

const TABS = [
  { value: "general", label: "General" },
  { value: "battle", label: "Battle" },
  { value: "event", label: "Event" },
] as const

/* Lines from the Crystarium and Diabolos HUDs, and a Reaper's battle log. */
const GENERAL = [
  { channel: "system", text: "You spent 775 gil." },
  { channel: "system", text: "You have entered a sanctuary." },
] as const
const BATTLE = ["You use Slice.", "The center apa takes 9079 damage."]
const EVENT = [
  "Lyna: Better. More spirited than the Exarch's feeble attempts, certainly.",
  "Lyna: Go to the Crystalline Mean and report to Katliss. She will see you measured and fitted.",
]

type Tab = (typeof TABS)[number]["value"]
type Mode = (typeof MODES)[number]

type PreviewProps = {
  tab: Tab
  onTabChange: (tab: Tab) => void
  mode: Mode
  onModeChange: (mode: Mode) => void
  menuOpen: boolean
  onMenuOpenChange: (open: boolean) => void
  draft: string
  onDraftChange: (draft: string) => void
  fieldDisabled: boolean
  menuDisabled: boolean
  tabDisabled: boolean
  hidden: boolean
  onClose: () => void
  children: React.ReactNode
}

/* The whole chat window, with every state it keeps handed in. */
function ChatLogPreview({
  tab,
  onTabChange,
  mode,
  onModeChange,
  menuOpen,
  onMenuOpenChange,
  draft,
  onDraftChange,
  fieldDisabled,
  menuDisabled,
  tabDisabled,
  hidden,
  onClose,
  children,
}: PreviewProps) {
  return (
    <ChatLog
      value={tab}
      onValueChange={(next) => onTabChange((next ?? "general") as Tab)}
      hidden={hidden}
      className="h-[18.75rem] w-[34.5rem] max-w-full"
    >
      <ChatLogPanel value="general">
        {GENERAL.map((line) => (
          <ChatLogMessage key={line.text} channel={line.channel}>
            {line.text}
          </ChatLogMessage>
        ))}
        {children}
      </ChatLogPanel>
      <ChatLogPanel value="battle">
        {BATTLE.map((line) => (
          <ChatLogMessage key={line}>{line}</ChatLogMessage>
        ))}
      </ChatLogPanel>
      <ChatLogPanel value="event">
        {EVENT.map((line) => (
          <ChatLogMessage key={line} channel="npc">
            {line}
          </ChatLogMessage>
        ))}
      </ChatLogPanel>
      <ChatLogInput>
        <ChatLogChannel>{mode}</ChatLogChannel>
        <DropdownMenu
          open={menuOpen && !hidden}
          modal={false}
          onOpenChange={(next, details) => {
            if (!heldOpen(next, details)) onMenuOpenChange(next)
          }}
        >
          <ChatLogChannelTrigger disabled={menuDisabled} />
          <ChatLogChannelContent sideOffset={-10}>
            <DropdownMenuRadioGroup
              value={mode}
              onValueChange={(next) => onModeChange((next ?? "Say") as Mode)}
            >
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
          onValueChange={(next) => onDraftChange(String(next))}
          disabled={fieldDisabled}
        />
      </ChatLogInput>
      <ChatLogBar>
        <ChatLogTabs>
          {TABS.map((item) => (
            <ChatLogTab
              key={item.value}
              value={item.value}
              disabled={tabDisabled && item.value === "event"}
            >
              {item.label}
            </ChatLogTab>
          ))}
        </ChatLogTabs>
        <ChatLogButton aria-label="Add tab">
          <PlusIcon />
        </ChatLogButton>
        <ChatLogButton aria-label="Log window settings">
          <SettingsIcon />
        </ChatLogButton>
        <ChatLogButton aria-label="Close" onClick={onClose}>
          <XIcon />
        </ChatLogButton>
      </ChatLogBar>
    </ChatLog>
  )
}

export default function ChatLogPlayground() {
  return (
    <Playground
      states={{
        tab: {
          type: "select",
          prop: "value",
          options: TABS,
          default: "general",
          note: "The open tab. Pick a tab under the log and this follows.",
        },
        mode: {
          type: "select",
          prop: "value",
          of: "DropdownMenuRadioGroup",
          options: MODES,
          default: "Say",
          note: "The chat mode: the tick in the mode menu, and the name over the field.",
        },
        menuOpen: {
          type: "boolean",
          prop: "open",
          of: "DropdownMenu",
          default: false,
          note: "Shows the chat mode menu. The speech bubble button sets it too.",
        },
        draft: {
          type: "text",
          prop: "value",
          of: "ChatLogField",
          default: "",
          note: "What is typed in the field.",
        },
        fieldDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "ChatLogField",
          default: false,
          note: "Dims the field and stops typing.",
        },
        menuDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "ChatLogChannelTrigger",
          default: false,
          note: "Dims the speech bubble button, so the mode can't change.",
        },
        tabDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "ChatLogTab",
          default: false,
          note: "Greys out the Event tab and keeps it from opening.",
        },
        hidden: {
          ...hiddenState,
          note: "Takes the log off the screen. Its round close button sets this.",
        },
      }}
      controls={{
        channel: { type: "select", options: CHANNELS, default: "npc" },
        sender: { type: "text", default: "Lyna" },
        message: {
          type: "text",
          default: "Now, first things first: you will need uniforms.",
        },
        time: { type: "boolean", label: "Timestamp", default: true },
      }}
      stageClassName="min-h-96"
      render={({ channel, sender, message, time, ...log }, set) => (
        <ChatLogPreview
          {...log}
          onTabChange={(tab) => set("tab", tab)}
          onModeChange={(mode) => set("mode", mode)}
          onMenuOpenChange={(open) => set("menuOpen", open)}
          onDraftChange={(draft) => set("draft", draft)}
          onClose={() => set("hidden", true)}
        >
          <ChatLogMessage channel={channel}>
            {time ? <ChatLogTime>[16:05]</ChatLogTime> : null}
            {sender ? <ChatLogSender>{sender}: </ChatLogSender> : null}
            {message}
          </ChatLogMessage>
        </ChatLogPreview>
      )}
      code={({
        channel,
        sender,
        message,
        time,
        tab,
        mode,
        menuOpen,
        draft,
        fieldDisabled,
        menuDisabled,
        tabDisabled,
        hidden,
      }) =>
        [
          stateLine("tab", tab, "string | null").trimEnd(),
          stateLine("mode", mode, "string | null").trimEnd(),
          stateLine("open", menuOpen).trimEnd(),
          stateLine("draft", draft).trimEnd(),
          stateLine("hidden", hidden).trimEnd(),
          "",
          `const modes = ${JSON.stringify(MODES)}`,
          "",
          `<ChatLog${attrs(controlled("value", "onValueChange", "tab"))} hidden={hidden}>`,
          '  <ChatLogPanel value="general">',
          `    <ChatLogMessage${attrs({ channel }, { channel: "say" })}>`,
          time ? "      <ChatLogTime>[16:05]</ChatLogTime>" : null,
          sender
            ? `      <ChatLogSender>${jsxText(sender)}: </ChatLogSender>`
            : null,
          `      ${jsxText(message)}`,
          "    </ChatLogMessage>",
          "  </ChatLogPanel>",
          '  <ChatLogPanel value="battle">…</ChatLogPanel>',
          '  <ChatLogPanel value="event">…</ChatLogPanel>',
          "  <ChatLogInput>",
          "    <ChatLogChannel>{mode}</ChatLogChannel>",
          `    <DropdownMenu${attrs(controlled("open", "onOpenChange"))}>`,
          `      <ChatLogChannelTrigger${attrs({ disabled: menuDisabled })} />`,
          "      <ChatLogChannelContent>",
          `        <DropdownMenuRadioGroup${attrs(controlled("value", "onValueChange", "mode"))}>`,
          "          {modes.map((item) => (",
          "            <ChatLogChannelItem key={item} value={item}>",
          "              {item}",
          "            </ChatLogChannelItem>",
          "          ))}",
          "        </DropdownMenuRadioGroup>",
          "      </ChatLogChannelContent>",
          "    </DropdownMenu>",
          `    <ChatLogField${attrs({ ...controlled("value", "onValueChange", "draft"), disabled: fieldDisabled })} />`,
          "  </ChatLogInput>",
          "  <ChatLogBar>",
          "    <ChatLogTabs>",
          '      <ChatLogTab value="general">General</ChatLogTab>',
          '      <ChatLogTab value="battle">Battle</ChatLogTab>',
          `      <ChatLogTab${attrs({ value: "event", disabled: tabDisabled })}>Event</ChatLogTab>`,
          "    </ChatLogTabs>",
          '    <ChatLogButton aria-label="Add tab">',
          "      <PlusIcon />",
          "    </ChatLogButton>",
          '    <ChatLogButton aria-label="Log window settings">',
          "      <SettingsIcon />",
          "    </ChatLogButton>",
          '    <ChatLogButton aria-label="Close" onClick={() => setHidden(true)}>',
          "      <XIcon />",
          "    </ChatLogButton>",
          "  </ChatLogBar>",
          "</ChatLog>",
        ]
          .filter((line) => line !== null)
          .join("\n")
      }
    />
  )
}
