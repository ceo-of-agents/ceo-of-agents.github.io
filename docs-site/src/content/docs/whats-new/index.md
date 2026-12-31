---
title: "What's new"
description: All changes to the ceo-of-agents plugin and desktop app, with links to the full history.
---

All changes since the first versions; full history: [plugin changelog](https://github.com/ceo-of-agents/ceo-of-agents-core/blob/main/CHANGELOG.md) and [app releases](https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases).

## Plugin

- **0.54.0** (2026-12-31): warn after an hq commit when a stream outcome was not recorded.
- **0.53.0** (2026-12-30): keep a derived state of each stream, rebuilt from its diary.
- **0.52.0** (2026-12-29): follow long-running subjects as streams, in place of initiatives.
- **0.51.1** (2026-12-27): accept a finished result written in an earlier turn.
- **0.51.0** (2026-12-26): make dispatched departments wait for their workers.
- **0.50.0** (2026-12-26): mark a finished result so a front end can open it.
- **0.49.3** (2026-12-25): describe the app as a writer of scheduled results.
- **0.49.2** (2026-12-24): read the report of a scheduled run from its log.
- **0.49.1** (2026-12-24): accept scheduled task records written by the desktop app.
- **0.49.0** (2026-12-22): add the rules for scheduled tasks.
- **0.48.0** (2026-12-22): add the schedule-task approval gate for scheduled tasks.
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
- **0.33.0** (2026-12-05): express setup with documented defaults.
- **0.32.0** (2026-12-05): plainer onboarding for first-time users, and app users are pointed to the connector editor.
- **0.31.0** (2026-12-05): the lines you read address you as "you".
- **0.30.0** (2026-12-05): the lines you read are written in your chat language.
- **0.29.0** (2026-12-05): in the app, terminal-only steps are replaced by the matching app action.
- **0.28.0** (2026-12-05): your chief of staff talks in titles and keeps internal codes out of chat.
- **0.27.0** (2026-11-29): the instruction file of a new hq is shorter.
- **0.26.1** (2026-11-29): pushes from product repo clones are allowed.
- **0.26.0** (2026-11-29): an optional org icon file is documented in the hq layout.
- **0.25.1** (2026-11-25): GitHub details stay out of chat for a non-technical user.
- **0.25.0** (2026-11-25): your task list can have categories, and your chief of staff can edit an existing scheduled task.
- **0.24.0** (2026-11-25): a warning when the plugin is installed in more than one place.
- **0.23.0** (2026-11-21): voice setup for drafts asks for the tone you want first.
- **0.22.0** (2026-11-21): the voice file is found without a setting, and every draft comes in one format.
- **0.21.0** (2026-11-20): a voice for drafts written under your name, and short tips at session start.
- **0.20.0** (2026-11-19): a quiet start for chats renewed mid-way, and sub-items under pending items and tasks.

### Earlier versions

Versions 0.1.1 to 0.11.0 predate the changelog; their release date below is the day they were published on GitHub.

- **0.19.0** (2026-11-18): departments hand file changes to helper agents and limit their shell commands.
- **0.18.0** (2026-11-18): open work your chief of staff holds goes on the pending list, and you can choose to be asked instead of blocking risky commands.
- **0.17.0** (2026-11-18): an optional task list, closing and reopening an org, plain wording for non-technical users, and leaner state files.
- **0.16.0** (2026-11-18): permission rules allow routine actions and block destructive commands in every mode.
- **0.15.1** (2026-11-18): safer permission rules for git and GitHub.
- **0.15.0** (2026-11-18): permission rules follow your approval levels, and outward changes are recorded in the same turn.
- **0.14.0** (2026-11-17): pending items are tagged by kind, plugin skills run without a prompt, and the size of the boot files is checked.
- **0.13.0** (2026-11-07): a removed department's folder is archived instead of deleted.
- **0.12.0** (2026-11-07): one folder per piece of long-running work, folder indexes, and a clean-up step in the weekly brief.
- **0.11.0** (2026-11-07): repos are marked protected or not, procedures move into skills, and new hqs get an archive folder.
- **0.10.0** (2026-11-07): a personal org type with a private folder, and advisory departments for health, money and paperwork.
- **0.9.0** (2026-11-07): setup asks the chat language first, and repos that do not exist yet can be registered.
- **0.8.1** (2026-11-07): one project-level install of the plugin is the supported way.
- **0.8.0** (2026-11-07): setup no longer asks about connectors of other accounts.
- **0.7.0** (2026-11-07): the plugin checks your hq version at session start and proposes upgrades.
- **0.6.0** (2026-11-07): product repos and an optional roadmap board can be registered.
- **0.5.0** (2026-11-07): vision and strategy files, and a plainer setup question about approvals.
- **0.4.0** (2026-11-07): a reason is required for every elevated access, with clearer task-splitting rules.
- **0.3.0** (2026-11-07): the setup wizard is renamed, and internal procedures are hidden from the slash menu.
- **0.2.0** (2026-11-07): the chief of staff gets a name, and the org gets a purpose setting.
- **0.1.1** (2026-11-07): shared rules for a group of orgs live in their own repo, and read-only and hands-on helper agents are added.

## Desktop app

- **1.8.0** (2026-12-30): waiting cards show their stream, and you can filter the cards and the timeline by stream; a stream's page shows its summary and open questions; a click on a group card opens its detail; long quotes no longer make the chat scroll sideways.
- **1.7.0** (2026-12-30): streams. Your long-running subjects have their own section in the side panel, each with where you stand, latest events and waiting items; the app can find the first ones in your history.
- **1.6.1** (2026-12-29): finished documents, pictures and, on macOS, local web pages open beside the chat; a right click in a text field shows the edit menu; cards follow your files again when file watching stops.
- **1.5.0** (2026-12-26): edit a scheduled task or withdraw its approval, a clearer permission card, and a warning before you interrupt Claude while it works.
- **1.4.0** (2026-12-25): record scheduled results in a locked run; resize the side panel, and a shortcut for it on Windows and 5 more.
- **1.3.0** (2026-12-24): scheduled tasks. Create a task that Claude runs for your org even with your computer off, pick what it may use, try it first, then see what each run reported; pause, change or delete it from the app.
- **1.2.0** (2026-12-23): copy or reply to any message, or to a selected passage; choose model and effort in one place; see when a newer Claude Code is out and update it from the app. Also fixes, including the window that stopped taking clicks.
- **1.1.0** (2026-12-22): what waits on you is sorted by due date and urgency, or in the order you choose; running work shows what each department's helpers are doing.
- **1.0.0** (2026-12-19): a new look for the whole app: chat, side panel, org chart, running work, settings, skills and the first-run screens.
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
- **0.1.6** (2026-12-05): reply quotes, message state ticks, stop and replace, item titles instead of codes, and who is working on what.
- **0.1.5** (2026-12-01): pending items open in the focus view, which always closes.
- **0.1.4** (2026-11-30): item codes in chat are clickable even in code formatting.
- **0.1.3** (2026-11-29): a Windows installer, plugin update errors are explained, and pending items open from chat.
- **0.1.2** (2026-11-27): typing stays fast in long chats.
- **0.1.1** (2026-11-25): "Check for Updates" in the app menu.
- **0.1.0** (2026-11-25): first release of the desktop app.
