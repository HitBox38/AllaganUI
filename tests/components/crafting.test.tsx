import * as React from "react"
import { expect, onTestFinished, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  CraftingFilter,
  CraftingFilterFooter,
  CraftingFilterOption,
  CraftingFilterOptions,
  CraftingFilterTitle,
  CraftingLog,
  CraftingLogCharacteristics,
  CraftingLogClass,
  CraftingLogClassList,
  CraftingLogCrafter,
  CraftingLogCrystal,
  CraftingLogEfficiency,
  CraftingLogFooter,
  CraftingLogGroup,
  CraftingLogGroupLabel,
  CraftingLogHistory,
  CraftingLogHistoryItem,
  CraftingLogHistoryMode,
  CraftingLogHistoryModes,
  CraftingLogIcon,
  CraftingLogIconButton,
  CraftingLogMaterial,
  CraftingLogMaterials,
  CraftingLogPager,
  CraftingLogPanel,
  CraftingLogRecipe,
  CraftingLogRecipeDetail,
  CraftingLogRecipeFilter,
  CraftingLogRecipeHeader,
  CraftingLogRecipeList,
  CraftingLogRecipes,
  CraftingLogSearch,
  CraftingLogSidebar,
  CraftingLogStat,
  CraftingLogStats,
  CraftingLogSynthesize,
  CraftingLogTabs,
  CraftingLogToolbar,
  CraftingMaterialsList,
  CraftingMaterialsListItem,
  CraftingMaterialsListItemHeader,
  CraftingMaterialsListLock,
  CraftingMaterialsListQuantity,
  CraftingMaterialsListSection,
  CraftingRecipeTree,
  CraftingRecipeTreeContent,
  CraftingRecipeTreeCrystal,
  CraftingRecipeTreeCrystals,
  CraftingRecipeTreeGroup,
  CraftingRecipeTreeHeader,
  CraftingRecipeTreeItem,
  CraftingRecipeTreeNode,
} from "@/registry/allagan/ui/crafting"
import { Window } from "@/registry/allagan/ui/window"
import { renderXiv } from "@/tests/support/render"

const button = (name: string) => page.getByRole("button", { name })
const close = button("Close")
const box = (locator: { element(): Element }) =>
  locator.element().getBoundingClientRect()
const color = (locator: { element(): Element }) =>
  getComputedStyle(locator.element()).color
/* Frames for item art, which have no role. */
const frames = () => document.querySelectorAll("[data-slot=crafting-log-icon]")

test.each([
  ["Crafting Log", CraftingLog],
  ["Raw Materials List", CraftingMaterialsList],
  ["Recipe Tree", CraftingRecipeTree],
] as const)(
  "the %s is titled, takes focus on its title and closes by its cross",
  async (name, Frame) => {
    const onClose = vi.fn()
    const { rerender } = await renderXiv(<Frame onClose={onClose} />)
    const heading = page.getByRole("heading", { name })
    await expect.element(heading).toBeVisible()
    heading.element().focus()
    await expect.element(heading).toHaveFocus()
    await close.click()
    expect(onClose).toHaveBeenCalledTimes(1)
    await rerender(<Frame title="Desynthesis" />)
    await expect
      .element(page.getByRole("heading", { name: "Desynthesis" }))
      .toBeVisible()
    await expect.element(close).not.toBeInTheDocument()
  }
)

test.each([
  ["Raw Materials List", CraftingMaterialsList],
  ["Recipe Tree", CraftingRecipeTree],
] as const)(
  "the %s is see-through unless its surface is solid, and keeps a style of your own",
  async (_, Frame) => {
    await renderXiv(
      <>
        <Frame data-testid="plain" style={{ order: 2 }} />
        <Frame data-testid="translucent" surface="translucent" />
        <Frame data-testid="solid" surface="solid" style={{ order: 2 }} />
        <Window data-testid="ordinary" />
      </>
    )
    const look = (id: string) =>
      getComputedStyle(page.getByTestId(id).element())
    expect(look("plain").backgroundImage).toBe(
      look("translucent").backgroundImage
    )
    expect(look("solid").backgroundImage).toBe(look("ordinary").backgroundImage)
    expect(look("solid").backgroundImage).not.toBe(
      look("translucent").backgroundImage
    )
    expect(look("plain").order).toBe("2")
    expect(look("solid").order).toBe("2")
  }
)

test("the log shows one crafter's page at a time, by click and arrow key", async () => {
  await renderXiv(
    <CraftingLog
      crafter={
        <CraftingLogCrafter level={80} icon={<i>*</i>}>
          Armorer
        </CraftingLogCrafter>
      }
    >
      <CraftingLogTabs defaultValue="armorer">
        <CraftingLogClassList aria-label="Crafter">
          <CraftingLogClass value="armorer" aria-label="Armorer" />
          <CraftingLogClass value="culinarian" aria-label="Culinarian" />
        </CraftingLogClassList>
        <CraftingLogPanel value="armorer">Hoplons</CraftingLogPanel>
        <CraftingLogPanel value="culinarian">Grilled Carp</CraftingLogPanel>
      </CraftingLogTabs>
    </CraftingLog>
  )
  await expect.element(page.getByText("Level 80")).toBeVisible()
  await expect.element(page.getByText("Armorer")).toBeVisible()
  expect(box(page.getByText("*")).right).toBeLessThanOrEqual(
    box(page.getByText("Armorer")).left
  )
  const panel = page.getByRole("tabpanel")
  await expect.element(panel).toHaveAccessibleName("Armorer")
  await page.getByRole("tab", { name: "Culinarian" }).click()
  await expect.element(panel).toHaveTextContent("Grilled Carp")
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(panel).toHaveTextContent("Hoplons")
})

test("the sidebar searches by a labelled field and switches its history", async () => {
  const onMode = vi.fn()
  const onRestore = vi.fn()
  await renderXiv(
    <>
      <CraftingLogSearch />
      <CraftingLogHistory>
        <CraftingLogHistoryModes
          aria-label="Show"
          defaultValue="searches"
          onValueChange={(value) => onMode(value)}
        >
          <CraftingLogHistoryMode value="searches" aria-label="Searches" />
          <CraftingLogHistoryMode value="recipes" aria-label="Recipes" />
        </CraftingLogHistoryModes>
        <CraftingLogHistoryItem onClick={() => onRestore()}>
          titanium
        </CraftingLogHistoryItem>
      </CraftingLogHistory>
    </>
  )
  const field = page.getByRole("textbox", { name: "Recipe Search" })
  await page.getByText("Recipe Search").click()
  await expect.element(field).toHaveFocus()
  await userEvent.keyboard("hoplon")
  await expect.element(field).toHaveValue("hoplon")
  await expect
    .element(page.getByRole("heading", { name: "History" }))
    .toBeVisible()
  await userEvent.tab()
  await expect
    .element(page.getByRole("radio", { name: "Searches" }))
    .toHaveFocus()
  await userEvent.keyboard("{ArrowRight}")
  await expect
    .element(page.getByRole("radio", { name: "Recipes" }))
    .toBeChecked()
  expect(onMode.mock.calls).toEqual([["recipes"]])
  await button("titanium").click()
  expect(onRestore).toHaveBeenCalledTimes(1)
})

test("the search, history and characteristics take headings of your own", async () => {
  await renderXiv(
    <>
      <CraftingLogSearch label="Find an item" placeholder="Name" />
      <CraftingLogHistory title="Past searches" />
      <CraftingLogCharacteristics title="Requirements" />
    </>
  )
  await expect
    .element(page.getByRole("textbox", { name: "Find an item" }))
    .toHaveAttribute("placeholder", "Name")
  for (const name of ["Past searches", "Requirements"])
    await expect.element(page.getByRole("heading", { name })).toBeVisible()
})

test.each(["1/4", 0])(
  "the recipe filter shows its set, then a count of %j",
  async (count) => {
    await renderXiv(
      <CraftingLogRecipeFilter count={count}>All</CraftingLogRecipeFilter>
    )
    const [shown, pages] = ["All", String(count)].map((text) =>
      page.getByRole("button").getByText(text)
    )
    await expect.element(shown).toBeVisible()
    await expect.element(pages).toBeVisible()
    expect(box(shown).right).toBeLessThanOrEqual(box(pages).left)
  }
)

test.each(["", undefined, false])(
  "the recipe filter with a count of %j shows only its set",
  async (count) => {
    await renderXiv(
      <CraftingLogRecipeFilter count={count}>All</CraftingLogRecipeFilter>
    )
    await expect.element(page.getByRole("button")).toHaveTextContent("All")
  }
)

test("a round button works by click and key, unless it is disabled", async () => {
  const onClick = vi.fn()
  const next = (disabled: boolean) => (
    <CraftingLogIconButton
      aria-label="Next page"
      disabled={disabled}
      onClick={() => onClick()}
    />
  )
  const { rerender } = await renderXiv(next(false))
  await button("Next page").click()
  await userEvent.keyboard("{Enter}")
  expect(onClick).toHaveBeenCalledTimes(2)
  await rerender(next(true))
  await button("Next page").click({ force: true })
  expect(onClick).toHaveBeenCalledTimes(2)
})

test("a frame holds the item's art, and isn't drawn without any", async () => {
  const items = (icon: React.ReactNode) => (
    <>
      <CraftingLogRecipes aria-label="Recipes">
        <CraftingLogRecipe value="hoplon" icon={icon}>
          Titanium Hoplon
        </CraftingLogRecipe>
      </CraftingLogRecipes>
      <CraftingLogRecipeHeader icon={icon}>Hoplon</CraftingLogRecipeHeader>
      <CraftingMaterialsListItemHeader icon={icon}>
        Hoplon
      </CraftingMaterialsListItemHeader>
      <CraftingRecipeTreeHeader icon={icon}>Hoplon</CraftingRecipeTreeHeader>
    </>
  )
  const art = () => [...frames()].map((frame) => frame.textContent)
  const { rerender } = await renderXiv(items(0))
  expect(art()).toEqual(["0", "0", "0", "0"])
  await rerender(items(""))
  expect(art()).toEqual([])
})

test("rows keep their frame, with the art they are given", async () => {
  await renderXiv(
    <>
      <CraftingLogMaterial icon="A" />
      <CraftingLogCrystal amount={1}>B</CraftingLogCrystal>
      <CraftingMaterialsListItem icon="C" amount={1} />
      <CraftingRecipeTreeContent aria-label="Tree">
        <CraftingRecipeTreeItem value="mica">
          <CraftingRecipeTreeNode icon="D" />
        </CraftingRecipeTreeItem>
      </CraftingRecipeTreeContent>
    </>
  )
  expect([...frames()].map((frame) => frame.textContent)).toEqual([
    "A",
    "B",
    "C",
    "D",
  ])
})

const recipe = (name: string | RegExp) => page.getByRole("option", { name })

test("recipes are grouped by craft, and the arrow keys choose past a greyed one", async () => {
  const onValueChange = vi.fn()
  await renderXiv(
    <CraftingLogRecipes
      aria-label="Recipes"
      onValueChange={(value) => onValueChange(value)}
    >
      <CraftingLogGroup>
        <CraftingLogGroupLabel>Armorcraft</CraftingLogGroupLabel>
        <CraftingLogRecipe value="hoplon" level={0} crafted>
          Titanium Hoplon
        </CraftingLogRecipe>
        <CraftingLogRecipe value="cuirass" level={78} disabled>
          Titanium Cuirass
        </CraftingLogRecipe>
        <CraftingLogRecipe value="helm">
          {({ selected }) => (selected ? "Chosen Helm" : "Titanium Helm")}
        </CraftingLogRecipe>
      </CraftingLogGroup>
    </CraftingLogRecipes>
  )
  await expect
    .element(page.getByRole("group", { name: "Armorcraft" }))
    .toBeVisible()
  const hoplon = recipe(/^Titanium Hoplon/)
  await expect.element(hoplon.getByText("Titanium Hoplon")).toBeVisible()
  await expect.element(hoplon.getByText("Lv.0")).toBeVisible()
  await expect
    .element(hoplon.getByRole("img", { name: "Crafted" }))
    .toBeVisible()
  await expect
    .element(recipe("Titanium Helm"))
    .toHaveTextContent("Titanium Helm")
  await expect.element(page.getByRole("img")).toHaveLength(1)
  await hoplon.click()
  await userEvent.keyboard("{ArrowDown}")
  await expect
    .element(recipe("Chosen Helm"))
    .toHaveAttribute("aria-selected", "true")
  await recipe(/Cuirass/).click({ force: true })
  expect(onValueChange.mock.calls).toEqual([["hoplon"], ["helm"]])
})

test("a recipe's cut name shows whole while hovered, and is read once", async () => {
  const name = "Augmented Titanium Hoplon of the Everlasting Bulwark"
  const list = (width: number) => (
    <CraftingLogRecipes aria-label="Recipes" style={{ width }}>
      <CraftingLogRecipe value="hoplon">{name}</CraftingLogRecipe>
      <CraftingLogRecipe value="helm">Helm</CraftingLogRecipe>
    </CraftingLogRecipes>
  )
  const { container, rerender } = await renderXiv(list(200))
  const plate = () => container.querySelector("[data-full-name]")
  await expect.poll(plate).not.toBeNull()
  await expect.element(recipe(name)).toBeVisible()
  expect(container.querySelectorAll("[data-full-name]")).toHaveLength(1)
  await recipe("Helm").hover()
  expect(plate()).not.toBeVisible()
  await recipe(name).hover()
  expect(plate()).toBeVisible()
  expect(plate()).toHaveTextContent(name)
  await expect.element(recipe(name)).toHaveAccessibleName(name)
  await rerender(list(600))
  await expect.poll(plate).toBeNull()
})

test("a recipe's stats, requirements and crystals show their numbers, also 0", async () => {
  await renderXiv(
    <>
      <CraftingLogRecipeHeader>Titanium Hoplon</CraftingLogRecipeHeader>
      <CraftingLogStats>
        <CraftingLogStat label="Durability">70</CraftingLogStat>
      </CraftingLogStats>
      <CraftingLogCharacteristics>Craftsmanship 500</CraftingLogCharacteristics>
      <CraftingLogCrystal title="held" amount={5} owned={0} />
      <CraftingLogCrystal title="unknown" amount={0} />
    </>
  )
  await expect
    .element(page.getByRole("heading", { name: "Titanium Hoplon" }))
    .toBeVisible()
  await expect
    .element(page.getByRole("heading", { name: "Characteristics" }))
    .toBeVisible()
  await expect.element(page.getByText("Craftsmanship 500")).toBeVisible()
  await expect.element(page.getByRole("term")).toHaveTextContent("Durability")
  await expect.element(page.getByRole("definition")).toHaveTextContent("70")
  const held = page.getByTitle("held")
  await expect.element(held.getByText("5")).toBeVisible()
  await expect.element(held.getByText("0")).toBeVisible()
  expect(box(held.getByText("5")).right).toBeLessThanOrEqual(
    box(held.getByText("0")).left
  )
  await expect.element(page.getByTitle("unknown")).toHaveTextContent("0")
})

test("a material shows its amount, then its counts under NQ and HQ", async () => {
  await renderXiv(
    <CraftingLogMaterials>
      <CraftingLogMaterial amount={3} nq={12} hq={4}>
        Iron Ore
      </CraftingLogMaterial>
    </CraftingLogMaterials>
  )
  const middle = (text: string) => {
    const { left, right } = box(page.getByText(text))
    return (left + right) / 2
  }
  await expect
    .element(page.getByRole("list").getByRole("listitem"))
    .toBeVisible()
  expect(middle("12")).toBeCloseTo(middle("NQ"), 0)
  expect(middle("4")).toBeCloseTo(middle("HQ"), 0)
  expect(middle("3")).toBeLessThan(middle("12"))
  expect(middle("4")).toBeLessThan(middle("Iron Ore"))
})

test.each<[string, React.ComponentProps<typeof CraftingLogMaterial>, string[]]>(
  [
    ["normal quality", { nq: 12 }, ["12", "0"]],
    ["high quality", { nq: 0, hq: "4" }, ["0", "4"]],
  ]
)(
  "a material you hold only in %s isn't greyed, one you hold none of is",
  async (_, props, counts) => {
    await renderXiv(
      <>
        <CraftingLogMaterial {...props}>Iron Ore</CraftingLogMaterial>
        <CraftingLogMaterial nq="" hq={null}>
          Cloud Mica
        </CraftingLogMaterial>
        <p className="text-xiv-text">Ink</p>
      </>
    )
    const [held, none] = ["Iron Ore", "Cloud Mica"].map((name) =>
      page.getByRole("listitem").filter({ hasText: name })
    )
    for (const count of counts)
      await expect.element(held.getByText(count)).toBeVisible()
    /* A count left out reads 0. */
    await expect.element(none.getByText("0")).toHaveLength(2)
    const ink = color(page.getByText("Ink"))
    expect(color(held.getByText("Iron Ore"))).toBe(ink)
    expect(color(none.getByText("Cloud Mica"))).not.toBe(ink)
  }
)

test("a material without icon and name is an empty slot, whatever its counts", async () => {
  await renderXiv(
    <CraftingLogMaterial icon={null} amount={3} nq={12} hq={4}>
      {""}
    </CraftingLogMaterial>
  )
  await expect
    .element(page.getByRole("listitem"))
    .toHaveTextContent("Empty material slot")
  expect(frames()).toHaveLength(1)
})

test("Synthesize starts the craft unless it is disabled", async () => {
  const onClick = vi.fn()
  const craft = (disabled: boolean) => (
    <CraftingLogSynthesize disabled={disabled} onClick={() => onClick()}>
      Synthesize
    </CraftingLogSynthesize>
  )
  const { rerender } = await renderXiv(craft(false))
  await button("Synthesize").click()
  await rerender(craft(true))
  await expect.element(button("Synthesize")).toBeDisabled()
  await button("Synthesize").click({ force: true })
  expect(onClick).toHaveBeenCalledTimes(1)
})

function Lockable({ onClose }: { onClose: () => void }) {
  const [locked, setLocked] = React.useState(false)
  return (
    <CraftingMaterialsList
      locked={locked}
      onClose={onClose}
      actions={
        <CraftingMaterialsListLock
          pressed={locked}
          onPressedChange={(pressed) => setLocked(pressed === true)}
        />
      }
    />
  )
}

test("the padlock keeps the window from closing, and the cross still takes focus", async () => {
  const onClose = vi.fn()
  await renderXiv(<Lockable onClose={onClose} />)
  const lock = button("Lock window")
  await lock.click()
  await expect.element(lock).toHaveAttribute("aria-pressed", "true")
  await userEvent.tab()
  await expect.element(close).toHaveFocus()
  await expect.element(close).toHaveAttribute("aria-disabled", "true")
  await userEvent.keyboard("{Enter} ")
  await close.click({ force: true })
  expect(onClose).not.toHaveBeenCalled()
  lock.element().focus()
  await userEvent.keyboard(" ")
  await expect.element(lock).toHaveAttribute("aria-pressed", "false")
  await close.click()
  expect(onClose).toHaveBeenCalledTimes(1)
})

test("the padlock draws itself unless your glyph shows something", async () => {
  const { rerender } = await renderXiv(
    <CraftingMaterialsListLock>{() => ""}</CraftingMaterialsListLock>
  )
  const lock = button("Lock window")
  await expect.element(lock).toBeVisible()
  expect(lock.element().querySelector("svg")).not.toBeNull()
  await rerender(
    <CraftingMaterialsListLock pressed>
      {({ pressed }) => (pressed ? "shut" : "open")}
    </CraftingMaterialsListLock>
  )
  await expect.element(lock).toHaveTextContent("shut")
  expect(lock.element().querySelector("svg")).toBeNull()
})

test("the quantity is named after the item, and steps by button and key within its limits", async () => {
  const onValueChange = vi.fn()
  await renderXiv(
    <CraftingMaterialsListItemHeader
      quantity={
        <CraftingMaterialsListQuantity
          item="Titanium Hoplon"
          defaultValue={1}
          min={1}
          max={3}
          onValueChange={(value) => onValueChange(value)}
        />
      }
    >
      Titanium Hoplon
    </CraftingMaterialsListItemHeader>
  )
  await expect
    .element(page.getByRole("group", { name: "Titanium Hoplon quantity" }))
    .toBeVisible()
  const field = page.getByLabelText("Quantity of Titanium Hoplon")
  const more = button("Increase Titanium Hoplon quantity")
  const less = button("Decrease Titanium Hoplon quantity")
  await expect.element(less).toBeDisabled()
  /* A plus is as tall as it is wide, a minus is flat. */
  const glyph = (stepper: typeof more) => {
    const { width, height } = stepper.element().querySelector("svg")!.getBBox()
    return height === width ? "plus" : height < width / 2 ? "minus" : "neither"
  }
  expect([glyph(more), glyph(less)]).toEqual(["plus", "minus"])
  await more.click()
  await expect.element(field).toHaveValue("2")
  await field.click()
  await userEvent.keyboard("{ArrowUp}")
  await expect.element(field).toHaveValue("3")
  await expect.element(more).toBeDisabled()
  await userEvent.keyboard("{ArrowUp}{ArrowDown}")
  await expect.element(field).toHaveValue("2")
  await less.click()
  expect(onValueChange.mock.calls.flat()).toEqual([2, 3, 2, 1])
})

test("a quantity without an item, disabled or read-only, still has names and doesn't change", async () => {
  const { rerender } = await renderXiv(
    <CraftingMaterialsListQuantity defaultValue={5} disabled />
  )
  const field = page
    .getByRole("group", { name: "Quantity", exact: true })
    .getByLabelText("Quantity", { exact: true })
  await expect.element(field).toBeDisabled()
  await expect.element(button("Increase quantity")).toBeDisabled()
  await expect.element(button("Decrease quantity")).toBeDisabled()
  await rerender(<CraftingMaterialsListQuantity defaultValue={5} readOnly />)
  await field.click()
  await userEvent.keyboard("{ArrowUp}")
  await expect.element(field).toHaveFocus()
  await expect.element(field).toHaveValue("5")
})

type Counts = Pick<
  React.ComponentProps<typeof CraftingMaterialsListItem>,
  "carried" | "stored"
>

/* What a screen reader hears of an element: its text without the hidden parts. */
function heard(element: Element) {
  const copy = element.cloneNode(true) as Element
  for (const hidden of copy.querySelectorAll("[aria-hidden=true]"))
    hidden.remove()
  return copy.textContent!.replace(/\s+/g, " ")
}

/* What a screen reader skips, line by line as it stands on the screen: numbers, HQ marks and bags. */
function drawn(element: Element) {
  const range = document.createRange()
  const pieces: { text: string; left: number; middle: number }[] = []
  const add = (node: Element | Text, text: string) => {
    range.selectNode(node)
    const { left, top, bottom } = range.getBoundingClientRect()
    pieces.push({ text, left, middle: (top + bottom) / 2 })
  }
  const visit = (node: Node) => {
    if (node instanceof SVGElement)
      add(node, node.getAttribute("aria-label") ?? "bag ")
    else if (node instanceof Text) add(node, node.data)
    else node.childNodes.forEach(visit)
  }
  for (const hidden of element.querySelectorAll("[aria-hidden=true]"))
    if (!hidden.parentElement!.closest("[aria-hidden=true]")) visit(hidden)
  const lines: (typeof pieces)[] = []
  for (const piece of pieces.sort((a, b) => a.middle - b.middle)) {
    const line = lines.at(-1)
    if (line && piece.middle - line[0].middle < 5) line.push(piece)
    else lines.push([piece])
  }
  return lines.map((line) =>
    line
      .sort((a, b) => a.left - b.left)
      .map(({ text }) => text)
      .join("")
      .trim()
  )
}

const mica = (counts: Counts) => (
  <>
    <CraftingMaterialsListItem amount={99} {...counts}>
      Cloud Mica
    </CraftingMaterialsListItem>
    <CraftingRecipeTreeContent aria-label="Tree">
      <CraftingRecipeTreeItem value="mica">
        <CraftingRecipeTreeNode {...counts}>Cloud Mica</CraftingRecipeTreeNode>
      </CraftingRecipeTreeItem>
    </CraftingRecipeTreeContent>
  </>
)
const counts = (row: Element) => heard(row).match(/(Carried|Stored): [^.]*\./g)

/* The counts are drawn as numbers beside bags, and read out in words. */
test.each<[string, Counts, string[], string[], boolean]>([
  [
    "in both qualities",
    { carried: { nq: 12, hq: 3 }, stored: { nq: 8, hq: 1 } },
    ["bag 12/HQ3", "bag 8/HQ1"],
    ["Carried: 12, HQ 3.", "Stored: 8, HQ 1."],
    false,
  ],
  [
    "in normal quality only",
    { carried: { nq: "4,015" }, stored: { nq: 0 } },
    ["bag 4,015", "bag 0"],
    ["Carried: 4,015.", "Stored: 0."],
    false,
  ],
  [
    "that only a retainer holds",
    { carried: { nq: "", hq: 0 }, stored: { nq: "", hq: 7 } },
    ["bag 0/HQ0", "bag 0/HQ7"],
    ["Carried: 0, HQ 0.", "Stored: 0, HQ 7."],
    false,
  ],
  [
    "that you hold none of",
    { carried: { nq: 0 }, stored: { nq: "", hq: "" } },
    ["bag 0", "bag 0"],
    ["Carried: 0.", "Stored: 0."],
    true,
  ],
])(
  "a material %s shows and says its counts",
  async (_, held, shown, said, missing) => {
    await renderXiv(
      <>
        {mica(held)}
        <p className="text-xiv-message">Ink</p>
      </>
    )
    const ink = color(page.getByText("Ink"))
    const [first] = shown[0].match(/[\d,]+/)!
    for (const role of ["listitem", "treeitem"] as const) {
      const row = page.getByRole(role)
      await expect.element(row).toBeVisible()
      expect(drawn(row.element())).toEqual(shown)
      expect(counts(row.element())).toEqual(said)
      const greyed = color(row.getByText(first).first()) !== ink
      expect(greyed).toBe(missing)
    }
  }
)

test("counts you don't give are neither shown nor said", async () => {
  await renderXiv(mica({ stored: { nq: 0, hq: 7 } }))
  const node = page.getByRole("treeitem").element()
  expect(drawn(node)).toEqual(["bag 0/HQ7"])
  for (const row of [node, page.getByRole("listitem").element()])
    expect(counts(row)).toEqual(["Stored: 0, HQ 7."])
})

test("known bug: a count missing on one line of the raw materials pulls the other line's out of place", async () => {
  /* The lines of CraftingMaterialsListItem's columns have no height when empty, so the other
     line's count stands between the bags, and nothing shows whose it is. */
  await renderXiv(mica({ carried: { nq: 5, hq: 3 }, stored: { nq: 0 } }))
  expect(drawn(page.getByRole("listitem").element())).toEqual([
    "bag 5",
    "/HQ3",
    "bag 0",
  ])
  expect(drawn(page.getByRole("treeitem").element())).toEqual([
    "bag 5/HQ3",
    "bag 0",
  ])
})

test("the raw materials are listed under their heading with their amounts", async () => {
  await renderXiv(
    <CraftingMaterialsListSection title="Materials">
      <CraftingMaterialsListItem amount={12}>
        Cloud Mica
      </CraftingMaterialsListItem>
      <CraftingMaterialsListItem amount={0}>Iron Ore</CraftingMaterialsListItem>
    </CraftingMaterialsListSection>
  )
  await expect
    .element(page.getByRole("heading", { name: "Materials" }))
    .toBeVisible()
  const rows = page.getByRole("list").getByRole("listitem")
  for (const [name, amount] of [
    ["Cloud Mica", "12"],
    ["Iron Ore", "0"],
  ]) {
    const row = rows.filter({ hasText: name })
    await expect.element(row.getByText(name)).toBeVisible()
    await expect.element(row.getByText(amount)).toBeVisible()
  }
})

function HoplonTree(
  props: Partial<React.ComponentProps<typeof CraftingRecipeTreeContent>>
) {
  return (
    <CraftingRecipeTreeContent
      aria-label="Titanium Hoplon materials"
      {...props}
    >
      <CraftingRecipeTreeItem
        value="ingot"
        crystals={
          <CraftingRecipeTreeCrystal amount={2} owned={0} element="fire" />
        }
      >
        <CraftingRecipeTreeNode amount={3}>
          Titanium Ingot
        </CraftingRecipeTreeNode>
        <CraftingRecipeTreeGroup>
          <CraftingRecipeTreeItem value="ore">
            <CraftingRecipeTreeNode>Titanium Ore</CraftingRecipeTreeNode>
          </CraftingRecipeTreeItem>
        </CraftingRecipeTreeGroup>
      </CraftingRecipeTreeItem>
      <CraftingRecipeTreeItem value="mica">
        <CraftingRecipeTreeNode>Cloud Mica</CraftingRecipeTreeNode>
      </CraftingRecipeTreeItem>
    </CraftingRecipeTreeContent>
  )
}

test("the tree walks by arrow key from a material to its own materials", async () => {
  await renderXiv(<HoplonTree expanded={["ingot"]} />)
  await expect
    .element(page.getByRole("tree", { name: "Titanium Hoplon materials" }))
    .toBeVisible()
  const material = (name: RegExp) => page.getByRole("treeitem", { name })
  await expect.element(page.getByText("3")).toBeVisible()
  await expect
    .element(material(/^Titanium Ore/))
    .toHaveAttribute("aria-level", "2")
  await userEvent.tab()
  await expect.element(material(/Titanium Ingot/)).toHaveFocus()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(material(/^Titanium Ore/)).toHaveFocus()
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(material(/Cloud Mica/)).toHaveFocus()
  await userEvent.keyboard("{Home}")
  await expect.element(material(/Titanium Ingot/)).toHaveFocus()
})

test("pressing a card neither folds nor selects it", async () => {
  await renderXiv(<HoplonTree defaultExpanded={["ingot"]} />)
  await page.getByText("Titanium Ingot").click()
  await expect.element(page.getByText("Titanium Ore")).toBeVisible()
  await expect
    .element(page.getByRole("treeitem", { name: /Titanium Ingot/ }))
    .not.toHaveAttribute("aria-selected", "true")
})

test("crystals are named by their element, over the tree and over a material's branch", async () => {
  const { container, rerender } = await renderXiv(
    <HoplonTree
      expanded={["ingot"]}
      crystals={
        <CraftingRecipeTreeCrystal amount={5} owned="4,015" element="ice" />
      }
    />
  )
  await expect
    .element(page.getByRole("img", { name: "Ice Crystal" }))
    .toBeVisible()
  await expect
    .element(page.getByRole("img", { name: "Fire Crystal" }))
    .toBeVisible()
  /* A strip has no role. */
  const strips = () =>
    container.querySelectorAll("[data-slot=crafting-recipe-tree-crystals]")
      .length
  expect(strips()).toBe(2)
  const crystal = (name: string) => box(page.getByRole("img", { name }))
  expect(crystal("Ice Crystal").left).toBeLessThan(crystal("Fire Crystal").left)
  for (const [name, below] of [
    ["Ice Crystal", "Titanium Ingot"],
    ["Fire Crystal", "Titanium Ore"],
  ])
    expect(crystal(name).bottom).toBeLessThan(box(page.getByText(below)).top)
  await rerender(<HoplonTree expanded={["ingot"]} crystals={[]} />)
  await expect
    .element(page.getByRole("img", { name: "Ice Crystal" }))
    .not.toBeInTheDocument()
  expect(strips()).toBe(1)
})

/* The colour's hue, in degrees. */
function hue(value: string) {
  const [red, green, blue] = value.match(/\d+/g)!.map(Number)
  const angle = Math.atan2(
    Math.sqrt(3) * (green - blue),
    2 * red - green - blue
  )
  return (angle * 180) / Math.PI + (angle < 0 ? 360 : 0)
}

test.each([
  ["fire", "Fire Crystal", 10],
  ["ice", "Ice Crystal", 190],
  ["wind", "Wind Crystal", 135],
  ["earth", "Earth Crystal", 35],
  ["lightning", "Lightning Crystal", 275],
  ["water", "Water Crystal", 220],
] as const)(
  "%s is the %s, in its own colour between the amount and the number held",
  async (element, name, degrees) => {
    await renderXiv(
      <CraftingRecipeTreeCrystal amount={5} owned={0} element={element} />
    )
    const crystal = page.getByRole("img", { name })
    await expect.element(crystal).toBeVisible()
    const { left, right, top, height } = box(crystal)
    expect(box(page.getByText("5")).right).toBeLessThanOrEqual(left)
    expect(box(page.getByText("0")).left).toBeGreaterThanOrEqual(right)
    const face = document.elementFromPoint(left + 1.5, top + height / 2)!
    expect(Math.abs(hue(getComputedStyle(face).fill) - degrees)).toBeLessThan(
      12
    )
  }
)

test("the tree is headed by the item and its actions", async () => {
  const header = (actions?: React.ReactNode) => (
    <CraftingRecipeTreeHeader actions={actions}>
      Titanium Hoplon
    </CraftingRecipeTreeHeader>
  )
  const { rerender } = await renderXiv(header(<button>Refresh</button>))
  await expect
    .element(page.getByRole("heading", { name: "Titanium Hoplon" }))
    .toBeVisible()
  await expect.element(button("Refresh")).toBeVisible()
  await rerender(header(0))
  await expect.element(page.getByText("0")).toBeVisible()
})

test("the filter's options are ticked by their label, unless disabled", async () => {
  const onCheckedChange = vi.fn()
  await renderXiv(
    <CraftingFilter aria-label="Filter">
      <CraftingFilterTitle>Filter Conditions</CraftingFilterTitle>
      <CraftingFilterOption
        onCheckedChange={(checked) => onCheckedChange(checked)}
      >
        Not yet crafted
      </CraftingFilterOption>
      <CraftingFilterOption indent disabled defaultChecked>
        Hide master recipes
      </CraftingFilterOption>
    </CraftingFilter>
  )
  await expect
    .element(page.getByRole("heading", { name: "Filter Conditions" }))
    .toBeVisible()
  const first = page.getByRole("checkbox", { name: "Not yet crafted" })
  const second = page.getByRole("checkbox", { name: "Hide master recipes" })
  await page.getByText("Not yet crafted").click()
  await expect.element(first).toBeChecked()
  await page.getByText("Hide master recipes").click({ force: true })
  await expect.element(second).toBeChecked()
  await expect.element(second).toBeDisabled()
  expect(box(second).left).toBeGreaterThan(box(first).left)
  expect(onCheckedChange.mock.calls).toEqual([[true]])
})

test("applying the filter stays on the page, or runs the form's action with what is ticked", async () => {
  const submitted = vi.fn()
  const action = vi.fn()
  const watch = (event: SubmitEvent) => submitted(event.defaultPrevented)
  window.addEventListener("submit", watch)
  onTestFinished(() => window.removeEventListener("submit", watch))
  const filter = (run?: (data: FormData) => void) => (
    <CraftingFilter action={run}>
      <CraftingFilterOption name="uncrafted" defaultChecked>
        Not yet crafted
      </CraftingFilterOption>
      <button>Apply</button>
    </CraftingFilter>
  )
  const { rerender } = await renderXiv(filter())
  await button("Apply").click()
  expect(submitted.mock.calls).toEqual([[true]])
  await rerender(filter((data) => action([...data.keys()])))
  await button("Apply").click()
  await expect.poll(() => action.mock.calls).toEqual([[["uncrafted"]]])
})

/* Parts that stand alone and take a plain element's props. */
test.each<[string, React.ComponentType<React.ComponentProps<"div">>]>(
  Object.entries({
    CraftingFilterFooter,
    CraftingFilterOptions,
    CraftingFilterTitle,
    CraftingLog,
    CraftingLogCharacteristics,
    CraftingLogEfficiency,
    CraftingLogFooter,
    CraftingLogHistory,
    CraftingLogIcon,
    CraftingLogMaterials,
    CraftingLogPager,
    CraftingLogRecipeDetail,
    CraftingLogRecipeHeader,
    CraftingLogRecipeList,
    CraftingLogSidebar,
    CraftingLogToolbar,
    CraftingMaterialsList,
    CraftingMaterialsListItemHeader,
    CraftingRecipeTree,
    CraftingRecipeTreeCrystals,
    CraftingRecipeTreeHeader,
  }) as [string, React.ComponentType<React.ComponentProps<"div">>][]
)("%s takes a className, a ref and other props", async (_, Part) => {
  const ref = React.createRef<HTMLDivElement>()
  await renderXiv(
    <Part ref={ref} className="mine" data-testid="part">
      <b>Hoplon</b>
    </Part>
  )
  const part = page.getByTestId("part")
  await expect.element(part).toHaveClass("mine")
  await expect.element(page.getByText("Hoplon")).toBeVisible()
  expect(ref.current).toBe(part.element())
})

test("className and content can be functions of a part's state", async () => {
  await renderXiv(
    <>
      <CraftingLogRecipeFilter
        disabled
        className={({ disabled }) => (disabled ? "is-off" : "is-on")}
      >
        {({ disabled }) => (disabled ? "Locked" : "All")}
      </CraftingLogRecipeFilter>
      <CraftingLogRecipes aria-label="Recipes">
        <CraftingLogGroup>
          <CraftingLogGroupLabel>{() => "Armorcraft"}</CraftingLogGroupLabel>
        </CraftingLogGroup>
      </CraftingLogRecipes>
      <CraftingRecipeTreeContent aria-label="Tree" expanded={["ingot"]}>
        <CraftingRecipeTreeItem
          value="ingot"
          crystals={<CraftingRecipeTreeCrystal amount={2} element="fire" />}
        >
          {({ expanded }) => (
            <CraftingRecipeTreeNode>
              {({ level }) => `Level ${level}, ${expanded ? "open" : "shut"}`}
            </CraftingRecipeTreeNode>
          )}
        </CraftingRecipeTreeItem>
      </CraftingRecipeTreeContent>
    </>
  )
  await expect.element(button("Locked")).toHaveClass("is-off")
  await expect
    .element(page.getByRole("group", { name: "Armorcraft" }))
    .toBeInTheDocument()
  await expect.element(page.getByText(/^Level 1, /)).toBeVisible()
  await expect
    .element(page.getByRole("img", { name: "Fire Crystal" }))
    .toBeVisible()
})
