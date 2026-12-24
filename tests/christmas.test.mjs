import { test } from "node:test";
import assert from "node:assert/strict";
import { season, active } from "../app/christmas/config.ts";
test("Christmas uses midnight in Adelaide on both sides of New Year", () => {
  for (const [iso, expected] of [
    ["2026-11-24T13:29:59Z", false],
    ["2026-11-24T13:30:00Z", true],
    ["2027-01-05T13:29:59Z", true],
    ["2027-01-05T13:30:00Z", false],
  ])
    assert.equal(
      active({ ...season, mode: "automatic" }, "", new Date(iso)),
      expected,
    );
});
test("Christmas preview, global opt-out and always-on modes", () => {
  const winter = new Date("2027-07-12T00:00Z");
  assert.equal(
    active({ ...season, mode: "automatic" }, "?christmas=preview", winter),
    true,
  );
  assert.equal(
    active({ ...season, mode: "disabled" }, "?christmas=preview", winter),
    false,
  );
  assert.equal(active({ ...season, mode: "always" }, "", winter), true);
});
