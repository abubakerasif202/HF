# HF Removals Adelaide — GSC baseline (2026-11)

- **Property:** `sc-domain:hfremovalsadelaide.com.au`, search type web, final data.
- **Source:** `6_months.zip` export generated 2026-11-28 21:20 UTC (`manifest.json`), range 2026-05-26 to 2026-11-25.
- **Repo SHA at baseline:** `8df72cf` (`main`).
- **Coverage:** 184 daily rows, no duplicate dates, no gaps.

## Totals

| Window | Observed days | Clicks | Impressions | CTR |
|---|---:|---:|---:|---:|
| Full period (daily totals) | 184 | 929 | 101,292 | 0.92% |
| 2026-10-01 to 10-28 | 28 | 196 | 18,940 | 1.03% |
| 2026-10-29 to 11-25 | 28 | 253 | 27,880 | 0.91% |

Clicks +29% and impressions +47% between the two equal 28-day windows. CTR fell slightly as impressions grew.

## Host split (page-level, by month)

| Month | www clicks / impr | apex clicks / impr |
|---|---|---|
| Jun | 48 / 2,297 | 16 / 8,671 |
| Aug | 95 / 6,907 | 37 / 8,095 |
| Sep | 218 / 23,133 | 0 / 116 |
| Oct | 212 / 25,029 | 0 / 58 |
| Nov 1–25 | 240 / 27,886 | 0 / 3 |

The 6-month "www 743 vs apex 68" homepage split is historical. Google moved to the www host in September after the existing host redirects shipped. Six-month weighted positions are dragged down by apex rows from before September, so use the October/November columns in `keyword-map.csv` for current position.

## Query clusters (query-level files, monthly grain)

October is 31 days and November is 25 days, so compare CTR, not raw totals.

| Cluster | Oct clicks / impr / CTR | Nov 1–25 clicks / impr / CTR |
|---|---|---|
| Brand | 80 / 531 / 15.1% | 56 / 478 / 11.7% |
| Core Adelaide removalist terms | 48 / 8,809 / 0.54% | 56 / 10,077 / 0.56% |
| Service (house, furniture, office, packing) | 12 / 5,141 / 0.23% | 14 / 5,940 / 0.24% |
| Price | 5 / 815 / 0.61% | 1 / 1,395 / 0.07% |
| Interstate | 1 / 1,948 / 0.05% | 3 / 1,882 / 0.16% |

Core terms sit at roughly positions 2–6 in November with about 0.5% CTR. That gap points to SERP features (map pack, ads, AI answers) and desktop impressions (desktop CTR 0.51% vs mobile 1.56% over six months), not to on-page defects. GSC cannot confirm that.

## Limitations

- Anonymised queries are absent, so query and query-page totals are not additive to property totals.
- Query data has no country or device split. Fetch a filtered export to segment the CTR gap.
- `sitemaps.json` shows 168 submitted and 0 indexed. That is an export artefact, not evidence of deindexing, and 168 URLs returned 200 on the live crawl.
- GSC does not measure leads or revenue.
- `keyword-map.csv` contains every visible query (1,918 rows). One query that held a third-party phone number was removed before committing.
