# Implementation report (2026-12-08)

Branch `seo/organic-lead-growth-2026-12` from `7fd40ee`. Not merged, not deployed.

## Changed

| Change | Files | Why |
|---|---|---|
| Minimum-charge examples on `/pricing` | `app/components/Site.tsx`, `app/globals.css` | Price and cost searches; figures derive from the published rate constants |
| `/pricing` link to office removals | `app/components/Site.tsx` | The pricing page showed commercial rates without linking to the service |
| `phone_click`, `quote_form_start` | `lib/contact-analytics.ts`, `app/components/ContactTracking.tsx` | Enquiry intent was not measured |
| Weekly private report | `scripts/seo/` | Separate real losses from blended averages |

## Deliberately unchanged

Homepage metadata; service and area copy; every URL, redirect, canonical and sitemap entry; prices; quote submission, Web3Forms, CRM capture and booking code; review count.

## Before merge

Confirm in the admin pricing screen that the live weekend and public-holiday multipliers are both 1.0. Admins can edit them, and the live values were not checked. If either differs, the pricing page and the new minimum-charge examples must say so first.

## Owner decisions

1. Interstate routes: is service limited to SA-VIC? See `HF_LOCAL_SEO_PLAN.md`.
2. Are the published local rates final totals including any GST? Consumer prices are shown without a GST statement.
3. Whether weekend or public-holiday surcharges apply at all (see "Before merge").
4. Google Business Profile edits and posts.
5. Approved commercial job examples or photos for the office page.

## Not done

Google Business Profile audit; Search Console web reports (Page Indexing, Core Web Vitals, Links); real-user performance data; backlink and keyword-volume research (no Semrush access); Rich Results Test; GA4 and Ads review.

## Rollback

Before merge: close the pull request. After merge: revert the merge commit, or in Vercel promote the previous production deployment `dpl_D4sQFnKYWxCBjh9mGavxLg7P6a8o`. No data or schema changes.
