# ReadHarbor — Architecture

## Overview
One codebase, two shells: the same HTML/CSS/JS runs as an installable PWA (GitHub Pages) and inside Electron for Windows/macOS/Linux. Zero runtime dependencies; Electron and electron-builder are devDependencies used only for packaging.

```
index.html      App shell: sidebar, article list, reader, dialogs
styles.css      Design system (CSS variables, dark UI, reader themes, responsive 3-pane)
core.js         Pure logic, shared by browser + Node tests (UMD)
app.js          UI state, rendering, storage, TTS, shortcuts, import/export wiring
sw.js           Service worker: offline cache for the PWA
manifest.json   PWA manifest (192/512 icons)
electron/       main.js (window, external links) + preload.js (no Node exposed)
tests/          node:test suite for core.js (63 tests)
scripts/        serve.js (zero-dep static server), lint.js (syntax + secret scan + path check)
```

## Core logic (`core.js`)
Pure functions, no DOM: readability-style `extractArticle` (metadata, hero image, paragraph/heading/quote extraction, nav/footer/script stripping), `parsePocketCsv` / `parseInstapaperCsv` (quoted-field CSV parser), `normalizeUrl` + `isDuplicate`, `searchArticles`, `filterSort`, `addHighlight`, `exportMarkdown` / `exportHtml` / `libraryCsv` / `highlightsExport`, `stats`, `progressFromScroll`, `backup` / `restore`. Because it is pure, the full behavior is unit-tested in Node and identical in the browser.

## Data model
Article: `id, title, url, author, date, hero, paragraphs[], text, excerpt, tags[], collection, status (unread|reading|archived), favorite, queued, progress, scroll, highlights[{id,text,createdAt}], notes, wordCount, readingMinutes, createdAt, source`.
State: `{articles, settings{theme, fontSize, autoArchive, darkUi}}` persisted to `localStorage` under `readharbor-v1` (PWA and Electron app profile alike). Backup exports the whole state as versioned JSON.

## Extraction pipeline
Fetch URL (direct from device) -> strip scripts/styles/nav/header/footer/aside -> prefer `<article>`/`<main>` -> collect `p/h2/h3/blockquote/li` with length and boilerplate filters -> metadata from Open Graph / meta tags / `<time>`. On fetch failure (usually CORS) the URL is saved as a stub and the user pastes text/Markdown/HTML, which runs through the same extractor locally.

## Security & privacy
No server, no analytics, no account. Renderer has `contextIsolation: true`, `nodeIntegration: false`, and an empty preload — no Node APIs are exposed. All article text is HTML-escaped before rendering; highlights are applied to escaped text. External links open in the system browser. CI runs a secret scan.

## CI / release
- `ci.yml`: lint + tests on Node 20/22/24.
- `pages.yml`: deploys the static app to GitHub Pages (relative asset paths throughout).
- `release.yml` (on `v*` tags): electron-builder matrix (Windows NSIS+portable, macOS dmg+zip, Linux AppImage+deb), publishes a GitHub Release with `SHA256SUMS.txt`.
