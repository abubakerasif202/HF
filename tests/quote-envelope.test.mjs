import assert from "node:assert/strict";
import test from "node:test";
import { setQuoteEnvelope } from "../lib/quote-envelope.ts";

const id = "6a35910a-f88d-47e4-b7a3-d304b89c3d5b";
function payload(name = "  Alex  Smith  ", email = "Alex+qa@example.invalid", date = "2099-01-01") {
  const fields = new FormData();
  fields.append("name", name);
  fields.append("email", email);
  fields.append("preferred_moving_date", date);
  fields.append("replyto", "ignored@example.invalid");
  fields.append("subject", "ignored");
  fields.append("from_name", "ignored");
  return fields;
}

test("quote envelope sets the canonical subject, sender, reference and Reply-To", () => {
  const fields = payload();
  assert.equal(setQuoteEnvelope(fields, id), true);
  assert.deepEqual(fields.getAll("subject"), [`HF Quote | Alex Smith | 2099-01-01 | ${id}`]);
  assert.deepEqual(fields.getAll("replyto"), [fields.get("email")]);
  assert.equal(fields.get("email"), "Alex+qa@example.invalid");
  assert.equal(fields.get("quote_reference"), id);
  assert.equal(fields.get("from_name"), "HF Removals Adelaide Website");
});

test("quote envelope rejects unsafe header or invalid identity inputs", () => {
  for (const fields of [
    payload("Alex\r\nBcc: other@example.invalid"),
    payload("Alex | Other"),
    payload("Alex", "alex@example.invalid\r\nBcc: other@example.invalid"),
    payload("Alex", "Alex <alex@example.invalid>"),
    payload("Alex", "alex@example.invalid", "2099-02-30"),
  ]) {
    assert.equal(setQuoteEnvelope(fields, id), false);
    assert.equal(fields.has("quote_reference"), false);
  }
  assert.equal(setQuoteEnvelope(payload(), "not-a-uuid"), false);
});
