# Weekly monitoring

```powershell
powershell -ExecutionPolicy Bypass -File scripts\seo\Run-SeoReport.ps1
# after a deployment
powershell -ExecutionPolicy Bypass -File scripts\seo\Run-SeoReport.ps1 -Deployed YYYY-MM-DD
```

It runs the existing exporter and writes `HF-report.md` beside that run's private data. The report script refuses to write inside the repository.

The report has property totals, 28-day and 90-day windows, last 7 days against the 7 before, devices, branded against non-branded, query and page decline alerts, CTR opportunities, commercial pages and area pages.

Alerts need at least 100 impressions, then a position drop of 2 or more, or a 30% click loss from a base of 10 clicks or more.

Not automated: indexing changes (URL Inspection) and enquiry counts (GA4). No scheduled task was registered. To run daily, add a Windows Task Scheduler entry for the command above.
