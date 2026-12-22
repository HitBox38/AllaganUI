import { ShieldIcon } from "lucide-react"
import { expect, test } from "vitest"

import {
  StatusEffect,
  StatusEffectIcon,
  StatusEffects,
  StatusEffectStacks,
  StatusEffectTimer,
} from "@/registry/allagan/ui/status-effects"
import { renderXiv } from "@/tests/support/render"

test("effects are a named list, each with its stacks and time left", async () => {
  const screen = await renderXiv(
    <StatusEffects aria-label="Status effects">
      <StatusEffect kind="debuff" aria-label="Poison">
        <StatusEffectIcon icon={<ShieldIcon />}>
          <StatusEffectStacks>3</StatusEffectStacks>
        </StatusEffectIcon>
        <StatusEffectTimer>2m</StatusEffectTimer>
      </StatusEffect>
      <StatusEffect aria-label="Iron Will">
        <StatusEffectIcon icon={<ShieldIcon />} />
      </StatusEffect>
    </StatusEffects>
  )
  const list = screen.getByRole("list", { name: "Status effects" })
  await expect.element(list.getByRole("listitem")).toHaveLength(2)
  const poison = list.getByRole("listitem", { name: "Poison" })
  await expect.element(poison.getByText("3")).toBeVisible()
  await expect.element(poison.getByText("2m")).toBeVisible()
})

test("an effect Esuna can remove lights its bar and says so", async () => {
  const screen = await renderXiv(
    <StatusEffects>
      <StatusEffect aria-label="Silence" dispellable />
      <StatusEffect aria-label="Bind" />
    </StatusEffects>
  )
  const effect = (name: string) => screen.getByRole("listitem", { name })
  const bar = (name: string) =>
    getComputedStyle(
      effect(name).element().querySelector("[data-slot=status-effect-dispel]")!
    ).opacity
  await expect
    .element(effect("Silence"))
    .toHaveAccessibleDescription("Dispellable")
  await expect.element(effect("Bind")).toHaveAccessibleDescription("")
  expect([bar("Silence"), bar("Bind")]).toEqual(["1", "0"])
})

test("your own description comes before the dispellable one, in your own words", async () => {
  const effect = (dispellable: boolean) => (
    <>
      <p id="tip">Unable to cast spells.</p>
      <StatusEffects>
        <StatusEffect
          aria-describedby="tip"
          dispellable={dispellable}
          dispellableLabel="Esuna removes it."
        />
      </StatusEffects>
    </>
  )
  const screen = await renderXiv(effect(true))
  const item = screen.getByRole("listitem")
  await expect
    .element(item)
    .toHaveAccessibleDescription("Unable to cast spells. Esuna removes it.")
  await screen.rerender(effect(false))
  await expect
    .element(item)
    .toHaveAccessibleDescription("Unable to cast spells.")
})

test("an effect about to wear off has a white edge, steady where motion is reduced", async () => {
  const effect = (expiring?: boolean) => (
    <StatusEffects>
      <StatusEffect expiring={expiring}>
        <StatusEffectIcon />
      </StatusEffect>
    </StatusEffects>
  )
  const screen = await renderXiv(effect())
  const edge = () =>
    getComputedStyle(screen.container.querySelector("li svg")!).opacity
  expect(edge()).toBe("0")
  await screen.rerender(effect(true))
  expect(edge()).toBe("1")
})

test("an icon takes its effect's shape: a buff unless told, a debuff on red whatever its tone", async () => {
  const icon = <StatusEffectIcon tone="tank" />
  const screen = await renderXiv(
    <StatusEffects>
      <StatusEffect aria-label="Buff">{icon}</StatusEffect>
      <StatusEffect aria-label="Debuff" kind="debuff">
        {icon}
      </StatusEffect>
    </StatusEffects>
  )
  const drawn = (name: string) => {
    const item = screen.getByRole("listitem", { name, exact: true }).element()
    const shield = item.querySelector("[data-slot=status-effect-icon]")!
    const tile = item.querySelector("[data-slot=icon-tile]")!
    const edge = item.querySelector("polygon")!
    return {
      shape: getComputedStyle(shield).clipPath,
      art: getComputedStyle(tile).backgroundImage,
      edge: edge.getAttribute("points")!,
    }
  }
  /* A buff's shield peaks in the middle of its top edge, a debuff's at its foot. */
  expect(drawn("Buff").shape).toContain("50% 0")
  expect(drawn("Debuff").shape).toContain("50% 100%")
  /* The edge that flashes follows the same outline. */
  const corners = (points: string) => points.match(/[\d.]+/g)
  for (const { shape, edge } of [drawn("Buff"), drawn("Debuff")])
    expect(corners(edge)).toEqual(corners(shape))
  const red = "rgb(182, 85, 85)"
  expect(drawn("Debuff").art).toContain(red)
  expect(drawn("Buff").art).not.toContain(red)
})

test("the art can be an icon element, an icon component, your own, or both together", async () => {
  const screen = await renderXiv(
    <StatusEffects>
      <StatusEffect aria-label="Element">
        <StatusEffectIcon icon={<ShieldIcon />} />
      </StatusEffect>
      <StatusEffect aria-label="Component">
        <StatusEffectIcon icon={ShieldIcon} tone="steel" />
      </StatusEffect>
      <StatusEffect aria-label="Own">
        <StatusEffectIcon>VI</StatusEffectIcon>
      </StatusEffect>
      <StatusEffect aria-label="Both">
        <StatusEffectIcon icon={ShieldIcon}>VI</StatusEffectIcon>
      </StatusEffect>
    </StatusEffects>
  )
  const art = (name: string) => {
    const item = screen.getByRole("listitem", { name }).element()
    return [item.querySelectorAll(".lucide-shield").length, item.textContent]
  }
  /* An icon without a tone is steel. */
  const tile = (name: string) =>
    getComputedStyle(
      screen
        .getByRole("listitem", { name })
        .element()
        .querySelector("[data-slot=icon-tile]")!
    ).backgroundImage
  expect(tile("Element")).toBe(tile("Component"))
  expect(art("Element")).toEqual([1, ""])
  expect(art("Component")).toEqual([1, ""])
  expect(art("Own")).toEqual([0, "VI"])
  expect(art("Both")).toEqual([1, "VI"])
})
