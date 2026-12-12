import { getCollection } from 'astro:content';
import { sidebarGroups, SITE_MD_BASE } from './sidebar.mjs';

type Entry = { id: string; body?: string; data: { title: string; description?: string } };

// Same Markdown as the per-page .md endpoint (src/pages/[...slug].md.ts).
export function pageMarkdown(entry: Entry): string {
  const body = (entry.body ?? '')
    .split('\n')
    .filter((line) => !/^\s*import\s.+from\s+['"].+['"];?\s*$/.test(line))
    .join('\n')
    .replace(/^\s+/, '')
    .trimEnd();
  return `# ${entry.data.title}\n\n${entry.data.description ?? ''}\n\n${body}\n`;
}

export function mdUrl(id: string): string {
  return `${SITE_MD_BASE}/${id}.md`;
}

// Pages in sidebar order. The home page goes first, ahead of the groups.
export async function orderedGroups() {
  const docs = (await getCollection('docs')) as unknown as Entry[];
  const byId = new Map(docs.map((d) => [d.id.replace(/\.mdx?$/, ''), d]));
  const home = byId.get('index');
  const groups = sidebarGroups.map((g) => ({
    label: g.label,
    entries: g.items.map((id) => {
      const entry = byId.get(id);
      if (!entry) throw new Error(`Sidebar item has no page: ${id}`);
      return { id, entry };
    }),
  }));
  return { home, groups };
}
