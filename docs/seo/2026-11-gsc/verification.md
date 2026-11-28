# HF Removals Adelaide — verification

| Check | When (UTC) | Command / method | Result |
|---|---|---|---|
| Baseline install | 2026-11-28 | `npm ci` | PASS |
| Baseline typecheck | 2026-11-28 | `npm run typecheck` | PASS |
| Baseline lint | 2026-11-28 | `npm run lint` | PASS (0 errors) |
| Baseline tests | 2026-11-28 | `npm test` | 421 tests: 414 pass, 0 fail. A first run showed 18 failures from a missing Playwright Chromium binary in the sandbox (environment, not code); rerun after `npx playwright install chromium`. |
| New test fails before the change | 2026-11-28 | `node --test --test-name-pattern="office and interstate snippets" tests/rendered-html.test.mjs` | FAIL (expected) |
| Post-change tests | 2026-11-28 | `npm test` (build + node tests) | PASS: 422 tests, 415 pass, 0 fail |
| Post-change typecheck / lint | 2026-11-28 | `npm run typecheck`, `npm run lint` | PASS / PASS |
| Rendered SEO, changed routes | 2026-11-28 | `next start` locally, fetch HTML | Title, description, self-canonical and single H1 correct. JSON-LD parses. |
| Live host and redirect audit | 2026-11-28 | `curl` on apex/www/contact-us; crawl of the 168 sitemap URLs | PASS (see `technical-audit.csv`), apart from the http apex 2-hop chain (Vercel dashboard item) |
| Browser E2E (`npm run test:browser`) | — | — | NOT RUN: metadata-only change, no layout or form changes |
| Production deploy | — | — | NOT DEPLOYED. Branch and PR only. |

## Monitoring after an approved deploy

- **Day 0:** fetch both changed URLs on production and confirm title and description.
- **Day 28:** compare equal complete windows for the office-furniture query group and "removals to adelaide" / interstate queries. Use position and CTR on the target pages, and allow for indexing lag.
- **Day 56:** reassess the trend. These are no ranking promises, and observed change is not proof of cause.
