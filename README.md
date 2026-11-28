# himanshubetude-site

Source for my engineering portfolio, built with [Astro](https://astro.build) as a static site
and hosted on GitHub Pages.

## Run locally

Requires Node.js 22.23.4 or newer.

```bash
npm ci          # install exact dependencies
npm run dev     # local preview at http://localhost:4321
npm run check   # type check, production build and build checks
```

## Structure

- `src/content/projects/` – one folder per project (Markdown and images)
- `src/content/about/` – About page
- `src/components/` – media, cards, layout pieces
- `public/media/` – videos and 3D models
- `scripts/verify-build.mjs` – checks run on the production build

Deployment to GitHub Pages is started manually from the Actions tab.
