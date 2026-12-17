<p align="center"><img src="assets/banner.png" alt="ReadHarbor banner" width="100%"></p>

# ReadHarbor

**Your articles. Your file. No account.**

[![CI](https://github.com/rafixbo/readharbor/actions/workflows/ci.yml/badge.svg)](https://github.com/rafixbo/readharbor/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/rafixbo/readharbor)](https://github.com/rafixbo/readharbor/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-installable-0e7c86.svg)](https://rafixbo.github.io/readharbor/)
[![Tests](https://img.shields.io/badge/tests-63%20passing-brightgreen.svg)](#development)

ReadHarbor is a **local-first read-it-later app** for desktop (Windows, macOS, Linux via Electron) with the exact same interface as an installable PWA. Save articles, read them in a calm typography-first reader, highlight, take notes, listen aloud, and export everything — with **no account, no server, and no subscription**. Your library lives on your device and backs up to a single JSON file you own.

**Live demo:** https://rafixbo.github.io/readharbor/ (works fully in the browser, offline after first load, seeded with six sample articles)

## Why ReadHarbor exists

Pocket shut down on 8 July 2025 (Mozilla announced it on 22 May 2025; exports closed in November 2025). Omnivore's hosted service closed in November 2024. The remaining choices are paid cloud subscriptions (Readwise Reader, Instapaper Premium, Matter) or self-hosted servers (wallabag, karakeep, linkwarden) that you must run and maintain. ReadHarbor fills the gap: **a polished offline desktop app you just install**, where your data is a local library you can export at any time. Full research: [docs/RESEARCH.md](docs/RESEARCH.md).

## Screenshots

| Library | Reader |
|---|---|
| ![Library demo render](assets/screenshot-library.png) | ![Reader demo render](assets/screenshot-reader.png) |

*Demo renders of the real interface with the bundled sample library.*

## Features

| | |
|---|---|
| **Save by URL** | Fetches the page and runs readability-style extraction locally: title, author, date, hero image, clean paragraphs; nav, ads and scripts stripped, with a graceful paste fallback when a site blocks browser fetching (CORS). |
| **Paste import** | Paste plain text, Markdown, or raw HTML and it becomes a clean article. |
| **Pocket / Instapaper import** | Import your exported CSV (title, URL, time added, pipe-separated tags, status) — duplicates skipped automatically. |
| **Library** | Full-text search, filter unread / reading / archived / favorites / up next, six sort orders, bulk archive / favorite / queue / delete. |
| **Tags & collections** | Organize with tags and collections; filter from the sidebar. |
| **Reader** | Font size, serif/sans/mono, line height, column width, light / sepia / dark themes, reading progress bar and resume position. |
| **Highlights & notes** | Select text to highlight, jump back to any highlight, per-article notes. |
| **Listen** | Text-to-speech read-aloud via the Web Speech API, adjustable rate. |
| **Reading time** | Word count and estimated minutes on every article. |
| **Up next queue** | Queue what you will read next, in order. |
| **Stats dashboard** | Saved, finished, unread, favorites, highlights, words, minutes, streak, top-tag chart. |
| **Duplicate detection** | Normalized URLs (tracking parameters, `www`, trailing slashes) so the same article is never saved twice. |
| **Export everything** | Article to Markdown/HTML, whole library to JSON/CSV, highlights to Markdown. |
| **Backup & restore** | One JSON file for the entire library plus settings. |
| **Keyboard-first** | `j`/`k` move, `o` open, `a` archive, `f` favorite, `q` queue, `n` new, `/` search, `?` help. |
| **Offline** | Service-worker cached PWA; Electron build stores data in the app profile. Zero runtime dependencies. |

## Install

### Desktop (recommended)
Download from the [latest release](https://github.com/rafixbo/readharbor/releases/latest):
- **Windows:** `ReadHarbor-Setup-*.exe` (installer) or the portable `.exe`
- **macOS:** `ReadHarbor-*.dmg`
- **Linux:** `ReadHarbor-*.AppImage` (make executable) or `.deb`

Verify downloads against `SHA256SUMS.txt` in the release.

### PWA / browser
Open https://rafixbo.github.io/readharbor/ and use your browser's "Install app" option. Works offline after the first visit.

### From source
```bash
git clone https://github.com/rafixbo/readharbor.git
cd readharbor
npm run serve        # demo at http://localhost:4173 (no install needed)
npm install          # only needed for the Electron desktop build
npm start            # launch the desktop app
npm run dist         # build installers for your OS
```

## Usage

1. **Save** — click *Save article*, paste a URL, and ReadHarbor extracts the readable text. If the site blocks fetching, paste the article text instead.
2. **Migrate** — import your Pocket or Instapaper CSV export from the same dialog.
3. **Read** — open an article; adjust typography, select text to highlight, add notes, or press *Listen*.
4. **Organize** — tag, collect, favorite, queue "up next", archive when done.
5. **Own your data** — download a backup JSON any time; restore it on any device.

Full walkthrough: [docs/USER-GUIDE.md](docs/USER-GUIDE.md).

## Privacy

ReadHarbor collects nothing. There is no account, no analytics, no server. Article fetching goes directly from your device to the site you saved. Your library is stored locally (`localStorage` in the PWA, the Electron app profile on desktop) and leaves your device only when you export it.

## Development

Zero runtime dependencies; Electron is a devDependency used only for desktop packaging.

```bash
npm test    # 63 unit tests (node:test) — extraction, CSV, dedupe, search, export, stats
npm run lint
```

Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Contributions: [CONTRIBUTING.md](CONTRIBUTING.md).

## Roadmap

- [ ] Browser extension for one-click save
- [ ] OPML / RSS inbox
- [ ] Optional encrypted sync (bring your own storage)
- [ ] PDF article import
- [ ] EPUB export

## FAQ

**Does it work offline?** Yes — after the first load, the PWA and desktop app work fully offline. Only fetching a new URL needs the network.

**Why did a URL fail to fetch?** Many sites block cross-origin browser requests (CORS). ReadHarbor saves the URL stub and lets you paste the text, which is extracted locally. The desktop build has the same honest limit in v1.

**Where is my data?** On your device only. Use *Download backup* regularly — that JSON file is your portable library.

**Is this a Pocket clone?** No. It is an original, local-first design inspired by the gap Pocket and Omnivore left behind.

## License

[MIT](LICENSE) © rafixbo
