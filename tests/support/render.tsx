import * as React from "react"
import { render } from "vitest-browser-react"

import { setTheme, type XivTheme } from "./theme"

/* Renders in StrictMode, in Dark unless another theme is asked for. */
async function renderXiv(
  ui: React.ReactNode,
  { theme = "dark" }: { theme?: XivTheme } = {}
) {
  await setTheme(theme)
  return render(ui, { wrapper: React.StrictMode })
}

export { renderXiv }
