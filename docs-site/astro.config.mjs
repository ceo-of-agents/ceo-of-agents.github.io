// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { sidebarGroups } from './src/lib/sidebar.mjs';

const socialAlt =
  "ceo-of-agents: You're the CEO. Your agents are the company.";

export default defineConfig({
  site: 'https://ceo-of-agents.github.io',
  base: '/docs',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'ceo-of-agents docs',
      description:
        'Documentation for ceo-of-agents: a chief of staff and departments of AI agents work from one git repo you own. Works with Claude Code today.',
      logo: { src: './src/assets/logo-mark.svg', alt: '' },
      favicon: '/favicon.ico',
      head: [
        { tag: 'link', attrs: { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/assets/icons/favicon-48.png' } },
        { tag: 'link', attrs: { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/assets/icons/favicon-96.png' } },
        { tag: 'link', attrs: { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/assets/icons/favicon-192.png' } },
        { tag: 'meta', attrs: { property: 'og:image', content: 'https://ceo-of-agents.github.io/assets/media/social-preview.png' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1280' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '640' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: socialAlt } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: 'https://ceo-of-agents.github.io/assets/media/social-preview.png' } },
        { tag: 'meta', attrs: { name: 'twitter:image:alt', content: socialAlt } },
      ],
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/ceo-of-agents',
        },
      ],
      customCss: ['./src/styles/theme.css'],
      components: {
        PageTitle: './src/components/PageTitle.astro',
        Footer: './src/components/Footer.astro',
        SocialIcons: './src/components/SocialIcons.astro',
        Sidebar: './src/components/Sidebar.astro',
      },
      sidebar: sidebarGroups,
    }),
  ],
});
