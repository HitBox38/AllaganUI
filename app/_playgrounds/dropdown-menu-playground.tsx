"use client"

import { Playground, attrs } from "@/app/_components/playground"
import { MAIN_MENU } from "@/registry/allagan/examples/menubar-demo"
import { Button } from "@/registry/allagan/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/registry/allagan/ui/dropdown-menu"

/* The main menu's lists (shared with the Menubar demo) and the shortcuts the Character and Travel lists show. */
const MENUS = MAIN_MENU.map((menu) => menu.label)
const SHORTCUTS: Record<string, string> = {
  Stance: "[Z]",
  "Actions & Traits": "[P]",
  Currency: "[Ctrl+C]",
  Character: "[C]",
  "Armoury Chest": "[Ctrl+B]",
  Inventory: "[B]",
  "Chocobo Saddlebag": "[Ctrl+Shift+B]",
  Map: "[M]",
}

const SIDES = ["top", "right", "bottom", "left"] as const
const ALIGNS = ["start", "center", "end"] as const

function entries(menu: string, locked: boolean) {
  const found = MAIN_MENU.find((item) => item.label === menu) ?? MAIN_MENU[0]
  return found.items.map((item) => ({
    label: item.label,
    shortcut: SHORTCUTS[item.label],
    disabled: locked && item.disabled === true,
  }))
}

export default function DropdownMenuPlayground() {
  return (
    <Playground
      controls={{
        menu: { type: "select", options: MENUS, default: "Character" },
        side: { type: "select", options: SIDES, default: "bottom" },
        align: { type: "select", options: ALIGNS, default: "start" },
        sideOffset: { type: "number", min: 0, max: 24, default: 4 },
        label: { type: "boolean", label: "Show label", default: true },
        shortcuts: { type: "boolean", label: "Show shortcuts", default: true },
        locked: { type: "boolean", label: "Grey out locked", default: true },
      }}
      render={({ menu, side, align, sideOffset, label, shortcuts, locked }) => (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button />}>{menu}</DropdownMenuTrigger>
          <DropdownMenuContent
            side={side}
            align={align}
            sideOffset={sideOffset}
            aria-label={menu}
          >
            <DropdownMenuGroup>
              {label ? <DropdownMenuLabel>{menu}</DropdownMenuLabel> : null}
              {entries(menu, locked).map((item) => (
                <DropdownMenuItem key={item.label} disabled={item.disabled}>
                  {item.label}
                  {shortcuts && item.shortcut ? (
                    <DropdownMenuShortcut>{item.shortcut}</DropdownMenuShortcut>
                  ) : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      code={({ menu, side, align, sideOffset, label, shortcuts, locked }) =>
        [
          "<DropdownMenu>",
          `  <DropdownMenuTrigger render={<Button />}>${menu}</DropdownMenuTrigger>`,
          `  <DropdownMenuContent${attrs(
            { side, align, sideOffset },
            { side: "bottom", align: "start", sideOffset: 4 }
          )}>`,
          "    <DropdownMenuGroup>",
          ...(label
            ? [`      <DropdownMenuLabel>${menu}</DropdownMenuLabel>`]
            : []),
          ...entries(menu, locked).map((item) => {
            const open = `      <DropdownMenuItem${attrs(
              { disabled: item.disabled },
              { disabled: false }
            )}>`
            return shortcuts && item.shortcut
              ? `${open}\n        ${item.label}\n        <DropdownMenuShortcut>${item.shortcut}</DropdownMenuShortcut>\n      </DropdownMenuItem>`
              : `${open}${item.label}</DropdownMenuItem>`
          }),
          "    </DropdownMenuGroup>",
          "  </DropdownMenuContent>",
          "</DropdownMenu>",
        ].join("\n")
      }
    />
  )
}
