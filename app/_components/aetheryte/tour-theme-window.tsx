"use client"

import { completeObjective } from "@/app/_components/aetheryte/tour"
import { ThemeWindow } from "@/app/_components/home/theme-window"

/* Choosing a theme here counts for the Duty List. */
function TourThemeWindow() {
  return <ThemeWindow onChoose={() => completeObjective("theme")} />
}

export { TourThemeWindow }
