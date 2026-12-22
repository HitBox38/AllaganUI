import { readFileSync } from "node:fs"
import postcss from "postcss"

/** What allagan.css declares, read from the source rather than from the built registry. */
export function readTheme(file) {
  const ast = postcss.parse(readFileSync(file, "utf8"))
  const rules = ast.nodes.filter((node) => node.type === "rule")
  // Selector to the tokens it sets.
  const blocks = {}
  for (const rule of rules) {
    const block = (blocks[rule.selector] ??= new Set())
    rule.walkDecls(/^--/, ({ prop }) => void block.add(prop))
  }

  // How many forced-colours rules each utility has.
  const forcedColors = {}
  ast.walkAtRules("media", (media) => {
    if (media.params !== "(forced-colors: active)") return
    const rules = media.nodes.filter((node) => node.type === "rule")
    forcedColors[media.parent.params] = rules.length || 1
  })

  return {
    css: rules.join("\n"),
    blocks,
    // The font stacks name variables only the app sets; they are checked by loading them.
    tokens: [
      ...new Set(Object.values(blocks).flatMap((block) => [...block])),
    ].filter((token) => !token.startsWith("--font-")),
    forcedColors,
  }
}
