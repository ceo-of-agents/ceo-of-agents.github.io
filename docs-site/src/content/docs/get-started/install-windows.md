---
title: Install on Windows
description: Install the desktop app on Windows 10 or 11 (early support), then Claude Code and Git.
---

:::caution[Early support]
Windows support is early and tested in automated builds only so far. Report issues on the [desktop app issues page](https://github.com/ceo-of-agents/ceo-of-agents-desktop/issues).
:::

You need Windows 10 or 11. The app installs for your user only, under `%LOCALAPPDATA%\Programs\CEO of Agents`, and needs no admin rights.

## Install the app

1. Download [ceo-of-agents-Setup.exe](https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases/latest/download/ceo-of-agents-Setup.exe) and run it.

   The installer is not signed yet, so Windows may show "Windows protected your PC". Click **More info**, then **Run anyway**.

   You should now see CEO of Agents open on its "Get ready" screen.
2. Install Claude Code, the native build. Open PowerShell and run:

   ```powershell
   irm https://claude.ai/install.ps1 | iex
   ```

   The app's own text says this takes about 2 minutes. The app needs the native build, not the older npm script (`claude.cmd`).

   You should now see Claude Code marked as ready after you click **Check again**.
3. If Git is missing, download [Git for Windows](https://git-scm.com/download/win), run the installer and keep clicking **Next**. The defaults are fine. Then click **Check again** in the app.

   You should now see every item on the checklist marked as ready.

Next: [sign in](/docs/get-started/sign-in/).

## Update later

Download the new `Setup.exe` and run it over the old one. The in-app update button is macOS only. See [Update the app and the plugin](/docs/how-to/update/).

If something goes wrong, see [Common problems](/docs/common-problems/).
