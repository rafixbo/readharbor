# ReadHarbor — Research

## Logic test
- **Problem:** the two most-loved free read-it-later services shut down (Pocket, Omnivore hosted), leaving paid cloud subscriptions or self-hosted servers.
- **User:** readers, students and researchers who save long articles and want them offline, without another account or monthly fee.
- **Why now:** Pocket's shutdown (8 July 2025) and the closure of its export window (November 2025) pushed a large user base to look for a new home in 2025–2026; migration guides and "Pocket alternative" roundups are actively published (sources below).
- **One sentence:** ReadHarbor is a local-first desktop/PWA read-it-later app you install once, where your library is a file you own — no account, no server, no subscription.

## Trend signals (verified sources)
- Pocket shutdown: Mozilla announced 22 May 2025; Pocket shut down 8 July 2025; data exports closed November 2025. Covered in the roundups below.
- Omnivore's hosted service closed in November 2024 (open-source code remains).
- Active 2026 alternative roundups comparing Pocket replacements: https://mailist.app/blog/best-pocket-alternatives and https://blog.smartlyread.com/posts/read-later-apps-2026/ (both consulted for competitor positioning and pricing ranges).
- Local-first / own-your-data software is a durable trend across notes, bookmarks and reading tools; self-hosted bookmark managers (below) show strong GitHub demand, but require running a server.
- Reddit, Hacker News and Product Hunt were **not** directly verified for this report and no claims from them are made here.

## Competitor analysis (GitHub stars verified via gh, 2026-12-18)
| Product | Model | Stars | Gap ReadHarbor fills |
|---|---|---|---|
| wallabag | Self-hosted server | 13,099 | Requires hosting/maintenance; no polished offline desktop app |
| karakeep | Self-hosted server | 31,295 | Bookmark-first, server required |
| linkwarden | Self-hosted server | 20,718 | Bookmark manager, server required |
| omnivore | Open source, hosted closed Nov 2024 | 16,460 | Hosted service gone; self-hosting is heavy |
| Readwise Reader | Paid cloud, about $7.99/mo | — | Subscription + cloud account |
| Instapaper | Paid cloud, about $5.99/mo premium | — | Subscription + cloud account |
| Matter | Paid cloud, about $5/mo | — | Subscription, mobile-first |
| Pocket | Shut down 8 Jul 2025 | — | Gone; users need a new home |

## The gap
Every surviving option asks for either a monthly payment and a cloud account, or a server you operate. Nobody offers the simple thing Pocket users actually had: **install an app, save articles, read offline, own the data**. ReadHarbor is that app — Electron desktop builds for Windows/macOS/Linux plus the identical UI as an installable PWA, zero runtime dependencies, Pocket/Instapaper CSV migration built in, and full export (Markdown/HTML/JSON/CSV) so users are never locked in again.

## Risks and honest limits
- Browser CORS blocks fetching some sites; paste-import is the fallback (documented in-app).
- No sync in v1 by design; backup/restore JSON is the portability story. Optional bring-your-own-storage sync is on the roadmap.
- Extraction is heuristic readability-style parsing, not a full browser renderer; complex pages may extract imperfectly.
