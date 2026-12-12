---
title: Skills
description: Built-in procedures your chief of staff runs when your words call for one, plus skills you bring yourself.
---

A skill is a procedure your agents follow. Your chief of staff has built-in skills for its routine work. It runs one when your words call for it. Examples include starting a session, taking in a new idea, recording a decision, writing a weekly brief, adding a department, handling product repositories and closing an org.

You do not call these skills. The only command you type is `/ceo-of-agents:init-fleet`, once.

You can also bring your own skills. In the app, the Skills view lets you connect a skill to a department. After setup, the optional "Bring your skills" step offers the same. Connected skills are recorded in your hq and reach your chats. Each department has its own helper agents that carry its connected skills.

Turning a skill off for your org is a plain edit to your hq's settings. Adding a skill to a department changes what that department can do, so treat it as a change to the department.

**In the files:** `company/skills.yaml` records connected skills. Copies live in `.claude/skills/`.

Related:

- [Chief of staff](/docs/concepts/chief-of-staff/)
- [Departments](/docs/concepts/departments/)
- [What's new](/docs/whats-new/)
