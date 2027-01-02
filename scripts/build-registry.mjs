// Assembles registry.json from registry/allagan, then the demo index the docs
// site renders. Run through `pnpm registry:build`, which calls `shadcn build`
// afterwards to write public/r.
//
// - registry/allagan/theme/allagan.css becomes the theme-allagan item.
// - registry/allagan/lib/xiv-utils.ts holds the helpers the items share.
// - registry/allagan/items/<name>.json holds each item's title, description
//   and references; dependencies are read from the item's imports.
// - registry/allagan/examples/<name>-demo.tsx, when present, is the item's demo.
// - app/_playgrounds/<name>-playground.tsx, when present, is the item's
//   playground on its docs page: the item with interactive controls.

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { format } from "oxfmt"
import postcss from "postcss"

const root = process.cwd()
const base = join(root, "registry/allagan")
const NAMESPACE = "@allagan"
const HOMEPAGE = "https://github.com/HitBox38/AllaganUI"

const read = (path) => readFileSync(join(root, path), "utf8")

const FONTS = [
  {
    name: "font-mulish",
    title: "Mulish",
    import: "Mulish",
    family: "'Mulish Variable', 'Mulish', sans-serif",
    variable: "--font-mulish",
    dependency: "@fontsource-variable/mulish",
  },
  {
    name: "font-pathway-gothic-one",
    title: "Pathway Gothic One",
    import: "Pathway_Gothic_One",
    family: "'Pathway Gothic One', sans-serif",
    variable: "--font-pathway-gothic-one",
    weight: ["400"],
    dependency: "@fontsource/pathway-gothic-one",
  },
  {
    name: "font-cinzel",
    title: "Cinzel",
    import: "Cinzel",
    family: "'Cinzel Variable', 'Cinzel', serif",
    variable: "--font-cinzel",
    dependency: "@fontsource-variable/cinzel",
  },
  {
    name: "font-krona-one",
    title: "Krona One",
    import: "Krona_One",
    family: "'Krona One', sans-serif",
    variable: "--font-krona-one",
    weight: ["400"],
    dependency: "@fontsource/krona-one",
  },
  {
    name: "font-michroma",
    title: "Michroma",
    import: "Michroma",
    family: "'Michroma', sans-serif",
    variable: "--font-michroma",
    weight: ["400"],
    dependency: "@fontsource/michroma",
  },
]

const squash = (selector) => selector.replace(/\s+/g, " ")

// Reads a rule or at-rule into shadcn's css object shape. shadcn's
// transformCss nests one level inside an @utility: declarations, `&` rules and
// an at-rule that holds only declarations all come out intact. An at-rule
// holding `&` rules does not (it splices each selector into the media query),
// so those rules are handed to `hoist` with `&` expanded to the utility's
// class, and the caller emits them as a top-level at-rule instead.
function declarations(node, hoist) {
  const out = {}
  node.each((child) => {
    if (child.type === "decl") out[child.prop] = child.value
    else if (child.type === "rule")
      out[squash(child.selector)] = declarations(child)
    else if (child.type === "atrule") {
      const key = `@${child.name} ${child.params}`
      const rules = child.nodes?.filter((inner) => inner.type === "rule") ?? []
      if (rules.length === 0) out[key] = declarations(child)
      else if (hoist) hoist(key, child)
      else
        throw new Error(`Nested rules in ${key} have no utility to expand into`)
    }
  })
  return out
}

function themeItem() {
  const ast = postcss.parse(read("registry/allagan/theme/allagan.css"))
  const cssVars = { theme: {}, light: {}, dark: {} }
  const css = {}
  const base = {}
  const hoisted = {}

  ast.each((node) => {
    if (node.type === "rule") {
      const vars = declarations(node)
      if (node.selector === ":root") Object.assign(cssVars.light, strip(vars))
      else if (node.selector === ".dark")
        Object.assign(cssVars.dark, strip(vars))
      else base[node.selector] = vars
    } else if (node.type === "atrule") {
      if (node.name === "theme")
        Object.assign(cssVars.theme, strip(declarations(node)))
      else if (node.name === "layer")
        Object.assign((css[`@layer ${node.params}`] ??= {}), declarations(node))
      else if (node.name === "utility") {
        const owner = `.${node.params}`
        css[`@utility ${node.params}`] = declarations(node, (key, atrule) => {
          const target = (hoisted[key] ??= {})
          atrule.each((inner) => {
            if (inner.type === "decl")
              Object.assign((target[owner] ??= {}), {
                [inner.prop]: inner.value,
              })
            else if (inner.type === "rule")
              target[squash(inner.selector).replaceAll("&", owner)] =
                declarations(inner)
          })
        })
      } else css[`@${node.name} ${node.params}`] = declarations(node)
    }
  })

  // Media rules lifted out of utilities (see declarations) go after every
  // utility, unlayered. They only apply under forced colours, where they
  // should beat the utility they came from anyway.
  Object.assign(css, hoisted)

  // The six named themes stay outside any layer, as in allagan.css. shadcn
  // writes Light and Dark into the consumer's unlayered :root and .dark, and
  // writes these after them, so a named theme on the same element (or below
  // it) wins over both. A layered copy would lose to the unlayered defaults.
  Object.assign(css, base)

  return {
    name: "theme-allagan",
    type: "registry:theme",
    title: "Allagan Theme",
    description:
      "The colors, fonts and utilities every AllaganUI component uses. Light and Dark follow shadcn's light and dark, and data-xiv-theme on <html> or <body> sets one of the six other in-game themes.",
    registryDependencies: FONTS.map((font) => `${NAMESPACE}/${font.name}`),
    cssVars,
    css,
  }
}

function strip(vars) {
  return Object.fromEntries(
    Object.entries(vars).map(([key, value]) => [key.replace(/^--/, ""), value])
  )
}

function fontItems() {
  return FONTS.map((font) => ({
    name: font.name,
    type: "registry:font",
    title: font.title,
    description: `${font.title}, the open-source stand-in AllaganUI uses for an in-game typeface.`,
    font: {
      family: font.family,
      provider: "google",
      import: font.import,
      variable: font.variable,
      subsets: ["latin"],
      ...(font.weight ? { weight: font.weight } : {}),
      dependency: font.dependency,
    },
  }))
}

// The helpers the items import. It installs with them, so the site doesn't list it.
function utilsItem() {
  const path = "registry/allagan/lib/xiv-utils.ts"
  return {
    name: "xiv-utils",
    type: "registry:lib",
    title: "Allagan Utils",
    description:
      "Two helpers the AllaganUI components share. One adds classes to a className, the other checks whether children draw anything.",
    ...scanImports([path]),
    files: [{ path, type: "registry:lib" }],
  }
}

const IMPORT =
  /(?:import|export)[^"']*?from\s*["']([^"']+)["']|import\s*["']([^"']+)["']/g
const IGNORED = new Set(["react", "react-dom", "next"])

// Prerelease packages change between betas, so items pin the version the
// registry was built and tested with (e.g. @ui-sdk/react@0.1.0-beta.26).
// Stable packages stay unpinned and resolve to the consumer's range.
const PACKAGE_VERSIONS = JSON.parse(read("package.json")).dependencies ?? {}
const withVersion = (name) =>
  PACKAGE_VERSIONS[name]?.includes("-")
    ? `${name}@${PACKAGE_VERSIONS[name]}`
    : name

function scanImports(files) {
  const dependencies = new Set()
  const registryDependencies = new Set()
  for (const file of files) {
    for (const match of read(file).matchAll(IMPORT)) {
      const spec = match[1] ?? match[2]
      if (spec.startsWith("@/registry/allagan/")) {
        registryDependencies.add(`${NAMESPACE}/${spec.split("/").at(-1)}`)
      } else if (spec.startsWith("@/") || spec.startsWith(".")) {
        throw new Error(
          `${file} imports ${spec}; registry files may only import packages and @/registry/allagan/*`
        )
      } else {
        const name = spec.startsWith("@")
          ? spec.split("/").slice(0, 2).join("/")
          : spec.split("/")[0]
        if (IGNORED.has(name) || name.startsWith("next/")) continue
        dependencies.add(name)
        if (name === "@ui-sdk/react") dependencies.add("@ui-sdk/core")
      }
    }
  }
  return {
    dependencies: [...dependencies].sort().map(withVersion),
    registryDependencies: [...registryDependencies].sort(),
  }
}

function componentItems() {
  const dir = join(base, "items")
  return readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(readFileSync(join(dir, file), "utf8")))
    .map((meta) => {
      const type = meta.type ?? "registry:ui"
      const folder =
        type === "registry:lib"
          ? "lib"
          : type === "registry:hook"
            ? "hooks"
            : "ui"
      const files = meta.files ?? [
        { path: `registry/allagan/${folder}/${meta.name}.tsx`, type },
      ]
      for (const f of files)
        if (!existsSync(join(root, f.path)))
          throw new Error(`${meta.name}: missing ${f.path}`)
      const scanned = scanImports(files.map((f) => f.path))
      const registryDependencies = new Set(scanned.registryDependencies)
      if (type === "registry:ui")
        registryDependencies.add(`${NAMESPACE}/theme-allagan`)
      registryDependencies.delete(`${NAMESPACE}/${meta.name}`)
      const { group, order, ffxiv, shadcn, references, ...rest } = meta
      return {
        ...rest,
        type,
        dependencies: scanned.dependencies,
        registryDependencies: [...registryDependencies].sort(),
        files,
        categories: [group ?? "controls"],
        meta: { group, order, ffxiv, shadcn, references: references ?? [] },
      }
    })
    .sort(
      (a, b) =>
        (a.meta.order ?? 999) - (b.meta.order ?? 999) ||
        a.name.localeCompare(b.name)
    )
}

// Two generated files: entries.ts holds the metadata every page reads, and
// demos.tsx loads each demo through next/dynamic, so a page ships only the demo
// it renders rather than all of them.
function demoIndexFiles(items) {
  const demos = items.filter((item) =>
    existsSync(join(base, "examples", `${item.name}-demo.tsx`))
  )
  const playgrounds = items.filter((item) =>
    existsSync(join(root, "app/_playgrounds", `${item.name}-playground.tsx`))
  )
  const entries = [
    "// Generated by scripts/build-registry.mjs. Do not edit.",
    "export type RegistryEntry = {",
    "  name: string",
    "  title: string",
    "  description: string",
    '  group: "foundation" | "controls" | "hud"',
    "  ffxiv: string",
    "  shadcn: string | null",
    "  references: string[]",
    "  hasDemo: boolean",
    "  hasPlayground: boolean",
    "}",
    "",
    "export const registryEntries: RegistryEntry[] = [",
    ...items.map((item) =>
      [
        "  {",
        `    name: ${JSON.stringify(item.name)},`,
        `    title: ${JSON.stringify(item.title)},`,
        `    description: ${JSON.stringify(item.description)},`,
        `    group: ${JSON.stringify(item.meta.group ?? "controls")},`,
        `    ffxiv: ${JSON.stringify(item.meta.ffxiv ?? item.title)},`,
        `    shadcn: ${JSON.stringify(item.meta.shadcn ?? null)},`,
        `    references: ${JSON.stringify(item.meta.references)},`,
        `    hasDemo: ${demos.includes(item)},`,
        `    hasPlayground: ${playgrounds.includes(item)},`,
        "  },",
      ].join("\n")
    ),
    "]",
    "",
  ]
  const loaders = [
    '"use client"',
    "",
    "// Generated by scripts/build-registry.mjs. Do not edit.",
    'import type { ComponentType } from "react"',
    'import dynamic from "next/dynamic"',
    "",
    "const DEMOS: Record<string, ComponentType> = {",
    ...demos.map(
      (item) =>
        `  ${JSON.stringify(item.name)}: dynamic(() => import("@/registry/allagan/examples/${item.name}-demo")),`
    ),
    "}",
    "",
    "export function RegistryDemo({ name }: { name: string }) {",
    "  const Demo = DEMOS[name]",
    "  return Demo ? <Demo /> : null",
    "}",
    "",
    "const PLAYGROUNDS: Record<string, ComponentType> = {",
    ...playgrounds.map(
      (item) =>
        `  ${JSON.stringify(item.name)}: dynamic(() => import("@/app/_playgrounds/${item.name}-playground")),`
    ),
    "}",
    "",
    "export function RegistryPlayground({ name }: { name: string }) {",
    "  const Playground = PLAYGROUNDS[name]",
    "  return Playground ? <Playground /> : null",
    "}",
    "",
  ]
  return {
    files: [
      {
        file: join(root, "app/_registry/entries.ts"),
        text: entries.join("\n"),
      },
      { file: join(root, "app/_registry/demos.tsx"), text: loaders.join("\n") },
    ],
    count: demos.length,
    playgroundCount: playgrounds.length,
  }
}

const components = componentItems()
const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "allagan",
  homepage: HOMEPAGE,
  items: [themeItem(), ...fontItems(), utilsItem(), ...components],
}
/* Both outputs are written as `pnpm format` would format them, so a format check stays clean. */
const formatOptions = JSON.parse(read(".oxfmtrc.json"))
delete formatOptions.$schema
delete formatOptions.ignorePatterns
async function writeFormatted(file, text) {
  const { code, errors } = await format(file, text, formatOptions)
  if (errors.length > 0) throw new Error(`${file}: ${errors[0].message}`)
  writeFileSync(file, code)
}
await writeFormatted(
  join(root, "registry.json"),
  JSON.stringify(registry, null, 2) + "\n"
)
const demoIndex = demoIndexFiles(components)
for (const { file, text } of demoIndex.files) await writeFormatted(file, text)
const demoCount = demoIndex.count
console.log(
  `registry.json: ${registry.items.length} items (${components.length} components, ${demoCount} demos, ${demoIndex.playgroundCount} playgrounds)`
)
