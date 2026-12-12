---
title: Sign in
description: Sign in to Claude from the app's Get ready checklist, or from the terminal.
---

Claude Code signs in to your Claude account on Anthropic's own page; the app never sees your password or tokens. An API key also works: if Claude Code already uses one, there is nothing to do here. With an API key, the app's personal skills area is not available, because it does not sync account skills. No GitHub sign-in is needed to create or use an org.

## Sign in from the app

1. On the "Get ready" screen, read the checklist: "Here is everything this app needs, all at once. Fix what is marked, then click Check again."
2. Click **Sign in**. A page opens in your browser.
3. Finish signing in there, then come back to the app.

   You should now see "You are signed in to Claude."

If the browser page asks you to paste a code, do not paste it in the app. Run `claude auth login` in Terminal (macOS) or a command window (Windows) and finish there.

## Sign in from the terminal

1. Run `claude`.
2. Type `/login` and follow the steps.

   You should now see Claude Code start without asking you to sign in again.

If sign-in fails, see [Common problems](/docs/common-problems/#sign-in).

Next: [create your first org](/docs/get-started/first-org/).
