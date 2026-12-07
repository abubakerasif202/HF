// Writes a private Markdown report from one gsc-exporter property folder.
// Usage: node scripts/seo/weekly-report.mjs <property-dir> <output.md> [--deployed YYYY-MM-DD]
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { alerts, ctrOpportunities, parseCsv, segment, thresholds, totals } from "./report-lib.mjs";

const [propertyDir, output, flag, deployed] = process.argv.slice(2);
if (!propertyDir || !output || (flag && (flag !== "--deployed" || !/^\d{4}-\d{2}-\d{2}$/.test(deployed ?? "")))) {
  console.error("Usage: node scripts/seo/weekly-report.mjs <property-dir> <output.md> [--deployed YYYY-MM-DD]");
  process.exit(2);
}
const repoRoot = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
if (!path.relative(repoRoot, path.resolve(output)).startsWith("..") && !path.isAbsolute(path.relative(repoRoot, path.resolve(output)))) {
  console.error("Refusing to write a private report inside the repository.");
  process.exit(2);
}

const load = async (window, name) => parseCsv(await readFile(path.join(propertyDir, window, `${name}.csv`), "utf8"));
const short = (url) => url.replace(/^https?:\/\/(www\.)?hfremovalsadelaide\.com\.au/, "") || "/";
const pct = (row) => `${row.impressions ? ((row.clicks / row.impressions) * 100).toFixed(2) : "0.00"}%`;
const line = (label, row) => `| ${label.replace(/\|/g, "\\|")} | ${row.clicks} | ${row.impressions} | ${pct(row)} | ${row.position.toFixed(2)} |`;
const table = (heading, entries) => [`## ${heading}`, "", "| Item | Clicks | Impressions | CTR | Position |", "|---|---:|---:|---:|---:|", ...entries.map(([label, row]) => line(label, row)), ""];

const windows = ["last_28", "previous_28", "last_90"];
const [now, before, quarter] = await Promise.all(windows.map(async (w) => ({
  totals: (await load(w, "totals"))[0], daily: await load(w, "daily"), queries: await load(w, "keywords"), pages: await load(w, "pages"), devices: await load(w, "devices"),
})));
const queryKey = Object.keys(now.queries[0] ?? { query: "" })[0];
const daily = [...quarter.daily].sort((a, b) => a.date.localeCompare(b.date));
const brand = (row) => /\bhf\b|h\s*&\s*f|hfremoval/i.test(row[queryKey]);
const commercial = /^\/($|pricing|services|adelaide-removalists)/;
const pages = (filter) => now.pages.filter((row) => filter(short(row.page))).sort((a, b) => b.impressions - a.impressions).slice(0, 20).map((row) => [short(row.page), row]);
const alertTable = (heading, key, current, previous) => {
  const found = alerts(current, previous, key);
  return [`## ${heading}`, "", ...(found.length ? found.map((item) => `- ${key === "page" ? short(item.key) : item.key}: ${item.reasons.join(" and ")} (position ${item.before.position.toFixed(1)} to ${item.after ? item.after.position.toFixed(1) : "none"}, clicks ${item.before.clicks} to ${item.after?.clicks ?? 0})`) : ["- None above the thresholds."]), ""];
};
const brandNow = segment(now.queries, brand);
const brandBefore = segment(before.queries, brand);

const report = [
  "# HF Removals private search report",
  "",
  `Data to ${daily.at(-1)?.date ?? "unknown"}. Alert thresholds: ${JSON.stringify(thresholds)}.`,
  "Property totals come from the totals report. Query and page rows omit anonymised queries and must not be summed into totals.",
  "",
  ...table("Property totals", [["Last 28 days", now.totals], ["Previous 28 days", before.totals], ["Last 90 days", quarter.totals]]),
  ...table("Last 7 days against the 7 before", [["Last 7", totals(daily.slice(-7))], ["Previous 7", totals(daily.slice(-14, -7))]]),
  ...(deployed ? table(`Before and after the ${deployed} deployment (unequal windows)`, [["Before", totals(daily.filter((row) => row.date < deployed))], ["From deployment day", totals(daily.filter((row) => row.date >= deployed))]]) : []),
  ...table("Devices", [...now.devices.map((row) => [`${row.device} now`, row]), ...before.devices.map((row) => [`${row.device} previous`, row])]),
  ...table("Branded and non-branded queries", [["Branded now", brandNow.match], ["Branded previous", brandBefore.match], ["Non-branded now", brandNow.rest], ["Non-branded previous", brandBefore.rest]]),
  ...alertTable("Query alerts (ranking recovery watch)", queryKey, now.queries, before.queries),
  ...alertTable("Page alerts", "page", now.pages, before.pages),
  ...table("CTR opportunities", ctrOpportunities(now.queries, queryKey).slice(0, 25).map((row) => [row[queryKey], row])),
  ...table("Commercial pages", pages((url) => commercial.test(url))),
  ...table("Local area pages", pages((url) => url.startsWith("/areas"))),
  "## Not covered",
  "",
  "- Indexing changes need a URL Inspection run.",
  "- Enquiry and phone-click counts need GA4 access.",
  "",
];
await writeFile(output, report.join("\n"), "utf8");
console.log(`Wrote ${output}`);
