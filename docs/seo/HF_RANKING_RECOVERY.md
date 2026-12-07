# Ranking recovery investigation (2026-12-08)

## Verified

- The head-term position loss is on desktop only. Mobile positions for the same queries held or moved slightly.
- Daily desktop positions for six head terms broke on 24-25 November 2026.
- The ranking URL for those head terms is the homepage in both windows.
- Desktop clicks still rose.
- Part of the blended decline is query mix: many more queries, ranking deep, mostly on desktop. Queries present in both windows also worsened, so mix is not the whole explanation.
- Branded search held.
- Google crawls the site with its mobile crawler. All 168 sitemap URLs fetch successfully and 167 are indexed.
- One Adelaide-located live search on 2026-12-08 (third-party tool, device not stated) showed the homepage at organic position 2 for "removalists adelaide".

## Deployment timeline

| Date | Change | Relation to the 24-25 November break |
|---|---|---|
| 16-17 Nov | Homepage title and snippet | One week earlier; mobile did not move |
| 21-22 Nov | Admin release, interstate internal links | No homepage metadata change |
| 23 Nov | Review count, booking headings | No head-term copy change |
| 26-27 Nov | Commercial rates published | After the break began |
| 28 Nov | Office and interstate snippets | After the break |

No deployment is shown to be the cause.

## Possible explanations, not verified

1. A change in the desktop results page or in how position is counted there. Before the break, some desktop queries sat at positions 1-3 with almost no clicks, which does not behave like a normal organic listing.
2. Local pack visibility changing for desktop searchers.
3. Competitor movement.
4. Automated or rank-tracking searches inflating desktop impressions.

No Google update is claimed as a cause.

## One watch item

"commercial removalists adelaide" is split between the homepage and the office page, with the office page ranking much better. Watch it before changing any copy.

## Actions

- Keep the homepage title and description as they are.
- Compare desktop and mobile weekly with `scripts/seo/Run-SeoReport.ps1`.
- On a real desktop in Adelaide, signed out, search the head terms and record what appears above the HF result.
- If desktop has not recovered by 2027-01-05 and mobile starts to fall, reopen the homepage title as a dated experiment.

## Experiment log

| Date | Page | Change | Review on |
|---|---|---|---|
| 2026-11-28 | office removals, interstate | Snippets (PR #35) | 2026-12-26 |
| 2026-12-08 (not deployed) | pricing | Minimum-charge examples, office link | 28 days after deploy |
| 2026-12-08 (not deployed) | interstate | Sydney, Queensland, Perth retired | 28 days after deploy |
