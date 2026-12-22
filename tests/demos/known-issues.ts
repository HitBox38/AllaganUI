import type { Finding } from "@/tests/support/axe"
import { THEMES, type XivTheme } from "@/tests/support/theme"

type ContrastFinding = { target: string; count: number; themes: XivTheme[] }
type Known<Found> = Record<string, { why: string; found: Found[] }>

/*
 * The accessibility problems the demos have today, exactly. Fixing one or adding one fails the
 * demo's test until this list says the same. Don't add to it to get a test through.
 */

const EVERY_THEME = THEMES.map(({ value }) => value)

const mislabelled = (...targets: string[]): Finding[] =>
  targets.map((target) => ({
    rule: "label-content-name-mismatch",
    target,
    count: 1,
  }))
const button = (label: string) =>
  `button[data-slot=button][aria-label=${label}]`
const category = (label: string): Finding => ({
  rule: "aria-allowed-role",
  target: `li[role=img][aria-label=${label}]`,
  count: 1,
})

const knownIssues: Known<Finding> = {
  accordion: {
    why: "The demo's category icons are list items with role=img, so the list has no items.",
    found: [
      ...[
        "Dungeons 1",
        "Dungeons 2",
        "Duty Roulette",
        "Gold Saucer",
        "Guildhests",
        "PvP",
        "Raids 1",
        "Raids 2",
        "Trials 1",
        "Trials 2",
      ].map(category),
      { rule: "list", target: "ul[aria-label=Duty categories]", count: 1 },
    ],
  },
  "action-slot": {
    why: "A slot's name leaves out the keybind, cost or count printed on it.",
    found: mislabelled(
      ...[
        "Clemency, not enough MP",
        "Fast Blade",
        "Holy Spirit",
        "Intervene",
        "Limit Break",
        "Rampart",
        "Riot Blade",
        "Royal Authority",
        "Sentinel",
        "Teleport",
        "Total Eclipse",
      ].map(button)
    ),
  },
  card: {
    why: "The System button shows the letters XIV as its icon.",
    found: mislabelled(button("System")),
  },
  crafting: {
    why: "The demo skips a heading level, and a recipe's name leaves out some of its text.",
    found: [
      { rule: "heading-order", target: "h4", count: 1 },
      {
        rule: "label-content-name-mismatch",
        target: "div[role=treeitem][data-slot=tree-item]",
        count: 17,
      },
    ],
  },
  hotbar: {
    why: "A slot's name leaves out the keybind or count printed on it.",
    found: mislabelled(
      ...[
        "Blizzard",
        "Fire",
        "L2 and Cross",
        "L2 and Down",
        "Limit Break",
        "R2 and Cross",
        "R2 and Right, 68 held",
        "Slot 1, 68 held",
        "Slot 12",
        "Slot 2, 59 held",
        "Slot 8",
        "Teleport",
      ].map(button)
    ),
  },
  "hover-card": {
    why: "The trigger's name leaves out text printed inside it.",
    found: mislabelled(
      "button[data-slot=hover-card-trigger][aria-label=I Am the Sea Orchestrion Roll]"
    ),
  },
  "number-field": {
    why: "The button's name says more than its label, in other words.",
    found: mislabelled(
      button("Set Armor minimum level to 1"),
      button("Set Main Arm/Off Arm minimum level to 1")
    ),
  },
  "scroll-area": {
    why: "The open list's listbox holds something other than options and groups.",
    found: [
      {
        rule: "aria-required-children",
        target:
          "div[role=listbox][data-slot=select-content][aria-label=Current UI Element]",
        count: 1,
      },
    ],
  },
  sidebar: {
    why: "The System button shows the letters XIV as its icon.",
    found: mislabelled(
      "button[data-slot=sidebar-menu-sub-button][aria-label=System]"
    ),
  },
  toast: {
    why: "A slot's name leaves out the keybind printed on it.",
    found: mislabelled(button("Truth of Mountains")),
  },
  window: {
    why: "The System button shows the letters XIV as its icon.",
    found: mislabelled(button("System")),
  },
}

/* axe doesn't count a text's outline, which these rely on. */
const contrastIssues: Known<ContrastFinding> = {
  "cast-bar": {
    why: "White letters with a thin orange outline, as in the game.",
    found: [
      {
        target: "span[role=status][data-slot=cast-bar-interrupted]",
        count: 1,
        themes: EVERY_THEME,
      },
    ],
  },
  input: {
    why: "The chat channel's cream letters have a gold outline, as in the game.",
    found: [{ target: "span", count: 1, themes: EVERY_THEME }],
  },
  "limit-break": {
    why: "The party list's small level labels.",
    found: [
      { target: "span", count: 3, themes: EVERY_THEME },
      { target: "span[data-slot=meter-label]", count: 2, themes: EVERY_THEME },
    ],
  },
  "party-list": {
    why: "The small level labels.",
    found: [{ target: "span", count: 3, themes: EVERY_THEME }],
  },
}

export { contrastIssues, knownIssues, type ContrastFinding }
