# HF Removals Adelaide — implementation (seo/gsc-2026-11)

## P0 host audit: resolved before this branch, no code change

- Live check on 2026-11-28: `https://hfremovalsadelaide.com.au/` and both `/contact-us/` variants return one 308 to the www canonical. Rules are in `next.config.ts`.
- `http://hfremovalsadelaide.com.au/` takes two hops: Vercel's platform HTTPS upgrade on the same host, then the apex → www 308. The Vercel Domains redirect (apex 308, `.com` hosts 301 → www) was confirmed already configured on 2026-11-29. The first hop is fixed Vercel behaviour and can't be removed. No action needed.
- All 168 sitemap URLs return 200 with self-referencing canonicals, no noindex, one H1 each and unique titles and descriptions (`technical-audit.csv`).
- GSC shows apex impressions fell from about 8,000 a month to 3 in November 1–25 (`baseline.md`).

No redirect-map is needed: no hosts or paths changed.

## P1 changes

| Route | Field | Before | After | Evidence |
|---|---|---|---|---|
| `/services/office-commercial-removals` | title | Office Removals Adelaide \| Commercial Movers \| HF Removals | Office Removals Adelaide \| Furniture Movers \| HF Removals | The page ranks about 15–25 for office-furniture queries: "commercial furniture movers" (110 impr), "office furniture movers" (109), "movers for office furniture" (86), "office furniture removals" (52). Page-level position since September is 27.3. |
| same | description | Office removals in Adelaide for workstations, furniture and equipment, planned around loading access and lifts. Request a free commercial moving quote. | Office removals in Adelaide: office furniture movers for workstations, desks and equipment, planned around loading access and lifts. Free commercial quote. | Same queries. Workstations, desks and disassembly are existing page content. |
| `/services/interstate-removals` | description | Interstate removalists in Adelaide with per-cubic-metre reference rates for Melbourne, Sydney, Queensland and Perth. Request a free interstate quote. | Interstate removalists in Adelaide for moves to and from Melbourne, Sydney, Queensland and Perth, with per-m³ reference rates. Request a free quote. | "removals to adelaide" has 699 impressions, 0 clicks, position about 3.4 and lands on the homepage. Route pages already state both directions ("Do you also move from X to Adelaide? Yes"). |

The H1s, the homepage, prices and booking are unchanged. The homepage title and description were left alone because core terms sit at positions 2–6 in November.

### Files

- `app/[...slug]/page.tsx`: office title in the service title map.
- `lib/site-data.ts`: office and interstate `description`.
- `tests/rendered-html.test.mjs`: new regression test, which failed before the change and passes after.
- `docs/seo/2026-11-gsc/*`: this record.

## Rollback

Revert the branch commit. These are metadata-only changes with no data or route migration.

## Backlog (not implemented)

| ID | Pri | Item | Evidence / next step |
|---|---|---|---|
| HF-1 | Closed | Vercel apex domain redirect to www | Already configured (confirmed 2026-11-29). The remaining `http://` hop is Vercel's HTTPS upgrade and can't be removed. |
| HF-2 | P2 | Hub `/areas` competes with suburb pages for Hyde Park, Toorak Gardens and Medindie | Sep–Oct: the hub took most impressions at position ~14 vs suburb pages at ~8. In November Toorak Gardens moved back to its page (87 vs 82). Monitor before changing hub copy. |
| HF-3 | P2 | Segment the core-term CTR gap by device and country | Needs a fresh filtered GSC export. The archive has property-level device data only. |
| HF-4 | P2 | Service pages rank 21–27 while the homepage ranks 2–5 for house/furniture head terms | Keep the homepage as owner. Do not retarget the head terms without testing; internal links with exact anchors already exist. |
| HF-5 | P3 | `/pricing` description is 172 characters | Intentional from the 2026-11 pricing work. Review only if the snippet truncates badly. |
| HF-6 | P3 | Verify the "5.0★ / 500 reviews" figures against the live Google Business Profile before each release | Stored in `lib/site-data.ts` `googleBusiness`. |
