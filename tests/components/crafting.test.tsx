import * as React from "react"
import { expect, onTestFinished, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

import {
  CraftingFilter,
  CraftingFilterOption,
  CraftingFilterTitle,
  CraftingLog,
  CraftingLogCharacteristics,
  CraftingLogClass,
  CraftingLogClassList,
  CraftingLogCrafter,
  CraftingLogCrystal,
  CraftingLogGroup,
  CraftingLogGroupLabel,
  CraftingLogHistory,
  CraftingLogHistoryItem,
  CraftingLogHistoryMode,
  CraftingLogHistoryModes,
  CraftingLogMaterial,
  CraftingLogMaterials,
  CraftingLogPanel,
  CraftingLogRecipe,
  CraftingLogRecipeFilter,
  CraftingLogRecipeHeader,
  CraftingLogRecipes,
  CraftingLogSearch,
  CraftingLogStat,
  CraftingLogStats,
  CraftingLogSynthesize,
  CraftingLogTabs,
  CraftingMaterialsList,
  CraftingMaterialsListItem,
  CraftingMaterialsListItemHeader,
  CraftingMaterialsListLock,
  CraftingMaterialsListQuantity,
  CraftingMaterialsListSection,
  CraftingRecipeTree,
  CraftingRecipeTreeContent,
  CraftingRecipeTreeCrystal,
  CraftingRecipeTreeGroup,
  CraftingRecipeTreeHeader,
  CraftingRecipeTreeItem,
  CraftingRecipeTreeNode,
} from "@/registry/allagan/ui/crafting"
import { renderXiv } from "@/tests/support/render"

const button = (name: string) => page.getByRole("button", { name })
const close = button("Close")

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

test.each([
  ["1/4", "All1/4"],
  [0, "All0"],
  ["", "All"],
  [undefined, "All"],
])("the recipe filter with a count of %j reads %s", async (count, text) => {
  await renderXiv(
    <CraftingLogRecipeFilter count={count}>All</CraftingLogRecipeFilter>
  )
  await expect.element(page.getByRole("button")).toHaveTextContent(text)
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
  await expect.element(hoplon).toHaveTextContent("Titanium HoplonLv.0")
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
  await rerender(list(600))
  await expect.poll(plate).toBeNull()
})

test("a recipe's stats, requirements and crystals show their numbers, also 0", async () => {
  const { container } = await renderXiv(
    <>
      <CraftingLogRecipeHeader icon={0}>
        Titanium Hoplon
      </CraftingLogRecipeHeader>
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
  await expect.element(page.getByRole("term")).toHaveTextContent("Durability")
  await expect.element(page.getByRole("definition")).toHaveTextContent("70")
  await expect.element(page.getByTitle("held")).toHaveTextContent("50")
  await expect.element(page.getByTitle("unknown")).toHaveTextContent("0")
  expect(container.textContent).toMatch(/^0Titanium Hoplon/)
})

test.each<[string, React.ComponentProps<typeof CraftingLogMaterial>, string]>([
  [
    "that you hold",
    { amount: 3, nq: 12, hq: 4, children: "Iron Ore" },
    "3124Iron Ore",
  ],
  [
    "of which you hold only high quality",
    { amount: 3, nq: 0, hq: "4", children: "Iron Ore" },
    "304Iron Ore",
  ],
])("a material %s isn't greyed", async (_, props, text) => {
  await renderXiv(<CraftingLogMaterial {...props} />)
  const row = page.getByRole("listitem")
  await expect.element(row).toHaveTextContent(text)
  await expect.element(row).not.toHaveAttribute("data-missing")
  await expect.element(row).not.toHaveAttribute("data-empty")
})

test("a material you hold none of is greyed, and a missing count reads 0", async () => {
  await renderXiv(
    <CraftingLogMaterials>
      <CraftingLogMaterial amount={3} nq="" hq={null}>
        Iron Ore
      </CraftingLogMaterial>
    </CraftingLogMaterials>
  )
  const row = page.getByRole("list").getByRole("listitem")
  await expect.element(row).toHaveTextContent("300Iron Ore")
  await expect.element(row).toHaveAttribute("data-missing")
})

test("a material without icon and name is an empty slot, whatever its counts", async () => {
  await renderXiv(
    <CraftingLogMaterial icon={null} amount={3} nq={12} hq={4}>
      {""}
    </CraftingLogMaterial>
  )
  const row = page.getByRole("listitem")
  await expect.element(row).toHaveTextContent("Empty material slot")
  await expect.element(row).toHaveAttribute("data-empty")
  await expect.element(row).not.toHaveAttribute("data-missing")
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
    <CraftingMaterialsListLock defaultPressed>
      {({ pressed }) => (pressed ? "shut" : "open")}
    </CraftingMaterialsListLock>
  )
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
  const field = page.getByLabelText("Quantity", { exact: true }).last()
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

/* The counts are drawn as numbers beside bags, and read out in words. */
test.each<[string, Counts, string, string, boolean]>([
  [
    "in both qualities",
    { carried: { nq: 12, hq: 3 }, stored: { nq: 0, hq: 0 } },
    "12/3 0/0",
    "Carried: 12, HQ 3. Stored: 0, HQ 0.",
    false,
  ],
  [
    "in normal quality only",
    { carried: { nq: "4,015" }, stored: { nq: 0 } },
    "4,015 0",
    "Carried: 4,015. Stored: 0.",
    false,
  ],
  [
    "that you hold none of",
    { carried: { nq: 0, hq: "0" }, stored: { nq: "", hq: "" } },
    "0/0 0",
    "Carried: 0, HQ 0. Stored: 0.",
    true,
  ],
  [
    "that only a retainer holds",
    { stored: { nq: 0, hq: 7 } },
    "0/7",
    "Stored: 0, HQ 7.",
    false,
  ],
])(
  "a material %s shows and says its counts",
  async (_, counts, shown, said, missing) => {
    const { container } = await renderXiv(
      <>
        <CraftingMaterialsListItem amount={12} {...counts}>
          Cloud Mica
        </CraftingMaterialsListItem>
        <CraftingRecipeTreeContent aria-label="Tree">
          <CraftingRecipeTreeItem value="mica">
            <CraftingRecipeTreeNode {...counts}>
              Cloud Mica
            </CraftingRecipeTreeNode>
          </CraftingRecipeTreeItem>
        </CraftingRecipeTreeContent>
      </>
    )
    const holders = [
      page.getByRole("listitem").element(),
      container.querySelector("[data-slot=tree-label]")!,
    ]
    for (const holder of holders) {
      expect(holder.querySelector(".sr-only")!.textContent!.trim()).toBe(said)
      expect(holder.hasAttribute("data-missing")).toBe(missing)
    }
    const [bags, normal, high] = holders[0].querySelectorAll(
      ":scope > [aria-hidden]"
    )
    expect(bags.textContent).toBe("")
    const rows = [0, 1].map(
      (row) =>
        normal.children[row].textContent! + high.children[row].textContent!
    )
    expect(rows.join(" ").trim()).toBe(shown)
    const [drawn] = holders[1].querySelectorAll("[aria-hidden]:not(svg)")
    expect([...drawn.children].map((row) => row.textContent).join(" ")).toBe(
      shown
    )
  }
)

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
  await expect.element(rows.nth(0)).toHaveTextContent("12Cloud Mica")
  await expect.element(rows.nth(1)).toHaveTextContent("0Iron Ore")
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
  const strips = () =>
    [
      ...container.querySelectorAll(
        "[data-slot=crafting-recipe-tree-crystals]"
      ),
    ].map((strip) => strip.textContent)
  expect(strips()).toEqual(["54,015", "20"])
  await rerender(<HoplonTree expanded={["ingot"]} crystals={[]} />)
  expect(strips()).toEqual(["20"])
})

test("the tree is headed by the item, with actions only when there are some", async () => {
  const header = (actions?: React.ReactNode) => (
    <CraftingRecipeTreeHeader title="header" actions={actions}>
      Titanium Hoplon
    </CraftingRecipeTreeHeader>
  )
  const { rerender } = await renderXiv(header(<button>Refresh</button>))
  await expect
    .element(page.getByRole("heading", { name: "Titanium Hoplon" }))
    .toBeVisible()
  await expect.element(button("Refresh")).toBeVisible()
  await rerender(header(false))
  expect(page.getByTitle("header").element().childElementCount).toBe(1)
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
