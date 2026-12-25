<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Material Flask

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/bundled/material-flask-website

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to GitHub Pages

Every push to `main` automatically installs dependencies, builds the site, and deploys it to
https://akcizur.github.io/eSh-op/. The workflow can also be started manually from the Actions tab.

In the repository settings, enable GitHub Pages with **GitHub Actions** as the build and deployment source.
