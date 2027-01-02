import { AxeBuilder } from "@axe-core/playwright"
import type { Page } from "@playwright/test"

import { expect, hydrated, test, visit } from "./fixtures"
import { knownIssues, type Finding, type Route } from "./known-issues"

/* Names each element by its tag, role, data-slot and label, which stay the same between builds, unlike ids and classes. */
const describe = (page: Page, selectors: string[]) =>
  page.evaluate(
    (all) =>
      all.map((selector) => {
        const element = document.querySelector(selector)!
        const labelledBy = element.getAttribute("aria-labelledby")
        const label =
          element.getAttribute("aria-label") ??
          labelledBy
            ?.split(" ")
            .map((id) => document.getElementById(id)?.textContent)
            .join(" ")
        const marks = {
          role: element.getAttribute("role"),
          "data-slot": element.getAttribute("data-slot"),
          label,
        }
        return (
          element.localName +
          Object.entries(marks)
            .filter(([, value]) => value)
            .map(([name, value]) => `[${name}=${value}]`)
            .join("")
        )
      }),
    selectors
  )

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  const found = new Map<string, Finding>()
  for (const { id: rule, nodes } of violations)
    for (const target of await describe(
      page,
      nodes.map((node) => node.target.join(" "))
    )) {
      const finding = found.get(`${rule} ${target}`)
      if (finding) finding.count++
      else found.set(`${rule} ${target}`, { rule, target, count: 1 })
    }
  return [...found.values()]
}

/* What a page fills in after it loads has to be there, or axe judges a page half done. */
const ready: Record<Route, (page: Page) => Promise<void>> = {
  "/": (page) =>
    hydrated(
      page
        .getByRole("region", { name: "System Configuration window" })
        .getByRole("radio")
        .first()
    ),
  "/components": (page) =>
    expect(
      page.getByRole("heading", { level: 2, name: "Foundation" })
    ).toBeVisible(),
  "/components/dialog": (page) => hydrated(page.locator("[data-playground]")),
}

for (const route of Object.keys(ready) as Route[])
  test(`axe on ${route}`, async ({ page }) => {
    await visit(page, route)
    await ready[route](page)
    const known = (knownIssues[route] ?? []).map(({ rule, target, count }) => ({
      rule,
      target,
      count,
    }))
    const byName = (a: Finding, b: Finding) =>
      `${a.rule} ${a.target}`.localeCompare(`${b.rule} ${b.target}`)
    expect(
      (await audit(page)).sort(byName),
      "Fix it, or change tests/e2e/known-issues.ts and say why."
    ).toEqual(known.sort(byName))
  })
