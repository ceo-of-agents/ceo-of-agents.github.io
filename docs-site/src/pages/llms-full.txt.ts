import type { APIRoute } from 'astro';
import { orderedGroups, pageMarkdown } from '../lib/pages';

export const GET: APIRoute = async () => {
  const { home, groups } = await orderedGroups();
  const entries = [...(home ? [home] : []), ...groups.flatMap((g) => g.entries.map((e) => e.entry))];
  const text = entries.map((e) => pageMarkdown(e).trimEnd()).join('\n\n---\n\n') + '\n';
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
