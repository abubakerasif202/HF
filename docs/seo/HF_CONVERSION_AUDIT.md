# Conversion measurement (2026-12-08)

GA4 loads from `app/layout.tsx`. GA4 and Google Ads reports were not accessed, and no Ads setting was changed.

| Signal | Event | State |
|---|---|---|
| Book Now click | `book_now_click` | existing |
| Booking funnel | `booking_started` to `booking_confirmed` | existing |
| Accepted quote enquiry | `quote_form_submitted` | existing; fires only after the form provider confirms |
| Phone link click | `phone_click` | added on this branch |
| Quote form start | `quote_form_start` | added on this branch; once per page view |

The new events send only the page path. They are mounted on public site pages and do not touch form submission.

## After deploy

1. Check both events in GA4 DebugView.
2. Mark `quote_form_submitted` and `booking_confirmed` as key events if they are not already. A phone click is intent, not an enquiry.
3. Report enquiries by organic landing page.
4. If GA4 enhanced measurement "Form interactions" is on, GA4 also sends its own `form_start` and `form_submit`. `form_submit` fires before the provider accepts the enquiry, so never mark it as a key event.

## Open

The site has no consent mechanism for analytics. Whether one is needed is an owner or legal decision.
