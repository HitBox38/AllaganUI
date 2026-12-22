import * as React from "react"
import { afterEach, expect, test, vi } from "vitest"
import { cdp } from "vitest/browser"

import {
  Banner,
  BannerEmblem,
  BannerRule,
  BannerSubtitle,
  BannerTitle,
} from "@/registry/allagan/ui/banners"
import { renderXiv } from "@/tests/support/render"

/* The harness asks for reduced motion; this lets a test allow it. */
const allowMotion = (allowed = true) =>
  cdp().send("Emulation.setEmulatedMedia", {
    features: [
      {
        name: "prefers-reduced-motion",
        value: allowed ? "no-preference" : "reduce",
      },
    ],
  })

afterEach(() => allowMotion(false))

test.each(["location", "quest"] as const)(
  "a %s banner is a status whose layered title is read once",
  async (variant) => {
    const screen = await renderXiv(
      <Banner variant={variant}>
        <BannerEmblem />
        <BannerSubtitle>La Noscea</BannerSubtitle>
        <BannerRule />
        <BannerTitle>Sastasha</BannerTitle>
      </Banner>
    )
    const banner = screen.getByRole("status")
    await expect.element(banner).toBeVisible()
    await expect
      .element(banner.getByRole("heading"))
      .toHaveAccessibleName("Sastasha")
    const read = banner
      .getByText("La Noscea")
      .elements()
      .filter((line) => !line.closest("[aria-hidden]"))
    expect(read).toHaveLength(1)
    /* The emblem and the rule are art. */
    const art = banner
      .element()
      .querySelectorAll(
        ":is([data-slot=banner-emblem], [data-slot=banner-rule])[aria-hidden=true]"
      )
    expect(art).toHaveLength(2)
  }
)

test("closing hides it from screen readers and reports back once", async () => {
  const onOpenChangeComplete = vi.fn()
  const banner = (open?: boolean) => (
    <Banner open={open} onOpenChangeComplete={onOpenChangeComplete}>
      <BannerTitle>Sastasha</BannerTitle>
    </Banner>
  )
  const screen = await renderXiv(banner())
  const status = screen.getByRole("status")
  await expect.element(status).toBeVisible()

  await screen.rerender(banner(false))
  await expect.element(status).not.toBeInTheDocument()
  const root = screen.container.querySelector("[data-slot=banner]")!
  await expect.poll(() => getComputedStyle(root).opacity).toBe("0")
  await expect.poll(() => onOpenChangeComplete.mock.calls).toEqual([[false]])

  await screen.rerender(banner(true))
  await expect.element(status).toBeVisible()
  await expect
    .poll(() => onOpenChangeComplete.mock.calls)
    .toEqual([[false], [true]])
})

/* An inline transition runs even where motion is reduced. */
const slow = { transition: "opacity 60s" }

test("the report waits for the fade, and calls the latest callback", async () => {
  const early = vi.fn()
  const late = vi.fn()
  const banner = (open: boolean, onOpenChangeComplete: () => void) => (
    <Banner
      open={open}
      style={slow}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      Sastasha
    </Banner>
  )
  const screen = await renderXiv(banner(true, early))
  await screen.rerender(banner(false, early))
  const root = screen.container.querySelector("[data-slot=banner]")!
  await expect.poll(() => root.getAnimations().length).toBe(1)
  await screen.rerender(banner(false, late))
  expect(late).not.toHaveBeenCalled()
  root.getAnimations()[0].finish()
  await expect.poll(() => late.mock.calls).toEqual([[false]])
  expect(early).not.toHaveBeenCalled()
})

test("a banner opened again while it fades never reports that it closed", async () => {
  const onOpenChangeComplete = vi.fn()
  const banner = (open: boolean) => (
    <Banner
      open={open}
      style={slow}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      Sastasha
    </Banner>
  )
  const screen = await renderXiv(banner(true))
  await screen.rerender(banner(false))
  const root = screen.container.querySelector("[data-slot=banner]")!
  await expect
    .poll(() => Number(getComputedStyle(root).opacity))
    .toBeLessThan(1)
  await screen.rerender(banner(true))
  for (const fade of root.getAnimations()) fade.finish()
  await expect.poll(() => onOpenChangeComplete.mock.calls).toEqual([[true]])
})

test("a banner that mounts closed stays hidden and reports nothing", async () => {
  const onOpenChangeComplete = vi.fn()
  const banner = (title: string) => (
    <Banner open={false} onOpenChangeComplete={onOpenChangeComplete}>
      <BannerTitle>{title}</BannerTitle>
    </Banner>
  )
  const screen = await renderXiv(banner("Sastasha"))
  await expect.element(screen.getByRole("status")).not.toBeInTheDocument()
  await screen.rerender(banner("Copperbell Mines"))
  expect(onOpenChangeComplete).not.toHaveBeenCalled()
})

test("your ref gets the banner, and is let go when it unmounts", async () => {
  const object = React.createRef<HTMLDivElement>()
  const plain = vi.fn()
  const cleanup = vi.fn()
  const withCleanup = vi.fn(() => cleanup)
  const screen = await renderXiv(
    <>
      <Banner ref={object}>A</Banner>
      <Banner ref={(element) => void plain(element?.textContent)}>B</Banner>
      <Banner ref={withCleanup}>C</Banner>
    </>
  )
  expect(object.current).toHaveTextContent("A")
  expect(plain).toHaveBeenLastCalledWith("B")
  expect(withCleanup).toHaveBeenLastCalledWith(
    expect.objectContaining({ textContent: "C" })
  )
  await screen.unmount()
  expect(object.current).toBeNull()
  expect(plain).toHaveBeenLastCalledWith(undefined)
  /* A ref with a cleanup is never called with null. */
  expect(cleanup).toHaveBeenCalledTimes(withCleanup.mock.calls.length)
  expect(withCleanup).not.toHaveBeenCalledWith(null)
})

test("two emblems share no ids, so neither paints with the other's gradients", async () => {
  const { container } = await renderXiv(
    <>
      <BannerEmblem />
      <BannerEmblem />
    </>
  )
  const ids = Array.from(container.querySelectorAll("[id]"), ({ id }) => id)
  expect(new Set(ids).size).toBe(ids.length)
  const used = [...container.innerHTML.matchAll(/url\(#([^)]+)\)/g)].map(
    ([, id]) => id
  )
  expect(new Set(used)).toEqual(new Set(ids))
})

test("a quest banner is set in capitals, a location's, the default, as written", async () => {
  const screen = await renderXiv(
    <>
      {([undefined, "location", "quest"] as const).map((variant) => (
        <Banner key={String(variant)} variant={variant}>
          <BannerTitle>{`Title ${variant}`}</BannerTitle>
        </Banner>
      ))}
    </>
  )
  const drawn = ["undefined", "location", "quest"].map(
    (variant) =>
      getComputedStyle(
        screen.getByRole("heading", { name: `Title ${variant}` }).element()
      ).textTransform
  )
  expect(drawn).toEqual(["none", "none", "uppercase"])
})

test("where motion is allowed a glint crosses the title, not the subtitle", async () => {
  await allowMotion()
  const screen = await renderXiv(
    <Banner>
      {/* Held at its start, however long the test takes. */}
      <style>{`h2 *, p * { animation-play-state: paused !important }`}</style>
      <BannerSubtitle data-testid="subtitle">La Noscea</BannerSubtitle>
      <BannerTitle data-testid="title">Sastasha</BannerTitle>
    </Banner>
  )
  const glints = (line: string) =>
    screen.getByTestId(line).element().getAnimations({ subtree: true })
  expect(glints("title")).not.toEqual([])
  expect(glints("subtitle")).toEqual([])
})
