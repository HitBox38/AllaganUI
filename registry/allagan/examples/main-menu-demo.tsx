"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuShortcut,
} from "@/registry/allagan/ui/dropdown-menu"
import {
  MainMenu,
  MainMenuButton,
  MainMenuIcon,
  type MainMenuIconName,
} from "@/registry/allagan/ui/main-menu"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

/* note: what the entry does in the game, when it isn't "Opens <label>." */
type Entry = {
  label: string
  shortcut?: string
  disabled?: boolean
  note?: string
}

/*
 * Character and System are the lists open in the references, and Travel's
 * crop shows its last five rows. Duty, Logs, Social, Party and Travel follow
 * the official manual, "Navigating the Game Screen"
 * (https://na.finalfantasyxiv.com/game_manual/view/, updated 12/01/2026), in
 * its order: the same lists as the Dropdown Menu, Menubar and Sidebar demos.
 *
 * The menus are a Lv15 Gladiator's, so rows that character hasn't unlocked
 * yet are disabled, as the game greys them out: the Character rows the crop
 * draws grey, plus Raid Finder, V&C Dungeon Finder, Trust, Duty Recorder,
 * New Game+, Fish Guide, PvP Team and Cross-world Linkshell.
 */
const MENUS: { name: MainMenuIconName; label: string; items: Entry[] }[] = [
  {
    name: "character",
    label: "Character",
    items: [
      {
        label: "Stance",
        shortcut: "[Z]",
        note: "Stance isn't part of this example.",
      },
      { label: "Actions & Traits", shortcut: "[P]" },
      { label: "Adventurer Plate", note: "Opens the Adventurer Plate." },
      { label: "Portraits" },
      { label: "Currency", shortcut: "[Ctrl+C]" },
      {
        label: "Character",
        shortcut: "[C]",
        note: "Opens the Character window.",
      },
      {
        label: "Armoury Chest",
        shortcut: "[Ctrl+B]",
        note: "Opens the Armoury Chest.",
      },
      { label: "Inventory", shortcut: "[B]" },
      {
        label: "Chocobo Saddlebag",
        shortcut: "[Ctrl+Shift+B]",
        disabled: true,
      },
      { label: "Companion", disabled: true },
      { label: "Mount Guide", disabled: true },
      { label: "Minion Guide", disabled: true },
      { label: "Facewear", disabled: true },
      { label: "Fashion Accessories", disabled: true },
      { label: "Blue Magic Spellbook", disabled: true },
      { label: "PvP Profile", disabled: true },
      { label: "Gold Saucer", disabled: true },
      { label: "Achievements" },
    ],
  },
  {
    name: "duty",
    label: "Duty",
    items: [
      { label: "Recommendations" },
      { label: "Collection" },
      { label: "Key Items" },
      { label: "Journal" },
      { label: "Duty Finder", note: "Opens the Duty Finder." },
      { label: "Raid Finder", disabled: true },
      { label: "V&C Dungeon Finder", disabled: true },
      { label: "Duty Support" },
      { label: "Trust", disabled: true },
      { label: "Duty Recorder", disabled: true },
      { label: "New Game+", disabled: true },
      { label: "Hall of the Novice" },
      { label: "Timers" },
    ],
  },
  {
    name: "logs",
    label: "Logs",
    items: [
      { label: "Hunting Log" },
      { label: "Sightseeing Log" },
      { label: "Crafting Log" },
      { label: "Gathering Log" },
      { label: "Fishing Log" },
      { label: "Fish Guide", disabled: true },
      { label: "Orchestrion List" },
      { label: "Challenge Log" },
    ],
  },
  {
    name: "travel",
    label: "Travel",
    items: [
      { label: "Aether Currents" },
      { label: "Mount Speed" },
      { label: "Shared FATE" },
      { label: "Map", shortcut: "[M]", note: "Opens the Map." },
      { label: "Teleport" },
      { label: "Return", note: "Casts Return." },
    ],
  },
  {
    name: "party",
    label: "Party",
    items: [
      { label: "Party Members" },
      { label: "Party Finder", note: "Opens the Party Finder." },
      { label: "Signs" },
      { label: "Waymarks" },
      { label: "Strategy Board" },
      { label: "Record Ready Check" },
      { label: "Ready Check", note: "Starts a ready check." },
      { label: "Countdown" },
    ],
  },
  {
    name: "social",
    label: "Social",
    items: [
      { label: "Player Search" },
      { label: "Fellowship Finder" },
      { label: "Emotes" },
      { label: "Free Company" },
      { label: "Housing" },
      { label: "PvP Team", disabled: true },
      { label: "Linkshells" },
      { label: "Cross-world Linkshell", disabled: true },
      { label: "Fellowships" },
      { label: "Friend List" },
      { label: "Contacts" },
      { label: "Blacklist" },
      { label: "Mute List" },
      { label: "Term Filter" },
    ],
  },
  {
    name: "system",
    label: "System",
    items: [
      { label: "Support Desk" },
      { label: "Official Sites" },
      { label: "Playguide" },
      { label: "Active Help" },
      { label: "Character Configuration" },
      { label: "System Configuration" },
      { label: "HUD Layout" },
      { label: "User Macros" },
      { label: "Keybind" },
      { label: "Configuration Sharing" },
      { label: "License" },
      { label: "Log Out", note: "Logs out to the title screen." },
      { label: "Exit Game", note: "Closes the game." },
    ],
  },
]

export default function MainMenuDemo() {
  const [note, post, revision] = useStageNote()
  return (
    <div className="flex min-h-[38rem] w-full max-w-[40rem] flex-col items-start justify-end">
      <MainMenu>
        {MENUS.map((menu) => (
          <DropdownMenu key={menu.name}>
            <MainMenuButton aria-label={menu.label}>
              <MainMenuIcon name={menu.name} />
            </MainMenuButton>
            <DropdownMenuContent
              side="top"
              align="start"
              sideOffset={19}
              aria-label={menu.label}
              className="max-w-(--available-width) min-w-[min(18.5rem,var(--available-width))] px-1.5 py-1 max-sm:px-0.5"
            >
              <DropdownMenuGroup>
                {/* The title strip ends in a groove: dark, mid, then a lit edge (sampled #1e1e1e, #313131, #646464). */}
                <DropdownMenuLabel className="-mx-1.5 mb-1.5 px-3 pt-0 pb-0.5 text-[1.3125rem] leading-[1.875rem] shadow-[0_1px_0_var(--xiv-rule-dark),0_2px_0_color-mix(in_oklab,var(--xiv-rule-dark),var(--xiv-rule-light)_30%),0_3px_0_var(--xiv-rule-light)] max-sm:-mx-0.5 max-sm:px-2">
                  {menu.label}
                </DropdownMenuLabel>
                {menu.items.map((item) => (
                  <DropdownMenuItem
                    key={item.label}
                    disabled={item.disabled}
                    onClick={() =>
                      post(
                        item.note?.endsWith("example.")
                          ? item.note
                          : `${item.note ?? `Opens ${item.label}.`} Not part of this example.`
                      )
                    }
                    className="pr-8 pl-[1.125rem] text-[1.3125rem] leading-[1.875rem] font-medium whitespace-normal max-sm:pr-2 max-sm:pl-2.5"
                  >
                    {item.label}
                    {item.shortcut ? (
                      <DropdownMenuShortcut className="whitespace-nowrap">
                        {item.shortcut}
                      </DropdownMenuShortcut>
                    ) : null}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ))}
      </MainMenu>
      {/* Each entry opens a window or acts in the game; the note says so. */}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
