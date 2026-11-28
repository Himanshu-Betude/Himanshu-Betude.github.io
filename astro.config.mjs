// Astro configuration for himanshubetude-site.
//
// SITE_URL is the public address of the site. It is used for canonical links,
// social previews and the sitemap. The default is https://hbetude.com; see
// docs/CUSTOM_DOMAIN.md for connecting the domain on GitHub Pages and Spaceship.
//
// BASE_PATH only matters if the GitHub repository is NOT named
// "Himanshu-Betude.github.io". Leave it as "/" otherwise.
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unusedAssets } from './scripts/build-assets.mjs';

const SITE_URL = process.env.SITE_URL ?? 'https://hbetude.com';
const BASE_PATH = process.env.BASE_PATH ?? '/';

// Draft filtering must cover copied public media as well as generated images.
function cleanBuild() {
  return {
    name: 'clean-build',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const distPath = fileURLToPath(dir);
        const unused = await unusedAssets(distPath);
        for (const file of unused) await rm(file, { force: true });
        await rm(join(distPath, 'media', '_demo'), { recursive: true, force: true });
        logger.info(`Removed ${unused.length} unused or local-only media/generated file(s).`);
      },
    },
  };
}

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'ignore',
  // The floating Astro toolbar is hidden to keep the local preview uncluttered.
  devToolbar: { enabled: false },
  build: { format: 'directory' },
  integrations: [sitemap(), cleanBuild()],
  vite: {
    // The 3D viewer library is about 1 MB, but it only downloads when a visitor
    // presses "Load interactive 3D model", so this warning is expected.
    build: { chunkSizeWarningLimit: 1100 },
  },
});
