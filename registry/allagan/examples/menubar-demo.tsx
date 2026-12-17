"use client"

import * as React from "react"

import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/registry/allagan/ui/menubar"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

/* note: what the command does in the game, when it isn't "Opens <label>." */
type MainMenuCommand = {
  label: string
  disabled?: boolean
  help?: string
  note?: string
}

/*
 * The Main Menu's categories. Character and System are the lists the
 * reference shots show, and Travel's crop shows its last five rows. Duty,
 * Logs, Social, Party and Travel follow the official manual, "Navigating the
 * Game Screen" (https://na.finalfantasyxiv.com/game_manual/view/, updated
 * 12/01/2026), in its order: the same lists as the main-menu, dropdown-menu
 * and sidebar demos.
 *
 * The menus are a Lv15 Gladiator's, so rows that character hasn't unlocked
 * yet are disabled, as the game greys them out: the Character rows the crop
 * draws grey, plus Raid Finder, V&C Dungeon Finder, Trust, Duty Recorder,
 * New Game+, Fish Guide, PvP Team and Cross-world Linkshell.
 */
export const MAIN_MENU: { label: string; items: MainMenuCommand[] }[] = [
  {
    label: "Character",
    items: [
      { label: "Stance", note: "Stance isn't part of this example." },
      { label: "Actions & Traits" },
      { label: "Adventurer Plate", note: "Opens the Adventurer Plate." },
      { label: "Portraits" },
      { label: "Currency" },
      {
        label: "Character",
        note: "Opens the Character window.",
        help: "Displays vital information about your character, including attributes, currently equipped gear, titles, and more.",
      },
      { label: "Armoury Chest", note: "Opens the Armoury Chest." },
      { label: "Inventory" },
      { label: "Chocobo Saddlebag", disabled: true },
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
    label: "Travel",
    items: [
      { label: "Aether Currents" },
      { label: "Mount Speed" },
      { label: "Shared FATE" },
      { label: "Map", note: "Opens the Map." },
      { label: "Teleport" },
      { label: "Return", note: "Casts Return." },
    ],
  },
  {
    label: "Party",
    items: [
      { label: "Party Members" },
      { label: "Party Finder", note: "Opens the Party Finder." },
      { label: "Signs" },
      { label: "Waymarks" },
      { label: "Strategy Board" },
      { label: "Record Ready Check" },
      { label: "Ready Check", note: "Starts a ready check." },
      { label: "Countdown", note: "Starts a countdown." },
    ],
  },
  {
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

/*
 * The help line's badge: a thick cream ring and "?" (core #f1e7d1) round a
 * dark amber well (#4a2a0a to #613a11), glowing gold (#a18352 just outside
 * the ring). It is 36px across in the reference, 22px at this scale.
 */
function HelpBadge() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-[1.4rem] shrink-0 overflow-visible drop-shadow-[0_0_1.5px_rgb(240_204_136/95%)] drop-shadow-[0_0_4px_rgb(214_150_60/85%)]"
    >
      <circle
        cx="12"
        cy="12"
        r="10.4"
        fill="#4d2c0b"
        stroke="#f3e7cf"
        strokeWidth="2.6"
      />
      <path
        d="M8.6 9a3.4 3.4 0 1 1 4.9 3.1c-.9.5-1.5 1.1-1.5 2.1v.6"
        fill="none"
        stroke="#f3e7cf"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="12" cy="18.2" r="1.75" fill="#f3e7cf" />
    </svg>
  )
}

/*
 * The help line describes the highlighted command. Only the Character
 * command's text is known, so the line stays empty for the others. Each list
 * wraps up behind the band so its first command with help (else its first
 * command) sits on the cursor row just below it, as Character does in game.
 */
export default function MenubarDemo() {
  const headingId = React.useId()
  const [note, post, revision] = useStageNote()
  const helpText = MAIN_MENU.flatMap((menu) => menu.items).find(
    (item) => item.help
  )?.help

  return (
    <div className="group/main-menu relative flex h-[44rem] w-[63rem] shrink-0 flex-col bg-[linear-gradient(to_bottom,rgb(0_0_0/55%),rgb(10_7_4/40%)_60%,rgb(0_0_0/50%))]">
      {/*
       * The game's title is shorter and wider-set than Krona One. Scaled by
       * the pills (199px in the reference, 124px here), its caps are 11px
       * high and the words 142px across with a 10px gap between them.
       */}
      <h2
        id={headingId}
        className="pt-2.5 text-center xiv-wide text-[0.95rem] tracking-[-0.01em] text-white [text-shadow:0_0_4px_rgb(0_0_0/90%)] [word-spacing:-0.05em]"
      >
        <span className="inline-block scale-x-[1.32]">Main Menu</span>
      </h2>
      <p className="mt-1 flex h-10 items-center bg-[linear-gradient(to_right,transparent,rgb(0_0_0/55%)_8%,rgb(0_0_0/55%)_92%,transparent)] pl-[5.625rem] text-[0.875rem] text-[#f5f3ef] [text-shadow:0_1px_2px_#000]">
        <span className="invisible flex items-center gap-1.5 group-has-[[data-help][data-highlighted]]/main-menu:visible">
          <HelpBadge />
          {helpText}
        </span>
      </p>
      <Menubar
        variant="gamepad"
        aria-labelledby={headingId}
        className="mt-1.5 pl-[3.125rem] data-[variant=gamepad]:justify-start data-[variant=gamepad]:gap-[1.125rem]"
      >
        {MAIN_MENU.map((menu) => (
          <MenubarMenu key={menu.label}>
            <MenubarTrigger>{menu.label}</MenubarTrigger>
            <MenubarContent
              sideOffset={
                51 -
                Math.max(
                  0,
                  menu.items.findIndex((item) => item.help)
                ) *
                  29
              }
            >
              {menu.items.map((item) => (
                <MenubarItem
                  key={item.label}
                  value={item.label}
                  disabled={item.disabled}
                  data-help={item.help ? "" : undefined}
                  onClick={() =>
                    post(
                      item.note?.endsWith("example.")
                        ? item.note
                        : `${item.note ?? `Opens ${item.label}.`} Not part of this example.`
                    )
                  }
                >
                  {item.label}
                </MenubarItem>
              ))}
            </MenubarContent>
          </MenubarMenu>
        ))}
      </Menubar>
      <p className="absolute right-4 bottom-3 flex items-center gap-1.5 rounded-full bg-[radial-gradient(closest-side,rgb(0_0_0/75%),rgb(0_0_0/55%)_75%,transparent)] px-4 py-1 text-[0.9375rem] font-semibold text-[#f6f0e2] [text-shadow:0_1px_2px_#000]">
        <kbd className="grid h-4 min-w-6 place-items-center rounded-[0.25rem] bg-[linear-gradient(to_bottom,#d8d8d8,#8e8e8e)] px-0.5 font-xiv-body text-[0.5625rem] leading-none font-black text-[#2a2a2a] [text-shadow:none]">
          LB
        </kbd>
        <span aria-hidden="true">+</span>
        <kbd className="relative grid size-4 place-items-center rounded-full bg-[radial-gradient(circle_at_40%_35%,#d0d0d0,#6a6a6a_70%,#3a3a3a)] font-xiv-body text-[0.5rem] leading-none font-black text-[#f4f4f4] [text-shadow:0_1px_1px_#000] before:absolute before:-top-1.5 before:left-1/2 before:size-0 before:-translate-x-1/2 before:border-x-[0.25rem] before:border-t-[0.3125rem] before:border-x-transparent before:border-t-[#f08a3a]">
          R
        </kbd>
        <span className="ml-1.5">Toggle Cursor</span>
      </p>
      {/* Each command opens a window or acts in the game; the note says so. */}
      <StageNote className="mt-auto" revision={revision}>
        {note}
      </StageNote>
    </div>
  )
}
