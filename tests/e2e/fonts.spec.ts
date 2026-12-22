import { expect, test, visit } from "./fixtures"

const FONTS = {
  "--font-xiv-body": "Mulish",
  "--font-xiv-title": "Pathway Gothic One",
  "--font-xiv-serif": "Cinzel",
  "--font-xiv-wide": "Krona One",
  "--font-xiv-numeric": "Michroma",
  "--font-geist-mono": "Geist Mono",
}

test("every font is loaded", async ({ page }) => {
  await visit(page, "/")
  for (const [variable, family] of Object.entries(FONTS)) {
    /* The first family only: the ones after it are fallbacks, which always load. */
    const first = await page.evaluate(
      (name) =>
        getComputedStyle(document.documentElement)
          .getPropertyValue(name)
          .split(",")[0]
          .trim(),
      variable
    )
    expect(first.replaceAll('"', ""), variable).toBe(family)
    /* fonts.check() is true for a font that doesn't exist, so load it and count its faces. */
    const faces = await page.evaluate(
      async (font) =>
        (await document.fonts.load(font, "HP 1234")).map((face) => face.status),
      `16px ${first}`
    )
    expect(faces, family).toContain("loaded")
  }
})
