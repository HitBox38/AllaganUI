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

type Entry = { label: string; shortcut?: string; disabled?: boolean }

/*
 * The main menu's lists. Character is the list open in its reference, and
 * Travel's crop shows its last five rows. Duty, Logs, Social, Party and Travel
 * follow the official manual, "Navigating the Game Screen"
 * (https://na.finalfantasyxiv.com/game_manual/view/, updated 12/01/2026), in
 * its order: the same lists as the Main Menu, Menubar and Sidebar demos. The
 * Novice Network opens from the sprout icon, not from Social.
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
      { label: "Stance", shortcut: "[Z]" },
      { label: "Actions & Traits", shortcut: "[P]" },
      { label: "Adventurer Plate" },
      { label: "Portraits" },
      { label: "Currency", shortcut: "[Ctrl+C]" },
      { label: "Character", shortcut: "[C]" },
      { label: "Armoury Chest", shortcut: "[Ctrl+B]" },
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
      { label: "Duty Finder" },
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
      { label: "Map", shortcut: "[M]" },
      { label: "Teleport" },
      { label: "Return" },
    ],
  },
  {
    name: "party",
    label: "Party",
    items: [
      { label: "Party Members" },
      { label: "Party Finder" },
      { label: "Signs" },
      { label: "Waymarks" },
      { label: "Strategy Board" },
      { label: "Record Ready Check" },
      { label: "Ready Check" },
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
      { label: "Log Out" },
      { label: "Exit Game" },
    ],
  },
]

export default function DropdownMenuDemo() {
  /* Outside the game composition: each entry opens a window or acts in the game, which this example doesn't include. */
  const [note, post, revision] = useStageNote()
  return (
    <div
      className="flex min-h-[38rem] w-[34rem] shrink-0 flex-col items-start justify-end"
      // At narrow widths the stage pans: keep whichever medallion takes focus in view.
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target))
          event.target.scrollIntoView({ block: "nearest", inline: "nearest" })
      }}
    >
      {/* The medallions almost touch: in the travel guide 4px of dark separates the gold rims at a
          72px medallion, so at ours their dark rings meet. */}
      <MainMenu className="gap-0">
        {MENUS.map((menu) => (
          <DropdownMenu
            key={menu.name}
            // A note is about the entry chosen; opening a menu again starts over.
            onOpenChange={(open) => {
              if (open && note) post("")
            }}
          >
            <MainMenuButton aria-label={menu.label}>
              <MainMenuIcon name={menu.name} />
            </MainMenuButton>
            <DropdownMenuContent
              aria-label={menu.label}
              side="top"
              align="start"
              sideOffset={19}
              className="min-w-[18.5rem] px-1.5 py-1"
            >
              <DropdownMenuGroup>
                {/* The heading keeps the menu's own label colour (--xiv-menu-label), calibrated for the popup. */}
                <DropdownMenuLabel className="-mx-1.5 mb-1 px-3 pt-0.5 pb-1 text-[1.3125rem] leading-[1.875rem]">
                  {menu.label}
                </DropdownMenuLabel>
                {menu.items.map((item) => (
                  <DropdownMenuItem
                    key={item.label}
                    disabled={item.disabled}
                    onClick={() =>
                      post(`${item.label} isn't part of this example.`)
                    }
                    className="pr-8 pl-[1.125rem] text-[1.3125rem] leading-[1.875rem] font-medium"
                  >
                    {item.label}
                    {item.shortcut ? (
                      <DropdownMenuShortcut>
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
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
