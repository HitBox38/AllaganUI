"use client"

import * as React from "react"

import { Button } from "@/registry/allagan/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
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
  CharacterSelectIconButton,
  CharacterSelectList,
  CharacterSelectMenuArrow,
  CharacterSelectSettings,
  CharacterSelectWorld,
  TitleScreen,
  TitleScreenTitle,
} from "@/registry/allagan/ui/title-screen"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

/*
 * Re-edit Character and the other dimmed rows are unavailable in the game too. `opens` names the window a
 * command opens where a reference shows it (Character Settings Backup, Copy Character Settings).
 */
const SUBCOMMANDS: { label: string; disabled?: boolean; opens?: string }[] = [
  { label: "Retrieve Character Data" },
  { label: "Re-edit Character", disabled: true },
  { label: "Change Name", disabled: true },
  { label: "Change Retainer Name", disabled: true },
  { label: "Save Appearance Data" },
  { label: "Back Up Character Settings", opens: "Character Settings Backup" },
  { label: "Import Character Settings", opens: "Copy Character Settings" },
  { label: "Return to Home World", disabled: true },
  { label: "Visit Another World Server" },
  { label: "Visit Another Data Center" },
]

/* What a command leads to, said under the scene once it is used: these screens aren't part of the example. */
const outside = (label: string, opens?: string) =>
  opens
    ? `Opens ${opens}. Not part of this example.`
    : `${label} leads to a screen that isn't part of this example.`

/* no reference: from the game. The Worlds of the Elemental data center, for the World button's list. */
const WORLDS = [
  "Aegis",
  "Atomos",
  "Carbuncle",
  "Garuda",
  "Gungnir",
  "Kujata",
  "Tonberry",
  "Typhon",
]
const HOME = "Aegis"

/*
 * The reference's cursor rests on Import Character Settings: its row keeps the menu's hover band until the
 * real pointer or keys move. It copies the theme's `xiv-menu-item` highlight: an even ramp from full shade
 * to half at the middle, gone by the right edge.
 */
const POINTED = "Import Character Settings"
const pointerBand =
  "[--xiv-menu-hover:color-mix(in_srgb,black_var(--xiv-menu-shade,45%),transparent)] bg-[linear-gradient(to_right,var(--xiv-menu-hover)_3%,color-mix(in_oklab,var(--xiv-menu-hover)_50%,transparent)_50%,transparent_97%)]"

const lobbyButton = "h-[1.5625rem] w-[11.5rem] text-[0.9375rem]"

/*
 * On a stage that shows only part of the scene, a control reached with the keyboard is scrolled fully into
 * view, also when the stage has panned it half out of sight.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (!event.currentTarget.contains(target)) return
  if (!target.matches(":focus-visible")) return
  target.scrollIntoView({ block: "nearest", inline: "nearest" })
}

/* A cog in outline: eight teeth around a rim, with a round hub. */
const cog = (x: number, y: number, r: number) => {
  const points = Array.from({ length: 8 }, (_, tooth) =>
    [-0.26, -0.15, 0.15, 0.26].map((offset, corner) => {
      const angle = ((tooth + offset) / 8) * 2 * Math.PI
      const radius = corner === 0 || corner === 3 ? r * 0.74 : r
      return `${(x + radius * Math.cos(angle)).toFixed(2)} ${(y + radius * Math.sin(angle)).toFixed(2)}`
    })
  ).flat()
  return (
    <g strokeWidth="1.2">
      <path d={`M${points.join("L")}Z`} />
      <circle cx={x} cy={y} r={r * 0.32} />
    </g>
  )
}

/*
 * Stand-in for the Character Settings icon (neon-context-menu-charselect-patch71-02): a bust in thin
 * outline, a gear over its right shoulder and a smaller one behind it.
 */
function CharacterSettingsGlyph() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g opacity=".7">{cog(20.8, 19.6, 3.6)}</g>
      <path
        strokeWidth="1.5"
        d="M8.4 11.6c0-3 1.9-5.2 4.3-5.2s4.3 2.2 4.3 5.2c0 2.3-1 4.1-2.3 4.9v1.6c3.4.5 6 1.9 6 4.2v6.2H4.4v-6.2c0-2.3 2.6-3.7 6-4.2v-1.6c-1.3-.8-2-2.6-2-4.9Z"
      />
      {cog(24, 8.2, 6.6)}
    </svg>
  )
}

/*
 * The subcommand menu is open over the character, as in the reference. Its commands, New Character and
 * the two settings buttons each lead to a screen this example doesn't include: they close the menu and
 * say so in a note under the scene (nothing shows there at rest). More Subcommands keeps the arrow both
 * references draw; its further menu isn't shown in any reference, so it gets the note too.
 * World opens the data center's list of Worlds; the character lives on Aegis. The scene keeps its size
 * on a narrow screen and the stage pans.
 */
export default function TitleScreenDemo() {
  const [world, setWorld] = React.useState(HOME)
  const [menuOpen, setMenuOpen] = React.useState(true)
  const [pointerHint, setPointerHint] = React.useState(true)
  const [note, post, revision] = useStageNote()
  const menuFootprint = React.useRef<HTMLSpanElement>(null)
  const characters = world === HOME ? 1 : 0
  const leave = (message: string) => {
    setMenuOpen(false)
    post(message)
  }

  /* On a stage too narrow for the scene, it pans once so the open menu and the name under it are in view. */
  React.useEffect(() => {
    const frame = requestAnimationFrame(() =>
      menuFootprint.current?.scrollIntoView({
        block: "nearest",
        inline: "nearest",
      })
    )
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div
      className="flex shrink-0 flex-col items-start"
      onFocusCapture={revealFocus}
    >
      <TitleScreen className="h-[30rem] w-[52rem] shrink-0">
        <TitleScreenTitle>Character Selection</TitleScreenTitle>
        <CharacterSelect className="absolute top-3 right-4">
          <CharacterSelectHeader>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger
                render={<Button variant="lobby" className={lobbyButton} />}
              >
                World
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-[11.5rem]">
                <DropdownMenuRadioGroup
                  value={world}
                  onValueChange={(next) => {
                    setWorld(next)
                    /* A note about the last World's character or screens ends with it. */
                    post("")
                  }}
                >
                  {WORLDS.map((name) => (
                    <DropdownMenuRadioItem
                      key={name}
                      value={name}
                      closeOnSelect
                    >
                      {name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="lobby"
              className={lobbyButton}
              onClick={() =>
                leave("Opens character creation. Not part of this example.")
              }
            >
              New Character
            </Button>
            <CharacterSelectSettings
              onClick={() =>
                leave("Opens System Configuration. Not part of this example.")
              }
            />
          </CharacterSelectHeader>
          <CharacterSelectWorld
            world={world}
            region="Japanese Data Center"
            dataCenter="Elemental"
          />
          <CharacterSelectBody>
            <CharacterSelectList aria-label="Characters" className="relative">
              {/* Where the open subcommand menu sits beside the name, for panning it into view. */}
              <span
                ref={menuFootprint}
                aria-hidden="true"
                className="pointer-events-none invisible absolute top-0 left-0 h-[16.5rem] w-[19.75rem] scroll-mx-2"
              />
              {characters > 0 ? (
                <DropdownMenu
                  open={menuOpen}
                  onOpenChange={setMenuOpen}
                  modal={false}
                >
                  <DropdownMenuTrigger
                    render={<CharacterSelectCharacter selected />}
                  >
                    Final Fantasy-xiv
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    sideOffset={-35}
                    alignOffset={73}
                    className="min-w-[15rem] overflow-visible px-1.5 py-1.5"
                    onPointerMove={() => setPointerHint(false)}
                    onKeyDown={() => setPointerHint(false)}
                  >
                    <DropdownMenuGroup>
                      {SUBCOMMANDS.map((item) => {
                        const pointed = pointerHint && item.label === POINTED
                        return (
                          <DropdownMenuItem
                            key={item.label}
                            disabled={item.disabled}
                            onSelect={() =>
                              post(outside(item.label, item.opens))
                            }
                            className={
                              pointed
                                ? `relative leading-[1.375rem] ${pointerBand}`
                                : "leading-[1.375rem]"
                            }
                          >
                            {pointed ? <CharacterSelectCursor /> : null}
                            {item.label}
                          </DropdownMenuItem>
                        )
                      })}
                      <DropdownMenuItem
                        className="leading-[1.375rem]"
                        onSelect={() => post(outside("More Subcommands"))}
                      >
                        More Subcommands
                        <CharacterSelectMenuArrow />
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </CharacterSelectList>
            <CharacterSelectAside>
              <CharacterSelectIconButton
                aria-label="Character Settings"
                onClick={() => leave(outside("Character Settings"))}
              >
                <CharacterSettingsGlyph />
              </CharacterSelectIconButton>
              <CharacterSelectCount>{characters}/8</CharacterSelectCount>
            </CharacterSelectAside>
          </CharacterSelectBody>
        </CharacterSelect>
      </TitleScreen>
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
