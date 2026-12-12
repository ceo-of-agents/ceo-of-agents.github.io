---
title: Org and hq
description: An org is one small company of agents. Its hq is a git repo you own, holding everything the org knows and decides.
---

An org is one small company of agents with its own hq. Its purpose is one of: job, product, startup, company or personal.

The hq is a git repo you own. It holds plain text files, and everything the org knows and decides is written there. If it is not in the hq, the org does not know it. Because it is plain text in git, you can read it, search it and see every change over time.

Your chief of staff owns the hq. Departments leave their work in it for the chief of staff to review and save. Nothing leaves your computer unless you connect a backup, such as one on GitHub. That is optional, and you can add it later.

A new org's hq starts with a small set of files: the org's settings, its approval rules, a current-state file, an inbox for notes from departments, one folder per department and the Claude Code settings for the folder.

The plugin loads only inside the hq folder. Other folders on your computer are not affected.

**In the files:** `org.yaml` holds the org's setup. `CLAUDE.md` holds the chief of staff's standing instructions. `company/state.md` holds the current state.

Related:

- [Chief of staff](/docs/concepts/chief-of-staff/)
- [Several orgs](/docs/concepts/several-orgs/)
- [Before you begin](/docs/get-started/before-you-begin/#what-it-changes-on-your-computer)
