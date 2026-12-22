import { expect, test, vi } from "vitest"
import { userEvent } from "vitest/browser"

import {
  MarketBoard,
  MarketBoardCategories,
  MarketBoardCategory,
  MarketBoardCategoryCard,
  MarketBoardContent,
  MarketBoardEmpty,
  MarketBoardFooter,
  MarketBoardGil,
  MarketBoardHeading,
  MarketBoardHits,
  MarketBoardIconButton,
  MarketBoardItem,
  MarketBoardItemHeader,
  MarketBoardItemList,
  MarketBoardPrice,
  MarketBoardQuantity,
  MarketBoardResultsHeader,
  MarketBoardSearch,
  MarketBoardSearchInput,
  MarketBoardSidebar,
  MarketBoardTable,
  MarketBoardTableBody,
  MarketBoardTableCaption,
  MarketBoardTableCell,
  MarketBoardTableHead,
  MarketBoardTableHeader,
  MarketBoardTableRow,
} from "@/registry/allagan/ui/market-board"
import { renderXiv } from "@/tests/support/render"

test("the title bar holds your gil, and a cross only when the window can close", async () => {
  const onClose = vi.fn()
  const board = (close?: () => void) => (
    <MarketBoard
      title="Search Results"
      actions={<MarketBoardGil>416</MarketBoardGil>}
      onClose={close}
    >
      <p>Iron Ingot</p>
    </MarketBoard>
  )
  const screen = await renderXiv(board(onClose))
  await expect
    .element(screen.getByRole("heading", { name: "Search Results" }))
    .toBeVisible()
  await expect.element(screen.getByText("Iron Ingot")).toBeVisible()
  await expect.element(screen.getByText("416")).toBeVisible()
  await expect.element(screen.getByRole("img", { name: "gil" })).toBeVisible()
  await screen.getByRole("button", { name: "Close" }).click()
  expect(onClose).toHaveBeenCalledTimes(1)
  await screen.rerender(board())
  await expect.element(screen.getByRole("button")).not.toBeInTheDocument()
})

test("code can focus the title, and Tab passes it over", async () => {
  const screen = await renderXiv(
    <MarketBoard title="History" onClose={() => {}} />
  )
  const title = screen.getByRole("heading", { name: "History" })
  await userEvent.tab()
  await expect
    .element(screen.getByRole("button", { name: "Close" }))
    .toHaveFocus()
  /* The attribute the source gives code to find it by. */
  screen.container.querySelector<HTMLElement>("[data-window-heading]")!.focus()
  await expect.element(title).toHaveFocus()
})

test("listings are a table named by its caption, with one current row", async () => {
  const screen = await renderXiv(
    <MarketBoardTable>
      <MarketBoardTableCaption>Recent Transactions</MarketBoardTableCaption>
      <MarketBoardTableHeader>
        <MarketBoardTableRow>
          <MarketBoardTableHead scope="col">Price</MarketBoardTableHead>
          <MarketBoardTableHead scope="col">Qty.</MarketBoardTableHead>
        </MarketBoardTableRow>
      </MarketBoardTableHeader>
      <MarketBoardTableBody>
        <MarketBoardTableRow selected>
          <MarketBoardTableCell>
            <MarketBoardPrice strong>555</MarketBoardPrice>
          </MarketBoardTableCell>
          <MarketBoardTableCell>
            <MarketBoardQuantity>1</MarketBoardQuantity>
          </MarketBoardTableCell>
        </MarketBoardTableRow>
        <MarketBoardTableRow>
          <MarketBoardTableCell>560</MarketBoardTableCell>
          <MarketBoardTableCell>2</MarketBoardTableCell>
        </MarketBoardTableRow>
      </MarketBoardTableBody>
    </MarketBoardTable>
  )
  const table = screen.getByRole("table", { name: "Recent Transactions" })
  await expect
    .element(table.getByRole("columnheader", { name: "Price" }))
    .toBeVisible()
  await expect
    .element(table.getByRole("row", { name: "555 1" }))
    .toHaveAttribute("aria-current", "true")
  await expect
    .element(table.getByRole("row", { name: "560 2" }))
    .not.toHaveAttribute("aria-current")
  /* The current row keeps its band without the pointer. */
  const band = (name: string) =>
    getComputedStyle(table.getByRole("row", { name }).element()).backgroundImage
  expect(band("560 2")).toBe("none")
  expect(band("555 1")).toContain("linear-gradient")
})

test("a price ends in the gil sign, a unit price is bold, and a quantity has its arrow", async () => {
  const screen = await renderXiv(
    <>
      <MarketBoardPrice>1,110</MarketBoardPrice>
      <MarketBoardPrice strong>555</MarketBoardPrice>
      <MarketBoardQuantity>2</MarketBoardQuantity>
    </>
  )
  const part = (text: string) => screen.getByText(text).element()
  for (const text of ["1,110", "555", "2"]) {
    const sign = part(text).querySelector("svg")
    expect(sign).toBeVisible()
    expect(sign!.ariaHidden).toBe("true")
  }
  const weight = (text: string) =>
    Number(getComputedStyle(part(text)).fontWeight)
  expect(weight("555")).toBeGreaterThan(weight("1,110"))
})

test.each([
  ["the item header", MarketBoardItemHeader],
  ["the results header", MarketBoardResultsHeader],
])("%s frames an icon, also 0, only when it has one", async (_, Header) => {
  const header = (icon: React.ReactNode) => (
    <Header icon={icon}>
      <span>Iron Ingot</span>
    </Header>
  )
  const screen = await renderXiv(header(0))
  const left = () =>
    screen.getByText("Iron Ingot").element().getBoundingClientRect().left
  await expect.element(screen.getByText("0")).toBeVisible()
  const beside = left()
  await screen.rerender(header(undefined))
  const alone = left()
  expect(alone).toBeLessThan(beside)
  for (const icon of [false, "", [null, ""]]) {
    await screen.rerender(header(icon))
    expect(left()).toBe(alone)
  }
})

test("a caption button answers clicks and keys, unless disabled", async () => {
  const onClick = vi.fn()
  const button = (disabled: boolean) => (
    <MarketBoardIconButton
      aria-label="History"
      disabled={disabled}
      onClick={() => onClick()}
    />
  )
  const screen = await renderXiv(button(true))
  const history = screen.getByRole("button", { name: "History" })
  await expect.element(history).toBeDisabled()
  await history.click({ force: true })
  expect(onClick).not.toHaveBeenCalled()
  await screen.rerender(button(false))
  await history.click()
  await userEvent.keyboard("{Enter}")
  expect(onClick).toHaveBeenCalledTimes(2)
})

test("the SEARCH box lights up while its field is typed in", async () => {
  const onChange = vi.fn()
  const screen = await renderXiv(
    <MarketBoardSearch data-testid="search">
      <MarketBoardSearchInput
        aria-label="Item name"
        onChange={(event) => onChange(event.target.value)}
      />
    </MarketBoardSearch>
  )
  const frame = () =>
    getComputedStyle(screen.getByTestId("search").element()).boxShadow
  const atRest = frame()
  const input = screen.getByRole("textbox", { name: "Item name" })
  await input.click()
  expect(frame()).not.toBe(atRest)
  await userEvent.keyboard("Ore")
  await expect.element(input).toHaveValue("Ore")
  expect(onChange.mock.calls).toEqual([["O"], ["Or"], ["Ore"]])
})

const categories = (
  props?: React.ComponentProps<typeof MarketBoardCategories>
) => (
  <MarketBoardCategories aria-label="Category" {...props}>
    <MarketBoardCategoryCard title="Armor">
      <MarketBoardCategory value="head" aria-label="Head" />
      <MarketBoardCategory value="body" aria-label="Body" disabled />
    </MarketBoardCategoryCard>
    <MarketBoardCategoryCard title="Items">
      <MarketBoardCategory value="food" aria-label="Food" tone="copper" />
    </MarketBoardCategoryCard>
  </MarketBoardCategories>
)

test("one category is chosen across all the cards, and pressing it again clears it", async () => {
  const onValueChange = vi.fn()
  const screen = await renderXiv(
    categories({
      defaultValue: ["head"],
      onValueChange: (value) => onValueChange(value),
    })
  )
  const head = screen.getByRole("button", { name: "Head" })
  const food = screen.getByRole("button", { name: "Food" })
  await expect.element(head).toHaveAttribute("aria-pressed", "true")
  await food.click()
  await expect.element(food).toHaveAttribute("aria-pressed", "true")
  await expect.element(head).toHaveAttribute("aria-pressed", "false")
  await food.click()
  await expect.element(food).toHaveAttribute("aria-pressed", "false")
  expect(onValueChange.mock.calls).toEqual([[["food"]], [[]]])
})

test("the arrow keys go from card to card and reach a disabled category, which stays unpressed", async () => {
  const onValueChange = vi.fn()
  const screen = await renderXiv(categories({ onValueChange }))
  const body = screen.getByRole("button", { name: "Body" })
  await userEvent.tab()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(body).toHaveFocus()
  await userEvent.keyboard(" ")
  await expect.element(body).toHaveAttribute("aria-pressed", "false")
  expect(onValueChange).not.toHaveBeenCalled()
  await userEvent.keyboard("{ArrowRight}")
  await expect
    .element(screen.getByRole("button", { name: "Food" }))
    .toHaveFocus()
})

/*
 * Each card is a group with a visible caption, "Armor" or "Items", but the two aren't connected, so a
 * screen reader announces a group without a name.
 */
test("known bug: a category card's group isn't named by its caption", async () => {
  const screen = await renderXiv(categories())
  await expect.element(screen.getByText("Armor")).toBeVisible()
  const cards = screen
    .getByRole("group", { name: "Category" })
    .getByRole("group")
  await expect.element(cards.nth(0)).not.toHaveAccessibleName()
  await expect.element(cards.nth(1)).not.toHaveAccessibleName()
})

test("a category keeps its metal under a style of its own, plain or from the state", async () => {
  const screen = await renderXiv(
    <>
      <MarketBoardCategory aria-label="Plain" style={{ opacity: 0.5 }} />
      <MarketBoardCategory
        aria-label="State"
        tone="blue"
        style={({ pressed }) => ({ opacity: pressed ? 1 : 0.5 })}
      />
    </>
  )
  const style = (name: string) =>
    getComputedStyle(screen.getByRole("button", { name }).element())
  expect(style("Plain").opacity).toBe("0.5")
  expect(style("Plain").backgroundImage).toContain("linear-gradient")
  expect(style("State").backgroundImage).not.toBe(
    style("Plain").backgroundImage
  )
  expect(style("State").opacity).toBe("0.5")
  await screen.getByRole("button", { name: "State" }).click()
  await expect.poll(() => style("State").opacity).toBe("1")
})

test("a category is gold unless told, and each of the four metals is its own", async () => {
  const tones = ["gold", "silver", "copper", "blue"] as const
  const screen = await renderXiv(
    <>
      <MarketBoardCategory aria-label="none" />
      {tones.map((tone) => (
        <MarketBoardCategory key={tone} aria-label={tone} tone={tone} />
      ))}
    </>
  )
  const metal = (name: string) =>
    getComputedStyle(screen.getByRole("button", { name }).element())
      .backgroundImage
  expect(new Set(tones.map(metal)).size).toBe(4)
  expect(metal("none")).toBe(metal("gold"))
})

test("a rare item's name is green, and a gem stands by it once the row is lit", async () => {
  const screen = await renderXiv(
    <>
      <p className="text-xiv-uncommon">Uncommon</p>
      <MarketBoardItemList aria-label="Results">
        <MarketBoardItem value="ingot">Iron Ingot</MarketBoardItem>
        <MarketBoardItem value="helm" rare icon={["", false]}>
          Bronze Helm
        </MarketBoardItem>
      </MarketBoardItemList>
    </>
  )
  const color = (text: string) =>
    getComputedStyle(screen.getByText(text).element()).color
  expect(color("Bronze Helm")).toBe(color("Uncommon"))
  expect(color("Iron Ingot")).not.toBe(color("Uncommon"))
  /* A blank icon leaves no frame before the name. */
  const left = (text: string) =>
    screen.getByText(text).element().getBoundingClientRect().left
  expect(left("Bronze Helm")).toBe(left("Iron Ingot"))

  /* The gem has no role: the option's text says it. */
  const helm = screen.getByRole("option", { name: /uncommon/ })
  const gem = helm.element().querySelector("[aria-hidden=true]")
  expect(gem).not.toBeVisible()
  await helm.click()
  await expect.element(helm).toHaveAttribute("aria-selected", "true")
  expect(gem).toBeVisible()
})

test("items are chosen by key or click, and a rare one says so", async () => {
  const onValueChange = vi.fn()
  const screen = await renderXiv(
    <MarketBoardItemList
      aria-label="Results"
      onValueChange={(value) => onValueChange(value)}
    >
      <MarketBoardItem value="ingot" icon={0}>
        Iron Ingot
      </MarketBoardItem>
      <MarketBoardItem value="ore" disabled>
        Iron Ore
      </MarketBoardItem>
      <MarketBoardItem value="helm" icon="" rare>
        {({ selected }) => (selected ? "Bronze Helm, chosen" : "Bronze Helm")}
      </MarketBoardItem>
    </MarketBoardItemList>
  )
  const list = screen.getByRole("listbox", { name: "Results" })
  const options = list.getByRole("option")
  await expect.element(options.nth(0)).toHaveTextContent("0Iron Ingot")
  await expect
    .element(options.nth(2))
    .toHaveTextContent("Bronze Helm, uncommon")
  await userEvent.tab()
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(options.nth(2)).toHaveFocus()
  await expect
    .element(options.nth(2))
    .toHaveTextContent("Bronze Helm, chosen, uncommon")
  await options.nth(0).click()
  await expect.element(options.nth(0)).toHaveAttribute("aria-selected", "true")
  expect(onValueChange.mock.calls).toEqual([["helm"], ["ingot"]])
})

test("className, plain or from the state, and other props reach every part", async () => {
  const part = (name: string) => ({ "data-testid": name, className: name })
  const screen = await renderXiv(
    <MarketBoard title="Item Search" {...part("window")}>
      <MarketBoardContent {...part("content")}>
        <MarketBoardSidebar {...part("sidebar")}>
          <MarketBoardHeading {...part("heading")}>Search</MarketBoardHeading>
          <MarketBoardSearch {...part("search")}>
            <MarketBoardSearchInput aria-label="Name" {...part("input")} />
          </MarketBoardSearch>
          <MarketBoardCategories {...part("categories")}>
            <MarketBoardCategoryCard title="Armor" {...part("card")}>
              <MarketBoardCategory aria-label="Head" {...part("category")} />
            </MarketBoardCategoryCard>
          </MarketBoardCategories>
        </MarketBoardSidebar>
        <MarketBoardItemHeader {...part("item-header")} />
        <MarketBoardResultsHeader {...part("results-header")} />
        <MarketBoardItemList aria-label="Results" {...part("list")}>
          <MarketBoardItem
            value="ingot"
            data-testid="item"
            className={({ selected }) => (selected ? "chosen" : "item")}
          >
            Iron Ingot
          </MarketBoardItem>
        </MarketBoardItemList>
        <MarketBoardEmpty {...part("empty")} />
        <MarketBoardTable {...part("table")}>
          <MarketBoardTableCaption {...part("caption")} />
          <MarketBoardTableHeader {...part("header")}>
            <MarketBoardTableRow>
              <MarketBoardTableHead {...part("head")}>
                Price
              </MarketBoardTableHead>
            </MarketBoardTableRow>
          </MarketBoardTableHeader>
          <MarketBoardTableBody {...part("body")}>
            <MarketBoardTableRow {...part("row")}>
              <MarketBoardTableCell {...part("cell")}>
                <MarketBoardPrice {...part("price")} />
                <MarketBoardQuantity {...part("quantity")} />
              </MarketBoardTableCell>
            </MarketBoardTableRow>
          </MarketBoardTableBody>
        </MarketBoardTable>
      </MarketBoardContent>
      <MarketBoardFooter {...part("footer")}>
        <MarketBoardGil {...part("gil")} />
        <MarketBoardIconButton aria-label="History" {...part("button")} />
        <MarketBoardHits {...part("hits")} />
      </MarketBoardFooter>
    </MarketBoard>
  )
  for (const name of [
    "window",
    "content",
    "sidebar",
    "heading",
    "search",
    "input",
    "categories",
    "card",
    "category",
    "item-header",
    "results-header",
    "list",
    "item",
    "empty",
    "table",
    "caption",
    "header",
    "head",
    "body",
    "row",
    "cell",
    "price",
    "quantity",
    "footer",
    "gil",
    "button",
    "hits",
  ])
    await expect.element(screen.getByTestId(name)).toHaveClass(name)
  await expect
    .element(screen.getByRole("heading", { name: "Search", exact: true }))
    .toBeVisible()
})
