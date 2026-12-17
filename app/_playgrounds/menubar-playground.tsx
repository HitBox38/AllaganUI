"use client"

import { Playground, attrs } from "@/app/_components/playground"
import { MAIN_MENU } from "@/registry/allagan/examples/menubar-demo"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarShortcut,
  MenubarTrigger,
} from "@/registry/allagan/ui/menubar"

/* The shortcuts the main menu's Character and Travel lists show. */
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

const ALIGNS = ["start", "center", "end"] as const

export default function MenubarPlayground() {
  return (
    <Playground
      controls={{
        variant: {
          type: "select",
          options: ["default", "gamepad"],
          default: "default",
        },
        menus: { type: "number", min: 1, max: MAIN_MENU.length, default: 7 },
        align: { type: "select", options: ALIGNS, default: "start" },
        shortcuts: { type: "boolean", label: "Show shortcuts", default: false },
        locked: { type: "boolean", label: "Grey out locked", default: true },
      }}
      render={({ variant, menus, align, shortcuts, locked }) => {
        const bar = (
          <Menubar variant={variant} aria-label="Main Menu">
            {MAIN_MENU.slice(0, menus).map((menu) => (
              <MenubarMenu key={menu.label}>
                <MenubarTrigger>{menu.label}</MenubarTrigger>
                <MenubarContent align={align}>
                  {menu.items.map((item) => (
                    <MenubarItem
                      key={item.label}
                      disabled={locked && item.disabled === true}
                    >
                      {item.label}
                      {shortcuts && SHORTCUTS[item.label] ? (
                        <MenubarShortcut>
                          {SHORTCUTS[item.label]}
                        </MenubarShortcut>
                      ) : null}
                    </MenubarItem>
                  ))}
                </MenubarContent>
              </MenubarMenu>
            ))}
          </Menubar>
        )
        /* The gamepad lists have no panel of their own: in game they sit on the dimmed screen under the band. */
        return variant === "gamepad" ? (
          <div className="flex h-[41rem] w-full min-w-max flex-col bg-[linear-gradient(to_bottom,rgb(0_0_0/55%),rgb(10_7_4/40%)_60%,rgb(0_0_0/50%))] pt-6">
            {bar}
          </div>
        ) : (
          bar
        )
      }}
      code={({ variant, menus, align, shortcuts, locked }) =>
        [
          `<Menubar${attrs({ variant }, { variant: "default" })}>`,
          ...MAIN_MENU.slice(0, menus).flatMap((menu) => [
            "  <MenubarMenu>",
            `    <MenubarTrigger>${menu.label}</MenubarTrigger>`,
            `    <MenubarContent${attrs({ align }, { align: "start" })}>`,
            ...menu.items.map((item) => {
              const open = `      <MenubarItem${attrs(
                { disabled: locked && item.disabled === true },
                { disabled: false }
              )}>`
              const shortcut = shortcuts ? SHORTCUTS[item.label] : undefined
              return shortcut
                ? `${open}\n        ${item.label}\n        <MenubarShortcut>${shortcut}</MenubarShortcut>\n      </MenubarItem>`
                : `${open}${item.label}</MenubarItem>`
            }),
            "    </MenubarContent>",
            "  </MenubarMenu>",
          ]),
          "</Menubar>",
        ].join("\n")
      }
    />
  )
}
