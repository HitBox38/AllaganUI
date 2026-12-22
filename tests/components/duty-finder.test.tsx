import { expect, test, vi } from "vitest"
import { page, userEvent, type Locator } from "vitest/browser"

import {
  DutyFinder,
  DutyFinderCategory,
  DutyFinderCategoryList,
  DutyFinderDetail,
  DutyFinderDetailBanner,
  DutyFinderDetailClose,
  DutyFinderDetailHeader,
  DutyFinderDetailHeading,
  DutyFinderDuty,
  DutyFinderEmpty,
  DutyFinderGroup,
  DutyFinderGroupLabel,
  DutyFinderIconButton,
  DutyFinderList,
  DutyFinderPanel,
  DutyFinderProfile,
  DutyFinderRewardItem,
  DutyFinderRoleBonus,
  DutyFinderSelection,
  DutyFinderSettings,
  DutyFinderStat,
  DutyFinderTab,
  DutyFinderTabs,
  DutyFinderTabsList,
} from "@/registry/allagan/ui/duty-finder"
import { renderXiv } from "@/tests/support/render"

const box = (part: Locator) => part.element().getBoundingClientRect()
const duty = (name: string | RegExp) => page.getByRole("option", { name })
const chosen = () =>
  page
    .getByRole("option", { selected: true })
    .elements()
    .map((element) => element.textContent)

test("the window is titled Duty Finder and has a cross only when it can close", async () => {
  const onClose = vi.fn()
  const { rerender } = await renderXiv(<DutyFinder onClose={onClose} />)
  await expect
    .element(page.getByRole("heading", { name: "Duty Finder" }))
    .toBeVisible()
  await page.getByRole("button", { name: "Close" }).click()
  expect(onClose).toHaveBeenCalledTimes(1)
  await rerender(<DutyFinder title="Raid Finder" />)
  await expect
    .element(page.getByRole("heading", { name: "Raid Finder" }))
    .toBeVisible()
  await expect.element(page.getByRole("button")).not.toBeInTheDocument()
})

test("the profile reads level, item level, job and role", async () => {
  const profile = (icon: React.ReactNode) => (
    <DutyFinderProfile
      level={100}
      itemLevel={0}
      job="Dark Knight"
      jobIcon={icon}
      role="Tank"
      roleIcon={<i title="Shield" />}
    />
  )
  const { rerender } = await renderXiv(profile("DRK"))
  for (const text of ["Level 100", "Item Level 0", "Dark Knight", "Tank"])
    await expect.element(page.getByText(text, { exact: true })).toBeVisible()
  await expect.element(page.getByText("DRK")).toBeVisible()
  await expect.element(page.getByText(/^Role:/)).toBeVisible()
  await expect.element(page.getByTitle("Shield")).toBeInTheDocument()

  const left = () => box(page.getByText("Dark Knight")).left
  const besideIcon = left()
  await rerender(profile(""))
  expect(left(), "no empty frame").toBeLessThan(besideIcon)
})

function Categories() {
  return (
    <DutyFinderTabs defaultValue="regular">
      <DutyFinderTabsList aria-label="Duty type">
        <DutyFinderTab value="regular">Regular Duty</DutyFinderTab>
        <DutyFinderTab value="high-end">High-end Duty</DutyFinderTab>
      </DutyFinderTabsList>
      <DutyFinderPanel value="regular">
        <DutyFinderTabs defaultValue="trials">
          <DutyFinderCategoryList aria-label="Category">
            <DutyFinderCategory value="trials" aria-label="Trials" badge={0}>
              {({ selected }) => (selected ? "open " : "shut ")}
            </DutyFinderCategory>
            <DutyFinderCategory value="raids" aria-label="Raids" badge="">
              R
            </DutyFinderCategory>
          </DutyFinderCategoryList>
          <DutyFinderPanel value="trials">Garuda</DutyFinderPanel>
          <DutyFinderPanel value="raids">Alexander</DutyFinderPanel>
        </DutyFinderTabs>
      </DutyFinderPanel>
      <DutyFinderPanel value="high-end">
        <DutyFinderEmpty>No duties available.</DutyFinderEmpty>
      </DutyFinderPanel>
    </DutyFinderTabs>
  )
}

test("the duty type and category tabs switch pages by click and arrow key", async () => {
  await renderXiv(<Categories />)
  const category = (name: string) => page.getByRole("tab", { name })
  await expect
    .element(page.getByRole("tabpanel", { name: "Trials" }))
    .toHaveTextContent("Garuda")
  await expect.element(category("Trials")).toHaveTextContent("open 0")
  await expect.element(category("Raids")).toHaveTextContent("R")
  await category("Trials").click()
  await userEvent.keyboard("{ArrowRight}")
  await expect
    .element(page.getByRole("tabpanel", { name: "Raids" }))
    .toHaveTextContent("Alexander")
  await expect.element(category("Trials")).toHaveTextContent("shut 0")
  await page.getByRole("tab", { name: "High-end Duty" }).click()
  await expect
    .element(page.getByRole("tabpanel"))
    .toHaveTextContent("No duties available.")
  await userEvent.tab()
  await expect.element(page.getByRole("tabpanel")).toHaveFocus()
})

type ListProps = Partial<React.ComponentProps<typeof DutyFinderList>>

function Roulettes(props: ListProps) {
  return (
    <DutyFinderList aria-label="Duties" {...props}>
      <DutyFinderGroup>
        <DutyFinderGroupLabel>Duty Roulette</DutyFinderGroupLabel>
        <DutyFinderDuty value="expert">Expert</DutyFinderDuty>
        <DutyFinderDuty value="leveling">Leveling</DutyFinderDuty>
        <DutyFinderDuty value="mentor" locked>
          Mentor
        </DutyFinderDuty>
        <DutyFinderDuty value="trials" disabled>
          Trials
        </DutyFinderDuty>
      </DutyFinderGroup>
      <DutyFinderGroup>
        <DutyFinderGroupLabel>
          {() => "Daily Challenge: Frontline"}
        </DutyFinderGroupLabel>
        <DutyFinderDuty value="frontline">Frontline</DutyFinderDuty>
      </DutyFinderGroup>
    </DutyFinderList>
  )
}

test("clicks pick several duties across the groups and put them back", async () => {
  const onValueChange = vi.fn()
  await renderXiv(<Roulettes onValueChange={(value) => onValueChange(value)} />)
  await expect
    .element(page.getByRole("listbox", { name: "Duties" }))
    .toHaveAttribute("aria-multiselectable", "true")
  await expect
    .element(
      page
        .getByRole("group", { name: "Daily Challenge: Frontline" })
        .getByRole("option")
    )
    .toHaveTextContent("Frontline")
  await duty("Expert").click()
  await duty("Frontline").click()
  await duty("Expert").click()
  await expect.poll(chosen).toEqual(["Frontline"])
  expect(onValueChange.mock.calls).toEqual([
    [["expert"]],
    [["expert", "frontline"]],
    [["frontline"]],
  ])
})

test("arrow keys move past the duties you can't pick, Space picks", async () => {
  await renderXiv(<Roulettes />)
  await userEvent.tab()
  await expect.element(duty("Expert")).toHaveFocus()
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(duty("Leveling")).toHaveFocus()
  expect(chosen()).toEqual([])
  await userEvent.keyboard(" {ArrowDown}")
  await expect.element(duty("Frontline")).toHaveFocus()
  await userEvent.keyboard(" ")
  await expect.poll(chosen).toEqual(["Leveling", "Frontline"])
})

test("a locked duty says so and shows a padlock, and like a greyed one can't be picked", async () => {
  const onValueChange = vi.fn()
  await renderXiv(<Roulettes onValueChange={onValueChange} />)
  const mentor = duty(/^Mentor ?, locked$/)
  await expect.element(mentor).toHaveAttribute("aria-disabled", "true")
  expect(mentor.element().querySelector("svg")).not.toBeNull()
  await expect.element(duty("Trials")).toHaveAttribute("aria-disabled", "true")
  expect(duty("Trials").element().querySelector("svg")).toBeNull()
  await mentor.click({ force: true })
  await duty("Trials").click({ force: true })
  expect(chosen()).toEqual([])
  expect(onValueChange).not.toHaveBeenCalled()
})

test("a controlled list follows its value, so a page can stop at five", async () => {
  const onValueChange = vi.fn()
  await renderXiv(
    <Roulettes
      value={["expert"]}
      onValueChange={(value) => onValueChange(value)}
    />
  )
  await duty("Leveling").click()
  expect(onValueChange.mock.calls).toEqual([[["expert", "leveling"]]])
  expect(chosen()).toEqual(["Expert"])
})

test.each([
  [1, false],
  ["12", false],
  [0, true],
  ["0", true],
  ["-", true],
])("a party count of %j is dimmed as none: %s", async (count, none) => {
  await renderXiv(
    <DutyFinderList aria-label="Duties">
      <DutyFinderDuty value="expert" level={100} count={count}>
        Expert
      </DutyFinderDuty>
      <DutyFinderDuty value="leveling" count={8}>
        Leveling
      </DutyFinderDuty>
    </DutyFinderList>
  )
  await expect.element(duty(/^Expert/).getByText("Lv. 100")).toBeVisible()
  const ink = (text: string) =>
    getComputedStyle(page.getByText(text, { exact: true }).element()).color
  expect(ink(String(count)) !== ink("8")).toBe(none)
})

test("a duty without level or count shows neither, and keeps its bonus and its band", async () => {
  await renderXiv(
    <DutyFinderList aria-label="Duties">
      <DutyFinderDuty
        value="leveling"
        count={1}
        bonus={<DutyFinderRoleBonus role="healer" />}
      >
        Leveling
      </DutyFinderDuty>
      <DutyFinderDuty
        value="expert"
        level=""
        count={null}
        current
        bonus={<DutyFinderRoleBonus role="tank" />}
      >
        {({ selected }) => (selected ? "Expert!" : "Expert")}
      </DutyFinderDuty>
    </DutyFinderList>
  )
  const expert = duty(/Adventurer in Need \(Tank\)$/)
  await expect.element(expert).toHaveTextContent("Expert")
  /* The current duty keeps the band another gets under the pointer. */
  await expect.element(expert).not.toHaveStyle({ backgroundImage: "none" })
  await expect
    .element(duty(/Leveling/))
    .toHaveStyle({ backgroundImage: "none" })
  /* With no count there is no empty box: the bonus moves up to the edge. */
  const right = (role: string) =>
    page
      .getByRole("img", { name: `Adventurer in Need (${role})` })
      .element()
      .getBoundingClientRect().right
  expect(right("Tank")).toBeGreaterThan(right("Healer"))
  await expert.click()
  await expect.element(expert).toHaveTextContent("Expert!")
})

/* A point only this role's mark reaches: the shield's shoulder, the cross's arm, the arrow's tail. */
const MARKS = { shield: [4.5, 4.5], cross: [13.5, 8], arrow: [3.3, 12.7] }

test.each([
  ["tank", "Tank", "blue", "shield"],
  ["healer", "Healer", "green", "cross"],
  ["dps", "DPS", "red", "arrow"],
] as const)(
  "the %s bonus is an image named %s in need, a %s tile with a %s",
  async (role, name, color, mark) => {
    await renderXiv(<DutyFinderRoleBonus role={role} />)
    const image = page.getByRole("img")
    await expect
      .element(image)
      .toHaveAccessibleName(`Adventurer in Need (${name})`)

    const { backgroundImage } = getComputedStyle(image.element())
    const [red, green, blue] = backgroundImage.match(/\d+/g)!.map(Number)
    const tones = { red, green, blue }
    expect(tones[color]).toBe(Math.max(red, green, blue))

    const paths = [
      ...image.element().querySelector("svg")!.querySelectorAll("path"),
    ]
    const drawn = Object.entries(MARKS).filter(([, [x, y]]) => {
      const point = new DOMPoint(x, y)
      return paths.some((path) =>
        path.getAttribute("fill") === "none"
          ? path.isPointInStroke(point)
          : path.isPointInFill(point)
      )
    })
    expect(drawn.map(([shape]) => shape)).toEqual([mark])
  }
)

test("the selection is a group named by its label, or by a fuller name that replaces it", async () => {
  const picks = (label?: string) => (
    <DutyFinderSelection label="1/5 Selected" aria-label={label}>
      Expert
    </DutyFinderSelection>
  )
  const { rerender } = await renderXiv(picks())
  const group = page.getByRole("group")
  await expect.element(group).toHaveAccessibleName("1/5 Selected")
  await expect
    .element(page.getByText("1/5 Selected"))
    .not.toHaveAttribute("aria-hidden")
  await rerender(picks("Duties selected, 1 of 5"))
  await expect.element(group).toHaveAccessibleName("Duties selected, 1 of 5")
  await expect
    .element(page.getByText("1/5 Selected"))
    .toHaveAttribute("aria-hidden", "true")
})

test("the settings bar lights the languages you search in, E unless told", async () => {
  const color = (text: string) =>
    getComputedStyle(page.getByText(text, { exact: true }).element()).color
  /* A lit letter is as bright as the word before it. */
  const lit = (...letters: string[]) =>
    letters.filter((letter) => color(letter) === color("Language"))
  const { rerender } = await renderXiv(
    <DutyFinderSettings>
      <b>Settings</b>
    </DutyFinderSettings>
  )
  expect(lit("J", "E", "D", "F")).toEqual(["E"])
  await expect.element(page.getByText("Settings")).toBeVisible()
  await rerender(
    <DutyFinderSettings languages={["J", "E", "K"]} active={["K", "J"]} />
  )
  expect(lit("J", "E", "K")).toEqual(["J", "K"])
  await expect
    .element(page.getByText("D", { exact: true }))
    .not.toBeInTheDocument()
})

test("the round buttons and the stat keep what you give them", async () => {
  const onClick = vi.fn()
  await renderXiv(
    <>
      <DutyFinderIconButton
        aria-label="Refresh"
        className="mine"
        onClick={() => onClick()}
      />
      <DutyFinderIconButton
        aria-label="Help"
        className={({ disabled }) => (disabled ? "is-off" : "is-on")}
        disabled
        onClick={() => onClick()}
      />
      <DutyFinderStat label="Other Parties Recruiting">{0}</DutyFinderStat>
    </>
  )
  const refresh = page.getByRole("button", { name: "Refresh" })
  const help = page.getByRole("button", { name: "Help" })
  await refresh.click()
  await help.click({ force: true })
  await expect.element(refresh).toHaveClass("mine")
  await expect.element(help).toHaveClass("is-off")
  expect(onClick).toHaveBeenCalledTimes(1)
  await expect.element(page.getByText("Other Parties Recruiting")).toBeVisible()
  await expect.element(page.getByText("0", { exact: true })).toBeVisible()
})

test.each([
  [undefined, 0],
  [0, 0],
  [1, 1],
  [2.9, 2],
  [3, 3],
  [7, 3],
  [-1, 0],
  [NaN, 0],
])("a difficulty of %s shows %d stars", async (stars, count) => {
  const { container } = await renderXiv(
    <DutyFinderDetailBanner stars={stars}>Banner</DutyFinderDetailBanner>
  )
  expect(container).toHaveTextContent("Banner")
  expect(container.querySelectorAll("svg")).toHaveLength(count)
  expect(
    page
      .getByRole("img")
      .elements()
      .map((image) => image.getAttribute("aria-label"))
  ).toEqual(count ? [count === 1 ? "1 star" : `${count} stars`] : [])
})

test("the detail card names the duty and leaves out what it lacks", async () => {
  const onClose = vi.fn()
  const card = (level?: React.ReactNode, amount?: React.ReactNode) => (
    <DutyFinderDetail aria-label="Details">
      <DutyFinderDetailClose onClick={() => onClose()} />
      <DutyFinderDetailHeader
        title="Header"
        level={level}
        emblem={amount === "" ? "" : <i title="Emblem" />}
      >
        Expert
      </DutyFinderDetailHeader>
      <DutyFinderDetailHeading icon={amount === "" ? "" : <i title="Bag" />}>
        <span>Reward</span>
      </DutyFinderDetailHeading>
      <DutyFinderRewardItem title="Amount" icon={<i title="Gil" />}>
        {amount}
      </DutyFinderRewardItem>
    </DutyFinderDetail>
  )
  const { rerender } = await renderXiv(card(100, 0))
  const details = page.getByRole("region", { name: "Details" })
  await expect.element(details.getByText("Lv. 100")).toBeVisible()
  await expect.element(details.getByText("0", { exact: true })).toBeVisible()
  await expect.element(details.getByTitle("Emblem")).toBeInTheDocument()
  await expect.element(details.getByTitle("Bag")).toBeInTheDocument()
  await expect
    .element(page.getByRole("heading", { name: "Expert", level: 3 }))
    .toBeVisible()
  /* The emblem's ring, the icon's disc and the box of the amount go with them. */
  const ring = () => details.getByTitle("Header").element().querySelector("svg")
  const reward = () => box(details.getByText("Reward")).left
  const amountWidth = () => box(details.getByTitle("Amount")).width
  const before = { reward: reward(), amount: amountWidth() }
  expect(ring()).not.toBeNull()
  await rerender(card("", ""))
  await expect.element(details.getByText(/Lv\./)).not.toBeInTheDocument()
  expect(ring()).toBeNull()
  expect(reward()).toBeLessThan(before.reward)
  expect(amountWidth()).toBeLessThan(before.amount)
  await expect.element(details.getByTitle("Gil")).toBeInTheDocument()
  await page.getByRole("button", { name: "Close" }).click()
  expect(onClose).toHaveBeenCalledTimes(1)
})
