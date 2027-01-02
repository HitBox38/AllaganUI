import { existsSync, readdirSync, readFileSync } from "node:fs"
import type { Node } from "typescript/ast"
import { API } from "typescript/sync"

/* Paths are relative to the repo root, where Vitest runs. */

export const read = (path: string) => readFileSync(path, "utf8")
export const readJson = (path: string) => JSON.parse(read(path))

export type ItemMeta = {
  name: string
  group: string
  order: number
  references: string[]
}

export const itemFile = (name: string) => `registry/allagan/items/${name}.json`
export const uiFile = (name: string) => `registry/allagan/ui/${name}.tsx`

const baseNames = (dir: string, extension: string) =>
  readdirSync(dir)
    .filter((file) => file.endsWith(extension))
    .map((file) => file.slice(0, -extension.length))

/* Every registry:ui item, whichever of its two files someone forgot. */
export const uiItems = [
  ...new Set([
    ...baseNames("registry/allagan/ui", ".tsx"),
    ...baseNames("registry/allagan/items", ".json"),
  ]),
].sort()

export const itemMeta = new Map<string, ItemMeta>(
  uiItems
    .filter((name) => existsSync(itemFile(name)))
    .map((name) => [name, readJson(itemFile(name))])
)

/* The helpers the items share. */
export const UTILS = "registry/allagan/lib/xiv-utils.ts"

/* What ships plus the demos: every TypeScript file under registry/allagan. */
export const registrySources = [
  UTILS,
  ...["ui", "examples"].flatMap((folder) =>
    baseNames(`registry/allagan/${folder}`, ".tsx").map(
      (name) => `registry/allagan/${folder}/${name}.tsx`
    )
  ),
]

/* TypeScript's own parser. It runs in a process of its own, which ends with this one. */
const typescript = new API()

/* Every node of a file, so comments never count as code. */
export function nodesOf(path: string) {
  const nodes: Node[] = []
  const visit = (node: Node) => {
    nodes.push(node)
    node.forEachChild(visit)
  }
  visit(typescript.createSourceFile(path, read(path)).sourceFile)
  return nodes
}
