---
title: Install on macOS
description: Download the desktop app on an Apple silicon Mac, open it past the first-launch block and get Claude Code ready.
---

You need an Apple silicon Mac with macOS 13 (Ventura) or later. Intel Macs are not supported yet. Check [Before you begin](/docs/get-started/before-you-begin/) first.

## Install the app

1. Download the app: [ceo-of-agents-mac-arm64.dmg](https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases/latest/download/ceo-of-agents-mac-arm64.dmg). All files are on the [releases page](https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases/latest).
2. Open the `.dmg` file and drag **CEO of Agents** into **Applications**.

   You should now see CEO of Agents in your Applications folder.
3. Open CEO of Agents. The first time, macOS blocks it because the app is not notarized by Apple yet. It says the app cannot be opened. Click **Done**.
4. Open **System Settings**, then **Privacy & Security**. Scroll to **Security** and click **Open Anyway** next to "CEO of Agents". macOS asks for your Mac password.

   From then on the app opens normally.

   If you prefer Terminal, run this instead:

   ```bash
   xattr -dr com.apple.quarantine "/Applications/CEO of Agents.app"
   ```

   You should now see the app open on its "Get ready" screen.
5. If Claude Code is missing, the "Get ready" checklist tells you. Follow the [Claude Code setup guide](https://code.claude.com/docs/en/setup), then click **Check again**.

   You should now see Claude Code marked as ready. If Git is missing, the app tells you to run `xcode-select --install` in Terminal.

Next: [sign in](/docs/get-started/sign-in/).

## Update later

Click **Update app** in the top bar (it needs `gh` signed in), or download the new `.dmg`. See [Update the app and the plugin](/docs/how-to/update/).

If something goes wrong, see [Common problems](/docs/common-problems/).
