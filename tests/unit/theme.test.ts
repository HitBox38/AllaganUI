import postcss from "postcss"
import ts from "typescript"
import { describe, expect, test } from "vitest"

import { nodesOf, read, registrySources } from "./support"

const THEME = "registry/allagan/theme/allagan.css"
const css = postcss.parse(read(THEME))

/* ── What the theme declares ── */

const declared = new Set<string>()
const aliases = new Set<string>()
css.walkDecls(/^--/, (decl) => {
  declared.add(decl.prop)
  const parent = decl.parent
  if (parent?.type === "atrule" && (parent as postcss.AtRule).name === "theme")
    aliases.add(decl.prop)
})

const named = (atRule: string) => {
  const names = new Set<string>()
  css.walkAtRules(atRule, ({ params }) => void names.add(params))
  return names
}
const utilities = named("utility")
const keyframes = named("keyframes")
for (const name of named("property")) declared.add(name)

/* ── What each theme sets ── */

const blocks = css.nodes
  .filter((node) => node.type === "rule")
  .map((rule) => ({
    selector: rule.selector,
    tokens: rule.nodes
      .filter((node) => node.type === "decl")
      .map((decl) => decl.prop)
      .filter((prop) => prop.startsWith("--xiv-"))
      .sort(),
  }))
  .filter(({ tokens }) => tokens.length > 0)
  /* :root appears twice: the Light theme, then the gameplay colors. */
  .map(({ selector, tokens }, index, all) => ({
    tokens,
    block: all.slice(0, index).some((other) => other.selector === selector)
      ? `${selector} again`
      : selector,
  }))

describe("theme blocks", () => {
  test("are the eight themes and the gameplay colors", () => {
    expect(
      blocks.map(({ block }) => block),
      `A theme was added to or lost from ${THEME}: restore it, or change this list`
    ).toEqual([
      ":root",
      ".dark",
      '[data-xiv-theme="classic-ff"]',
      '[data-xiv-theme="clear-blue"]',
      '[data-xiv-theme="clear-white"]',
      '[data-xiv-theme="clear-green"]',
      '[data-xiv-theme="clear-grey"]',
      '[data-xiv-theme="clear-pink"]',
      ":root again",
    ])
  })

  test.each(blocks)("$block sets the recorded tokens", ({ block, tokens }) => {
    expect(
      tokens,
      `${block} in ${THEME} sets other --xiv-* properties than recorded. Restore a lost one; if the change is meant, run \`pnpm test:unit -u\` and commit the snapshot`
    ).toMatchSnapshot()
  })
})

/* ── What the registry uses ── */

/* The text of every string and template of a file, piece by piece. */
const stringsOf = (path: string) =>
  nodesOf(path).filter(
    (node): node is ts.StringLiteralLike | ts.TemplateLiteralLikeNode =>
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddleOrTemplateTail(node)
  )

const isKey = (node: ts.Node, parent = node.parent) =>
  ts.isComputedPropertyName(parent) ||
  (ts.isPropertyAssignment(parent) && parent.name === node) ||
  (ts.isAsExpression(parent) && ts.isComputedPropertyName(parent.parent))

/* The --xiv-* properties a text names. "(--xiv-a, red)" has a fallback, in CSS and in Tailwind's shorthand;
   "--xiv-a: red" sets it. Anything else needs a value from somewhere. */
function properties(text: string) {
  const found = { needed: [] as string[], set: [] as string[] }
  for (const [, open, name, next] of text.matchAll(
    /(\(\s*)?(--xiv-[\w-]+)(?:\s*([,:]))?/g
  )) {
    if (next === ":") found.set.push(name)
    else if (!(open && next === ",")) found.needed.push(name)
  }
  return found
}

const uses = new Map<string, string[]>()
const themeNeeds: string[] = []
css.walkDecls((decl) => {
  themeNeeds.push(...properties(decl.value).needed)
})
uses.set(THEME, themeNeeds)

const setInCode = new Set<string>()
for (const path of registrySources) {
  const needed: string[] = []
  for (const node of stringsOf(path)) {
    const found = properties(node.text)
    for (const name of found.set) setInCode.add(name)
    if (isKey(node)) for (const name of found.needed) setInCode.add(name)
    else needed.push(...found.needed)
  }
  uses.set(path, needed)
}

test.each([...uses.keys()])(
  "%s uses only --xiv-* that have a value",
  (path) => {
    const unknown = uses
      .get(path)!
      .filter((name) => !declared.has(name) && !setInCode.has(name))
    expect(
      [...new Set(unknown)],
      `Nothing sets these: fix the spelling, declare them in ${THEME}, or give var() a fallback`
    ).toEqual([])
  }
)

/* The utility, keyframes or @theme alias behind every xiv- name in a class, "text-xiv-gold" being --color-xiv-gold. */
function unknownNames(text: string) {
  return text.split(/\s+/).flatMap((token) =>
    [...token.matchAll(/([a-z-]*?)xiv-([a-z0-9-]+)/g)]
      .filter(([, prefix, rest]) => {
        const name = `xiv-${rest}`
        if (prefix === "--") return false
        if (prefix === "")
          return token.includes("animate-[")
            ? !keyframes.has(name)
            : !utilities.has(name)
        if (prefix.startsWith("--")) return !aliases.has(prefix + name)
        const namespace = prefix.startsWith("rounded")
          ? "radius"
          : prefix === "font-"
            ? "font"
            : "color"
        return !aliases.has(`--${namespace}-${name}`)
      })
      .map(([match]) => match)
  )
}

/* Bugs in today's code, exactly. A fixed one turns red here too: delete its line. */
const KNOWN: Record<string, string[]> = {
  /* --xiv-frame-hi has no --color- alias, so Tailwind drops the class and the tree lines take the text color. */
  "registry/allagan/examples/button-demo.tsx": ["border-xiv-frame-hi"],
}

test.each(registrySources)("%s uses only xiv-* classes that exist", (path) => {
  expect(
    stringsOf(path).flatMap((node) => unknownNames(node.text)),
    `${THEME} has no @utility, @keyframes or @theme alias for these: fix the spelling or declare them. If a line of KNOWN is no longer found, delete it`
  ).toEqual(KNOWN[path] ?? [])
})
