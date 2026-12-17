"use client"

import type * as React from "react"
import { PlusIcon, SettingsIcon, XIcon } from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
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

/*
 * A chat window whose tab and mode start from the controls but still change
 * from its own tabs and mode menu: the playground remounts it when the
 * controls change.
 */
function ChatLogPreview({
  tab,
  mode,
  children,
}: {
  tab: string
  mode: string
  children: React.ReactNode
}) {
  return (
    <ChatLog defaultValue={tab} className="h-[18.75rem] w-[34.5rem] max-w-full">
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
        <DropdownMenu>
          <ChatLogChannelTrigger />
          <ChatLogChannelContent sideOffset={-10}>
            <DropdownMenuRadioGroup defaultValue={mode}>
              {MODES.map((item) => (
                <ChatLogChannelItem key={item} value={item}>
                  {item}
                </ChatLogChannelItem>
              ))}
            </DropdownMenuRadioGroup>
          </ChatLogChannelContent>
        </DropdownMenu>
        <ChatLogField />
      </ChatLogInput>
      <ChatLogBar>
        <ChatLogTabs>
          {TABS.map((item) => (
            <ChatLogTab key={item.value} value={item.value}>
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
        <ChatLogButton aria-label="Close">
          <XIcon />
        </ChatLogButton>
      </ChatLogBar>
    </ChatLog>
  )
}

export default function ChatLogPlayground() {
  return (
    <Playground
      controls={{
        channel: { type: "select", options: CHANNELS, default: "npc" },
        sender: { type: "text", default: "Lyna" },
        message: {
          type: "text",
          default: "Now, first things first: you will need uniforms.",
        },
        time: { type: "boolean", label: "Timestamp", default: true },
        tab: {
          type: "select",
          label: "Open tab",
          options: TABS,
          default: "general",
        },
        mode: {
          type: "select",
          label: "Chat mode",
          options: MODES,
          default: "Say",
        },
      }}
      stageClassName="min-h-96"
      render={({ channel, sender, message, time, tab, mode }) => (
        <ChatLogPreview key={`${tab}-${mode}`} tab={tab} mode={mode}>
          <ChatLogMessage channel={channel}>
            {time ? <ChatLogTime>[16:05]</ChatLogTime> : null}
            {sender ? <ChatLogSender>{sender}: </ChatLogSender> : null}
            {message}
          </ChatLogMessage>
        </ChatLogPreview>
      )}
      code={({ channel, sender, message, time, tab, mode }) =>
        `<ChatLog defaultValue="${tab}">\n  <ChatLogPanel value="general">\n    <ChatLogMessage${attrs(
          { channel },
          { channel: "say" }
        )}>${time ? "\n      <ChatLogTime>[16:05]</ChatLogTime>" : ""}${
          sender ? `\n      <ChatLogSender>${sender}: </ChatLogSender>` : ""
        }\n      ${message}\n    </ChatLogMessage>\n  </ChatLogPanel>\n  <ChatLogPanel value="battle">…</ChatLogPanel>\n  <ChatLogPanel value="event">…</ChatLogPanel>\n  <ChatLogInput>\n    <ChatLogChannel>${mode}</ChatLogChannel>\n    <DropdownMenu>\n      <ChatLogChannelTrigger />\n      <ChatLogChannelContent>\n        <DropdownMenuRadioGroup defaultValue="${mode}">\n          {modes.map((mode) => (\n            <ChatLogChannelItem key={mode} value={mode}>\n              {mode}\n            </ChatLogChannelItem>\n          ))}\n        </DropdownMenuRadioGroup>\n      </ChatLogChannelContent>\n    </DropdownMenu>\n    <ChatLogField />\n  </ChatLogInput>\n  <ChatLogBar>\n    <ChatLogTabs>\n      <ChatLogTab value="general">General</ChatLogTab>\n      <ChatLogTab value="battle">Battle</ChatLogTab>\n      <ChatLogTab value="event">Event</ChatLogTab>\n    </ChatLogTabs>\n    <ChatLogButton aria-label="Add tab">\n      <PlusIcon />\n    </ChatLogButton>\n    <ChatLogButton aria-label="Log window settings">\n      <SettingsIcon />\n    </ChatLogButton>\n    <ChatLogButton aria-label="Close">\n      <XIcon />\n    </ChatLogButton>\n  </ChatLogBar>\n</ChatLog>`
      }
    />
  )
}
