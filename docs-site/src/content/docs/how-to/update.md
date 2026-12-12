---
title: Update the app and the plugin
description: Update the desktop app on macOS or Windows, update the plugin from the terminal, and see how your hq changes only when you say OK.
---

An update never changes your hq by itself. At session start your chief of staff offers to apply any changes, and nothing changes until you say OK.

## Update the app

**macOS**

1. Click **Update app** in the top bar. It needs `gh` (the GitHub CLI) signed in.
2. If you do not use `gh`, download the new `.dmg` from the [releases page](https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases/latest) and replace the app in Applications.

**Windows**

1. Download the new `ceo-of-agents-Setup.exe` from the [releases page](https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases/latest).
2. Run it over the old one. The in-app update button is macOS only.

You should now see the new version when you open the app.

## Update the plugin

The app bundles the plugin. If you use the terminal path, or an update fails, update it by hand. Run these in the hq folder, one at a time:

```bash
claude plugin marketplace update ceo-of-agents
```

```bash
claude plugin update ceo-of-agents@ceo-of-agents --scope project
```

Then restart Claude Code. The new version loads only in a new session.

To check the result, run `claude plugin list --json`. The ceo-of-agents entry with scope "project" should show the new version, a `projectPath` equal to the hq folder and `enabled` true. The new version loads at your next session start.

If the update fails and your git rewrites GitHub HTTPS addresses to SSH (an `insteadOf` rule) with no SSH key loaded, load your key with `ssh-add` or remove that rule. Then run the commands again.

For other errors, see [Common problems](/docs/common-problems/#update).
