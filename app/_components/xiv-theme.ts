"use client"

import * as React from "react"
import { useTheme } from "next-themes"

const THEMES = [
  { value: "dark", label: "Dark", mode: "dark" },
  { value: "light", label: "Light", mode: "light" },
  { value: "classic-ff", label: "Classic FF", mode: "dark" },
  { value: "clear-blue", label: "Clear Blue", mode: "dark" },
  { value: "clear-white", label: "Clear White", mode: "light" },
  { value: "clear-green", label: "Clear Green", mode: "dark" },
  { value: "clear-grey", label: "Clear Grey", mode: "dark" },
  { value: "clear-pink", label: "Clear Pink", mode: "light" },
] as const

type XivTheme = (typeof THEMES)[number]["value"]

const STORAGE_KEY = "allagan-xiv-theme"

function applyXivTheme(value: XivTheme) {
  if (value === "dark" || value === "light")
    delete document.body.dataset.xivTheme
  else document.body.dataset.xivTheme = value
}

const listeners = new Set<() => void>()

function readStoredTheme(): XivTheme {
  const stored = localStorage.getItem(STORAGE_KEY)
  return THEMES.find((t) => t.value === stored)?.value ?? "dark"
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/* Picks a theme everywhere at once: storage, the class on <html> and every control that shows it. */
function chooseXivTheme(next: XivTheme, setTheme: (mode: string) => void) {
  const theme = THEMES.find((t) => t.value === next)
  if (!theme) return
  localStorage.setItem(STORAGE_KEY, next)
  setTheme(theme.mode)
  listeners.forEach((listener) => listener())
}

/* The site's in-game theme, shared by every control that shows or sets it. */
function useXivTheme() {
  const { setTheme } = useTheme()
  const value = React.useSyncExternalStore(
    subscribe,
    readStoredTheme,
    () => "dark" as XivTheme
  )

  React.useEffect(() => {
    applyXivTheme(value)
  }, [value])

  const choose = (next: XivTheme) => chooseXivTheme(next, setTheme)

  return [value, choose] as const
}

export { THEMES, chooseXivTheme, useXivTheme, type XivTheme }
