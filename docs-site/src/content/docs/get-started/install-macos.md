---
title: Install on macOS
description: Download the desktop app on an Apple silicon Mac, open it and get Claude Code ready.
---

You need an Apple silicon Mac with macOS 13 (Ventura) or later. Intel Macs are not supported yet. Check [Before you begin](/docs/get-started/before-you-begin/) first.

## Install the app

1. Download the app: [ceo-of-agents-mac-arm64.dmg](https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases/latest/download/ceo-of-agents-mac-arm64.dmg). All files are on the [releases page](https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases/latest).
2. Open the `.dmg` file and drag **CEO of Agents** into **Applications**.

   You should now see CEO of Agents in your Applications folder.
3. Open CEO of Agents. The first time, macOS asks if you are sure, because the app was downloaded from the internet. Click **Open**.

   You should now see the app open on its "Get ready" screen.
4. If Claude Code is missing, the "Get ready" checklist tells you. Follow the [Claude Code setup guide](https://code.claude.com/docs/en/setup), then click **Check again**.

   You should now see Claude Code marked as ready. If Git is missing, the app tells you to run `xcode-select --install` in Terminal.

Version 1.8.0 and earlier are not notarized by Apple: if macOS blocks one of them, see [Common problems](/docs/common-problems/#macos-blocks-version-180-or-earlier).

Next: [sign in](/docs/get-started/sign-in/).

## Update later

Click **Update app** in the top bar (it needs `gh` signed in), or download the new `.dmg`. See [Update the app and the plugin](/docs/how-to/update/).

If something goes wrong, see [Common problems](/docs/common-problems/).
