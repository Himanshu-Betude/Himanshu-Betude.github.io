import { readdir, readFile } from 'node:fs/promises';
import { join, relative, basename, extname } from 'node:path';

export async function walkFiles(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walkFiles(full));
    else files.push(full);
  }
  return files;
}

const textTypes = new Set(['.html', '.xml', '.txt', '.css', '.js', '.json', '.webmanifest']);
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Only retain media (public/media, public/cv and generated _astro files) reachable from built pages. Public files otherwise bypass
// Astro's draft filter, even when their corresponding project is unpublished.
export async function unusedAssets(dist) {
  const files = await walkFiles(dist);
  const assets = files.filter((f) => /^(media|_astro|cv)\//.test(relative(dist, f)));
  const patterns = new Map(assets.map((file) => {
    const path = relative(dist, file);
    const names = [path, encodeURI(path)];
    // Bundled CSS/JS also uses relative chunk imports.
    if (path.startsWith('_astro/')) names.push(basename(file));
    return [file, new RegExp(`(?:^|[\\s/"'=(])(?:${[...new Set(names)].map(escape).join('|')})(?=$|[\\s"'?#<>)])`)];
  }));
  const assetSet = new Set(assets);
  const used = new Set();
  const queue = files.filter((f) => !assetSet.has(f) && textTypes.has(extname(f)));
  for (let i = 0; i < queue.length; i++) {
    const text = (await readFile(queue[i], 'utf8')).replaceAll('\\/', '/');
    for (const asset of assets) {
      if (used.has(asset) || !patterns.get(asset).test(text)) continue;
      used.add(asset);
      if (textTypes.has(extname(asset))) queue.push(asset);
    }
  }
  return assets.filter((file) => !used.has(file) || relative(dist, file).startsWith('media/_demo/'));
}
