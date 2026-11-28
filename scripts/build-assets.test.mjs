import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname, relative } from 'node:path';
import { unusedAssets } from './build-assets.mjs';

test('public draft media is excluded; published and shared dependencies survive', async () => {
  const dist = await mkdtemp(join(tmpdir(), 'portfolio asset test '));
  try {
    const files = {
      'projects/live/index.html': '<video src="/portfolio/media/live/clip.mp4" poster="../../media/shared/poster.jpg"></video><a href="/portfolio/media/live/test%20results.json">Evidence</a><script src="/portfolio/_astro/entry.js"></script>',
      'media/live/clip.mp4': 'video',
      'media/shared/poster.jpg': 'image',
      'media/live/test results.json': '{"image":"/media/live/plot.png"}',
      'media/live/plot.png': 'image',
      'media/draft/clip.mp4': 'private video',
      'media/draft/poster.jpg': 'private poster',
      'media/draft/model.glb': 'private model',
      'media/draft/notes.json': '{"image":"/media/draft/plot.png"}',
      'media/draft/plot.png': 'private image',
      'media/_demo/clip.mp4': 'demo video',
      '_astro/entry.js': 'import("./viewer.js");',
      '_astro/viewer.js': 'import "./entry.js";',
      '_astro/unused.webp': 'unused',
      'cv/old-cv.pdf': 'unlinked CV',
    };
    for (const [name, text] of Object.entries(files)) {
      await mkdir(dirname(join(dist, name)), { recursive: true });
      await writeFile(join(dist, name), text);
    }
    assert.deepEqual((await unusedAssets(dist)).map((f) => relative(dist, f)).sort(), [
      '_astro/unused.webp', 'cv/old-cv.pdf', 'media/_demo/clip.mp4', 'media/draft/clip.mp4',
      'media/draft/model.glb', 'media/draft/notes.json', 'media/draft/plot.png', 'media/draft/poster.jpg',
    ]);
  } finally {
    await rm(dist, { recursive: true, force: true });
  }
});
