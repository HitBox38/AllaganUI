import * as React from "react"
import { expect, test } from "vitest"

import { Stage } from "@/app/_components/stage"
import { audit } from "@/tests/support/axe"
import { renderXiv } from "@/tests/support/render"
import { setTheme, THEMES } from "@/tests/support/theme"

import {
  contrastIssues,
  knownIssues,
  type ContrastFinding,
} from "./known-issues"

const demos = Object.entries(
  import.meta.glob<{ default: React.ComponentType }>(
    "../../registry/allagan/examples/*-demo.tsx"
  )
).map(([path, load]) => ({
  name: path.split("/").at(-1)!.replace("-demo.tsx", ""),
  load,
}))

const PARTS = 4

/* The Stage's own colour, flat: axe can't judge text over its gradient and would skip it. */
const STAGE = "#26313a"

/*
 * Checks one part of the demos, so the test files run side by side. Each demo has to render in
 * StrictMode with nothing logged (tests/support/setup.ts sees to that), and to have exactly the
 * accessibility problems listed in known-issues.ts: no more, and no fewer.
 */
function checkDemos(part: number) {
  test.each(demos.filter((_, index) => index % PARTS === part))(
    "$name",
    async ({ name, load }) => {
      const { default: Demo } = await load()
      const { container } = await renderXiv(
        <Stage style={{ background: STAGE }}>
          <Demo />
        </Stage>
      )
      const stage = container.querySelector("[data-slot=stage]")!
      await expect.poll(() => stage.childElementCount).toBeGreaterThan(0)

      const hint = "Fix it, or change tests/demos/known-issues.ts and say why."
      /* Both, since a demo can show other parts in each. */
      for (const theme of ["light", "dark"] as const) {
        await setTheme(theme)
        expect
          .soft(await audit("everything else"), `${theme}: ${hint}`)
          .toEqual(knownIssues[name]?.found ?? [])
      }
      const contrast = new Map<string, ContrastFinding>()
      for (const { value: theme } of THEMES) {
        await setTheme(theme)
        for (const { target, count } of await audit("contrast")) {
          const key = `${target} ${count}`
          const finding = contrast.get(key)
          if (finding) finding.themes.push(theme)
          else contrast.set(key, { target, count, themes: [theme] })
        }
      }

      expect
        .soft([...contrast.values()], hint)
        .toEqual(contrastIssues[name]?.found ?? [])
    }
  )
}

export { checkDemos }
