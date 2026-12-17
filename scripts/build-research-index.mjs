// Builds research/ui-reference/INDEX.md from the research manifests.
//
// manifest.grok.json and manifest.neon.json are what the research agents
// collected. verified/*.json is a second pass where each image was looked at
// again: it corrects categories and themes, transcribes the on-screen text and
// drops images that don't hold up. A verified entry wins over its manifest entry.

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const dir = join(process.cwd(), "research/ui-reference")
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"))

const CONTROLS = {
  button: "button",
  checkbox: "checkbox",
  "radio-group": "radio-group",
  switch: "switch",
  select: "select",
  input: "input",
  "number-field": "input (number field)",
  textarea: "textarea",
  slider: "slider",
  tabs: "tabs",
  dialog: "dialog",
  "alert-dialog": "alert-dialog",
  sheet: "sheet",
  tooltip: "tooltip",
  "hover-card": "hover-card",
  popover: "popover",
  "context-menu": "context-menu",
  "dropdown-menu": "dropdown-menu",
  menubar: "menubar",
  progress: "progress",
  "scroll-area": "scroll-area",
  card: "card",
  table: "table",
  badge: "badge",
  avatar: "avatar",
  separator: "separator",
  accordion: "accordion",
  toast: "sonner / toast",
  sidebar: "sidebar",
  pagination: "pagination",
  "toggle-group": "toggle-group",
  spinner: "spinner",
  kbd: "kbd",
}

const HUD = {
  hotbar: "Hotbar",
  "party-list": "Party list",
  "target-bar": "Target info and focus target",
  "cast-bar": "Cast bar",
  "parameter-bars": "Parameter bars (HP/MP/GP/CP)",
  "status-effects": "Status effects",
  minimap: "Minimap",
  "chat-log": "Chat log",
  "duty-finder": "Duty Finder",
  "duty-list": "Duty list (quest tracker)",
  "item-tooltip": "Item tooltip",
  inventory: "Inventory",
  "character-window": "Character window",
  "enemy-list": "Enemy list",
  "exp-bar": "EXP bar",
  "main-menu": "Main menu",
  currency: "Currency",
  "server-info": "Server info bar",
  "job-gauge": "Job gauge",
  "limit-break": "Limit Break gauge",
  banners: "Banners",
  "talk-window": "Talk window and NPC choices",
  nameplates: "Nameplates",
  flytext: "Flytext",
  "loading-screen": "Loading screen",
  "title-screen": "Title and character select",
  crafting: "Crafting",
  "market-board": "Market board",
}

const OVERVIEW = {
  "ui-themes": "The eight UI themes",
  "hud-overview": "Full-screen HUD",
  "hud-layout": "HUD Layout editor",
}

const ITEMS = existsSync(join(process.cwd(), "registry/allagan/items"))
  ? new Set(
      readdirSync(join(process.cwd(), "registry/allagan/items")).map((f) =>
        f.replace(/\.json$/, "")
      )
    )
  : new Set()

const manifests = [
  "manifest.neon.json",
  "manifest.grok.json",
  "manifest.lead.json",
]
  .filter((name) => existsSync(join(dir, name)))
  .flatMap((name) =>
    readJson(join(dir, name)).map((entry) => ({
      ...entry,
      agent: name.split(".")[1],
    }))
  )

const verified = new Map()
if (existsSync(join(dir, "verified"))) {
  for (const name of readdirSync(join(dir, "verified")).filter((f) =>
    f.endsWith(".json")
  )) {
    for (const entry of readJson(join(dir, "verified", name)))
      verified.set(normalize(entry.file), entry)
  }
}

function normalize(file) {
  return file.replaceAll("\\", "/").replace(/^.*research\/ui-reference\//, "")
}

const entries = []
for (const entry of manifests) {
  const file = normalize(entry.file)
  if (!existsSync(join(dir, file))) continue
  const check = verified.get(file)
  if (check && check.keep === false) continue
  entries.push({
    ...entry,
    ...(check ?? {}),
    file,
    verifiedPass: Boolean(check),
  })
}
for (const [file, check] of verified) {
  if (
    check.keep !== false &&
    !entries.some((e) => e.file === file) &&
    existsSync(join(dir, file))
  ) {
    entries.push({
      ...check,
      file,
      agent: file.split("/").at(-1).split("-")[0],
      verifiedPass: true,
    })
  }
}

const byCategory = new Map()
for (const entry of entries) {
  const category = entry.category ?? entry.file.split("/")[0]
  if (!byCategory.has(category)) byCategory.set(category, [])
  byCategory.get(category).push(entry)
}
// Images filed under another category that also clearly show this one.
const alsoIn = new Map()
for (const entry of entries) {
  for (const other of entry.also_shows ?? []) {
    if (!alsoIn.has(other)) alsoIn.set(other, [])
    alsoIn.get(other).push(entry)
  }
}
const count = (c) => (byCategory.get(c) ?? []).length
const countAlso = (c) => (alsoIn.get(c) ?? []).length
const refs = (c) =>
  `${count(c)}${countAlso(c) ? ` (+${countAlso(c)} also)` : ""}`
for (const list of byCategory.values()) {
  const rank = { excellent: 0, good: 1, fair: 2 }
  list.sort(
    (a, b) =>
      (rank[a.quality] ?? 3) - (rank[b.quality] ?? 3) ||
      a.file.localeCompare(b.file)
  )
}

const cell = (s) =>
  String(s ?? "")
    .replaceAll("|", "\\|")
    .replaceAll("\n", " ")
const text = (list) =>
  (Array.isArray(list) ? list : list ? [list] : []).filter(Boolean)

function renderEntry(entry) {
  const facts = [
    entry.ui_theme && entry.ui_theme !== "unknown"
      ? `${entry.ui_theme} theme`
      : null,
    entry.patch_era && entry.patch_era !== "unknown" ? entry.patch_era : null,
    entry.resolution,
    entry.crop,
    entry.quality,
    entry.modded ? "**modded**" : null,
    entry.agent ? `via ${entry.agent}` : null,
  ].filter(Boolean)
  const lines = [
    `- **[${entry.file.split("/").at(-1)}](${entry.file})**: ${entry.element ?? ""}`,
  ]
  lines.push(
    `  - ${facts.join(" · ")}${entry.source_url ? ` · [source](${entry.source_url})` : ""}`
  )
  const visible = text(entry.visible_text)
  if (visible.length)
    lines.push(
      `  - On screen: ${visible.map((t) => `"${String(t).replaceAll('"', "'")}"`).join(", ")}`
    )
  if (entry.description)
    lines.push(`  - ${String(entry.description).replaceAll("\n", " ")}`)
  if (entry.annotations)
    lines.push(
      `  - Marked up by the source, not game UI: ${String(entry.annotations).replaceAll("\n", " ")}`
    )
  if (entry.also_shows?.length)
    lines.push(`  - Also shows: ${entry.also_shows.join(", ")}`)
  if (entry.corrections)
    lines.push(`  - Corrected on review: ${entry.corrections}`)
  return lines.join("\n")
}

function section(title, map, describe) {
  const out = [`## ${title}`, ""]
  for (const [category, label] of Object.entries(map)) {
    const list = byCategory.get(category) ?? []
    out.push(`### ${describe(category, label)}`, "")
    out.push(
      list.length
        ? list.map(renderEntry).join("\n")
        : "_No reference of its own._",
      ""
    )
    const also = alsoIn.get(category) ?? []
    if (also.length)
      out.push(
        `Also seen in: ${also.map((e) => `[${e.file.split("/").at(-1)}](${e.file})`).join(", ")}`,
        ""
      )
  }
  return out.join("\n")
}

const all = [...Object.keys(CONTROLS), ...Object.keys(HUD)]
const gaps = all.filter((c) => count(c) + countAlso(c) === 0)
const thin = all.filter((c) => count(c) === 0 && countAlso(c) > 0)

const mapping = [
  "| FFXIV element | Category folder | shadcn equivalent | AllaganUI item | References |",
  "| --- | --- | --- | --- | --- |",
  ...Object.entries(CONTROLS).map(
    ([c, s]) =>
      `| ${cell(c.replaceAll("-", " "))} | \`${c}\` | ${s} | ${ITEMS.has(c) ? `\`@allagan/${c}\`` : "-"} | ${refs(c)} |`
  ),
  ...Object.entries(HUD).map(
    ([c, label]) =>
      `| ${cell(label)} | \`${c}\` | none (FFXIV-specific) | ${ITEMS.has(c) ? `\`@allagan/${c}\`` : "-"} | ${refs(c)} |`
  ),
]

const doc = [
  "# FFXIV UI reference index",
  "",
  "Generated by `node scripts/build-research-index.mjs` from the research manifests and the verification pass. Don't edit by hand.",
  "",
  `${entries.length} reference images: ${entries.filter((e) => e.agent === "neon").length} from the Gemini (Neon) agent's Google and official sources, ${entries.filter((e) => e.agent === "grok").length} from the Grok agent's X, Reddit and forum sources, and ${entries.filter((e) => e.agent === "lead").length} collected directly from the official UI guide. ${entries.filter((e) => e.verifiedPass).length} were looked at again in the verification pass, which transcribed their on-screen text and corrected their labels.`,
  "",
  "These screenshots are reference only. Nothing here ships in the registry: every component is redrawn in CSS and SVG.",
  "",
  "## Element map",
  "",
  ...mapping,
  "",
  `**Gaps** (not in any image): ${gaps.length ? gaps.map((g) => `\`${g}\``).join(", ") : "none"}.`,
  "",
  `**Secondary only** (seen only inside images filed elsewhere): ${thin.length ? thin.map((g) => `\`${g}\``).join(", ") : "none"}.`,
  "",
  section("Overview and themes", OVERVIEW, (c, label) => `${label} (\`${c}\`)`),
  section(
    "Elements with a shadcn equivalent",
    CONTROLS,
    (c, s) => `${c} → shadcn \`${s}\``
  ),
  section("FFXIV-specific elements", HUD, (c, label) => `${label} (\`${c}\`)`),
]

const unknown = [...byCategory.keys()].filter(
  (c) => !(c in CONTROLS) && !(c in HUD) && !(c in OVERVIEW)
)
if (unknown.length) {
  doc.push("## Other", "")
  for (const c of unknown)
    doc.push(
      `### \`${c}\``,
      "",
      byCategory.get(c).map(renderEntry).join("\n"),
      ""
    )
}

writeFileSync(join(dir, "INDEX.md"), doc.join("\n"))
console.log(
  `INDEX.md: ${entries.length} images, ${byCategory.size} categories, gaps: ${gaps.join(", ") || "none"}`
)
