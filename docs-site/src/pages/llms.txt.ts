import type { APIRoute } from 'astro';
import { orderedGroups, mdUrl } from '../lib/pages';

export const GET: APIRoute = async () => {
  const { home, groups } = await orderedGroups();
  const lines: string[] = [
    '# ceo-of-agents',
    '',
    '> A Claude Code plugin and desktop app that gives you a chief of staff and departments of AI agents working from one git repo you own.',
    '',
    'Prefer the .md version of each page: it is the same content as plain Markdown. The command /ceo-of-agents:init-fleet must be typed by the user; an agent cannot run it. The full text of every page is in llms-full.txt.',
    '',
  ];
  if (home) {
    lines.push('## Docs home', '', `- [${home.data.title}](${mdUrl('index')}): ${home.data.description ?? ''}`, '');
  }
  for (const g of groups) {
    lines.push(`## ${g.label}`, '');
    for (const { id, entry } of g.entries) {
      lines.push(`- [${entry.data.title}](${mdUrl(id)}): ${entry.data.description ?? ''}`);
    }
    lines.push('');
  }
  return new Response(lines.join('\n').trimEnd() + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
