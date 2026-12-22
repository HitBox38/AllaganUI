import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"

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
  const { container } = await renderXiv(
    <DutyFinderProfile
      level={100}
      itemLevel={0}
      job="Dark Knight"
      jobIcon={<i>DRK</i>}
      role="Tank"
    />
  )
  expect(
    [...container.firstElementChild!.children].map((part) => part.textContent)
  ).toEqual(["Level 100", "Item Level 0", "DRKDark Knight", "Role:Tank"])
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
  expect(category("Raids").element().textContent, "no badge").toBe("R")
  expect(category("Raids").element().childElementCount).toBe(1)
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
  await expect.element(mentor).toHaveAttribute("data-locked")
  expect(mentor.element().querySelector("svg")).not.toBeNull()
  await expect.element(duty("Trials")).toHaveAttribute("aria-disabled", "true")
  await expect.element(duty("Trials")).not.toHaveAttribute("data-locked")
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
    </DutyFinderList>
  )
  await expect
    .element(page.getByRole("option"))
    .toHaveTextContent(`ExpertLv. 100${count}`)
  const box = page.getByText(String(count), { exact: true }).element()
  expect(box.hasAttribute("data-zero")).toBe(none)
})

test("a duty without level or count shows neither, and keeps its bonus and its band", async () => {
  await renderXiv(
    <DutyFinderList aria-label="Duties">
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
  await expect.element(expert).toHaveAttribute("data-current")
  await expert.click()
  await expect.element(expert).toHaveTextContent("Expert!")
})

test.each([
  ["tank", "Tank"],
  ["healer", "Healer"],
  ["dps", "DPS"],
] as const)("the %s bonus is an image named %s in need", async (role, name) => {
  await renderXiv(<DutyFinderRoleBonus role={role} />)
  await expect
    .element(page.getByRole("img"))
    .toHaveAccessibleName(`Adventurer in Need (${name})`)
})

test("the selection is a group named by its label, or by a fuller name that replaces it", async () => {
  const picks = (label?: string) => (
    <DutyFinderSelection label="1/5 Selected" aria-label={label}>
      Expert
    </DutyFinderSelection>
  )
  const { rerender } = await renderXiv(picks())
  const group = page.getByRole("group")
  await expect.element(group).toHaveAccessibleName("1/5 Selected")
  await rerender(picks("Duties selected, 1 of 5"))
  await expect.element(group).toHaveAccessibleName("Duties selected, 1 of 5")
  await expect
    .element(page.getByText("1/5 Selected"))
    .toHaveAttribute("aria-hidden", "true")
})

test("the settings bar lights the languages you search in, E unless told", async () => {
  const lit = (container: HTMLElement) =>
    [...container.querySelectorAll("[data-active]")].map(
      (letter) => letter.textContent
    )
  const { container, rerender } = await renderXiv(<DutyFinderSettings />)
  expect(container.textContent).toBe("LanguageJEDF")
  expect(lit(container)).toEqual(["E"])
  await rerender(
    <DutyFinderSettings languages={["J", "E", "K"]} active={["K", "J"]} />
  )
  expect(container.textContent).toBe("LanguageJEK")
  expect(lit(container)).toEqual(["J", "K"])
})

test("the round buttons and the stat keep what you give them", async () => {
  const onClick = vi.fn()
  const { container } = await renderXiv(
    <>
      <DutyFinderIconButton aria-label="Refresh" onClick={() => onClick()} />
      <DutyFinderIconButton
        aria-label="Help"
        disabled
        onClick={() => onClick()}
      />
      <DutyFinderStat label="Other Parties Recruiting">{0}</DutyFinderStat>
    </>
  )
  await page.getByRole("button", { name: "Refresh" }).click()
  await page.getByRole("button", { name: "Help" }).click({ force: true })
  expect(onClick).toHaveBeenCalledTimes(1)
  expect(container).toHaveTextContent("Other Parties Recruiting0")
})

test.each([
  [0, 0],
  [1, 1],
  [2.9, 2],
  [3, 3],
  [7, 3],
  [-1, 0],
  [NaN, 0],
])("a difficulty of %d shows %d stars", async (stars, count) => {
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
      <DutyFinderDetailHeader level={level} emblem={amount}>
        Expert
      </DutyFinderDetailHeader>
      <DutyFinderDetailHeading icon={amount}>Reward</DutyFinderDetailHeading>
      <DutyFinderRewardItem icon={<i title="gil" />}>
        {amount}
      </DutyFinderRewardItem>
    </DutyFinderDetail>
  )
  const { rerender } = await renderXiv(card(100, 0))
  const details = page.getByRole("region", { name: "Details" })
  await expect.element(details).toHaveTextContent("0Lv. 100Expert0Reward0")
  await expect
    .element(page.getByRole("heading", { name: "Expert", level: 3 }))
    .toBeVisible()
  await rerender(card("", ""))
  expect(details.element().textContent).toBe("ExpertReward")
  await expect.element(page.getByTitle("gil")).toBeInTheDocument()
  await page.getByRole("button", { name: "Close" }).click()
  expect(onClose).toHaveBeenCalledTimes(1)
})
