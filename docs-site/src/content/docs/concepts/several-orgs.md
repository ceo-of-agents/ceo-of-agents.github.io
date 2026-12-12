---
title: Several orgs
description: Each org is its own folder and git repo with its own plugin install. Nothing is shared unless you set it up.
---

You can run more than one org. Each org is its own folder and git repo, with its own files and its own plugin install. Nothing is shared between orgs unless you set it up.

The app shows your orgs in a rail on the side, with one chief of staff chat each. Chats keep running when you switch between orgs.

Keeping orgs apart also keeps their accounts apart. An org does not use another org's connectors or credentials.

A holding org can show one pending list across companies. A job or personal org never joins a holding.

Install the plugin once per org folder, at project scope only. If a folder is moved or cloned again, the plugin may need installing there once more. See [Common problems](/docs/common-problems/#everyday-use) if your chief of staff runs without its skills.

**In the files:** each org's `org.yaml` holds its own setup. The plugin's project-scope install is recorded in each org's `.claude/settings.json`.

Related:

- [Org and hq](/docs/concepts/org-and-hq/)
- [Decisions and the pending list](/docs/concepts/decisions-and-pending-list/)
- [Update the app and the plugin](/docs/how-to/update/)
