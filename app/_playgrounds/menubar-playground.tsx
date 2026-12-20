"use client"

import {
  Playground,
  attrs,
  controlled,
  heldOpen,
  hiddenState,
  source,
  stateLine,
} from "@/app/_components/playground"
import { MAIN_MENU } from "@/registry/allagan/examples/menubar-demo"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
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

const OPEN = ["none", ...MAIN_MENU.map((menu) => menu.label)]

/* Moving along the bar, the next menu opens before the last one closes, so a menu clears only its own. */
const TOGGLE = `const toggle = (menu: string, next: boolean) =>
  setOpen((current) => (next ? menu : current === menu ? null : current))

`

export default function MenubarPlayground() {
  return (
    <Playground
      states={{
        open: {
          type: "select",
          of: "MenubarMenu",
          options: OPEN,
          default: "none",
          note: "Which menu is down; each MenubarMenu takes its own open. Press a pill and this follows.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Dims every pill and stops the menus from opening.",
        },
        triggerDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "MenubarTrigger",
          default: false,
          note: "Dims the last pill only.",
        },
        locked: {
          type: "boolean",
          prop: "disabled",
          of: "MenubarItem",
          default: true,
          note: "Greys out the commands this character hasn't unlocked. The keyboard still reaches them, but they won't run.",
        },
        checked: {
          type: "boolean",
          of: "MenubarCheckboxItem",
          default: false,
          note: "The box in the first menu's last row, here showing the shortcuts. Choose the row and this follows.",
        },
        hidden: hiddenState,
      }}
      controls={{
        variant: {
          type: "select",
          options: ["default", "gamepad"],
          default: "default",
        },
        menus: { type: "number", min: 1, max: MAIN_MENU.length, default: 7 },
        align: { type: "select", options: ALIGNS, default: "start" },
      }}
      render={(
        {
          open,
          disabled,
          triggerDisabled,
          locked,
          checked,
          hidden,
          variant,
          menus,
          align,
        },
        set
      ) => {
        const bar = (
          <Menubar
            variant={variant}
            disabled={disabled}
            hidden={hidden}
            modal={false}
            aria-label="Main Menu"
          >
            {MAIN_MENU.slice(0, menus).map((menu, index) => (
              <MenubarMenu
                key={menu.label}
                open={open === menu.label && !hidden}
                onOpenChange={(next, details) => {
                  if (heldOpen(next, details)) return
                  if (next) set("open", menu.label)
                  /* Moving along the bar, the next menu may already have opened. */
                  else
                    set("open", (current) =>
                      current === menu.label ? "none" : current
                    )
                }}
              >
                <MenubarTrigger
                  disabled={triggerDisabled && index === menus - 1}
                >
                  {menu.label}
                </MenubarTrigger>
                <MenubarContent align={align}>
                  {menu.items.map((item) => (
                    <MenubarItem
                      key={item.label}
                      disabled={locked && item.disabled === true}
                    >
                      {item.label}
                      {checked && SHORTCUTS[item.label] ? (
                        <MenubarShortcut>
                          {SHORTCUTS[item.label]}
                        </MenubarShortcut>
                      ) : null}
                    </MenubarItem>
                  ))}
                  {index === 0 ? (
                    <>
                      <MenubarSeparator />
                      <MenubarCheckboxItem
                        checked={checked}
                        onCheckedChange={(next) => set("checked", next)}
                      >
                        Display Shortcuts
                      </MenubarCheckboxItem>
                    </>
                  ) : null}
                </MenubarContent>
              </MenubarMenu>
            ))}
          </Menubar>
        )
        /* The gamepad lists have no panel of their own: in game they sit on the dimmed screen under the band. */
        return variant === "gamepad" ? (
          <div className="flex h-[41rem] w-full min-w-max flex-col bg-[linear-gradient(to_bottom,rgb(0_0_0/55%),rgb(10_7_4/40%)_60%,rgb(0_0_0/50%))] pt-6 has-[>[hidden]]:hidden">
            {bar}
          </div>
        ) : (
          bar
        )
      }}
      code={({
        open,
        disabled,
        triggerDisabled,
        locked,
        checked,
        hidden,
        variant,
        menus,
        align,
      }) =>
        [
          `${stateLine("open", MAIN_MENU.slice(0, menus).some((menu) => menu.label === open) ? open : null, "string | null").trimEnd()}\n${stateLine("checked", checked)}${TOGGLE}<Menubar${attrs({ variant, disabled, hidden }, { variant: "default" })}>`,
          ...MAIN_MENU.slice(0, menus).flatMap((menu, index) => [
            `  <MenubarMenu${attrs({ open: source(`open === "${menu.label}"`), onOpenChange: source(`(next) => toggle("${menu.label}", next)`) })}>`,
            `    <MenubarTrigger${attrs({ disabled: triggerDisabled && index === menus - 1 })}>${menu.label}</MenubarTrigger>`,
            `    <MenubarContent${attrs({ align }, { align: "start" })}>`,
            ...menu.items.map((item) => {
              const row = `      <MenubarItem${attrs(
                { disabled: locked && item.disabled === true },
                { disabled: false }
              )}>`
              const shortcut = SHORTCUTS[item.label]
              return shortcut
                ? `${row}\n        ${item.label}\n        {checked ? <MenubarShortcut>${shortcut}</MenubarShortcut> : null}\n      </MenubarItem>`
                : `${row}${item.label}</MenubarItem>`
            }),
            ...(index === 0
              ? [
                  "      <MenubarSeparator />",
                  `      <MenubarCheckboxItem${attrs(controlled("checked", "onCheckedChange"))}>Display Shortcuts</MenubarCheckboxItem>`,
                ]
              : []),
            "    </MenubarContent>",
            "  </MenubarMenu>",
          ]),
          "</Menubar>",
        ].join("\n")
      }
    />
  )
}
