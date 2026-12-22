/* The pages checked. Each needs a line in accessibility.spec.ts, which tells when it is ready. */
type Route = "/" | "/components" | "/components/dialog"
type Finding = { rule: string; target: string; count: number }

/*
 * What axe finds on the site today, by route. A test fails on anything added, missing or changed, so
 * a fixed issue is taken out here and a new one needs a reason.
 */
const knownIssues: Partial<Record<Route, (Finding & { reason: string })[]>> = {
  "/": [
    {
      rule: "label-content-name-mismatch",
      target: "button[data-slot=button][label=System]",
      count: 1,
      reason:
        "The window demo's System button shows XIV, which its name leaves out, so voice control can't press it by what it shows.",
    },
  ],
  "/components/dialog": [
    {
      rule: "scrollable-region-focusable",
      target: "pre",
      count: 1,
      reason:
        "The playground's code block scrolls sideways but can't be focused, so the keyboard can't read long lines.",
    },
  ],
}

export { knownIssues, type Finding, type Route }
