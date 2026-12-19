"use client"

import { cn } from "cn"

import { THEMES, useXivTheme, type XivTheme } from "@/app/_components/xiv-theme"

function ThemePicker({
  labelClassName = "xiv-wide text-[0.625rem]",
  selectClassName,
}: {
  labelClassName?: string
  selectClassName?: string
}) {
  const [value, choose] = useXivTheme()

  return (
    <label className="flex min-w-0 items-center gap-2 text-xs text-xiv-text-dim">
      <span className={labelClassName}>Theme</span>
      <select
        value={value}
        onChange={(event) => choose(event.target.value as XivTheme)}
        className={cn(
          "h-6 cursor-pointer xiv-button-face rounded-full px-3 text-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid max-lg:h-10",
          selectClassName
        )}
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
