import assert from "node:assert/strict";
import test from "node:test";
import { alerts, ctrOpportunities, parseCsv, segment } from "../scripts/seo/report-lib.mjs";

const row = (key, clicks, impressions, position, name = "query") => ({ [name]: key, clicks, impressions, position, ctr: impressions ? clicks / impressions : 0 });

test("parseCsv keeps quoted commas and quotes and converts metrics to numbers", () => {
  assert.deepEqual(parseCsv('﻿query,clicks,impressions,ctr,position\r\n"removalist ""cost"", adelaide",1,20,0.05,4.5\r\n'), [
    { query: 'removalist "cost", adelaide', clicks: 1, impressions: 20, ctr: 0.05, position: 4.5 },
  ]);
});

test("alerts flag ranking and traffic losses only above the impression threshold", () => {
  const previous = [row("a", 20, 400, 3), row("b", 5, 20, 3), row("c", 30, 500, 8)];
  const current = [row("a", 18, 400, 7), row("b", 0, 20, 30), row("c", 10, 500, 8.4)];
  assert.deepEqual(alerts(current, previous, "query").map((item) => [item.key, item.reasons]), [
    ["a", ["position"]],
    ["c", ["clicks"]],
  ]);
});

test("a key that disappeared counts as a click loss", () => {
  assert.deepEqual(alerts([], [row("gone", 40, 900, 4)], "query").map((item) => [item.key, item.reasons]), [["gone", ["clicks"]]]);
});

test("CTR opportunities are visible, high-impression, low-CTR queries", () => {
  const rows = [row("low", 0, 300, 6), row("fine", 30, 300, 6), row("deep", 0, 300, 25), row("small", 0, 10, 2)];
  assert.deepEqual(ctrOpportunities(rows, "query").map((item) => item.query), ["low"]);
});

test("segment totals weight position by impressions", () => {
  assert.deepEqual(segment([row("hf removals", 10, 100, 1), row("movers", 0, 300, 9)], (item) => item.query.includes("hf")), {
    match: { clicks: 10, impressions: 100, position: 1 },
    rest: { clicks: 0, impressions: 300, position: 9 },
  });
});
