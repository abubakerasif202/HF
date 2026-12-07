import assert from "node:assert/strict";
import test from "node:test";
import { installContactTracking } from "../lib/contact-analytics.ts";

function harness() {
  const listeners = {};
  const events = [];
  const target = {
    addEventListener: (type, fn) => { listeners[type] = fn; },
    removeEventListener: (type) => { delete listeners[type]; },
  };
  const cleanup = installContactTracking(target, () => (...args) => events.push(args), "/pricing");
  const element = (selector) => ({ target: { closest: (asked) => (asked === selector ? {} : null) } });
  return { listeners, events, cleanup, element };
}

test("a phone link click sends phone_click with only the page path", () => {
  const { listeners, events, element } = harness();
  listeners.click(element('a[href^="tel:"]'));
  listeners.click(element("a.other"));
  assert.deepEqual(events, [["event", "phone_click", { page_path: "/pricing" }]]);
});

test("quote_form_start fires once however many fields receive focus", () => {
  const { listeners, events, element } = harness();
  listeners.focusin(element("form.quote-form"));
  listeners.focusin(element("form.quote-form"));
  assert.deepEqual(events, [["event", "quote_form_start", { page_path: "/pricing" }]]);
});

test("cleanup removes the listeners and missing gtag is ignored", () => {
  const { listeners, cleanup } = harness();
  cleanup();
  assert.deepEqual(Object.keys(listeners), []);
  const silent = {};
  installContactTracking({ addEventListener: (type, fn) => { silent[type] = fn; }, removeEventListener() {} }, () => undefined, "/");
  assert.doesNotThrow(() => silent.click({ target: { closest: () => ({}) } }));
});
