---
title: Common problems
description: The messages you may see, what happened and what to do, in the order you meet them.
---

Each item gives the message, what happened and what to do. They follow the order you meet them: install, sign in, create your org, everyday use, update.

## Install

### macOS blocks version 1.8.0 or earlier

**What happened:** versions up to 1.8.0 are not notarized by Apple, so macOS blocks the first open. Later versions are, and open normally.

**What to do:** download the [latest version](https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases/latest) and replace the old app in **Applications**. Your orgs and settings stay. To open the old version anyway, click **Done**, open **System Settings**, then **Privacy & Security**, scroll to **Security** and click **Open Anyway**.

### "Windows protected your PC"

**What happened:** the installer is not signed yet, so Windows warns you.

**What to do:** click **More info**, then **Run anyway**.

### "Claude Code is not installed yet. This app runs on it. Install it, then click Check again."

**What happened:** the app cannot find Claude Code.

**What to do:** install it with the [Claude Code setup guide](https://code.claude.com/docs/en/setup). On Windows, run this in PowerShell, then click **Check again**:

```powershell
irm https://claude.ai/install.ps1 | iex
```

### "Claude Code was found only as an older npm script (claude.cmd), which this app cannot start. Install the native version of Claude Code, then click Check again."

**What happened:** Windows has only the older npm version of Claude Code.

**What to do:** install the native build with the PowerShell command above, then click **Check again**.

### "Claude Code <version> is not supported by this app. Supported versions: <range>. Install a supported version, then click Check again."

**What happened:** your Claude Code version is outside the range the app supports (2.1.326 or later, below 2.2.0).

**What to do:** install a version in the range the message shows, then click **Check again**.

### "Git comes with Apple's developer tools, which are not installed yet. Open Terminal, run xcode-select --install, accept the install (the defaults are fine), then click Check again."

**What happened:** Git is missing on your Mac.

**What to do:** do what the message says.

### "Git is not installed yet. Download Git for Windows, run the installer and keep clicking Next..."

**What happened:** Git is missing on your Windows computer.

**What to do:** download [Git for Windows](https://git-scm.com/download/win), run the installer, keep clicking **Next**, then click **Check again** in the app.

## Sign in

### "The sign-in did not finish in 10 minutes. The most likely cause is that the browser page was left open or closed before you confirmed. Click Try again and complete it in the browser."

**What happened:** the app did not see you confirm in the browser.

**What to do:** click **Try again** and finish the steps in the browser.

### "Could not start the sign-in. Check that Claude Code is installed, then click Try again."

**What happened:** the app could not start Claude Code's sign-in.

**What to do:** check Claude Code is installed (see above), then click **Try again**.

### The browser page asks you to paste a code

**What happened:** this sign-in page needs a code pasted into Claude Code, not into the app.

**What to do:** do not paste it in the app. Run `claude auth login` in Terminal (macOS) or a command window (Windows) and finish there.

## Create your org

### "We could not install the ceo-of-agents add-on. This is usually a network problem: check your internet connection, then click Try again. If it keeps failing, click Copy details."

**What happened:** the plugin install did not finish.

**What to do:** check your internet connection, then click **Try again**. If it keeps failing, click **Copy details**. If the app tells you to open a terminal in the org folder, run this there:

```bash
claude plugin install ceo-of-agents@ceo-of-agents --scope project
```

### "This folder is not empty. Pick a folder with nothing in it, or create a new one in the dialog."

**What happened:** the folder you picked already has files in it.

**What to do:** pick an empty folder or create a new one in the dialog.

### "A .DS_Store file counts as content. Remove it (in Terminal: rm -f .DS_Store in that folder), then choose the folder again."

**What happened:** macOS left a hidden `.DS_Store` file in the folder.

**What to do:** run `rm -f .DS_Store` in that folder, then choose it again.

### "Pick a real, empty folder."

**What happened:** the folder you picked is a link to another folder.

**What to do:** pick a real folder, not a link.

### "The app cannot write to this folder."

**What happened:** you do not have permission to write there.

**What to do:** pick another folder, such as one in your home folder.

### "The org was not created" or "Created with problems"

**What happened:** setup stopped before it finished, or finished with errors.

**What to do:** click **Try again**. Your answers are kept until you close this window. Stopping keeps the files already written: nothing is deleted.

### "Local only: your company is saved on this computer..."

This is not an error. Your org lives on this computer alone. You can connect a backup on GitHub later.

## Everyday use

### Your chief of staff runs without its skills, or an old version loads

**What happened:** the plugin is installed for another folder or at two scopes. It can also happen after you move or clone the folder again. Session start warns you when the plugin is in more than one scope.

**What to do:** in the hq folder, run:

```bash
claude plugin install ceo-of-agents@ceo-of-agents --scope project
```

Then restart Claude Code. To check it, run `claude plugin list --json` and look at the ceo-of-agents entries: the one with scope "project" must have a `projectPath` equal to the hq folder and `enabled` true. To remove an extra user-scope copy, run:

```bash
claude plugin uninstall ceo-of-agents@ceo-of-agents --scope user
```

### Permission rules do not apply

**What happened:** Claude Code has not been opened in that folder yet, so it has not asked you to trust it.

**What to do:** run `claude` once in that folder and accept the trust prompt.

### "No org found in this folder. Pick the folder that contains org.yaml and CLAUDE.md, or a folder above it."

**What happened:** the folder you picked is not an org's hq.

**What to do:** pick the folder that contains `org.yaml` and `CLAUDE.md`, or a folder above it.

### "Usage limit reached (...): this run stopped. It resets at (time)."

**What happened:** you reached a limit of your Claude plan, so the run stopped.

**What to do:** wait for the reset time shown in the message.

## Update

### The plugin update fails

**What happened:** the update could not fetch the new version.

**What to do:** in the hq folder, run these one at a time:

```bash
claude plugin marketplace update ceo-of-agents
```

```bash
claude plugin update ceo-of-agents@ceo-of-agents --scope project
```

Then restart Claude Code. The new version loads only in a new session. If your git rewrites GitHub HTTPS addresses to SSH (an `insteadOf` rule) and no SSH key is loaded, load your key with `ssh-add` or remove that rule.

### Pasting both install lines into "Add Marketplace" fails

**What happened:** the field accepts one value, not two lines.

**What to do:** do it one line at a time. Type only `ceo-of-agents/ceo-of-agents-core` in that field.

Still stuck? Report it on the [desktop app issues page](https://github.com/ceo-of-agents/ceo-of-agents-desktop/issues).
