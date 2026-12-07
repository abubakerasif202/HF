# Implementation report (2026-12-08)

Branch `seo/organic-lead-growth-2026-12` from `7fd40ee`. Not merged, not deployed.

## Changed

| Change | Files | Why |
|---|---|---|
| Minimum-charge examples on `/pricing` | `app/components/Site.tsx`, `app/globals.css` | Price and cost searches; figures derive from the published rate constants |
| `/pricing` link to office removals | `app/components/Site.tsx` | The pricing page showed commercial rates without linking to the service |
| `phone_click`, `quote_form_start` | `lib/contact-analytics.ts`, `app/components/ContactTracking.tsx` | Enquiry intent was not measured |
| Weekly private report | `scripts/seo/` | Separate real losses from blended averages |
| Sydney, Queensland and Perth routes removed and redirected | `lib/site-data.ts`, `next.config.ts`, page copy | Owner instruction |
| Small "excl. GST" note beside published prices | `app/components/GstNote.tsx` and price views | Owner instruction; see "Before merge" |

## Deliberately unchanged

Homepage metadata; area copy; price amounts; quote submission, Web3Forms, CRM capture and booking code; review count.

## Before merge

Confirm in the admin pricing screen that the live weekend and public-holiday multipliers are both 1.0. Admins can edit them, and the live values were not checked. If either differs, the pricing page and the new minimum-charge examples must say so first.

Check the GST wording with your accountant. Australian Consumer Law generally requires prices shown to household customers to be the total including GST. If GST is added on top for them, show GST-inclusive prices instead of this note.

## Owner decisions

1. Interstate: decided on 2026-12-08 (Melbourne only).
2. GST: is anything added on top of the published price for household customers?
3. Whether weekend or public-holiday surcharges apply at all (see "Before merge").
4. Google Business Profile edits and posts.
5. Approved commercial job examples or photos for the office page.

## Not done

Google Business Profile audit; Search Console web reports (Page Indexing, Core Web Vitals, Links); real-user performance data; backlink and keyword-volume research (no Semrush access); Rich Results Test; GA4 and Ads review.

## Rollback

Before merge: close the pull request. After merge: revert the merge commit, or in Vercel promote the previous production deployment `dpl_D4sQFnKYWxCBjh9mGavxLg7P6a8o`. No data or schema changes.
