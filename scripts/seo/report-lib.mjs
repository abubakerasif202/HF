// Pure helpers for the private Search Console report. No network, no file access.

const numeric = new Set(["clicks", "impressions", "ctr", "ctr_percent", "position"]);

export const thresholds = { minImpressions: 100, positionDrop: 2, clickDropRatio: 0.3, minPreviousClicks: 10, opportunityCtr: 0.02, opportunityPosition: 10.5 };

export function parseCsv(text) {
  const records = [];
  let record = [];
  let field = "";
  let quoted = false;
  const input = text.replace(/^﻿/, "");
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (quoted) {
      if (char === '"' && input[index + 1] === '"') { field += '"'; index += 1; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") { record.push(field); field = ""; }
    else if (char === "\n") { record.push(field.replace(/\r$/, "")); records.push(record); record = []; field = ""; }
    else field += char;
  }
  if (field || record.length) { record.push(field); records.push(record); }
  const [header, ...rows] = records;
  return rows.map((values) => Object.fromEntries(header.map((name, i) => [name, numeric.has(name) ? Number(values[i] || 0) : values[i]])));
}

export function totals(rows) {
  const clicks = rows.reduce((sum, row) => sum + row.clicks, 0);
  const impressions = rows.reduce((sum, row) => sum + row.impressions, 0);
  const position = impressions ? rows.reduce((sum, row) => sum + row.position * row.impressions, 0) / impressions : 0;
  return { clicks, impressions, position: Math.round(position * 100) / 100 };
}

export function segment(rows, predicate) {
  return { match: totals(rows.filter(predicate)), rest: totals(rows.filter((row) => !predicate(row))) };
}

/** Compares two equal windows. A key missing from `current` counts as zero clicks. */
export function alerts(current, previous, key, limits = thresholds) {
  const now = new Map(current.map((row) => [row[key], row]));
  return previous.flatMap((before) => {
    if (before.impressions < limits.minImpressions) return [];
    const after = now.get(before[key]);
    const reasons = [];
    if (after && after.impressions >= limits.minImpressions && after.position - before.position >= limits.positionDrop) reasons.push("position");
    if (before.clicks >= limits.minPreviousClicks && (before.clicks - (after?.clicks ?? 0)) / before.clicks >= limits.clickDropRatio) reasons.push("clicks");
    return reasons.length ? [{ key: before[key], reasons, before, after: after ?? null }] : [];
  });
}

export function ctrOpportunities(rows, key, limits = thresholds) {
  return rows
    .filter((row) => row.impressions >= limits.minImpressions && row.position <= limits.opportunityPosition && row.ctr < limits.opportunityCtr)
    .sort((a, b) => b.impressions - a.impressions || String(a[key]).localeCompare(String(b[key])));
}
