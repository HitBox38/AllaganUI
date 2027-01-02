/* The pages checked. Each needs a line in accessibility.spec.ts, which tells when it is ready. */
type Route = "/" | "/components" | "/components/dialog"
type Finding = { rule: string; target: string; count: number }

/*
 * What axe finds on the site today, by route. A test fails on anything added, missing or changed, so
 * a fixed issue is taken out here and a new one needs a reason.
 */
const knownIssues: Partial<Record<Route, (Finding & { reason: string })[]>> = {}

export { knownIssues, type Finding, type Route }
