import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, posix } from "node:path"
import * as ts from "typescript/ast"
import { expect, test } from "vitest"

import {
  itemFile,
  itemMeta,
  nodesOf,
  read,
  readJson,
  registrySources,
  uiFile,
  uiItems,
  UTILS,
} from "./support"

type PublishedItem = {
  name: string
  dependencies?: string[]
  registryDependencies?: string[]
  files?: { path: string; content: string }[]
}

const REBUILD = "run `pnpm registry:build` and commit what it writes"

const registryItems: PublishedItem[] = readJson("registry.json").items
const packageJson = readJson("package.json")
const versions: Record<string, string> = {
  ...packageJson.devDependencies,
  ...packageJson.dependencies,
}

const metaOf = (name: string) => {
  const meta = itemMeta.get(name)
  if (!meta) throw new Error(`Create ${itemFile(name)}`)
  return meta
}

/* ── Source files ── */

/* search.ts keeps ALIASES to itself, so its keys are read from the source. */
const aliases = new Set(
  nodesOf("app/_components/search.ts")
    .filter(ts.isVariableDeclaration)
    .filter((node) => node.name.getText() === "ALIASES")
    .flatMap((node) =>
      node.initializer && ts.isObjectLiteralExpression(node.initializer)
        ? node.initializer.properties
        : []
    )
    .filter(ts.isPropertyAssignment)
    .filter(
      ({ initializer }) =>
        ts.isStringLiteral(initializer) && initializer.text.trim()
    )
    .map(({ name }) => (ts.isStringLiteral(name) ? name.text : name.getText()))
)

const references = new Set<string>(
  ["grok", "lead", "neon"].flatMap((source) =>
    readJson(`research/ui-reference/manifest.${source}.json`).map(
      (entry: { file: string }) => entry.file
    )
  )
)

test.each(uiItems)("%s has all its files and a search alias", (name) => {
  const missing = [
    uiFile(name),
    itemFile(name),
    `registry/allagan/examples/${name}-demo.tsx`,
    `app/_playgrounds/${name}-playground.tsx`,
  ].filter((path) => !existsSync(path))
  expect(missing, `Create the files ${name} is missing`).toEqual([])
  expect(
    metaOf(name).name,
    `"name" in ${itemFile(name)} must match its file name`
  ).toBe(name)
  expect(
    [...aliases],
    `Give ${name} a line in ALIASES in app/_components/search.ts`
  ).toContain(name)
})

test.each(uiItems)("%s has an order of its own in its group", (name) => {
  const { group, order } = metaOf(name)
  expect(order, `Give ${itemFile(name)} a whole "order"`).toSatisfy(
    Number.isInteger
  )
  const sharing = [...itemMeta.values()]
    .filter((meta) => meta.group === group && meta.order === order)
    .map((meta) => meta.name)
  expect(
    sharing,
    `Give each of these a different "order": ${order} is taken in ${group}`
  ).toEqual([name])
})

test.each(uiItems)("%s references tracked screenshots", (name) => {
  const bad = metaOf(name).references.filter(
    (path) =>
      path !== posix.normalize(path) ||
      !path.startsWith("research/ui-reference/") ||
      !references.has(path)
  )
  expect(
    bad,
    `Fix these "references" in ${itemFile(name)}: each must be the "file" of an entry in research/ui-reference/manifest.*.json`
  ).toEqual([])
})

/* ── Published files ── */

/* The theme's own font stacks say which fonts it needs. */
const fonts = [
  ...read("registry/allagan/theme/allagan.css").matchAll(
    /var\(--(font-(?!xiv-)[\w-]+)\)/g
  ),
].map((match) => match[1])

const sourceNames = [
  ...new Set(["theme-allagan", ...fonts, "xiv-utils", ...uiItems]),
].sort()

/* Each item's one source file. */
const sourceFile = (name: string) =>
  name === "xiv-utils" ? UTILS : uiFile(name)
const filedItems = ["xiv-utils", ...uiItems]

test("registry.json lists exactly the items in the source", () => {
  expect(
    registryItems.map((item) => item.name).sort(),
    `registry.json is out of date: ${REBUILD}`
  ).toEqual(sourceNames)
})

test("public/r holds exactly the items in the source", () => {
  const published = readdirSync("public/r")
    .map((file) => file.replace(/\.json$/, ""))
    .filter((name) => name !== "registry")
    .sort()
  expect(
    published,
    `public/r is out of date: ${REBUILD}. It leaves old files behind, so delete the file of an item that is gone`
  ).toEqual(sourceNames)
})

test.each(filedItems)("public/r/%s.json holds the current source", (name) => {
  const published: PublishedItem = readJson(`public/r/${name}.json`)
  expect(
    published.files?.map(({ path, content }) => ({ path, content })),
    `public/r/${name}.json is out of date: ${REBUILD}`
  ).toEqual([{ path: sourceFile(name), content: read(sourceFile(name)) }])
})

/* ── Imports ── */

/* Every module a file names: import, export from, import() and import types. */
function importsOf(path: string) {
  return nodesOf(path)
    .filter(ts.isStringLiteralLikeNode)
    .filter(
      ({ parent }) =>
        ts.isImportDeclaration(parent) ||
        ts.isExportDeclaration(parent) ||
        (ts.isCallExpression(parent) &&
          parent.expression.kind === ts.SyntaxKind.ImportKeyword) ||
        (ts.isLiteralTypeNode(parent) && ts.isImportTypeNode(parent.parent))
    )
    .map((node) => node.text)
}

const FROM_THE_APP = new Set(["react", "react-dom", "next"])

function expectedDependencies(name: string) {
  const packages = new Set<string>()
  /* The helpers have no classes of their own, so they don't need the theme. */
  const items = new Set(name === "xiv-utils" ? [] : ["@allagan/theme-allagan"])
  for (const specifier of importsOf(sourceFile(name))) {
    const parts = specifier.split("/")
    if (specifier.startsWith("@/")) items.add(`@allagan/${parts.at(-1)}`)
    else packages.add(parts.slice(0, specifier[0] === "@" ? 2 : 1).join("/"))
  }
  /* A peer of @ui-sdk/react that the build adds. */
  if (packages.has("@ui-sdk/react")) packages.add("@ui-sdk/core")
  return {
    dependencies: [...packages]
      .filter((name) => !FROM_THE_APP.has(name))
      /* Betas break between releases, so a prerelease is pinned. */
      .map((name) =>
        versions[name]?.includes("-") ? `${name}@${versions[name]}` : name
      )
      .sort(),
    registryDependencies: [...items].sort(),
  }
}

test.each(filedItems)("%s declares exactly what it imports", (name) => {
  const expected = expectedDependencies(name)
  const declared = {
    "registry.json": registryItems.find((item) => item.name === name),
    [`public/r/${name}.json`]: readJson(`public/r/${name}.json`),
  }
  for (const [file, item] of Object.entries(declared))
    expect(
      {
        dependencies: [...(item?.dependencies ?? [])].sort(),
        registryDependencies: [...(item?.registryDependencies ?? [])].sort(),
      },
      `${file} doesn't match the imports of ${sourceFile(name)}: ${REBUILD}. If it still differs, fix scanImports in scripts/build-registry.mjs`
    ).toEqual(expected)
})

test.each(registrySources)("%s imports only what ships", (path) => {
  /* What ships reaches an app without the examples. */
  const shipped = path.includes("/examples/")
    ? /^@\/registry\/allagan\/(ui|examples|lib)\/[\w-]+$/
    : /^@\/registry\/allagan\/(ui|lib)\/[\w-]+$/
  const bad = importsOf(path).filter(
    (specifier) =>
      (/^(\.|@\/)/.test(specifier) && !shipped.test(specifier)) ||
      /\.(png|jpe?g|gif|webp|avif|svg|ico)$/i.test(specifier)
  )
  expect(
    bad,
    "Import only packages and @/registry/allagan/ui/* or lib/*, and draw pictures in CSS or SVG"
  ).toEqual([])
})

test("registry/ holds only text files", () => {
  const files = readdirSync("registry", {
    recursive: true,
    withFileTypes: true,
  }).filter((entry) => entry.isFile())
  const bad = files
    .map((entry) => join(entry.parentPath, entry.name))
    .filter(
      (path) =>
        !/\.(tsx?|css|json)$/.test(path) || readFileSync(path).includes(0)
    )
  expect(
    bad,
    "Remove these from registry/: it holds only .ts, .tsx, .css and .json, never game assets"
  ).toEqual([])
})
