import * as React from "react"
import { expect, test } from "vitest"

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/registry/allagan/ui/avatar"
import { renderXiv } from "@/tests/support/render"

const PORTRAIT =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='9' height='9'/>"
const BROKEN = "data:image/png;base64,AAAA"

test("the letters stand in until there is a picture, and again when it fails", async () => {
  const avatar = (src?: string) => (
    <Avatar>
      {src && <AvatarImage src={src} alt="Ff Xiv-one" />}
      <AvatarFallback>FX</AvatarFallback>
    </Avatar>
  )
  const screen = await renderXiv(avatar())
  const letters = screen.getByText("FX")
  await expect.element(letters).toBeVisible()

  await screen.rerender(avatar(PORTRAIT))
  await expect
    .element(screen.getByRole("img", { name: "Ff Xiv-one" }))
    .toBeVisible()
  await expect.element(letters).not.toBeInTheDocument()

  await screen.rerender(avatar(BROKEN))
  await expect.element(letters).toBeVisible()
  await expect.element(screen.getByRole("img")).not.toBeInTheDocument()
})

test("an offline avatar says so after the name, in your words or not at all", async () => {
  const avatar = (props: React.ComponentProps<typeof Avatar>) => (
    <Avatar role="group" {...props}>
      <AvatarFallback>Kain</AvatarFallback>
    </Avatar>
  )
  const screen = await renderXiv(avatar({}))
  const group = screen.getByRole("group")
  const reads = () => group.element().textContent
  expect(reads()).toBe("Kain")
  await screen.rerender(avatar({ offline: true }))
  expect(reads()).toBe("Kain, Offline")
  await screen.rerender(avatar({ offline: true, offlineLabel: "Away" }))
  expect(reads()).toBe("Kain, Away")
  await screen.rerender(avatar({ offline: true, offlineLabel: "" }))
  expect(reads()).toBe("Kain")
  await screen.rerender(avatar({ offlineLabel: "Away" }))
  expect(reads()).toBe("Kain")
})

test("offline greys the picture and leaves the badge alone", async () => {
  const avatar = (offline: boolean) => (
    <Avatar offline={offline}>
      <AvatarFallback>KH</AvatarFallback>
      <AvatarBadge>New</AvatarBadge>
    </Avatar>
  )
  const screen = await renderXiv(avatar(false))
  const filters = () =>
    ["KH", "New"].map(
      (text) => getComputedStyle(screen.getByText(text).element()).filter
    )
  expect(filters()).toEqual(["none", "none"])
  await screen.rerender(avatar(true))
  expect(filters()).toEqual([expect.stringContaining("grayscale"), "none"])
})

test("content and classes, plain or from the picture's state, keep the part's own", async () => {
  const screen = await renderXiv(
    <Avatar
      offline
      role="group"
      className={({ loadingStatus }) => `root-${loadingStatus}`}
    >
      {({ loadingStatus }) => (
        <>
          <AvatarImage
            src={PORTRAIT}
            alt="Kain"
            className={(state) => `image-${state.loadingStatus}`}
          />
          <AvatarFallback className="letters">KH</AvatarFallback>
          <AvatarBadge>{loadingStatus}</AvatarBadge>
        </>
      )}
    </Avatar>
  )
  const group = screen.getByRole("group")
  await expect.element(group).toHaveClass("root-loaded", "relative")
  await expect.element(group).toHaveTextContent("loaded, Offline")
  await expect
    .element(screen.getByRole("img", { name: "Kain" }))
    .toHaveClass("image-loaded", "object-cover")
})

test("a group shows its avatars and the count of the rest", async () => {
  const ref = React.createRef<HTMLDivElement>()
  const screen = await renderXiv(
    <AvatarGroup role="group" aria-label="Party">
      <Avatar>
        <AvatarFallback>FX</AvatarFallback>
      </Avatar>
      <AvatarGroupCount ref={ref} style={{ order: 2 }}>
        +3
      </AvatarGroupCount>
    </AvatarGroup>
  )
  await expect
    .element(screen.getByRole("group", { name: "Party" }))
    .toHaveTextContent("FX+3")
  const count = screen.getByText("+3")
  await expect.element(count).toHaveStyle({ order: "2" })
  /* The well is drawn from variables in its style, which yours must not replace. */
  expect(ref.current!.style.getPropertyValue("--count-well")).not.toBe("")
})
