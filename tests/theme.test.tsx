import { expect, test } from "vitest"
import { page } from "vitest/browser"

import { Button } from "@/registry/allagan/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/registry/allagan/ui/dialog"
import { Gauge } from "@/registry/allagan/ui/gauge"
import { Window, WindowHeader, WindowTitle } from "@/registry/allagan/ui/window"

import { filled } from "./support/gauge"
import { renderXiv } from "./support/render"
import { THEMES, type XivTheme } from "./support/theme"

type Colors = { text: string; title: string; button: string; frame: string }

/* Written out rather than read from allagan.css, so a change there has to be made here too. */
const COLORS: Record<XivTheme, Colors> = {
  light: {
    text: "#81573f",
    title: "#674f45",
    button: "#6b4330",
    frame: "#f7ddba",
  },
  dark: {
    text: "#e5dabc",
    title: "#dcdcdc",
    button: "#f7f7f7",
    frame: "#2f2e2f",
  },
  "classic-ff": {
    text: "#f8f7fc",
    title: "#cccccc",
    button: "#ffffff",
    frame: "#22009c",
  },
  "clear-blue": {
    text: "#e9dbc1",
    title: "#d1d1d1",
    button: "#f4f6fb",
    frame: "#2054a3",
  },
  "clear-white": {
    text: "#6e4430",
    title: "#474747",
    button: "#5c3a28",
    frame: "#bdbec2",
  },
  "clear-green": {
    text: "#eee0c5",
    title: "#e3e3e3",
    button: "#f4f4ee",
    frame: "#3a6f20",
  },
  "clear-grey": {
    text: "#e7dcc0",
    title: "#e0e0e2",
    button: "#f4f4f5",
    frame: "#5a5e61",
  },
  "clear-pink": {
    text: "#6a3f2e",
    title: "#5c3b5b",
    button: "#633a2a",
    frame: "#eaaed8",
  },
}

const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`

test.each(THEMES.map(({ value }) => value))(
  "%s paints the page, a window, a button and a dialog outside the page's tree",
  async (theme) => {
    const { text, title, button, frame } = COLORS[theme]
    await renderXiv(
      <>
        <Window>
          <WindowHeader>
            <WindowTitle>Inventory</WindowTitle>
          </WindowHeader>
          <Button>Sort</Button>
        </Window>
        <Dialog defaultOpen modal={false}>
          <DialogContent>
            <DialogTitle>Aetheryte</DialogTitle>
          </DialogContent>
        </Dialog>
      </>,
      { theme }
    )
    const heading = page.getByRole("heading", { name: "Inventory" })
    const dialog = page.getByRole("dialog", { name: "Aetheryte" })
    await expect.element(document.body).toHaveStyle({ color: rgb(text) })
    await expect.element(heading).toHaveStyle({ color: rgb(title) })
    await expect
      .element(page.getByRole("button", { name: "Sort" }))
      .toHaveStyle({ color: rgb(button) })
    await expect
      .element(dialog.getByRole("heading"))
      .toHaveStyle({ color: rgb(title) })
    for (const window of [
      heading.element().closest("section")!,
      dialog.element(),
    ])
      expect(getComputedStyle(window).backgroundImage).toContain(rgb(frame))
  }
)

test.each(THEMES.map(({ value }) => value))(
  "HP is the same green in %s",
  async (theme) => {
    const screen = await renderXiv(<Gauge aria-label="HP" value={50} />, {
      theme,
    })
    const meter = screen.getByRole("meter", { name: "HP" }).element()
    const fill = meter.querySelector("[data-slot=meter-indicator]")!
    expect(filled(meter)).toBe(50)
    expect(getComputedStyle(fill).backgroundImage).toContain(rgb("#86bc3a"))
    expect(
      getComputedStyle(document.documentElement).getPropertyValue("--xiv-hp")
    ).toBe("#8fd14f")
  }
)
