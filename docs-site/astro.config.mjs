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
        'Documentation for ceo-of-agents, a Claude Code plugin and desktop app with a chief of staff and departments of AI agents working from one git repo you own.',
      logo: { src: './src/assets/logo-mark.svg', alt: '' },
      favicon: '/favicon.ico',
      head: [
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
      },
      sidebar: sidebarGroups,
    }),
  ],
});
