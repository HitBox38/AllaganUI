import axe, { type RunOptions } from "axe-core"

type Finding = { rule: string; target: string; count: number }

/* An element's description without generated ids or class names, so it stays the same between runs. */
function describeElement(element: Element) {
  const marks = ["role", "data-slot", "aria-label"]
    .filter((name) => element.hasAttribute(name))
    .map((name) => `[${name}=${element.getAttribute(name)}]`)
  return element.tagName.toLowerCase() + marks.join("")
}

/* These judge a whole page, and a test renders one component. */
const PAGE_RULES = [
  "document-title",
  "landmark-one-main",
  "page-has-heading-one",
  "region",
]

/* What axe finds on the page, one entry per rule and element description. */
async function audit(check: "contrast" | "everything else") {
  const rules = Object.fromEntries(
    [...PAGE_RULES, "color-contrast"].map((rule) => [rule, { enabled: false }])
  )
  const options: RunOptions =
    check === "contrast" ? { runOnly: ["color-contrast"] } : { rules }
  const { violations } = await axe.run(document, {
    resultTypes: ["violations"],
    elementRef: true,
    ...options,
  })
  const found = new Map<string, Finding>()
  for (const { id: rule, nodes } of violations)
    for (const { element } of nodes) {
      const target = describeElement(element!)
      const finding = found.get(`${rule} ${target}`)
      if (finding) finding.count++
      else found.set(`${rule} ${target}`, { rule, target, count: 1 })
    }
  return [...found.values()].sort((a, b) =>
    `${a.rule} ${a.target}`.localeCompare(`${b.rule} ${b.target}`)
  )
}

export { audit, type Finding }
