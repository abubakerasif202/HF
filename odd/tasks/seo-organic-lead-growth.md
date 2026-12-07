# SEO organic lead growth (2026-12)

Branch `seo/organic-lead-growth-2026-12` from `origin/main` 7fd40ee. Delivery: single PR, no merge or deploy without approval. Runner: `npm test` (baseline 426 tests, 424 pass, 2 skipped).

## Specs

- S1: "Create practical cost examples only from confirmed rates, call-out fees and minimum booking requirements." "Do not add misleading starting prices or hidden mandatory fees."
- S2: "Improve internal links from the homepage, services hub, pricing and relevant commercial service areas." "Do not create competing office-removal URLs."
- S3: Audit "Phone clicks", "Form starts". "Do not transmit customer names, phone numbers, email addresses or moving addresses to analytics." "Prevent duplicate conversion events."
- S4: "Verify that SEO changes do not modify quote form submission behaviour."
- S5: "Create a PowerShell-compatible reporting workflow using the existing Search Console exporter." "Include alerts for significant ranking declines and traffic losses, with appropriate minimum impression thresholds." "Never commit private raw Google reports or credentials."
- S6: The twelve `docs/seo/HF_*.md` deliverables. "Keep private commercial information and raw reports outside public Git." The repository is public, so traffic figures stay in the private report folder.
- S7: "Do not remove or redirect established interstate pages without separate owner approval."

- S8: "remove syd qld perth". Separate owner approval for S7: redirect those routes, keep Melbourne.
- S9: "also near prices write very small without gst".

## Tasks

- T1 (S1) pricing minimum-charge examples. Inline. Done: 671316f, 8be6dc9, 6fb9835. Removed later on owner instruction (L3).
- T2 (S2) pricing page link to the office removals page. Inline. Done: 671316f.
- T3 (S3, S4) phone_click and quote_form_start events. Inline. Done: 671316f.
- T4 (S5) private weekly report script. Inline. Done: c7031f9.
- T5 (S6, S7) docs. Inline. Done: docs commit.

- T6 (S8, S9) remove retired routes and add the GST note. Inline.

## Log

- L1 (2026-12-08): pasted brief "HF Removals Adelaide — Advanced SEO, Ranking Recovery and Organic Lead Growth".
- Decision: homepage metadata unchanged. The head-term position loss is desktop-only and starts a week after the last homepage title deploy.
- Decision: service and area body copy unchanged. It was already differentiated in earlier rounds, and the office title is an open experiment since 2026-11-29.
- Evidence: RED then GREEN for pricing and event tests; browser suite caught a 320px overflow, screenshots caught two more layout defects, all fixed. Hero-reveal LCP hypothesis rejected by local A/B.
- Delivery: PR #38 (single PR), CI verify and Vercel passed. Review assessment: medium, not due (under budget). Not merged. Merge condition: confirm live weekend and holiday multipliers are 1.0. Fix commits after the first slice: 9e11c5c and two docs commits.
- L2 (2026-12-08): "remove syd qld perth also near prices write very small without gst". RED observed for both new tests before the change. Meta descriptions and booking emails carry no GST note.
- L3 (2026-12-08): "remove the minimum move table". S1 withdrawn; the office link stays.
