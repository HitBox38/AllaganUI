import type { RegistryEntry } from "@/app/_registry/entries"

type Searchable = Pick<
  RegistryEntry,
  "name" | "title" | "ffxiv" | "shadcn" | "description"
>

/* What people call these elsewhere: in other libraries, in other games, or in plain words. */
const ALIASES: Record<string, string> = {
  "action-slot": "skill ability spell cooldown recast",
  "alert-dialog": "modal confirm confirmation prompt",
  accordion: "collapse collapsible disclosure expand",
  avatar: "profile picture photo",
  badge: "tag chip pill label",
  banners: "announcement zone name level up",
  button: "press click cta",
  card: "panel box",
  "cast-bar": "casting interrupt",
  "character-window": "equipment paper doll stats",
  "chat-log": "messages",
  checkbox: "tick form",
  "context-menu": "right click",
  crafting: "recipes materials",
  currency: "money wallet tomestones",
  dialog: "modal popup",
  "dropdown-menu": "actions list",
  "duty-finder": "dungeon queue roulette matchmaking",
  "duty-list": "quests tracker journal objectives",
  "enemy-list": "aggro hate mobs",
  "exp-bar": "experience level xp",
  flytext: "damage numbers combat floating",
  gauge: "meter health mana resource",
  hotbar: "skills abilities cooldown action bar crossbar",
  "hover-card": "preview",
  "icon-tile": "image art",
  input: "text field form",
  inventory: "bag items storage",
  "item-tooltip": "gear stats compare",
  kbd: "keyboard shortcut",
  "limit-break": "lb ultimate",
  "main-menu": "navigation micro menu system",
  "market-board": "auction house shop trade",
  menubar: "navigation",
  minimap: "compass area",
  nameplates: "names health",
  "number-field": "stepper quantity form",
  pagination: "pages pager",
  "parameter-bars": "health mana resource",
  "party-list": "group members team healer",
  popover: "popup",
  progress: "loading",
  "radio-group": "option form",
  "scroll-area": "scrollbar",
  select: "combobox dropdown picker listbox form",
  separator: "divider line",
  "server-info": "time status",
  sheet: "drawer side panel",
  sidebar: "navigation",
  slider: "range form",
  spinner: "loader",
  "status-effects": "buffs debuffs dots",
  switch: "toggle form",
  table: "data grid",
  tabs: "navigation",
  "talk-window": "dialogue npc conversation",
  "target-bar": "boss enemy",
  textarea: "multiline form",
  "title-screen": "login lobby",
  toast: "notification snackbar alert",
  "toggle-group": "segmented control button group",
  tooltip: "hint help hover",
  window: "frame panel container",
}

/* Words that say nothing about which component is meant. */
const NOISE = new Set(["a", "an", "the", "for", "component", "components"])

function words(text: string) {
  return text
    .toLowerCase()
    .replaceAll("@allagan/", " ")
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

function asked(query: string) {
  return words(query).filter((word) => !NOISE.has(word))
}

/* The best field a word starts in. A component's own name counts for more than a mention in its text. */
function scoreWord(word: string, item: Searchable) {
  const fields: [string, number][] = [
    [`${item.title} ${item.name}`, 10],
    [ALIASES[item.name] ?? "", 6],
    [`${item.ffxiv} ${item.shadcn ?? ""}`, 5],
    [item.description, 2],
  ]
  let best = 0
  for (const [text, weight] of fields)
    for (const candidate of words(text))
      if (candidate.startsWith(word))
        best = Math.max(best, weight + (candidate === word ? 1 : 0))
  return best
}

/* How well an item answers the query. Every word has to be found somewhere. */
function score(query: string[], item: Searchable) {
  /* "hot bar" and "dropdownmenu" are names too, spaced differently. */
  const squeezed = query.join("")
  const name = item.name.replaceAll("-", "")
  const whole = squeezed.length > 1 && name.startsWith(squeezed) ? 20 : 0
  let sum = 0
  for (const word of query) {
    const found = scoreWord(word, item)
    if (found === 0) return whole
    sum += found
  }
  return whole + sum
}

/* The items that match, best first, or every item when there is nothing to look for. */
function search<T extends Searchable>(query: string, items: T[]) {
  const terms = asked(query)
  if (terms.length === 0) {
    /* Punctuation alone matches nothing; noise words and blanks ask for everything. */
    return query.trim() && words(query).length === 0 ? [] : items
  }
  return items
    .map((item) => ({ item, score: score(terms, item) }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((result) => result.item)
}

export { search, type Searchable }
