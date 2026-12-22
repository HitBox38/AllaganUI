import assert from "node:assert/strict"
import { chromium } from "playwright"

/*
 * Known bug: a component's install doesn't bring the theme's standard tokens.
 *
 * `shadcn add` overwrites a CSS variable the app already has only when a theme,
 * style, font or base item is named in the command. A theme that arrives as a
 * dependency only adds what is missing, so the values `shadcn init` wrote stay:
 * dark text is stock white, not the game's cream, and a named theme shows the
 * stock value of any token it doesn't set itself. Naming the theme, as the
 * README does (`shadcn add @allagan/theme-allagan`), replaces them.
 *
 * Once that is fixed, empty this list: these tokens differ and no others do.
 */
const STOCK_TOKENS = [
  "--background",
  "--foreground",
  "--card",
  "--card-foreground",
  "--popover",
  "--popover-foreground",
  "--primary",
  "--primary-foreground",
  "--secondary",
  "--secondary-foreground",
  "--muted",
  "--muted-foreground",
  "--accent",
  "--accent-foreground",
  "--destructive",
  "--border",
  "--input",
  "--ring",
  "--chart-1",
  "--chart-2",
  "--chart-3",
  "--chart-4",
  "--chart-5",
  "--radius",
  "--sidebar",
  "--sidebar-foreground",
  "--sidebar-primary",
  "--sidebar-primary-foreground",
  "--sidebar-accent",
  "--sidebar-accent-foreground",
  "--sidebar-border",
  "--sidebar-ring",
]

/** Puts a page in a theme. A named one goes on the same element as .dark, where only its place in the CSS wins. */
function setTheme(theme) {
  const { classList, dataset } = document.documentElement
  classList.remove("light")
  classList.toggle("dark", theme !== "light")
  if (theme === "light" || theme === "dark") delete dataset.xivTheme
  else dataset.xivTheme = theme
}

/**
 * Every token's value on <html>, read back through a property that takes it:
 * the build rewrites #ffffff as #fff and 0.5 as .5.
 */
function readTokens(tokens) {
  const properties = [
    "color",
    "line-height",
    "border-top-left-radius",
    "box-shadow",
    "filter",
  ]
  const style = getComputedStyle(document.documentElement)
  const probe = document.body.appendChild(document.createElement("i"))
  const values = tokens.map((token) => {
    const value = style.getPropertyValue(token).trim()
    const property = properties.find((name) => CSS.supports(name, value))
    if (!property) return [token, value]
    probe.style = `transition: none; font-size: 100px; ${property}: ${value}`
    return [token, getComputedStyle(probe).getPropertyValue(property)]
  })
  probe.remove()
  return Object.fromEntries(values)
}

/** Each token as the pixel it paints, since the build also rewrites oklch() as lab(). Not a color: as written, but .5 is 0.5. */
function paintTokens(tokens) {
  const style = getComputedStyle(document.documentElement)
  const canvas = new OffscreenCanvas(1, 1).getContext("2d")
  return tokens.map((token) => {
    const value = style.getPropertyValue(token).trim()
    if (!CSS.supports("color", value)) return value.replace(/^\./, "0.")
    canvas.clearRect(0, 0, 1, 1)
    canvas.fillStyle = value
    canvas.fillRect(0, 0, 1, 1)
    return [...canvas.getImageData(0, 0, 1, 1).data]
  })
}

const css = (locator, ...properties) =>
  locator.evaluate(
    (element, names) =>
      Object.fromEntries(
        names.map((name) => [
          name,
          getComputedStyle(element).getPropertyValue(name),
        ])
      ),
    properties
  )

export async function checkInBrowser(url, { theme, stock, fonts, count }) {
  const browser = await chromium.launch()
  try {
    const context = await browser.newContext({ reducedMotion: "reduce" })
    const page = await context.newPage()
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text())
    })
    await page.goto(url, { waitUntil: "networkidle" })
    const popup = page.getByRole("dialog")
    await popup.waitFor()
    assert.equal(
      await page.locator("main").getAttribute("data-modules"),
      String(count),
      "not every component loaded"
    )

    // The same tokens from allagan.css itself, to compare with.
    const source = await context.newPage()
    await source.setContent(`<style>${theme.css}</style>`)
    // And from the app before the install: a token that wasn't replaced has to be untouched.
    const before = await context.newPage()
    await before.setContent(`<style>${stock.css}</style>`)

    const named = Object.keys(theme.blocks)
      .map((selector) => /data-xiv-theme="(.+)"/.exec(selector)?.[1])
      .filter(Boolean)
    assert.equal(named.length, 6)
    const window = page.locator('[data-slot="window"]')
    const button = page.getByRole("button", { name: "Confirm" })
    for (const name of ["light", "dark", ...named]) {
      await page.evaluate(setTheme, name)
      await source.evaluate(setTheme, name)
      const actual = await page.evaluate(readTokens, theme.tokens)
      const expected = await source.evaluate(readTokens, theme.tokens)
      await before.evaluate(setTheme, name)
      const different = theme.tokens.filter(
        (token) => actual[token] !== expected[token]
      )
      assert.deepEqual(
        different,
        STOCK_TOKENS.filter(
          (token) => !theme.blocks[`[data-xiv-theme="${name}"]`]?.has(token)
        ),
        `${name}: the installed tokens that differ from allagan.css aren't the expected ones (see STOCK_TOKENS in tests/consumer/browser.mjs)\n${different
          .map(
            (token) => `  ${token}: ${actual[token]}, not ${expected[token]}`
          )
          .join("\n")}`
      )

      const kept = await page.evaluate(paintTokens, different)
      const original = await before.evaluate(paintTokens, different)
      different.forEach((token, index) => {
        const [now, then] = [kept[index], original[index]]
        assert.ok(
          Array.isArray(now)
            ? now.every((channel, i) => Math.abs(channel - then[i]) <= 1)
            : now === then,
          `${name}: ${token} is neither the theme's value nor the one the app had (${now}, not ${then})`
        )
      })

      for (const frame of [window, popup]) {
        const style = await css(
          frame,
          "color",
          "border-radius",
          "background-image"
        )
        assert.equal(style.color, expected["--xiv-text"], `${name}: text color`)
        assert.equal(style["border-radius"], "7px", `${name}: window corners`)
        assert.match(
          style["background-image"],
          /gradient/,
          `${name}: window face`
        )
      }
      const pill = await css(
        button,
        "color",
        "border-top-color",
        "background-image"
      )
      assert.equal(
        pill.color,
        expected["--xiv-button-text"],
        `${name}: button text`
      )
      assert.equal(
        pill["border-top-color"],
        expected["--xiv-button-edge"],
        `${name}: button edge`
      )
      assert.match(pill["background-image"], /gradient/, `${name}: button face`)
    }

    const fill = page
      .getByRole("meter", { name: "HP" })
      .locator('[data-slot="meter-indicator"]')
    const width = await fill.evaluate(
      (element) =>
        element.getBoundingClientRect().width /
        element.parentElement.clientWidth
    )
    assert.ok(
      Math.abs(width - 0.4) < 0.01,
      `a gauge at 40 of 100 fills ${width}`
    )
    assert.match(
      (await css(fill, "background-image"))["background-image"],
      /gradient/,
      "gauge fill"
    )

    for (const { font, title } of fonts) {
      const faces = await page.evaluate(async (variable) => {
        // The first family only: next/font's fallback after it is a local Arial, which Linux may not have.
        const family = getComputedStyle(document.documentElement)
          .getPropertyValue(variable)
          .split(",")[0]
        return family ? (await document.fonts.load(`16px ${family}`)).length : 0
      }, font.variable)
      assert.ok(faces > 0, `${title} (${font.variable}) isn't loaded`)
    }
    const titleFont = await css(
      page.getByRole("heading", { name: "Character" }),
      "font-family"
    )
    assert.match(
      titleFont["font-family"],
      /^"?Pathway Gothic One/,
      "window title font"
    )

    const forced = await page.evaluate(() => {
      const counts = {}
      const visit = (rules, inside, owner) => {
        for (const rule of rules) {
          const media =
            inside || rule.conditionText === "(forced-colors: active)"
          const selector = rule.selectorText?.startsWith("&")
            ? owner
            : (rule.selectorText ?? owner)
          const utility = /^\.(xiv-[\w-]+)/.exec(selector ?? "")?.[1]
          if (media && utility && rule.style?.length)
            counts[utility] = (counts[utility] ?? 0) + 1
          if (rule.cssRules) visit(rule.cssRules, media, selector)
        }
      }
      for (const sheet of document.styleSheets) visit(sheet.cssRules, false)
      return counts
    })
    assert.deepEqual(
      forced,
      theme.forcedColors,
      "forced-colours rules in the shipped CSS"
    )

    assert.deepEqual(errors, [], "errors in the page")
  } finally {
    await browser.close()
  }
}
