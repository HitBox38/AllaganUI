import { readFileSync } from "node:fs"
import { join } from "node:path"

/*
 * Light is the theme file's :root block, so inside a dark page it has no selector of its own. Its
 * variables are read from that file at build time and put on a class, under every theme in the window.
 */
function lightTheme() {
  const css = readFileSync(
    join(process.cwd(), "registry/allagan/theme/allagan.css"),
    "utf8"
  )
  const start = css.indexOf("{", css.indexOf("\n:root {"))
  const variables = css
    .slice(start + 1, css.indexOf("\n}", start))
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
  return `.home-light{${variables}}`
}

/* Render once on a page that shows a ThemeWindow. */
function LightTheme() {
  return <style>{lightTheme()}</style>
}

export { LightTheme }
