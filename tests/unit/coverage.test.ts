import { existsSync } from "node:fs"
import * as ts from "typescript/ast"
import { expect, test } from "vitest"

import { nodesOf, uiItems } from "./support"

const SWITCHED_OFF = new Set(["skip", "todo", "only", "skipIf", "runIf"])

test.each(uiItems)("%s has tests that run", (name) => {
  const path = `tests/components/${name}.test.tsx`
  expect(existsSync(path), `Write ${path}: every item needs tests`).toBe(true)

  const nodes = nodesOf(path)
  /* Any use counts: test.skip, { skip: true } and the context's skip(). A JSX prop is not one. */
  const switches = nodes
    .filter(ts.isIdentifier)
    .filter(
      (node) => SWITCHED_OFF.has(node.text) && !ts.isJsxAttribute(node.parent)
    )
    .map((node) => node.text)
  expect(
    switches,
    `Remove these from ${path}: every test runs, everywhere`
  ).toEqual([])

  const tests = nodes
    .filter(ts.isCallExpression)
    .filter(({ expression }) => /^(test|it)$/.test(expression.getText()))
  expect(tests.length, `Write a plain test() in ${path}`).toBeGreaterThan(0)
  expect(
    tests
      .filter(
        (call) =>
          !call.arguments.some(
            (argument) =>
              ts.isArrowFunction(argument) || ts.isFunctionExpression(argument)
          )
      )
      .map((call) => call.getText()),
    `Give these tests in ${path} a body: without one they are todos`
  ).toEqual([])
})
