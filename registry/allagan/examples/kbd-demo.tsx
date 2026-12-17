"use client"

import * as React from "react"
import { cn } from "cn"

import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { Kbd } from "@/registry/allagan/ui/kbd"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/allagan/ui/tabs"
import {
  Window,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/*
 * Four tabs to a row. The fourth tab of the first row is cut off at the edge of
 * the reference with no letters showing. no reference: its label isn't
 * readable, so it stays blank rather than guessed. Its accessible name says
 * only that, so it doesn't read as a keybind category of its own.
 */
const UNREAD_TAB = "Tab, label not readable"
const TABS = [
  "Movement",
  "Targeting",
  "Shortcuts",
  UNREAD_TAB,
  "System",
  "Hotbar",
  "Gamepad",
]
type Binding = { command: string; key: string }

const SLOTS: Binding[] = [
  { command: "Hotbar 1 - Slot 1", key: "" },
  { command: "Hotbar 1 - Slot 2", key: "2" },
  { command: "Hotbar 1 - Slot 3", key: "3" },
  { command: "Hotbar 1 - Slot 4", key: "4" },
  { command: "Hotbar 1 - Slot 5", key: "5" },
  { command: "Hotbar 1 - Slot 6", key: "6" },
  { command: "Hotbar 1 - Slot 7", key: "7" },
]

/*
 * The other categories have no reference; the crop shows only the Hotbar page.
 * Movement and Targeting follow the official manual's Basic Controls tables,
 * commands and keys as printed there
 * (https://na.finalfantasyxiv.com/game_manual/operation/, Last Update
 * 12/01/2026). The pages we have no source for keep only their column
 * headings.
 */
const PAGES: Record<string, Binding[]> = {
  Movement: [
    { command: "Move Forward", key: "W" },
    { command: "Move Back", key: "S" },
    { command: "Turn Left", key: "A" },
    { command: "Turn Right", key: "D" },
    { command: "Strafe Left", key: "Q" },
    { command: "Strafe Right", key: "E" },
    { command: "Jump", key: "Spacebar" },
    { command: "Draw & Sheathe Weapon/Dismount", key: "Z" },
    { command: "Toggle Between Run/Walk", key: "NUM/" },
    { command: "Turn On/Off Auto-run", key: "R" },
  ],
  Targeting: [
    { command: "Cycle Through Enemies (Nearest to Farthest)", key: "Tab" },
    {
      command: "Cycle Through Enemies (Farthest to Nearest)",
      key: "Shift+Tab",
    },
    { command: "Face Target", key: "F" },
    { command: "Target Self", key: "F1" },
    { command: "Target Members in Party List", key: "F2–F8" },
    { command: "Target Pet/Familiar", key: "F9" },
    { command: "Target the Target of Your Current Target", key: "T" },
    { command: "Target Enemy Attacking You", key: "Shift+T" },
    { command: "Target Focus Target", key: "F10" },
    { command: "Target Nearest Enemy", key: "F11" },
    { command: "Target Nearest NPC or Object", key: "F12" },
    { command: "Set/Clear Focus Target", key: "Shift+F" },
    { command: "Cycle Up Through Enmity List", key: "Ctrl+NUM8" },
    { command: "Cycle Down Through Enmity List", key: "Ctrl+NUM2" },
    { command: "Cycle Through Alliance List (Forward)", key: "Ctrl+NUM6" },
    { command: "Cycle Through Alliance List (Backward)", key: "Ctrl+NUM4" },
  ],
  Shortcuts: [],
  [UNREAD_TAB]: [],
  System: [],
  Hotbar: SLOTS,
  Gamepad: [],
}

/*
 * A read-only Commands / Key Setting list. The selected row waits for a key,
 * its field blank; its text says so, since a static table has no selection.
 * Its amber wash sits on the Commands cell, so it fades out across that column
 * before the key field, as in the reference.
 */
function KeybindTable({
  label,
  bindings,
  selected,
}: {
  label: string
  bindings: Binding[]
  selected?: number
}) {
  return (
    <div role="table" aria-label={label} className="mt-1.5 flex flex-col gap-1">
      <div
        role="row"
        className="-mb-0.5 grid h-[1.125rem] grid-cols-[28.5rem_1fr_1fr] items-center text-[0.9375rem] text-xiv-label xiv-outline"
      >
        <span role="columnheader" className="pl-0.5">
          Commands
        </span>
        <span role="columnheader" className="text-center">
          Key Setting 1
        </span>
        <span role="columnheader" className="text-center">
          Key Setting 2
        </span>
      </div>
      {bindings.map((binding, index) => (
        <div
          key={binding.command}
          role="row"
          className="grid h-[1.3125rem] grid-cols-[28.5rem_1fr_1fr] items-center"
        >
          <span
            role="cell"
            className={cn(
              "flex h-full items-center pl-2.5 text-base text-xiv-text-strong xiv-outline",
              index === selected &&
                "xiv-selected text-xiv-selected-text forced-colors:outline-2 forced-colors:-outline-offset-2 forced-colors:outline-[Highlight] forced-colors:outline-solid"
            )}
          >
            {binding.command}
            {index === selected && (
              <span className="sr-only">, selected, waiting for a key</span>
            )}
          </span>
          <Kbd className="relative col-span-2 grid h-[1.3125rem] w-full grid-cols-2 items-center pl-1.5 text-base leading-none">
            <span role="cell">
              {binding.key || <span className="sr-only">Not set</span>}
            </span>
            <span role="cell">
              <span className="sr-only">Not set</span>
            </span>
            <span
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 size-1.5 -translate-1/2 rotate-45 bg-[#a6a6a4]"
            />
          </Kbd>
        </div>
      ))}
    </div>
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

export default function KbdDemo() {
  return (
    <Window className="w-[58.125rem] shrink-0" onFocusCapture={revealFocus}>
      <WindowHeader>
        <WindowTitle id="keybind-title">Keybind</WindowTitle>
      </WindowHeader>
      <WindowContent className="gap-1 px-3 pt-2 pb-2.5">
        <Tabs defaultValue="Hotbar">
          <TabsList
            aria-labelledby="keybind-title"
            className="grid grid-cols-[repeat(4,14rem)] gap-x-[3px] gap-y-[5px] pl-[1px]"
          >
            {TABS.map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                aria-label={tab === UNREAD_TAB ? tab : undefined}
                className="w-[14rem] flex-none"
              >
                {tab === UNREAD_TAB ? null : tab}
              </TabsTrigger>
            ))}
          </TabsList>
          {/* Kept mounted, so "Enable direct chat." keeps its state across tabs. */}
          <TabsContent
            value="Hotbar"
            keepMounted
            className="flex min-h-[13.75rem] flex-col gap-0"
          >
            <label className="flex h-5 items-center gap-2 pl-1 text-base xiv-outline">
              <Checkbox />
              Enable direct chat.
            </label>
            <KeybindTable
              label="Hotbar keybinds"
              bindings={SLOTS}
              selected={0}
            />
          </TabsContent>
          {TABS.filter((tab) => tab !== "Hotbar").map((tab) => (
            <TabsContent
              key={tab}
              value={tab}
              className="flex min-h-[13.75rem] flex-col gap-0"
            >
              <KeybindTable label={`${tab} keybinds`} bindings={PAGES[tab]} />
              {/* A page with nothing to focus takes focus itself, so it says why it is empty. */}
              {PAGES[tab].length === 0 && (
                <p className="pt-1.5 pl-2.5 text-[0.8125rem] text-xiv-label xiv-outline">
                  {"This page's keybinds aren't in this example."}
                </p>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </WindowContent>
    </Window>
  )
}
