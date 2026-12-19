"use client"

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

function ThemePicker({
  labelClassName = "xiv-wide text-[0.625rem]",
  selectClassName,
}: {
  labelClassName?: string
  selectClassName?: string
}) {
  const [value, choose] = useXivTheme()

  return (
    <div className="flex min-w-0 items-center gap-2 text-xs text-xiv-text-dim">
      <Select
        items={[...THEMES]}
        value={value}
        onValueChange={(next) => next != null && choose(next)}
      >
        <SelectLabel className={labelClassName}>Theme</SelectLabel>
        <SelectTrigger className={cn("cursor-pointer", selectClassName)}>
          <SelectValue className="block" />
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
