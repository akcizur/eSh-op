# OBLYROH

Český storefront s redukcemi USB-C, USB-A, Lightning a Micro USB.
Živá stránka: https://akcizur.github.io/eSh-op/
# eShop

A local-first browser theme editor with a live browser preview and ZIP export targets for Chrome, Firefox and Opera GX.

## Features

- Live browser chrome preview with editable colors and light/dark palettes.
- Graphite, Paper and Mono presets, theme metadata, typography and background patterns (grid, dots, diagonal).
- Local persistence for theme settings, selected browser, language and editor appearance using `localStorage`.
- Client-side ZIP export with browser-specific manifests and optional generated PNG assets.
- No account, API key, backend or external font service required.

## Export targets

- **Chrome:** Manifest V3 theme package. Chrome themes are packaged as extensions and contain no JavaScript or HTML.
- **Firefox:** Static theme package with light and dark palettes. Themes can be loaded temporarily for local testing; distribution requires Mozilla signing.
- **Opera GX:** GX Mod package. This is specifically for Opera GX, not standard Opera desktop.

## Run locally

Requires Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Open the URL printed by Vite (default port 3000).

1. Install dependencies:
   `npm install`
2. Spusťte vývojový server:
   `npm run dev`

## Nasazení na GitHub Pages

Každý push do `main` automaticky sestaví a nasadí web pomocí GitHub Actions.

Košík a katalog jsou na straně klienta; dokončení objednávky zatím vyžaduje napojení na e-shopový backend a platební bránu.
## Build

```bash
npm run lint
npm run build
```

## Deployment

The `main` branch is deployed to GitHub Pages:

https://akcizur.github.io/eSh-op/

All theme editing, persistence and ZIP generation run locally in the browser.
