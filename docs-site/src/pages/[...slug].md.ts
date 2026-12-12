import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { pageMarkdown } from '../lib/pages';

// Serves every docs page as raw Markdown at its URL plus ".md".
// The home is served at /index.md; folder index pages at <dir>.md (their URL minus the slash).
export const getStaticPaths = (async () => {
  const docs = await getCollection('docs');
  return docs.map((entry) => {
    const id = entry.id.replace(/\.mdx?$/, '');
    return { params: { slug: id }, props: { entry } };
  });
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const { entry } = props as { entry: Parameters<typeof pageMarkdown>[0] };
  return new Response(pageMarkdown(entry), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
