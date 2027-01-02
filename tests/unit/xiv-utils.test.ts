import { createElement, Fragment } from "react"
import { expect, test } from "vitest"

import { hasContent, withBase } from "@/registry/allagan/lib/xiv-utils"

test.each([
  ["null", null],
  ["booleans", [true, false]],
  ["an empty string", ""],
  ["spaces and line breaks", " \n\t"],
  ["nested empty lists", [[""], [null, [undefined]]]],
  ["a fragment of nothing", createElement(Fragment, null, "", null)],
])("%s draws nothing", (_, node) => {
  expect(hasContent(node)).toBe(false)
})

test.each([
  ["0", 0],
  ["text", "Lv"],
  ["a non-breaking space", "\u00a0"],
  ["an empty element", createElement("i")],
  ["a fragment with text", createElement(Fragment, null, "", "Lv")],
  ["a list with one thing in it", [null, "", 0]],
])("%s draws something", (_, node) => {
  expect(hasContent(node)).toBe(true)
})

test("your classes win over the part's own, as a string or a function of its state", () => {
  expect(withBase("p-1 flex", "p-2")).toBe("flex p-2")
  expect(withBase("p-1 flex", undefined)).toBe("p-1 flex")
  const resolve = withBase("p-1 flex", (state: { open: boolean }) =>
    state.open ? "p-2" : undefined
  )
  expect(resolve({ open: true })).toBe("flex p-2")
  expect(resolve({ open: false })).toBe("p-1 flex")
})
