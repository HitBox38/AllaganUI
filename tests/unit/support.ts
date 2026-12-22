import { existsSync, readdirSync, readFileSync } from "node:fs"
import ts from "typescript"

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

/* What ships plus the demos: every TypeScript file under registry/allagan. */
export const registrySources = ["ui", "examples"].flatMap((folder) =>
  baseNames(`registry/allagan/${folder}`, ".tsx").map(
    (name) => `registry/allagan/${folder}/${name}.tsx`
  )
)

/* Every node of a file, so comments never count as code. */
export function nodesOf(path: string) {
  const nodes: ts.Node[] = []
  const visit = (node: ts.Node) => {
    nodes.push(node)
    ts.forEachChild(node, visit)
  }
  /* The third argument sets each node's parent. */
  visit(ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true))
  return nodes
}
