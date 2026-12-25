# OBLYROH

Český storefront s redukcemi USB-C, USB-A, Lightning a Micro USB.
Živá stránka: https://akcizur.github.io/eSh-op/
# eShop

A lightweight, interactive storefront and product-page theme prototype. Built with React, TypeScript and Vite, with a responsive layout, product configuration, comparison slider and local shopping-bag interaction.

## Requirements

- Node.js 22 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default port: 3000).

1. Install dependencies:
   `npm install`
2. Spusťte vývojový server:
   `npm run dev`

## Nasazení na GitHub Pages

Každý push do `main` automaticky sestaví a nasadí web pomocí GitHub Actions.

Košík a katalog jsou na straně klienta; dokončení objednávky zatím vyžaduje napojení na e-shopový backend a platební bránu.
## Build

```bash
npm run build
npm run lint
```

The production build is generated in `dist/`.

## Deployment

The `main` branch is built and deployed automatically to GitHub Pages:

https://akcizur.github.io/eSh-op/

No API key, external AI service, account, or backend is required. Product selection and bag interactions run locally in the browser.
