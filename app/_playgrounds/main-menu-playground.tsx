"use client"

import { Playground, attrs } from "@/app/_components/playground"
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

type Entry = { label: string; shortcut?: string; locked?: boolean }

/*
 * The seven menus in the HUD's order, as in the demo: a Lv15 Gladiator's,
 * so entries that character hasn't unlocked are locked (greyed out in game).
 */
const MENUS: { name: MainMenuIconName; label: string; items: Entry[] }[] = [
  {
    name: "character",
    label: "Character",
    items: [
      { label: "Stance", shortcut: "[Z]" },
      { label: "Actions & Traits", shortcut: "[P]" },
      { label: "Adventurer Plate" },
      { label: "Currency", shortcut: "[Ctrl+C]" },
      { label: "Character", shortcut: "[C]" },
      { label: "Armoury Chest", shortcut: "[Ctrl+B]" },
      { label: "Inventory", shortcut: "[B]" },
      { label: "Chocobo Saddlebag", shortcut: "[Ctrl+Shift+B]", locked: true },
      { label: "Mount Guide", locked: true },
      { label: "Achievements" },
    ],
  },
  {
    name: "duty",
    label: "Duty",
    items: [
      { label: "Journal" },
      { label: "Duty Finder" },
      { label: "Raid Finder", locked: true },
      { label: "Duty Support" },
      { label: "Trust", locked: true },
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
      { label: "Fish Guide", locked: true },
      { label: "Challenge Log" },
    ],
  },
  {
    name: "travel",
    label: "Travel",
    items: [
      { label: "Aether Currents" },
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
      { label: "Waymarks" },
      { label: "Ready Check" },
      { label: "Countdown" },
    ],
  },
  {
    name: "social",
    label: "Social",
    items: [
      { label: "Free Company" },
      { label: "PvP Team", locked: true },
      { label: "Linkshells" },
      { label: "Cross-world Linkshell", locked: true },
      { label: "Friend List" },
    ],
  },
  {
    name: "system",
    label: "System",
    items: [
      { label: "Character Configuration" },
      { label: "System Configuration" },
      { label: "HUD Layout" },
      { label: "Keybind" },
      { label: "Log Out" },
      { label: "Exit Game" },
    ],
  },
]

const DISABLED = [
  { value: "none", label: "None" },
  ...MENUS.map((menu) => ({ value: menu.name, label: menu.label })),
]

export default function MainMenuPlayground() {
  return (
    <Playground
      controls={{
        size: {
          type: "select",
          options: ["sm", "default", "lg"],
          default: "default",
        },
        menus: { type: "number", min: 1, max: 7, default: 7 },
        disabled: {
          type: "select",
          label: "Disabled menu",
          options: DISABLED,
          default: "none",
        },
        shortcuts: { type: "boolean", default: true },
        locked: {
          type: "boolean",
          label: "Grey out locked entries",
          default: true,
        },
      }}
      stageClassName="min-h-[30rem] items-end-safe"
      render={({ size, menus, disabled, shortcuts, locked }) => (
        <MainMenu>
          {MENUS.slice(0, menus).map((menu) => (
            <DropdownMenu key={menu.name}>
              <MainMenuButton
                size={size}
                aria-label={menu.label}
                disabled={menu.name === disabled}
              >
                <MainMenuIcon name={menu.name} />
              </MainMenuButton>
              <DropdownMenuContent
                side="top"
                align="start"
                sideOffset={19}
                aria-label={menu.label}
                className="min-w-[18.5rem]"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel>{menu.label}</DropdownMenuLabel>
                  {menu.items.map((item) => (
                    <DropdownMenuItem
                      key={item.label}
                      disabled={locked && item.locked}
                    >
                      {item.label}
                      {shortcuts && item.shortcut ? (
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
      )}
      code={({ size, menus, disabled, shortcuts, locked }) => {
        const list = menus < MENUS.length ? `menus.slice(0, ${menus})` : "menus"
        const button = attrs({ size }, { size: "default" })
        const off = MENUS.slice(0, menus).some((menu) => menu.name === disabled)
          ? ` disabled={menu.name === ${JSON.stringify(disabled)}}`
          : ""
        return `<MainMenu>\n  {${list}.map((menu) => (\n    <DropdownMenu key={menu.name}>\n      <MainMenuButton${button} aria-label={menu.label}${off}>\n        <MainMenuIcon name={menu.name} />\n      </MainMenuButton>\n      <DropdownMenuContent side="top" align="start" sideOffset={19}>\n        <DropdownMenuGroup>\n          <DropdownMenuLabel>{menu.label}</DropdownMenuLabel>\n          {menu.items.map((item) => (\n            <DropdownMenuItem key={item.label}${
          locked ? " disabled={item.locked}" : ""
        }>\n              {item.label}${
          shortcuts
            ? "\n              {item.shortcut ? (\n                <DropdownMenuShortcut>{item.shortcut}</DropdownMenuShortcut>\n              ) : null}"
            : ""
        }\n            </DropdownMenuItem>\n          ))}\n        </DropdownMenuGroup>\n      </DropdownMenuContent>\n    </DropdownMenu>\n  ))}\n</MainMenu>`
      }}
    />
  )
}
