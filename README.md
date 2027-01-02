# <img src="public/allagan-ui.png" width="36" height="36" align="absmiddle" alt=""> AllaganUI

A shadcn registry that recreates the Final Fantasy XIV interface in CSS and SVG: window frames, pill buttons, menus, gauges, hotbars, the party list, the minimap, banners and the rest of the HUD. Every component is built on Vercel's UI SDK (`@ui-sdk/react`), keeps shadcn's part names (`DialogContent`, `SelectItem`, …) and works in all eight in-game UI themes.

No game assets ship with it. Shapes are drawn in CSS and inline SVG, icon art is a stand-in (`IconTile`: a gradient tile with a lucide icon), and the fonts are open-source stand-ins.

Docs and live demos: https://allagan-ui.vercel.app

## Install

Your project needs shadcn's `ui-sdk` base:

```bash
npx shadcn@latest init --base ui-sdk
```

Add the registry to your project's `components.json`:

```json
{
  "registries": {
    "@allagan": "https://allagan-ui.vercel.app/r/{name}.json"
  }
}
```

To try unreleased changes, point it at `http://localhost:3000/r/{name}.json` while `pnpm dev` runs here.

Then add the theme and any component. Components pull in the fonts and foundation items they need. Name the theme once yourself: only then do its colors replace the ones `shadcn init` wrote.

```bash
npx shadcn@latest add @allagan/theme-allagan
npx shadcn@latest add @allagan/window @allagan/button @allagan/hotbar
```

## Themes

Light is `:root` and Dark is shadcn's `.dark`, so a bare page is Light. Add `class="dark"` to `<html>` for the game's default Dark theme, as the docs site does. The other six in-game themes switch with `data-xiv-theme`:

```html
<html class="dark">
  <body data-xiv-theme="classic-ff">
    …
  </body>
</html>
```

Values: `classic-ff`, `clear-blue`, `clear-white`, `clear-green`, `clear-grey`, `clear-pink`.

Set `data-xiv-theme` on `<html>` or `<body>`. Menus, selects, popovers and tooltips render in a portal at the end of `<body>`, so a theme set on a container further down doesn't reach them.

The theme also provides gameplay colors that look the same in every theme (`--xiv-hp`, `--xiv-mp`, role colors, chat channels) and the utilities the components are styled with: `xiv-window`, `xiv-panel`, `xiv-inset`, `xiv-rule`, `xiv-menu`, `xiv-gauge`, `xiv-title`, `xiv-heading`, `xiv-wide` and others.

## Fonts

| Use                       | Stand-in           | Utility            |
| ------------------------- | ------------------ | ------------------ |
| Labels and body text      | Mulish             | `font-xiv-body`    |
| Window titles             | Pathway Gothic One | `xiv-title`        |
| Small-caps serif headings | Cinzel             | `xiv-heading`      |
| Bold wide caps            | Krona One          | `xiv-wide`         |
| Numbers                   | Michroma           | `font-xiv-numeric` |

## Components

- **Foundation:** window, icon-tile, gauge, action-slot.
- **Controls** (shadcn equivalents): button, checkbox, tabs, select, radio-group, context-menu, dropdown-menu, dialog, alert-dialog, sheet, popover, hover-card, tooltip, card, separator, scroll-area, toast, input, number-field, textarea, slider, toggle-group, kbd, spinner, switch, progress, sidebar, table, pagination, accordion, menubar, badge, avatar.
- **HUD and windows:** hotbar, party-list, target-bar, cast-bar, parameter-bars, status-effects, limit-break, enemy-list, main-menu, chat-log, minimap, server-info, currency, duty-list, exp-bar, banners, flytext, nameplates, item-tooltip, inventory, character-window, duty-finder, market-board, talk-window, crafting, title-screen.

Each item's page at `/components/<name>` shows its demo, which recreates a reference screenshot with that screenshot's real text, a playground whose State window drives every state prop (open, checked, disabled, hidden and so on), and the install command.

## Development

```bash
pnpm dev              # docs site
pnpm registry:build   # registry.json, entries.ts and demos.tsx in app/_registry, then shadcn build into public/r
pnpm typecheck
pnpm lint
pnpm test             # unit and component tests
pnpm build
```

Sources live in `registry/allagan/`: `ui/` (one file per item), `items/` (metadata), `examples/` (demos) and `theme/allagan.css`. `registry.json`, `app/_registry/entries.ts` and `app/_registry/demos.tsx` are generated. `research/ui-reference/` holds the reference screenshots and `INDEX.md`, which describes each one; they are reference material and never ship. See `AGENTS.md` for the authoring rules.

## Contributing

`CONTRIBUTING.md` covers set-up, adding a component and writing its tests. To report a vulnerability, see `SECURITY.md`.

Final Fantasy XIV is a trademark of Square Enix. This project is not affiliated with or endorsed by Square Enix.

© SQUARE ENIX
