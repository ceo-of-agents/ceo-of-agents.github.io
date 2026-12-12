---
title: Before you begin
description: What you need, what ceo-of-agents changes on your computer and what it uses, before you install it.
---

:::caution[Read this first]
ceo-of-agents runs on your own Claude Code, so it uses your plan's limits. No number is published yet for how much usage setup or daily use takes. Windows support is early and has been tested in automated builds only so far. Apple silicon Macs only for now.
:::

## What you need

- **Claude Code**, installed and signed in with your own Claude account. Sign-in happens on Anthropic's own page through Claude Code; an API key also works. The product does not state a specific plan tier. See [what Claude Code needs](https://code.claude.com/docs/en/setup) for details.
- **A supported Claude Code version.** The app supports Claude Code 2.1.326 or later, below 2.2.0, and checks this when it starts. On Windows it needs the native Claude Code build, not the older npm script (`claude.cmd`).
- **Git.** It keeps a safe history of your company's files. On macOS it comes with Apple's command line tools (`xcode-select --install`). On Windows, install [Git for Windows](https://git-scm.com/download/win); the defaults are fine.
- **macOS:** an Apple silicon Mac with macOS 13 (Ventura) or later. Intel Macs are not supported yet.
- **Windows:** Windows 10 or 11. Windows support is early and tested in automated builds only so far. Report issues on the [desktop app issues page](https://github.com/ceo-of-agents/ceo-of-agents-desktop/issues).

You do not need Node, Python, a server or scheduled jobs. Extra API keys are not needed either.

A GitHub account is optional. Your org works on this computer alone ("Local only"), and you can connect a backup on GitHub later. The GitHub CLI (`gh`) is optional too. You need it for agents that open pull requests, and for the in-app update button on macOS.

## What it changes on your computer

- **A new folder you pick.** It must be empty. It becomes your org's hq: a git repository of plain text files, including `org.yaml`, `CLAUDE.md`, `company/state.md`, `company/decision-queue.md`, `decisions/`, `departments/<id>/charter.md`, `inbox/`, `.claude/agents/` and `.claude/settings.json`. The settings file enables the plugin for that folder and holds permission rules that match your approval rules.
- **The plugin, at project scope.** It loads only in that folder. Installing records the marketplace and keeps a cached copy under `~/.claude/plugins/`. The plugin's own README calls that cache harmless.
- **Your user-level Claude Code settings.** The app does not write your `~/.claude/settings.json`. It reads a few keys from it.
- **Nothing online.** Setup never pushes anything. It asks before saving the first version of your files: nothing leaves this computer.

If you choose "I already have a system" during setup, the app asks one yes or no per group. It then reads the names, structure and counts of your `~/.claude` skills and agents, installed plugins, MCP server names, `CLAUDE.md` headings and a notes folder. It never changes your files and copies nothing unless you ask.

## What it uses

Every chat runs on your own Claude Code, so it uses your plan's limits. The app never asks for your password, never sees your password or tokens and never calls the Claude API itself. Your plan, your limits and your permission rules stay as they are.

By default the chief of staff and the departments run on Opus, and their helpers run one tier down (Sonnet). The top model plans and cheaper models do the work.

No number is published for the usage or cost of setup or daily use, so none is given here. The app shows your plan usage (session and week, as percentages), read from Claude Code, and warns you at 80%. Refreshing that display makes no model call.

## Terminal path

If you prefer Claude Code directly, you do not need the app.

1. Make a parent folder and an empty hq folder inside it, for example `acme/acme-hq`.
2. Open a terminal in the hq folder and run these two commands, one at a time:

   ```bash
   claude plugin marketplace add ceo-of-agents/ceo-of-agents-core
   ```

   ```bash
   claude plugin install ceo-of-agents@ceo-of-agents --scope project
   ```

   Inside Claude Code you can run `/plugin marketplace add ceo-of-agents/ceo-of-agents-core`, then `/plugin install ceo-of-agents@ceo-of-agents` and pick project scope. In the Add Marketplace field, type only `ceo-of-agents/ceo-of-agents-core`, never both lines at once.

   The plugin loads only in a new Claude Code session, so start Claude Code in the hq folder after installing.
3. Start Claude Code in that folder with `claude`.
4. Type `/ceo-of-agents:init-fleet`. It is the only command you ever type. You say everything else in plain words.

### What the setup asks

The setup first asks your chat language. Then it asks "Start fresh" or "I already have a system", and then Express or Full setup.

- **Express** asks four things: language, purpose (job, product, startup, company or personal), org name, and departments (suggested, or your pick). Every other answer takes a default. You see the defaults in a summary and can change them before anything is written.
- **Full setup** also asks what the org does and why, the file language, names for the chief of staff and the departments, approval rules and models, an optional GitHub repo and product repos, and how agents sign their work.

Before writing, it warns you that it will write into the folder's `.claude/` folder, and Claude Code asks you to approve that. It asks before saving the first version, and it never pushes anything online. These are the same questions the app asks. See [your first org](/docs/get-started/first-org/).

Install once, at project scope only. The source is on GitHub: [ceo-of-agents-core](https://github.com/ceo-of-agents/ceo-of-agents-core) and [ceo-of-agents-desktop](https://github.com/ceo-of-agents/ceo-of-agents-desktop).

Next: [install on macOS](/docs/get-started/install-macos/) or [install on Windows](/docs/get-started/install-windows/).
