"use client"

import {
  Playground,
  attrs,
  controlled,
  heldOpen,
  hiddenState,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
import { Button } from "@/registry/allagan/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/allagan/ui/dropdown-menu"
import {
  CharacterSelect,
  CharacterSelectAside,
  CharacterSelectBody,
  CharacterSelectCharacter,
  CharacterSelectCount,
  CharacterSelectCursor,
  CharacterSelectHeader,
  CharacterSelectList,
  CharacterSelectMenuArrow,
  CharacterSelectSettings,
  CharacterSelectWorld,
  TitleScreen,
  TitleScreenTitle,
} from "@/registry/allagan/ui/title-screen"

/* The two Worlds the references show, with their data centers. */
const WORLDS = {
  Aegis: { region: "Japanese Data Center", dataCenter: "Elemental" },
  Balmung: { region: "North American Data Center", dataCenter: "Crystal" },
} as const

/* The subcommand menu as neon-context-menu-charselect-patch71-02 shows it; the dimmed rows are unavailable in game. */
const SUBCOMMANDS = [
  { label: "Retrieve Character Data" },
  { label: "Re-edit Character", disabled: true },
  { label: "Change Name", disabled: true },
  { label: "Change Retainer Name", disabled: true },
  { label: "Save Appearance Data" },
  { label: "Back Up Character Settings" },
  { label: "Import Character Settings" },
  { label: "Return to Home World", disabled: true },
  { label: "Visit Another World Server" },
  { label: "Visit Another Data Center" },
]
const CURSOR_OPTIONS = [
  { value: "none", label: "None" },
  ...SUBCOMMANDS.filter((item) => !item.disabled).map((item) => ({
    value: item.label,
    label: item.label,
  })),
]

const lobbyButton = "h-[1.5625rem] w-[11.5rem] text-[0.9375rem]"

export default function TitleScreenPlayground() {
  return (
    <Playground
      states={{
        selected: {
          type: "boolean",
          of: "CharacterSelectCharacter",
          default: true,
          note: "Marks the current character: the name turns mint white with a teal edge.",
        },
        open: {
          type: "boolean",
          of: "DropdownMenu",
          default: true,
          note: "Shows the subcommand menu. The character's name opens it, Escape or a choice closes it.",
        },
        disabled: {
          type: "boolean",
          of: "CharacterSelectCharacter",
          default: false,
          note: "Dims the character and ignores clicks, so the menu can't be opened from it. The lobby has no such look.",
        },
        settingsDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "CharacterSelectSettings",
          default: false,
          note: "Dims the two gears and ignores clicks on them.",
        },
        hidden: hiddenState,
      }}
      controls={{
        world: {
          type: "select",
          options: [
            { value: "Aegis", label: "Aegis (Elemental)" },
            { value: "Balmung", label: "Balmung (Crystal)" },
          ],
          default: "Aegis",
        },
        name: {
          type: "text",
          label: "Character",
          default: "Final Fantasy-xiv",
        },
        cursor: {
          type: "select",
          label: "Glove cursor on",
          options: CURSOR_OPTIONS,
          default: "Import Character Settings",
        },
      }}
      stageClassName="min-h-[28rem]"
      render={(
        {
          selected,
          open,
          disabled,
          settingsDisabled,
          hidden,
          world,
          name,
          cursor,
        },
        set
      ) => (
        <TitleScreen hidden={hidden} className="h-[24rem] w-[46rem] shrink-0">
          <TitleScreenTitle>Character Selection</TitleScreenTitle>
          <CharacterSelect className="absolute top-3 right-4">
            <CharacterSelectHeader>
              <Button variant="lobby" className={lobbyButton}>
                World
              </Button>
              <Button variant="lobby" className={lobbyButton}>
                New Character
              </Button>
              <CharacterSelectSettings disabled={settingsDisabled} />
            </CharacterSelectHeader>
            <CharacterSelectWorld
              world={world}
              region={WORLDS[world].region}
              dataCenter={WORLDS[world].dataCenter}
            />
            <CharacterSelectBody>
              <CharacterSelectList aria-label="Characters">
                <DropdownMenu
                  open={open && !hidden}
                  onOpenChange={(next, details) => {
                    if (!heldOpen(next, details)) set("open", next)
                  }}
                  modal={false}
                >
                  <DropdownMenuTrigger
                    disabled={disabled}
                    render={<CharacterSelectCharacter selected={selected} />}
                  >
                    {name}
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    sideOffset={-35}
                    alignOffset={73}
                    className="min-w-[15rem] overflow-visible px-1.5 py-1.5"
                  >
                    <DropdownMenuGroup>
                      {SUBCOMMANDS.map((item) => (
                        <DropdownMenuItem
                          key={item.label}
                          disabled={item.disabled}
                          className="relative leading-[1.375rem]"
                        >
                          {item.label === cursor ? (
                            <CharacterSelectCursor />
                          ) : null}
                          {item.label}
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuItem className="leading-[1.375rem]">
                        More Subcommands
                        <CharacterSelectMenuArrow />
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CharacterSelectList>
              <CharacterSelectAside>
                <CharacterSelectCount>1/8</CharacterSelectCount>
              </CharacterSelectAside>
            </CharacterSelectBody>
          </CharacterSelect>
        </TitleScreen>
      )}
      code={({
        selected,
        open,
        disabled,
        settingsDisabled,
        hidden,
        world,
        name,
        cursor,
      }) =>
        [
          `${stateLine("open", open)}<TitleScreen${attrs({ hidden })}>`,
          "  <TitleScreenTitle>Character Selection</TitleScreenTitle>",
          "  <CharacterSelect>",
          "    <CharacterSelectHeader>",
          '      <Button variant="lobby">World</Button>',
          '      <Button variant="lobby">New Character</Button>',
          `      <CharacterSelectSettings${attrs({ disabled: settingsDisabled })} />`,
          "    </CharacterSelectHeader>",
          `    <CharacterSelectWorld${attrs({
            world,
            region: WORLDS[world].region,
            dataCenter: WORLDS[world].dataCenter,
          })} />`,
          "    <CharacterSelectBody>",
          '      <CharacterSelectList aria-label="Characters">',
          `        <DropdownMenu${attrs(controlled("open", "onOpenChange"))} modal={false}>`,
          `          <DropdownMenuTrigger${attrs({ disabled })} render={<CharacterSelectCharacter${attrs(
            { selected },
            { selected: false }
          )} />}>`,
          `            ${jsxText(name)}`,
          "          </DropdownMenuTrigger>",
          "          <DropdownMenuContent>",
          cursor === SUBCOMMANDS[0].label
            ? `            <DropdownMenuItem>\n              <CharacterSelectCursor />\n              ${cursor}\n            </DropdownMenuItem>`
            : `            <DropdownMenuItem>${SUBCOMMANDS[0].label}</DropdownMenuItem>`,
          "            <DropdownMenuItem disabled>Re-edit Character</DropdownMenuItem>",
          "            {/* … */}",
          cursor === "none" || cursor === SUBCOMMANDS[0].label
            ? null
            : `            <DropdownMenuItem>\n              <CharacterSelectCursor />\n              ${cursor}\n            </DropdownMenuItem>`,
          "            <DropdownMenuItem>",
          "              More Subcommands",
          "              <CharacterSelectMenuArrow />",
          "            </DropdownMenuItem>",
          "          </DropdownMenuContent>",
          "        </DropdownMenu>",
          "      </CharacterSelectList>",
          "      <CharacterSelectAside>",
          "        <CharacterSelectCount>1/8</CharacterSelectCount>",
          "      </CharacterSelectAside>",
          "    </CharacterSelectBody>",
          "  </CharacterSelect>",
          "</TitleScreen>",
        ]
          .filter((line) => line !== null)
          .join("\n")
      }
    />
  )
}
