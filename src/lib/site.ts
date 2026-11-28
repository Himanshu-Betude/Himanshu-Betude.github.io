import site from '../site.json';
import { getCollection, type CollectionEntry } from 'astro:content';

export { site };

/** True while running `npm run dev`; false in every production build. */
export const isPreview = import.meta.env.DEV;

type Entry = { data: { status: 'published' | 'draft' | 'placeholder' } };

/** Published entries are always shown. Drafts and placeholders only in local preview. */
export function isVisible(entry: Entry): boolean {
  return entry.data.status === 'published' || isPreview;
}

/** Prefix an internal path with the configured base path. */
export function url(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}` || '/';
}

export async function getProjects(includeTemplates = false): Promise<CollectionEntry<'projects'>[]> {
  const all = await getCollection('projects', (entry) =>
    isVisible(entry) && (includeTemplates || entry.data.status !== 'placeholder'),
  );
  return all.sort(
    (a, b) => a.data.order - b.data.order || b.data.date.getTime() - a.data.date.getTime(),
  );
}

export async function getLog(): Promise<CollectionEntry<'log'>[]> {
  const all = await getCollection('log', (entry) => isVisible(entry) && entry.data.status !== 'placeholder');
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
