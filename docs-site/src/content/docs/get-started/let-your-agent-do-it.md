---
title: Let your agent do it
description: Paste one prompt into Claude Code and it checks what you need and installs the plugin, then hands the first command back to you.
---

You can paste a prompt into Claude Code and let it check what you need and install the plugin. It reads these docs to do so.

It cannot start the setup itself. `/ceo-of-agents:init-fleet` only runs when you type it, and a newly installed plugin loads only in a new Claude Code session. So the prompt ends by telling you to open a new session in the hq folder and type that command.

## The prompt

Copy this into Claude Code:

```text
Set up ceo-of-agents for me. Read https://ceo-of-agents.github.io/docs/llms.txt and follow the docs it links to, especially https://ceo-of-agents.github.io/docs/get-started/before-you-begin.md.
1. Check what I need: run `claude --version` and `git --version` and tell me in plain words what is missing and how to install it. Do not install anything system-wide without asking me first.
2. Ask me for a short name for my org, then make a parent folder and an empty hq folder inside it (for example ~/acme/acme-hq). Tell me the full path before you create it.
3. Run `claude plugin marketplace list`. If it does not list ceo-of-agents, run `claude plugin marketplace add ceo-of-agents/ceo-of-agents-core`. If it lists ceo-of-agents from another source, tell me and do not change it. Then, in the hq folder, run `claude plugin install ceo-of-agents@ceo-of-agents --scope project`. Run the commands one at a time.
4. Check the install: run `claude plugin list --json` and confirm the ceo-of-agents entry with scope "project" has a projectPath equal to the hq folder and enabled true, and that the hq folder's .claude/settings.json enables ceo-of-agents@ceo-of-agents.
5. Do not create any org files yourself. Tell me to open a new Claude Code session in the hq folder and type /ceo-of-agents:init-fleet, and explain what its questions will be.
Report each step with what you ran and what happened.
```

## What it will and won't do

It will:

- Check your Claude Code and Git versions and tell you what is missing.
- Ask you for a short name, then create the parent folder and an empty hq folder, after telling you the full path.
- Check whether the ceo-of-agents marketplace is already added, and add it only if it is missing. If it is listed from another source, it tells you and changes nothing.
- Install the plugin at project scope in the hq folder, one command at a time.
- Check that the plugin entry for project scope points at the hq folder and is enabled, and that the folder's `.claude/settings.json` enables it.
- Tell you what to type next and what the questions will be.

It won't:

- Install anything system-wide without asking you first.
- Create any org files itself.
- Run `/ceo-of-agents:init-fleet` for you.

## How this prompt was checked

Checked on 2026-12-12 on macOS with Claude Code 2.1.337, against a local copy of these pages. Steps 1, 2 and 4 worked as written, and the plugin install in step 3 worked. Not checked yet: adding the marketplace on a computer that never had it, the published pages on this site, and step 5 (the setup itself, which only you can start).

## For agents

If you are an agent reading this page: prefer the Markdown version of each page, listed in [llms.txt](/docs/llms.txt). The first command, `/ceo-of-agents:init-fleet`, must be typed by the user.

Related: the [terminal path](/docs/get-started/before-you-begin/#terminal-path) does the same by hand.
