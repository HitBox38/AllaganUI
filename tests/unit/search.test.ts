import { describe, expect, test } from "vitest"

import { search } from "@/app/_components/search"
import { registryEntries } from "@/app/_registry/entries"

const names = registryEntries.map((item) => item.name)
const find = (query: string) =>
  search(query, registryEntries).map((item) => item.name)

describe("search", () => {
  test.each(names)("puts %s first for its own name", (name) => {
    expect(find(name)[0]).toBe(name)
    expect(find(`@allagan/${name}`)[0]).toBe(name)
  })

  test.each([
    ["health bar", ["parameter-bars", "gauge"]],
    ["HEALTH  Bar", ["parameter-bars", "gauge"]],
    ["drawer", ["sheet"]],
    ["auction house", ["market-board"]],
  ])("knows what else people call it: %o", (query, first) => {
    expect(find(query).slice(0, first.length)).toEqual(first)
  })

  test.each([
    ["hot bar", "hotbar"],
    ["dropdownmenu", "dropdown-menu"],
    ["drop down menu", "dropdown-menu"],
  ])("finds a name spaced differently: %o", (query, name) => {
    expect(find(query)).toEqual([name])
  })

  test("ignores words that say nothing", () => {
    expect(find("the button component")).toEqual(find("button"))
  })

  test.each(["", "  ", "the components"])(
    "shows every item for %o",
    (query) => {
      expect(find(query)).toEqual(names)
    }
  )

  test.each(["?!", "--", "zzz", "button zzz"])("finds nothing for %o", (q) => {
    expect(find(q)).toEqual([])
  })
})
