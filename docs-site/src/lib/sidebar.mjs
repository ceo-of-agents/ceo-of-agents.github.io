// Sidebar order, shared by astro.config.mjs and the llms.txt endpoints.
// Items are content ids (the page slug without extension).
export const sidebarGroups = [
  {
    label: 'Get started',
    items: [
      'get-started',
      'get-started/before-you-begin',
      'get-started/install-macos',
      'get-started/install-windows',
      'get-started/sign-in',
      'get-started/first-org',
      'get-started/first-decision',
      'get-started/let-your-agent-do-it',
    ],
  },
  {
    label: 'Concepts',
    items: [
      'concepts/org-and-hq',
      'concepts/chief-of-staff',
      'concepts/departments',
      'concepts/approval-gates',
      'concepts/decisions-and-pending-list',
      'concepts/skills',
      'concepts/several-orgs',
    ],
  },
  { label: 'How to', items: ['how-to/update'] },
  { label: 'Common problems', items: ['common-problems'] },
  { label: "What's new", items: ['whats-new'] },
];

export const SITE_MD_BASE = 'https://ceo-of-agents.github.io/docs';
