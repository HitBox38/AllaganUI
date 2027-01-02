"use client"

import * as React from "react"
import { SelectLabel } from "@ui-sdk/react/select"
import { cn } from "cn"

import { THEMES, useXivTheme } from "@/app/_components/xiv-theme"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/allagan/ui/select"

const never = () => () => {}

function ThemePicker({
  labelClassName,
  selectClassName,
}: {
  labelClassName?: string
  selectClassName?: string
}) {
  const [value, choose] = useXivTheme()
  /* The server doesn't know the saved theme, so its name waits for React. */
  const known = React.useSyncExternalStore(
    never,
    () => true,
    () => false
  )

  return (
    <div className="flex min-w-0 items-center gap-2 text-xs text-xiv-text-dim">
      <Select
        items={[...THEMES]}
        value={value}
        onValueChange={(next) => next != null && choose(next)}
      >
        <SelectLabel className={labelClassName}>Theme</SelectLabel>
        <SelectTrigger className={cn("cursor-pointer", selectClassName)}>
          <SelectValue className={cn("block", !known && "invisible")} />
        </SelectTrigger>
        <SelectContent align="end">
          {THEMES.map((theme) => (
            <SelectItem
              key={theme.value}
              value={theme.value}
              className="max-lg:min-h-11"
            >
              {theme.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export { ThemePicker }
