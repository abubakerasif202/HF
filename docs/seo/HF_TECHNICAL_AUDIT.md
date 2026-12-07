# Technical audit (2026-12-08, production `7fd40ee`)

## Crawl of the 168 sitemap URLs

| Check | Result |
|---|---|
| HTTP 200 | 168 |
| Self-referencing canonical, no noindex, one H1 | 168 |
| Missing or duplicate titles and descriptions | none |
| Titles over 65 characters | none |
| Descriptions over 165 characters | `/pricing` only (known, intentional) |
| JSON-LD parses; images have `alt` | 168 |
| Orphan pages | none; 56 suburb pages have one internal source (`/areas`) |
| robots.txt | allows all; blocks `/admin` and `/api/` |
| Linked but not in the sitemap | `/book` |
| Redirects | `http` apex takes two 308 hops (platform HTTPS upgrade, then www); other variants one hop; query strings kept; trailing slash 308 |
| Unknown URLs | 404 |

Structured data was checked for parse errors and types only. Schema.org validator and Rich Results Test were not run.

## Lighthouse 12, production, median of 3 lab runs

| Page | Device | Performance | SEO | Accessibility | LCP | CLS | TBT |
|---|---|---:|---:|---:|---:|---:|---:|
| `/` | mobile | 56 | 100 | 97 | 5.4 s | 0.000 | 670 ms |
| `/` | desktop | 64 | 100 | 97 | 1.8 s | 0.000 | 636 ms |
| `/pricing` | mobile | 57 | 100 | 100 | 4.3 s | 0.000 | 925 ms |
| `/pricing` | desktop | 93 | 100 | 100 | 1.4 s | 0.000 | 117 ms |
| office removals | mobile | 53 | 100 | 100 | 5.6 s | 0.000 | 859 ms |
| office removals | desktop | 92 | 100 | 100 | 1.4 s | 0.000 | 123 ms |

Mobile lab LCP misses the 2.5 s target. These are lab figures from one machine. No real-user (CrUX) data was retrieved, so INP is unknown; TBT is not INP.

Observed in the mobile runs: render delay is almost all of LCP, main-thread work is 4-5.5 s, `gtag.js` costs about 0.6-0.8 s of script time, and about 134 KiB of JavaScript is unused.

Tested and rejected: removing the scroll reveal from the inner-page hero did not change lab LCP (local A/B, 5 runs each, `/pricing`: 6.07 s against 6.15 s). No performance change was made.

Next experiments, one at a time: load `gtag.js` later; trim client JavaScript on content pages.

## Preview deployments

The pull request preview answers `/pricing` and `/robots.txt` with a 302 to Vercel sign-in and `X-Robots-Tag: noindex`, so it is not indexable.
