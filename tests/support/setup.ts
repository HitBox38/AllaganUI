/// <reference types="vite/client" />
import "@fontsource-variable/cinzel"
import "@fontsource-variable/mulish"
import "@fontsource/krona-one"
import "@fontsource/michroma"
import "@fontsource/pathway-gothic-one"
import "../../app/globals.css"
import "./test.css"

import { afterEach, beforeAll, beforeEach, expect, vi } from "vitest"

import { setTheme } from "./theme"

declare global {
  var __UI_SDK_STRICT__: boolean | undefined
}
/* UI SDK's development warnings throw. */
globalThis.__UI_SDK_STRICT__ = true

const FONTS = [
  "Mulish Variable",
  "Pathway Gothic One",
  "Cinzel Variable",
  "Krona One",
  "Michroma",
]

beforeAll(async () => {
  document.documentElement.lang = "en"
  for (const family of FONTS) {
    const faces = await document.fonts.load(`16px "${family}"`, "HP 1234")
    if (faces.length === 0) throw new Error(`The font ${family} did not load.`)
  }
})

const problems: string[] = []
const record = (event: ErrorEvent | PromiseRejectionEvent) =>
  problems.push(
    String("reason" in event ? event.reason : (event.error ?? event.message))
  )
window.addEventListener("error", record)
window.addEventListener("unhandledrejection", record)

beforeEach(() => {
  problems.length = 0
  for (const level of ["error", "warn"] as const)
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
      problems.push(`console.${level}: ${args.map(String).join(" ")}`)
    })
})

afterEach(async () => {
  vi.restoreAllMocks()
  await setTheme("dark")
  expect(problems, "nothing is logged or thrown while a test runs").toEqual([])
})
