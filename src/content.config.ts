// Content collections: the shape of every project, build-log entry and the
// About page. If a Markdown file breaks these rules, `npm run check` fails
// and tells you which field is wrong.
import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Who can see an entry:
//   "published"   -> everyone, including the live site
//   "draft"       -> local preview only (npm run dev)
//   "placeholder" -> local preview only; shows empty media slots to fill in
const status = z.enum(['published', 'draft', 'placeholder']).default('draft');

// Paths for videos and 3D models point into the public/ folder,
// e.g. "/media/dronestellar/landing.mp4".
const publicPath = z
  .string()
  .regex(/^\/media\/.+/, 'Must start with /media/ and point to a file in public/media/');

const caption = z.string().optional();
const alt = z.string().min(1, 'Describe what the media shows (needed for accessibility).');

const media = ({ image }: SchemaContext) =>
  z.discriminatedUnion('type', [
    // Still images: CAD renders, exploded views, MATLAB plots, photos, diagrams.
    // Keep the file next to the Markdown file and reference it as "./file.png".
    z.object({
      type: z.literal('image'),
      kind: z.enum(['render', 'exploded', 'plot', 'photo', 'diagram']).default('render'),
      src: image(),
      alt,
      caption,
    }),
    // Simulation or test clips (MP4, H.264, ideally under 10 MB).
    z.object({
      type: z.literal('video'),
      kind: z.literal('simulation').default('simulation'),
      src: publicPath,
      poster: publicPath.optional(),
      alt,
      caption,
      loop: z.boolean().default(true),
    }),
    // Optional interactive 3D model (GLB). Loads only when the visitor asks.
    z.object({
      type: z.literal('model'),
      kind: z.literal('model').default('model'),
      src: publicPath.regex(/\.glb$/i, '3D models must be .glb files'),
      poster: publicPath.optional(),
      alt,
      caption,
    }),
  ]);

const link = z.object({
  label: z.string().min(1),
  href: z.url(),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/index.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      summary: z.string().min(1),
      // When the work happened. Used for sorting.
      date: z.coerce.date(),
      period: z.string().optional(),
      role: z.string().optional(),
      stage: z.string().optional(),
      highlights: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
      tools: z.array(z.string()).default([]),
      tags: z.array(z.string()).default([]),
      featured: z.boolean().default(false),
      // Lower numbers appear first.
      order: z.number().default(100),
      status,
      cover: z.object({ src: image(), alt }).optional(),
      media: z.array(media({ image })).default([]),
      links: z.array(link).default([]),
      // Optional live, in-browser simulation shown on the project page.
      liveDemo: z.enum(['orbit']).optional(),
    }),
});

const log = defineCollection({
  loader: glob({ base: './src/content/log', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      date: z.coerce.date(),
      // Optional: the slug of the project this update belongs to.
      project: z.string().optional(),
      status,
      media: z.array(media({ image })).default([]),
    }),
});

const about = defineCollection({
  loader: glob({ base: './src/content/about', pattern: '*.md' }),
  schema: z.object({
    status,
  }),
});

export const collections = { projects, log, about };
