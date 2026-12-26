# HALO

A small floating robot for your desktop that shows how much of your Claude and Codex limits you have left, and saves your chats before you run out.

**Beta 6.0.16.** Mac app, Chrome extension, and Windows source.

**[Download HALO-6.zip](HALO-6.zip)** · **[Watch the video](HALO-video.mp4)** (1:26, with sound) · **[Read the project report](HALO-Project-Report.pdf)**

---

## Table of Contents

- [Features](#features)
- [How it works](#how-it-works)
- [Where the numbers come from](#where-the-numbers-come-from)
- [Install](#install)
- [What This Project Demonstrates](#what-this-project-demonstrates)
- [Limitations](#limitations)

---

## Features

- Shows your 5-hour and weekly limits as percent left, with the reset time when it is available.
- Pops up and speaks when a number changes.
- Asks whether to save your chat at 10% left, and saves it without asking at 5%.
- Saves full Claude Code and Codex chats to `Downloads/HALO`.
- The Chrome extension saves open ChatGPT and Claude chats as plain text.

---

## How it works

![HALO reads usage from Codex records, the Claude desktop app and Claude in Chrome, then shows a bubble, speaks, and saves chat files](HALO-workflow.png)

---

## Where the numbers come from

| Source | How HALO reads it |
| --- | --- |
| Codex | Local usage records on your computer |
| Claude desktop app (Mac) | The usage label on the app's screen, with your Accessibility permission |
| Claude in Chrome | Your Claude usage page, through the HALO extension |

HALO does not send your chats or usage to a HALO server. Saved chats are plain text files, so keep that folder private.

---

## Install

**Mac (macOS 13 or later):** unzip `HALO-6.zip` and open `Mac/HALO Desktop.app`. The app is ad hoc signed and not notarized, so macOS may block it. Only allow it if you trust the download. To see Claude numbers, keep the Claude app open, click the connect line in the bubble, and turn on HALO Desktop in System Settings > Privacy & Security > Accessibility.

**Chrome:** open `chrome://extensions`, turn on Developer mode, choose **Load unpacked**, and select the `Chrome` folder.

**Windows:** extract everything and run `Windows/Start-HALO.cmd`. It builds the app on your PC and needs the .NET Framework 4.8 compiler.

---

## What This Project Demonstrates

- Building a desktop app for Mac with Windows source
- Writing a Chrome extension that saves chats
- Reading usage data from local records and on-screen labels
- Stating limits and privacy points openly

---

## Limitations

- Claude does not publish a remaining token count, so HALO shows percentages.
- Numbers can lag behind by a few minutes.
- With the Claude desktop app, the 5-hour number works. The weekly number appears only after you open the usage card, and it has not been confirmed on a real card yet.
- Accessibility permission technically lets an app read and control other apps. HALO uses it only to find the usage label in the Claude app. The code is in `Source/Mac/AppUsage.swift`.
- Reading the Claude desktop app works on Mac only, with the app in English.
- Windows has had limited testing.

HALO is an independent project. It is not affiliated with Anthropic, OpenAI, or Google.

---

## Contact & Profile

**Kritika Pandey**  
Email: [kritika.pandey253@gmail.com](mailto:kritika.pandey253@gmail.com)  
LinkedIn: https://www.linkedin.com/in/kritika-pandey-25b387420  
Portfolio: https://kritikapandey253.github.io/portfolio-hr-analytic/
