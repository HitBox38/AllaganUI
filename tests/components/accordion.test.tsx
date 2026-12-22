import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/allagan/ui/accordion"
import { renderXiv } from "@/tests/support/render"

type Props = Omit<React.ComponentProps<typeof Accordion>, "onValueChange"> & {
  locked?: string
  onOpen?: (value: unknown[]) => void
}

const SECTIONS = ["Dungeons", "Trials", "Raids"]

const duties = ({ locked, onOpen, ...props }: Props = {}) => (
  <Accordion onValueChange={(value) => onOpen?.(value)} {...props}>
    {SECTIONS.map((name) => (
      <AccordionItem key={name} value={name} disabled={name === locked}>
        <AccordionTrigger>{name}</AccordionTrigger>
        <AccordionContent>{name} list</AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
)

const bar = (name: string) => page.getByRole("button", { name })

/* The open sections, by what a screen reader hears and by the lists on the page. */
async function expectOpen(...names: string[]) {
  for (const name of SECTIONS) {
    const open = names.includes(name)
    await expect
      .element(bar(name))
      .toHaveAttribute("aria-expanded", String(open))
    const list = page.getByText(`${name} list`)
    if (open) await expect.element(list).toBeVisible()
    else await expect.element(list).not.toBeInTheDocument()
  }
}

test("a click, Enter and Space open a section, and close it again", async () => {
  const onOpen = vi.fn()
  await renderXiv(duties({ onOpen }))
  await expectOpen()
  await bar("Trials").click()
  await expectOpen("Trials")
  await userEvent.keyboard("{Enter}")
  await expectOpen()
  await userEvent.keyboard(" ")
  await expectOpen("Trials")
  expect(onOpen.mock.calls).toEqual([[["Trials"]], [[]], [["Trials"]]])
})

test("opening a section closes the other, unless several may be open", async () => {
  const screen = await renderXiv(duties({ defaultValue: ["Dungeons"] }))
  await bar("Raids").click()
  await expectOpen("Raids")
  await screen.unmount()

  await renderXiv(duties({ defaultValue: ["Dungeons"], multiple: true }))
  await bar("Raids").click()
  await expectOpen("Dungeons", "Raids")
})

test("with collapsible off one section always stays open", async () => {
  const onOpen = vi.fn()
  await renderXiv(
    duties({ defaultValue: ["Dungeons"], collapsible: false, onOpen })
  )
  await userEvent.tab()
  await expect.element(bar("Dungeons")).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expectOpen("Dungeons")
  await bar("Trials").click()
  await expectOpen("Trials")
  expect(onOpen.mock.calls).toEqual([[["Trials"]]])
})

test("a controlled accordion shows its prop, whatever is clicked", async () => {
  const onOpen = vi.fn()
  const screen = await renderXiv(duties({ value: ["Dungeons"], onOpen }))
  await bar("Trials").click()
  await expect.poll(() => onOpen.mock.calls).toEqual([[["Trials"]]])
  await expectOpen("Dungeons")
  await screen.rerender(duties({ value: ["Trials"], onOpen }))
  await expectOpen("Trials")
})

test("a disabled section takes focus but stays shut, and the others work", async () => {
  await renderXiv(duties({ locked: "Trials" }))
  await expect.element(bar("Trials")).toBeDisabled()
  await bar("Trials").click({ force: true })
  await bar("Dungeons").click()
  await userEvent.tab()
  await expect.element(bar("Trials")).toHaveFocus()
  await userEvent.keyboard("{Enter} ")
  await expectOpen("Dungeons")
})

test("a disabled accordion keeps every section as it is", async () => {
  const onOpen = vi.fn()
  await renderXiv(
    duties({ defaultValue: ["Dungeons"], disabled: true, onOpen })
  )
  await userEvent.tab()
  for (const name of SECTIONS) {
    await expect.element(bar(name)).toBeDisabled()
    await expect.element(bar(name)).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await userEvent.tab()
  }
  await expectOpen("Dungeons")
  expect(onOpen).not.toHaveBeenCalled()
})

test("each bar is in a heading and names its list", async () => {
  await renderXiv(duties({ defaultValue: ["Raids"] }))
  await expect
    .element(page.getByRole("heading", { name: "Raids" }))
    .toContainElement(bar("Raids").element() as HTMLElement)
  await expect
    .element(page.getByRole("region", { name: "Raids" }))
    .toHaveTextContent("Raids list")
})

/* The arrow is drawn pointing down, and turned from there. */
test.each([
  ["ltr", "-90deg"],
  ["rtl", "90deg"],
])(
  "in %s text a shut bar's arrow points at its label, an open one's down",
  async (dir, shut) => {
    await renderXiv(<div dir={dir}>{duties()}</div>)
    const arrow = bar("Raids").element().querySelector("svg")!
    await expect.element(arrow).toHaveStyle({ rotate: shut })
    await bar("Raids").click()
    await expect.element(arrow).toHaveStyle({ rotate: "0deg" })
  }
)

test("bars and lists can be functions of their state", async () => {
  await renderXiv(
    <Accordion>
      <AccordionItem value="raids">
        <AccordionTrigger
          className={({ open }) => (open ? "is-open" : "is-shut")}
          style={({ open }) => ({ opacity: open ? 1 : 0.5 })}
        >
          {({ open }) => (open ? "Hide Raids" : "Show Raids")}
        </AccordionTrigger>
        <AccordionContent
          className={({ open }) => (open ? "is-open" : "is-shut")}
        >
          {({ open }) => (open ? "Raids open" : "Raids closing")}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
  const closed = bar("Show Raids")
  await expect.element(closed).toHaveClass("is-shut", "flex-1")
  await expect.element(closed).toHaveStyle({ opacity: "0.5" })
  await closed.click()
  const open = bar("Hide Raids")
  await expect.element(open).toHaveClass("is-open", "flex-1")
  await expect.element(open).toHaveStyle({ opacity: "1" })
  await expect.element(page.getByText("Raids open")).toHaveClass("is-open")
})

test("className and ref reach the parts, and a style of your own keeps the bar's shading", async () => {
  const ref = React.createRef<HTMLButtonElement>()
  const screen = await renderXiv(
    <Accordion className="root" title="Duties" defaultValue={["raids"]}>
      <AccordionItem value="raids" className="item">
        <AccordionTrigger ref={ref} className="mine" style={{ opacity: 0.5 }}>
          Raids
        </AccordionTrigger>
        <AccordionContent className="mine">Raids list</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
  await expect.element(screen.getByTitle("Duties")).toHaveClass("root", "flex")
  expect(ref.current).toBe(bar("Raids").element())
  await expect.element(bar("Raids")).toHaveClass("mine", "flex-1")
  await expect.element(bar("Raids")).toHaveStyle({ opacity: "0.5" })
  expect(ref.current!.style.backgroundImage).toContain("linear-gradient")
  /* On the block inside the panel, as in shadcn, so padding doesn't break its height. */
  await expect.element(page.getByText("Raids list")).toHaveClass("mine")
  await expect.element(page.getByRole("region")).not.toHaveClass("mine")
})
