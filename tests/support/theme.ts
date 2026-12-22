import { THEMES, type XivTheme } from "@/app/_components/xiv-theme"

/* Sets one of the eight themes the way the site does: a class on html, the named ones on body. */
async function setTheme(theme: XivTheme) {
  const root = document.documentElement
  root.dataset.testStill = ""
  const mode = THEMES.find(({ value }) => value === theme)!.mode
  root.classList.toggle("dark", mode === "dark")
  if (theme === "dark" || theme === "light")
    delete document.body.dataset.xivTheme
  else document.body.dataset.xivTheme = theme
  /* Applies the new colours while transitions are off. */
  await new Promise(requestAnimationFrame)
  void document.body.offsetWidth
  delete root.dataset.testStill
}

export { setTheme, THEMES, type XivTheme }
