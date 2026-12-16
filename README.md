# AllaganUI

A [shadcn](https://ui.shadcn.com)-based UI component library themed after the **Final Fantasy XIV** interface — parchment tones in light mode, the classic dark steel-blue windows with gold trim in dark mode.

Built with Next.js 16, Tailwind CSS v4, and the shadcn `base-nova` style (Base UI primitives).

## Development

```bash
pnpm install
pnpm dev             # demo/docs site at http://localhost:3000
pnpm registry:build  # build registry items to public/r/*.json
pnpm build           # production build
pnpm lint
```

## Project structure

```
app/                  Demo/docs site (Next.js App Router)
app/globals.css       Theme tokens (Allagan light + dark palettes)
registry/allagan/ui/  Component source of truth — registry items live here
registry.json         Registry manifest (name, items, theme cssVars)
public/r/             Built registry JSON (output of `pnpm registry:build`)
components/ui/        Scratch space for `shadcn add` output before theming
lib/utils.ts          cn() helper
```

## Workflow for adding a component

1. `pnpm dlx shadcn@latest add <component>` — installs the stock component into `components/ui/`.
2. Move it to `registry/allagan/ui/<component>.tsx` and apply the FFXIV theming (variants, gradients, gold trim, etc.).
3. Add an item entry for it in `registry.json` (type `registry:ui`, list its `dependencies` and `registryDependencies`).
4. Showcase it on the demo page and run `pnpm registry:build`.

## Consuming the registry

Once hosted (any static host serves `public/r/`), consumers install items with:

```bash
pnpm dlx shadcn@latest add https://<your-domain>/r/theme-allagan.json
pnpm dlx shadcn@latest add https://<your-domain>/r/button.json
```

The `homepage` field in `registry.json` is a placeholder — update it before publishing.

## Theme

All colors are oklch CSS variables defined in `app/globals.css` and mirrored in the `theme-allagan` registry item in `registry.json`. **Keep the two in sync** when adjusting the palette.

| Token | Dark (default) | Light |
| --- | --- | --- |
| `background` | Deep steel-blue | Parchment |
| `primary` | Gold | Bronze-gold |
| `accent` | Muted crystal blue | Warm sand |
| `border`/`ring` | Translucent gold | Translucent bronze |
