#!/usr/bin/env node
// Checks the production build in dist/ before anything is published.
// Run it with `npm run check` (which builds first). It fails loudly if:
//   - placeholders, drafts or demo media leaked into the build
//   - any owner-defined blocked text appears (see "Private checks" below)
//   - any contact option other than email, LinkedIn and GitHub appears
//   - any external script other than Umami visit counting is loaded
//   - an image is missing its alt attribute
//   - the build is marked "noindex"
// It also prints a short size report so pages stay fast.
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unusedAssets } from './build-assets.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const site = JSON.parse(await readFile(join(root, 'src', 'site.json'), 'utf8'));

// Private checks: text that must never appear on the site, kept out of the repository.
// Read from scripts/private-checks.json locally, or the PRIVATE_CHECKS secret on GitHub.
// Format: { "blocked": [{ "pattern": "<regex>", "message": "<why>" }] }
async function loadPrivateChecks() {
  let raw = process.env.PRIVATE_CHECKS;
  if (!raw) {
    try {
      raw = await readFile(join(root, 'scripts', 'private-checks.json'), 'utf8');
    } catch {
      console.error('Private checks not found. Add scripts/private-checks.json, or the PRIVATE_CHECKS secret on GitHub.');
      process.exit(1);
    }
  }
  return JSON.parse(raw).blocked.map((b) => ({ re: new RegExp(b.pattern, 'i'), message: b.message }));
}
const privateChecks = await loadPrivateChecks();

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

let files;
try {
  files = await walk(dist);
} catch {
  console.error('No dist/ folder found. Run `npm run build` first (or use `npm run check`).');
  process.exit(1);
}

const problems = [];
for (const file of await unusedAssets(dist)) {
  problems.push(`${relative(dist, file)}: unreferenced or local-only asset remains in the production build.`);
}
const textExt = new Set(['.html', '.xml', '.txt', '.json', '.webmanifest']);
// Other contact or social services that must not appear (email, LinkedIn and GitHub only).
const bannedContact =
  /(?:\/\/|\.|\b)(?:twitter\.com|x\.com|instagram\.com|facebook\.com|fb\.com|wa\.me|whatsapp\.com|t\.me|telegram\.me|calendly\.com|tiktok\.com|snapchat\.com|threads\.net)(?=[\/"'\s?#]|$)/gi;

for (const file of files) {
  const rel = relative(dist, file);

  if (rel.split('/').includes('_demo')) {
    problems.push(`${rel}: local-only demo media was copied into the build.`);
    continue;
  }
  if (!textExt.has(extname(file))) continue;

  const text = await readFile(file, 'utf8');
  const lower = text.toLowerCase();

  if (text.includes('data-placeholder')) problems.push(`${rel}: contains a local-preview placeholder.`);
  if (lower.includes('example-project') || lower.includes('(template)'))
    problems.push(`${rel}: contains template content.`);
  for (const c of privateChecks) if (c.re.test(text)) problems.push(`${rel}: ${c.message}`);
  if (/href=["']tel:/i.test(text)) problems.push(`${rel}: contains a phone link. Contact is email, LinkedIn and GitHub only.`);

  for (const m of text.matchAll(/mailto:([^"'?\s>]+)/gi)) {
    if (m[1].toLowerCase() !== site.email.toLowerCase())
      problems.push(`${rel}: unexpected email address "${m[1]}".`);
  }
  for (const m of text.matchAll(/https?:\/\/(?:[a-z]+\.)?linkedin\.com\/[^"'\s<>]*/gi)) {
    if (m[0] !== site.linkedin) problems.push(`${rel}: unexpected LinkedIn link "${m[0]}".`);
  }
  for (const m of text.matchAll(/https?:\/\/(?:www\.)?github\.com\/[^"'\s<>]*/gi)) {
    if (m[0] !== site.github) problems.push(`${rel}: unexpected GitHub link "${m[0]}".`);
  }
  for (const m of text.matchAll(bannedContact)) {
    problems.push(`${rel}: links to "${m[0].replace(/^[/.]+/, '')}". Contact is email, LinkedIn and GitHub only.`);
  }

  if (extname(file) === '.html') {
    if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(text))
      problems.push(`${rel}: is marked noindex in production.`);
    // The only allowed third-party request is Umami visit counting.
    for (const m of text.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
      if (/^(https?:)?\/\//i.test(m[1]) && m[1] !== 'https://cloud.umami.is/script.js')
        problems.push(`${rel}: loads an external script "${m[1]}". Only Umami is allowed.`);
    }
    for (const m of text.matchAll(/<link\b[^>]*\bhref=["'](?:https?:)?\/\/([^"'/]+)[^>]*>/gi)) {
      if (/rel=["'](?:stylesheet|preload|modulepreload|preconnect|dns-prefetch)["']/i.test(m[0]))
        problems.push(`${rel}: loads an external resource from "${m[1]}". Everything is served from this site.`);
    }
    for (const m of text.matchAll(/<img\b[^>]*>/gi)) {
      if (!/\salt=/.test(m[0])) problems.push(`${rel}: image without alt text: ${m[0].slice(0, 80)}…`);
    }
  }
}

// Size report
let total = 0;
let js = 0;
const sizes = [];
for (const file of files) {
  const { size } = await stat(file);
  total += size;
  if (extname(file) === '.js') js += size;
  sizes.push({ rel: relative(dist, file), size });
}
sizes.sort((a, b) => b.size - a.size);
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

console.log('\nBuild size report');
console.log(`  Files: ${files.length}   Total: ${kb(total)}   JavaScript: ${kb(js)}`);
console.log('  Largest files:');
for (const s of sizes.slice(0, 5)) console.log(`    ${kb(s.size).padStart(10)}  ${s.rel}`);

for (const s of sizes) {
  if (/\.(png|jpe?g|webp|avif)$/i.test(s.rel) && s.size > 1.5 * 1024 * 1024)
    console.warn(`  Warning: ${s.rel} is ${kb(s.size)}. Consider a smaller source image.`);
  if (/\.mp4$/i.test(s.rel) && s.size > 12 * 1024 * 1024)
    console.warn(`  Warning: ${s.rel} is ${kb(s.size)}. Aim for clips under 10 MB.`);
  if (/\.glb$/i.test(s.rel) && s.size > 8 * 1024 * 1024)
    console.warn(`  Warning: ${s.rel} is ${kb(s.size)}. Simplify the model or compress it.`);
}

if (problems.length) {
  console.error(`\nverify-build: ${problems.length} problem(s) found:`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('\nverify-build: all checks passed.\n');
