---
title: Approval gates
description: Three tiers decide which actions run freely, which need one line of notice and which need your explicit OK.
---

Approval gates decide what your agents may do on their own. There are three tiers.

| Tier | Rule | Examples |
|---|---|---|
| Free | Do it and mention it | Drafts, issues, comments, opening a pull request, research |
| Notice | One line before acting | Saving the hq, pushing a work branch |
| OK | Your explicit OK | Merge, deploy, publish, contacting people, spending money, rotating secrets, deleting data, changing settings, changing brand or policy rules, filing or signing, making payments |

Your chief of staff asks for one OK at a time, naming the action and the target. It then runs exactly what you approved and nothing broader.

Filing, signing and payments can never be lowered to a weaker tier.

On a repository where other people work (called protected), every write needs your OK, whatever the tier above says.

The rules are also written as Claude Code permission rules, so they apply in Claude Code itself. Permission rules take effect in a folder only after you have opened Claude Code there once and accepted the trust prompt.

Approving a permission prompt in Claude Code is not the same as giving the OK a gate asks for.

**In the files:** `org.yaml` holds the gates. `.claude/settings.json` holds the matching permission rules.

Related:

- [Decisions and the pending list](/docs/concepts/decisions-and-pending-list/)
- [Departments](/docs/concepts/departments/)
- [Common problems](/docs/common-problems/#everyday-use)
