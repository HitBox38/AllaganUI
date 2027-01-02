<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# ui-sdk

Every component is built on Vercel's UI SDK (`@ui-sdk/react`, `@ui-sdk/core`), never on Radix or Base UI. Before using it, read `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md` and `node_modules/@ui-sdk/react/docs/llms.txt`, then only the component pages you need, like `docs/components/select.md`. To build a component UI SDK doesn't ship, search `node_modules/@ui-sdk/react/docs/core.md` by heading and read `rendering.md` next to it.

`components/ui/` holds the stock shadcn `ui-sdk-nova` components. They are the baseline each AllaganUI item starts from: copy the parts and composition, then restyle. Don't import them from registry files.

# AllaganUI

A shadcn registry that recreates the Final Fantasy XIV interface one-to-one in CSS and SVG.

## Layout

- `registry/allagan/theme/allagan.css`: the theme. Tokens for all eight in-game themes (`:root` = Light, `.dark` = Dark, the rest behind `data-xiv-theme`), gameplay colors (`--xiv-hp`, `--xiv-mp`, role colors), fonts and the shared utilities. It becomes the `theme-allagan` item; edit it here only.
- `registry/allagan/ui/<name>.tsx`: one registry item per file.
- `registry/allagan/lib/xiv-utils.ts`: the helpers items share, `withBase` for a `className` that may be a function and `hasContent` for children that may draw nothing. It installs with the items and isn't listed on the site.
- `registry/allagan/items/<name>.json`: the item's metadata: `name`, `title`, `description`, `group` (`foundation`, `controls` or `hud`), `order`, `ffxiv` (what the element is called in game), `shadcn` (the shadcn equivalent, or null) and `references` (paths under `research/`).
- `registry/allagan/examples/<name>-demo.tsx`: the item's demo, a default export. It recreates one of the referenced screenshots with that screenshot's real on-screen text.
- `app/_playgrounds/<name>-playground.tsx`: the item's playground on its docs page, a default export that renders `Playground` from `app/_components/playground.tsx`: the item, its State window, its other controls (select, boolean, number, text) and the JSX for the current values (`attrs` leaves out defaults). `states` is required and lists every prop that controls the item's state (`open`, `checked`, `value`, `disabled`, `hidden`, …) by its real name, with a note on what it does. Control the item with them and send its changes back through `set`, so the item and the State window always agree. `framed` sets an item with loose text in a window, or the pale themes' dark labels are lost on the stage. A popup that closes on an outside press asks `heldOpen` first, so using the playground's own controls leaves it open. Docs-only, never shipped.
- `research/ui-reference/`: reference screenshots by category, with `INDEX.md` describing each one. Reference only: never ship them.
- `scripts/build-registry.mjs`: writes `registry.json`, `app/_registry/entries.ts` (item metadata) and `app/_registry/demos.tsx` (each demo and playground behind `next/dynamic`, so a page loads only its own) from the files above. All three are generated; don't edit them.
- `app/(site)/`: the docs site. Its layout gives every page the same bar (`app/_components/site-header.tsx`), footer and colors (`site.css`). `/` is the home page (its parts in `app/_components/home/`), `/components` the gallery of every item (`app/_components/gallery/`), `/components/<name>` an item's page. `/aetheryte` is the hidden easter egg, a playable HUD (its parts in `app/_components/aetheryte/`) reached by the crystal in the footer: keep it out of menus and search.
- `app/preview/<name>`: an item's bare demo, for screenshots.
- `app/_components/search.ts`: the search of the gallery and the sidebar. Give a new item a line in `ALIASES` with what people call it elsewhere.
- `app/_components/gallery/preview.tsx`: shows each item's live demo, scaled to its card. A demo that starts closed, opens a list by itself or is empty at times gets a drawing in `pictures.tsx` instead: an open list takes the next click anywhere on the page.
- `public/aetheryte/`: the hidden page's scenes, rendered for this site and not taken from the game.

## Rules for registry files

- Import only packages and `@/registry/allagan/*`. `cn` comes from the `cn` package. Dependencies and registry dependencies are read from the imports, so there is nothing to list by hand.
- Build interactive parts from `@ui-sdk/react/<component>` entries. Keep shadcn's names and composition where an equivalent exists (`DialogContent`, `SelectItem`, …) so an item drops into shadcn code.
- Style with the theme's utilities and variables so every theme works: `xiv-window`, `xiv-panel`, `xiv-inset`, `xiv-rule`, `xiv-outline`, `xiv-title`, `xiv-heading`, `xiv-wide`, `xiv-selected`, `xiv-button-face`, `xiv-menu`, `xiv-menu-item`, `xiv-gauge`, `xiv-subbar` (the ❖ group bar), `xiv-scrollbar`, and `--xiv-*` / `text-xiv-*` colors. Hard-code a color only when the game draws it the same in every theme.
- Reuse the foundation items: `Window` for any framed window, `Button` for pill buttons, `Gauge` for bars, `ActionSlot` for icon slots, `IconTile` for stand-in icon art.
- UI SDK parts set their own `data-slot` (the cross hotbar's root renders `data-slot="toolbar"`), overwriting yours. To mark a part for a selector, give it an attribute of its own, such as `data-window-close`.
- No game assets: no textures, icons, fonts or screenshots from the game in `registry/` or `app/`. Draw shapes with CSS or inline SVG; use `IconTile` with a lucide icon where the game shows icon art.
- Fonts are open-source stand-ins: `font-xiv-body` (Mulish, labels), `xiv-title` (Pathway Gothic One, window titles), `xiv-heading` (Cinzel, small-caps serif), `xiv-wide` (Krona One, bold wide caps), `font-xiv-numeric` (Michroma, numbers).

## Commands

```bash
pnpm dev              # docs site
pnpm registry:build   # registry.json, entries.ts, demos.tsx (demos and playgrounds), then shadcn build into public/r
pnpm typecheck        # next typegen && tsc --noEmit
pnpm lint
pnpm build
```

## Testing

| Layer     | Files                                                                             | Command                            |
| --------- | --------------------------------------------------------------------------------- | ---------------------------------- |
| Unit      | `tests/unit/*.test.ts`                                                            | `pnpm test:unit`                   |
| Component | `tests/components/<name>.test.tsx`, `tests/demos/`, `tests/theme.test.tsx`        | `pnpm test:components [file]`      |
| Site      | `tests/e2e/*.spec.ts`                                                             | `pnpm build`, then `pnpm test:e2e` |
| Consumer  | `tests/consumer/`: installs the registry into a separate app, builds and opens it | `pnpm test:consumer`               |

Component tests run in Chromium. Before writing one, read `node_modules/@ui-sdk/core/skills/ui-sdk/references/testing.md` and the examples `checkbox` (control), `dialog` (popup) and `cast-bar` (HUD). `CONTRIBUTING.md` lists what to test; follow these rules too:

- Coverage gate: every item needs `tests/components/<name>.test.tsx` with at least one plain `test` or `it`. `.skip`, `.todo`, `.only`, `skipIf` and `runIf` fail the gate.
- Render with `renderXiv` from `tests/support/render.tsx`. The setup file fails a test that logs an error or warning.
- Locate by role and name, then text. Use `data-slot` only for a part without a role. Find portalled parts through `page`, not the render container. Await every interaction and `expect.element`.
- No mocks of UI SDK or registry files, no snapshots, no sleeps, no conditions around assertions. Assert a class name only when the class is the behavior.
- Test `className`, `ref` and other props only on parts that render a DOM element. Roots such as `Dialog` and `Select` don't.
- Prove the tests: make at least two breaks in the item's source, one at a time, and see a test fail for each. Restore the source after. In a checkout shared with other agents, do this in your own worktree.
- A bug you find but aren't asked to fix gets a passing test of today's behavior, named `known bug: …`, with the reason. Don't use `test.fails`, although UI SDK's guide suggests it. Report the bug.
- `tests/demos/known-issues.ts` must match axe's findings exactly. Fix what your change causes. Add an entry only when the game's own design causes the problem, with the reason.
- After changing anything in `registry/`, run `pnpm registry:build` and commit the result. CI fails on stale generated files.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
