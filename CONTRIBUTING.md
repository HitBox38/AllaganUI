# Contributing

Bug fixes, new components and better matches to the game are welcome. For a new component, open an issue first, so two people don't build the same one.

## Set up

You need Node.js 24.22 or newer and pnpm. On Windows, an older one can crash `pnpm format` after it has done its work. The pnpm version is in `package.json`.

```bash
pnpm install
pnpm exec playwright install chromium
pnpm dev
```

## Commands

```bash
pnpm format            # format the code
pnpm lint
pnpm typecheck
pnpm registry:build    # rebuild the generated files; commit the result
pnpm registry:validate
pnpm test              # unit and component tests
pnpm build
pnpm test:e2e          # the docs site; needs `pnpm build` first
pnpm test:consumer     # installs the registry into a new app; slow
```

To run one component's tests: `pnpm test:components tests/components/checkbox.test.tsx`.

## Add a component

Each component needs these files:

- `registry/allagan/ui/<name>.tsx`: the component.
- `registry/allagan/items/<name>.json`: its title, description, group and references.
- `registry/allagan/examples/<name>-demo.tsx`: its demo.
- `app/_playgrounds/<name>-playground.tsx`: the playground on its docs page.
- A line in `ALIASES` in `app/_components/search.ts`: what people call it elsewhere.
- `tests/components/<name>.test.tsx`: its tests.

Then run `pnpm registry:build`. `AGENTS.md` describes each file and the rules for the code. The checks fail if a component has no tests.

**No game assets.** Don't add textures, icons, fonts or screenshots from the game. Draw shapes in CSS or SVG, and use `IconTile` where the game shows icon art.

## Write a component test

Component tests run in a real browser. `checkbox`, `dialog` and `cast-bar` in `tests/components/` are good ones to copy.

- Test what this project adds: names, states, defaults, limits, formatting and callbacks. UI SDK has its own tests.
- Test every key a player can use, the disabled state, and where focus goes when a popup closes.
- For a HUD component, test zero, normal, full and out-of-range values, and the empty and hidden states.
- Find elements by role and name, then by text.
- Don't mock UI SDK or registry files. Don't use snapshots or fixed waits.
- Break the component on purpose, in two different ways, and check that a test fails each time.

If you find a bug you aren't fixing, write a passing test for what happens today, name it `known bug: …` and say why in a comment.

## Accessibility checks

Every demo is checked with axe, and its contrast in all eight themes. The problems we know about are listed in `tests/demos/known-issues.ts`. The list has to match exactly:

- If you fix a problem, remove its entry.
- If your change adds one, fix it. Add an entry only when the game's own design causes it, with the reason.

axe can't judge text over a gradient. It reports that contrast as incomplete, and the tests let it pass, so check it by eye.

## Pull requests

Every push and pull request runs all the checks, including on forks. The `ci` check passes only when all of them pass. When a docs site test fails, its trace is in the run's `playwright-report` file.

A failed test isn't retried. If one fails only now and then, fix the cause.

For a visual change, add before and after screenshots to the pull request.
