<p align="center">
  <img src="assets/banner.svg" alt="Undiscord · All DMs" width="100%">
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/mubashirX/undiscord-all-dms/main/undiscord-all-dms.user.js"><img src="https://img.shields.io/badge/Install-Userscript-5865F2?style=for-the-badge&logo=tampermonkey&logoColor=white" alt="Install userscript"></a>
  <a href="https://github.com/victornpb/undiscord"><img src="https://img.shields.io/badge/Based%20on-Undiscord-EB459E?style=for-the-badge&logo=discord&logoColor=white" alt="Based on Undiscord"></a>
  <img src="https://img.shields.io/badge/License-MIT-57F287?style=for-the-badge" alt="MIT license">
</p>

<p align="center">
  <b>Delete your own messages from <i>every</i> Discord DM, automatically, one DM after another.</b><br>
  No more opening each chat, clicking “current”, pressing Start, confirming, and repeating.
</p>

---

## ✨ What it does

[Undiscord](https://github.com/victornpb/undiscord) by **victornpb** is a great tool for deleting your messages in a Discord channel or DM. But if you have dozens of DMs you have to open each one and run it again by hand.

**Undiscord · All DMs** adds one button, **Load ALL my DMs**. It gets your DM list from Discord and queues every conversation. Press **Start** once and it works through all of them by itself.

<p align="center">
  <img src="assets/demo.svg" alt="Animation showing the script going through each DM and deleting your messages" width="90%">
</p>

## 🖼️ The interface

<p align="center">
  <img src="assets/screenshot.png" alt="Undiscord All DMs window: All DMs card, live stats for deleted, failed, current chat and elapsed time, and the log" width="85%">
</p>

A quiet, focused window: one-click **All DMs** at the top, a live stats strip (deleted · failed · chat *x / N* · elapsed), a thin progress line and a readable log. **Streamer mode** hides names and IDs so you can share your screen safely.

## 🚀 Install

1. Install a userscript manager such as **[Tampermonkey](https://www.tampermonkey.net/)** (Chrome, Firefox, Edge, Opera, Safari).
2. Click **[➜ Install Undiscord · All DMs](https://raw.githubusercontent.com/mubashirX/undiscord-all-dms/main/undiscord-all-dms.user.js)**. Tampermonkey opens an install page; click **Install**.
3. If you already have the original *Undiscord* installed, **disable it** in the Tampermonkey dashboard so you don't get two trash buttons.

> [!TIP]
> If the install page doesn't open, open the `.user.js` file in this repo, click **Raw**, copy everything, then go to Tampermonkey → **Create a new script…**, paste it, and save with <kbd>Ctrl</kbd>+<kbd>S</kbd>.

Updates come in through Tampermonkey's normal update check.

## 🕹️ Usage

| Step | What to do |
|:---:|---|
| **1** | Open **[discord.com/app](https://discord.com/app)** in your browser (not the desktop app). |
| **2** | Click the 🗑️ **trash icon** in the top-right toolbar to open the Undiscord window. |
| **3** | At the top of the sidebar, click **Load ALL my DMs**. Your open DMs **and closed DMs with friends** are queued, and your user ID is filled in. |
| **4** | *(Optional)* Untick **Include group DMs** or **Include closed DMs with friends** before loading. |
| **5** | Click **▶ Delete** and confirm once. It now goes through every DM by itself. Watch the log; press **Stop** at any time. |

All of Undiscord's filters still work and apply to **every** DM in the run: text search, `has: link` / `has: file`, regex pattern, message ID range and date range.

## 🆚 What's different from the original

| | Undiscord | **Undiscord · All DMs** |
|---|:---:|:---:|
| Delete your messages in one DM | ✅ | ✅ |
| Fill in **all** your DMs with one click | ❌ | ✅ |
| Finds **closed** DMs with friends (and closes them again after) | ❌ | ✅ |
| One confirmation for the whole run | ❌ | ✅ |
| One broken DM doesn't stop the whole run | ❌ | ✅ |
| Shows the person's name for each DM in the log | ❌ | ✅ |
| Fixed waiting bug when Discord rate-limits searches | ❌ | ✅ |
| Live stats: total deleted / failed across all DMs, current chat x / N | ❌ | ✅ |
| Redesigned window with its own dark theme | ❌ | ✅ |

## 📦 DMs you already closed

Discord's DM list only contains DMs that are **open in your sidebar**. There are two ways to reach closed ones:

**Closed DMs with friends: automatic.** With **Include closed DMs with friends** ticked, *Load ALL my DMs* asks Discord for your DM with each friend (one per second). This returns the existing conversation, even if you closed it. **Nothing is sent to anyone.** DMs that had to be reopened are **closed again** when the run ends, so your sidebar looks the same as before.

**Closed DMs with people who aren't your friends: data package.**

1. In Discord, go to **User Settings → Data & Privacy → Request all of my data** and wait for the email.
2. Unzip the package.
3. In the Undiscord window, open **Wipe archive**, pick `messages/index.json`, then press **Delete messages**.

This covers every conversation you've ever had, including servers. Conversations you can no longer access are skipped automatically.

> [!NOTE]
> If Discord asks for a captcha while looking up friends, the lookup stops and everything found so far stays queued. Use the data package for the rest.

## 🐢 Speed & rate limits

Discord limits how fast you can search and delete. The script slows itself down when Discord asks it to, so a run over many DMs **can take hours**. Leave the tab open and let it run. You can change the delays under **Advanced settings** but the defaults are safest.

## ❓ Troubleshooting

<details>
<summary><b>I don't see the trash icon</b></summary>

Make sure you're on `discord.com` in a browser, that the script is enabled in Tampermonkey, and reload the page. It shows up next to the inbox/help icons in the top-right.
</details>

<details>
<summary><b>"Could not load DMs" / token errors</b></summary>

Reload Discord and try again. If it still fails, paste your token manually under **Advanced settings → Token**. **Never share your token with anyone.**
</details>

<details>
<summary><b>A DM shows an error in the log</b></summary>

That's fine. The script logs it and moves on to the next DM. This can happen with deleted accounts or DMs you no longer have access to.
</details>

<details>
<summary><b>Will this delete the other person's messages?</b></summary>

No. Discord only lets you delete **your own** messages. The author ID is set to you automatically.
</details>

## ⚠️ Disclaimer

Automating user accounts is against [Discord's Terms of Service](https://discord.com/terms). Use this at your own risk. **Deleted messages cannot be recovered.** This project is not affiliated with Discord or with the original Undiscord project.

## ❤️ Credits

This is a small modification of **[Undiscord](https://github.com/victornpb/undiscord)** by **[victornpb](https://github.com/victornpb)** and contributors. Almost all of the work is theirs. If this helps you, please ⭐ **[star the original project](https://github.com/victornpb/undiscord)** and consider **[supporting the author](https://www.buymeacoffee.com/vitim)**.

## 📄 License

[MIT](LICENSE), the same as the original. Attribution to the original project is kept in the code, this README and the license, as the original license requires.
