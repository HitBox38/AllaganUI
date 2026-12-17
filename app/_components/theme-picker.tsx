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

function ThemePicker() {
  const { setTheme } = useTheme()
  const value = React.useSyncExternalStore(
    subscribe,
    readStoredTheme,
    () => "dark" as XivTheme
  )

  React.useEffect(() => {
    applyXivTheme(value)
  }, [value])

  function choose(next: XivTheme) {
    const theme = THEMES.find((t) => t.value === next)
    if (!theme) return
    localStorage.setItem(STORAGE_KEY, next)
    setTheme(theme.mode)
    listeners.forEach((listener) => listener())
  }

  return (
    <label className="flex items-center gap-2 text-xs text-xiv-text-dim">
      <span className="xiv-wide text-[0.625rem]">Theme</span>
      <select
        value={value}
        onChange={(event) => choose(event.target.value as XivTheme)}
        className="h-6 cursor-pointer xiv-button-face rounded-full px-3 text-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid max-lg:h-10"
      >
        {THEMES.map((theme) => (
          <option
            key={theme.value}
            value={theme.value}
            className="bg-neutral-900 text-white"
          >
            {theme.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export { ThemePicker }
