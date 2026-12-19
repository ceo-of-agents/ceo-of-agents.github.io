---
title: "What's new"
description: Recent changes to the ceo-of-agents plugin and desktop app, with links to the full history.
---

Recent changes; full history: [plugin changelog](https://github.com/ceo-of-agents/ceo-of-agents-core/blob/main/CHANGELOG.md) and [app releases](https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases).

## Plugin

- **0.47.0** (2026-12-18): the pending list is ordered by due date, and you can set your own order.
- **0.46.0** (2026-12-17): pending items and tasks can have a due date.
- **0.45.2** (2026-12-16): after a context compaction, you are reminded to save unsaved records to your hq.
- **0.45.1** (2026-12-15): a resumed chat chapter has its card refreshed in the same turn.
- **0.45.0** (2026-12-15): setting up a new hq is faster: your chief of staff asks, confirms, then creates everything in one step.
- **0.44.0** (2026-12-15): the new-hq setup can create the hq from a prepared answers file.
- **0.43.0** (2026-12-15): your hq is kept as memory when a long session is compacted.
- **0.42.0** (2026-12-15): the shell commands a department runs on its own are now checked against safety rules.
- **0.41.0** (2026-12-15): topic cards have no states any more. They carry a one-line summary of where you stand, plus period summaries.
- **0.40.2** (2026-12-14): the inbox "hold" flag is now documented.
- **0.40.1** (2026-12-14): departments wait for their helper agents to finish before handing work back.
- **0.40.0** (2026-12-14): chat chapters with topic cards, and a message to resume an earlier chapter.
- **0.39.0** (2026-12-12): each department has its own helper agents that carry the department's connected skills.
- **0.38.0** (2026-12-06): connected skills are recorded in `company/skills.yaml`.
- **0.37.0** (2026-12-05): pending actions can have an optional owner.
- **0.36.0** (2026-12-05): department looks (icon, colour, picture) are kept in `company/looks.yaml`.
- **0.35.0** (2026-12-05): breaking change. The voice file and the draft-as-ceo skill were removed.
- **0.34.0** (2026-12-05): a setup path for people who already have their own system.

## Desktop app

- **0.1.20** (2026-12-17): due dates show on waiting cards, and overdue items go to the top of the lists. Also build and test fixes.
- **0.1.19** (2026-12-16): changes to your hq records are saved before a chat is renewed. Includes the 0.1.18 changes.
- **0.1.18** (2026-12-16): not published as a release; its fix (the usage indicator stays visible on every screen) ships in 0.1.19.
- **0.1.17** (2026-12-16): fix: each reply quote stays above the part it answers.
- **0.1.16** (2026-12-15): chats start in auto mode and show when they fall back. Interface language setting. Long chats are compacted mid-turn. Reply quotes sit above the part they answer.
- **0.1.15** (2026-12-15): clearer onboarding when Claude Code is out of date, and a missing add-on installs automatically. Attachments open in a gallery viewer. Clearer git errors.
- **0.1.14** (2026-12-15): a timeline for chat chapters, a distinct "needs your input" badge on the org icon, and a full-screen viewer for attachments.
- **0.1.13** (2026-12-14): chat chapters with a hover index and resumable old chapters. Connect well-known services and manage claude.ai connectors.
- **0.1.12** (2026-12-12): connected skills also reach a department's own helper agents. Clearer Claude sign-in wording.
- **0.1.11** (2026-12-12): installers are attached under fixed names to each release.
- **0.1.10** (2026-12-06): Skills actions and editor, and "Bring your skills" after setup.
- **0.1.9** (2026-12-06): custom looks for departments, your chief of staff and you. A skills view. Connected skills reach chats. Voice settings removed.
- **0.1.8** (2026-12-05): guided onboarding with clear errors and one requirements screen. Express setup. "I already have a system". Connectors in Settings.
- **0.1.7** (2026-12-05): the plugin ships inside the app download.
