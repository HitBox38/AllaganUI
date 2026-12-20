"use client"

import {
  Playground,
  attrs,
  controlled,
  heldOpen,
  stateLine,
} from "@/app/_components/playground"
import { MAIN_MENU } from "@/registry/allagan/examples/menubar-demo"
import { Button } from "@/registry/allagan/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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
      states={{
        open: {
          type: "boolean",
          default: false,
          note: "Shows the list. The trigger, a chosen row and Escape set it too.",
        },
        triggerDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "DropdownMenuTrigger",
          default: false,
          note: "Greys out the button that opens it.",
        },
        locked: {
          type: "boolean",
          prop: "disabled",
          of: "DropdownMenuItem",
          default: true,
          note: "Greys out the commands this character hasn't unlocked. The keyboard still reaches them, but they won't run.",
        },
        checked: {
          type: "boolean",
          of: "DropdownMenuCheckboxItem",
          default: true,
          note: "The box in the list's last row, here showing the shortcuts. Choose the row and this follows.",
        },
        checkedDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "DropdownMenuCheckboxItem",
          default: false,
          note: "Greys out that row and keeps its box as it is.",
        },
      }}
      controls={{
        menu: { type: "select", options: MENUS, default: "Character" },
        side: { type: "select", options: SIDES, default: "bottom" },
        align: { type: "select", options: ALIGNS, default: "start" },
        sideOffset: { type: "number", min: 0, max: 24, default: 4 },
        label: { type: "boolean", label: "Show label", default: true },
      }}
      render={(
        {
          open,
          triggerDisabled,
          locked,
          checked,
          checkedDisabled,
          menu,
          side,
          align,
          sideOffset,
          label,
        },
        set
      ) => (
        <DropdownMenu
          open={open}
          modal={false}
          onOpenChange={(next, details) => {
            if (!heldOpen(next, details)) set("open", next)
          }}
        >
          <DropdownMenuTrigger disabled={triggerDisabled} render={<Button />}>
            {menu}
          </DropdownMenuTrigger>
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
                  {checked && item.shortcut ? (
                    <DropdownMenuShortcut>{item.shortcut}</DropdownMenuShortcut>
                  ) : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={checked}
              onCheckedChange={(next) => set("checked", next)}
              disabled={checkedDisabled}
            >
              Display Shortcuts
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      code={({
        open,
        triggerDisabled,
        locked,
        checked,
        checkedDisabled,
        menu,
        side,
        align,
        sideOffset,
        label,
      }) =>
        [
          `${stateLine("open", open).trimEnd()}\n${stateLine("checked", checked)}<DropdownMenu${attrs(controlled("open", "onOpenChange"))}>`,
          `  <DropdownMenuTrigger${attrs({ disabled: triggerDisabled })} render={<Button />}>${menu}</DropdownMenuTrigger>`,
          `  <DropdownMenuContent${attrs(
            { side, align, sideOffset },
            { side: "bottom", align: "start", sideOffset: 4 }
          )}>`,
          "    <DropdownMenuGroup>",
          ...(label
            ? [`      <DropdownMenuLabel>${menu}</DropdownMenuLabel>`]
            : []),
          ...entries(menu, locked).map((item) => {
            const row = `      <DropdownMenuItem${attrs(
              { disabled: item.disabled },
              { disabled: false }
            )}>`
            return item.shortcut
              ? `${row}\n        ${item.label}\n        {checked ? <DropdownMenuShortcut>${item.shortcut}</DropdownMenuShortcut> : null}\n      </DropdownMenuItem>`
              : `${row}${item.label}</DropdownMenuItem>`
          }),
          "    </DropdownMenuGroup>",
          "    <DropdownMenuSeparator />",
          `    <DropdownMenuCheckboxItem${attrs({ ...controlled("checked", "onCheckedChange"), disabled: checkedDisabled })}>Display Shortcuts</DropdownMenuCheckboxItem>`,
          "  </DropdownMenuContent>",
          "</DropdownMenu>",
        ].join("\n")
      }
    />
  )
}
