import assert from "node:assert/strict";
import test, { before, after } from "node:test";
import { chromium, expect } from "@playwright/test";
import { startServer } from "../audit/seo/validate-seo.mjs";

let runtime;
let browser;
before(async () => { runtime = await startServer(); browser = await chromium.launch({ channel: "chromium" }); });
after(async () => { await browser?.close(); runtime?.server.kill(); });

const endpoint = "https://api.web3forms.com/submit";
async function isolatedPage(options) {
  const page = await browser.newPage(options);
  await page.route(endpoint, route => route.abort());
  await page.route("**/api/quote/capture", route => route.fulfill({ status: 201, json: { success: true } }));
  return page;
}

async function fillQuote(page) {
  await page.locator('[name="name"]').fill("Regression Test");
  await page.locator('[name="phone"]').fill("0400000000");
  await page.locator('[name="email"]').fill("regression@example.invalid");
  await page.locator('[name="moving_from"]').fill("Unley SA");
  await page.locator('[name="moving_to"]').fill("Marion SA");
  await page.locator('[name="preferred_moving_date"]').fill("2099-01-01");
  await page.locator('[name="move_type"]').selectOption({ label: "Residential (House / Unit)" });
  // The truck is a required choice: pick one the way a visitor would.
  await page.locator('input[type="radio"][name="truck_package_id"][value="mr-12t-2men"]').check();
}

test("mobile drawer provides keyboard dismissal and preserves user focus", async () => {
  // Whole-suite runs start several Chromium instances at once; give focus assertions headroom.
  const slowExpect = expect.configure({ timeout: 15000 });
  const page = await isolatedPage({ viewport: { width: 375, height: 812 } });
  try {
    await page.goto(runtime.base);
    await page.waitForLoadState("networkidle");
    const trigger = page.locator(".menu-toggle");
    const close = page.getByRole("button", { name: "Close menu", exact: true }).last();
    await trigger.click();
    const home = page.locator('#mobile-menu a[href="/"]');
    // Allow the drawer transition and its deferred focus retries to settle.
    await page.waitForTimeout(350);
    await slowExpect(home).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await slowExpect(close).toBeFocused();
    await page.waitForTimeout(350);
    await slowExpect(close).toBeFocused();
    await page.keyboard.press("Enter");
    await slowExpect(trigger).toBeFocused();
    await slowExpect(page.locator("#mobile-menu")).toBeHidden();
    await trigger.click();
    await slowExpect(home).toBeFocused();
    await page.keyboard.press("Escape");
    await slowExpect(trigger).toBeFocused();
    await slowExpect(page.locator("#mobile-menu")).toBeHidden();
    assert.equal(await page.locator("main").evaluate(element => element.inert), false);
  } finally { await page.close(); }
});

test("quote success submits once and resets only after provider confirmation", async () => {
  const page = await isolatedPage();
  let requests = 0;
  let payload;
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route(endpoint, async route => {
    requests++;
    payload = route.request().postData();
    await pending;
    await route.fulfill({ contentType: "application/json", body: JSON.stringify({ success: true }) });
  });
  try {
    await page.goto(runtime.base);
    const from = await page.locator('[name="moving_from"]').getAttribute("autocomplete");
    const to = await page.locator('[name="moving_to"]').getAttribute("autocomplete");
    assert.match(from, /^section-\S+ address-level2$/);
    assert.match(to, /^section-\S+ address-level2$/);
    assert.notEqual(from, to);
    await fillQuote(page);
    await page.locator(".form-submit").evaluate(button => { button.click(); button.click(); });
    await expect(page.locator(".form-submit")).toBeDisabled();
    await expect.poll(() => requests).toBe(1);
    assert.match(payload, /name="replyto"\r?\n\r?\nregression@example\.invalid/);
    assert.match(payload, /name="moving_package"/);
    // The lead carries structured package fields, not just a visible label.
    assert.match(payload, /name="truck_package_id"\r?\n\r?\nmr-12t-2men/);
    assert.match(payload, /name="truck_name"\r?\n\r?\nMR Truck/);
    assert.match(payload, /name="truck_class"\r?\n\r?\nMR/);
    assert.match(payload, /name="truck_capacity"\r?\n\r?\n12 Ton/);
    assert.match(payload, /name="crew_size"\r?\n\r?\n2/);
    assert.match(payload, /name="rate_per_30_min"\r?\n\r?\n\$74 \/ 30 min/);
    assert.match(payload, /name="rate_per_30_min_cents"\r?\n\r?\n7400/);
    // Customer details and the enquiry source travel with the lead.
    assert.match(payload, /name="name"\r?\n\r?\nRegression Test/);
    assert.match(payload, /name="phone"\r?\n\r?\n0400000000/);
    assert.match(payload, /name="form_source"\r?\n\r?\nWebsite Quote Form/);
    assert.match(payload, new RegExp(`name="source_page"\\r?\\n\\r?\\n${runtime.base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/?\\r?\\n`));
    assert.match(payload, /name="botcheck"\r?\n\r?\n\r?\n/);
    release();
    await expect(page.locator("#quote-form-status")).toContainText("Your moving quote request has been received");
    await expect(page.locator('[name="name"]')).toHaveValue("");
    await expect(page.locator(".form-submit")).toBeEnabled();
    assert.equal(requests, 1);
  } finally { release(); await page.close(); }
});

for (const failure of ["provider error", "API rejection", "network failure", "timeout"]) {
  test(`quote ${failure} preserves input and directs uncertain delivery to a call`, async () => {
    const page = await isolatedPage();
    let requests = 0;
    if (failure === "timeout") {
      await page.addInitScript(() => {
        const original = window.setTimeout.bind(window);
        window.setTimeout = (handler, delay, ...args) => original(handler, delay === 20000 ? 200 : delay, ...args);
      });
    }
    await page.route(endpoint, async route => {
      requests++;
      if (failure === "provider error") {
        await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ success: false }) });
      }
      if (failure === "API rejection") {
        await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: false }) });
      }
      if (failure === "network failure") await route.abort("failed");
      // A stalled route is deliberately never continued to the real provider.
    });
    try {
      await page.goto(runtime.base);
      await fillQuote(page);
      await page.locator(".form-submit").click();
      await expect(page.locator("#quote-form-status")).toContainText("could not confirm whether");
      await expect(page.locator("#quote-form-status")).toContainText("to check its status");
      await expect(page.locator('[name="name"]')).toHaveValue("Regression Test");
      await expect(page.locator('[name="email"]')).toHaveValue("regression@example.invalid");
      const status = page.locator("#quote-form-status");
      const reference = (await status.textContent()).match(/[0-9a-f-]{36}/i)?.[0];
      assert.ok(reference);
      await expect(page.locator(".form-submit")).toBeDisabled();
      await page.reload();
      await fillQuote(page);
      await page.locator(".form-submit").click();
      await expect(status).toContainText(reference);
      assert.equal(requests, 1);
    } finally { await page.close(); }
  });
}

test("tripped honeypot sends nothing, never claims success and shows the generic failure message", async () => {
  const page = await isolatedPage();
  let requests = 0;
  await page.route(endpoint, async route => { requests++; await route.abort(); });
  await page.route("**/api/quote/capture", async route => { requests++; await route.abort(); });
  try {
    await page.goto(runtime.base);
    await fillQuote(page);
    await page.locator('[name="botcheck"]').evaluate(input => input.click());
    await page.locator(".form-submit").click();
    // Same lifecycle as a real send: busy first, then the ordinary uncertain-delivery message.
    await expect(page.locator("#quote-form-status")).toContainText("could not confirm whether");
    await expect(page.locator("#quote-form-status")).not.toContainText("quote request has been received");
    await expect(page.locator("#quote-form-status")).not.toContainText(/bot|spam|honeypot|couldn't send/i);
    await expect(page.locator('[name="name"]')).toHaveValue("Regression Test");
    await expect(page.locator(".form-submit")).toBeEnabled();
    assert.equal(requests, 0);
  } finally { await page.close(); }
});

test("truck card selection flows into the quote form radio and the submitted lead", async () => {
  const page = await isolatedPage({ viewport: { width: 1280, height: 900 } });
  let payload;
  await page.route(endpoint, async route => {
    payload = route.request().postData();
    await route.fulfill({ contentType: "application/json", body: JSON.stringify({ success: true }) });
  });
  try {
    await page.goto(runtime.base);
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Select HR Truck" }).click();
    await expect(page.getByRole("button", { name: /Selected: HR Truck/ })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('input[type="radio"][name="truck_package_id"][value="hr-16t-2men"]')).toBeChecked();
    await page.locator('[name="name"]').fill("Regression Test");
    await page.locator('[name="phone"]').fill("0400000000");
    await page.locator('[name="email"]').fill("regression@example.invalid");
    await page.locator('[name="moving_from"]').fill("Unley SA");
    await page.locator('[name="moving_to"]').fill("Marion SA");
    await page.locator('[name="preferred_moving_date"]').fill("2099-01-01");
    await page.locator('[name="move_type"]').selectOption({ label: "Residential (House / Unit)" });
    await page.locator(".form-submit").click();
    await expect(page.locator("#quote-form-status")).toContainText("Your moving quote request has been received");
    assert.match(payload, /name="truck_package_id"\r?\n\r?\nhr-16t-2men/);
    assert.match(payload, /name="truck_capacity"\r?\n\r?\n16 Ton/);
    assert.match(payload, /name="rate_per_30_min_cents"\r?\n\r?\n7900/);
  } finally { await page.close(); }
});

test("truck chosen on the homepage persists into the booking wizard and its availability request", async (t) => {
  const page = await isolatedPage({ viewport: { width: 390, height: 844 } });
  const availabilityUrls = [];
  await page.route("**/api/booking/fleet", route => route.fulfill({ contentType: "application/json", body: JSON.stringify({ unavailablePackageIds: [] }) }));
  await page.route("**/api/booking/availability**", async route => {
    availabilityUrls.push(route.request().url());
    await route.fulfill({ contentType: "application/json", body: JSON.stringify({ slots: [], hasCompatibleVehicle: true }) });
  });
  try {
    await page.goto(runtime.base);
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Select Small Truck" }).click();
    // Only leave once the selection has registered (a click before hydration would be lost).
    await expect(page.getByRole("button", { name: /Selected: Small Truck/ })).toHaveAttribute("aria-pressed", "true");
    await page.goto(`${runtime.base}/book`);
    if (await page.getByText("Online booking is coming soon").count()) { t.skip("booking system is not live in this environment (no Supabase config), so the wizard is not rendered"); return; }
    const bar = page.locator(".wizard-truck-bar");
    await expect(bar).toContainText("Small Truck");
    await expect(bar).toContainText("8 Ton");
    await expect(bar).toContainText("2 Men");
    await expect(bar).toContainText("$69");
    await expect(page.locator('input[type="radio"][name="truck_package_id"][value="small-8t-2men"]')).toBeChecked();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("Pickup address: street address").fill("1 Test St");
    await page.getByLabel("Pickup address: suburb").fill("Unley");
    await page.getByLabel("Pickup address: postcode").fill("5061");
    await page.getByLabel("Destination address: street address").fill("2 Test St");
    await page.getByLabel("Destination address: suburb").fill("Marion");
    await page.getByLabel("Destination address: postcode").fill("5043");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.locator('input[type="date"]').fill("2099-01-01");
    await expect.poll(() => availabilityUrls.length).toBeGreaterThan(0);
    assert.match(availabilityUrls[0], /packageId=small-8t-2men/);
    assert.doesNotMatch(availabilityUrls[0], /crewSize/);
  } finally { await page.close(); }
});

test("a truck class with no active vehicle is shown as unavailable with a customer-safe message", async (t) => {
  const page = await isolatedPage({ viewport: { width: 390, height: 844 } });
  await page.route("**/api/booking/fleet", route => route.fulfill({ contentType: "application/json", body: JSON.stringify({ unavailablePackageIds: ["small-8t-2men"] }) }));
  try {
    await page.goto(`${runtime.base}/book?package=small-8t-2men`);
    if (await page.getByText("Online booking is coming soon").count()) { t.skip("booking system is not live in this environment (no Supabase config), so the wizard is not rendered"); return; }
    await expect(page.locator('input[type="radio"][name="truck_package_id"][value="small-8t-2men"]')).toBeDisabled();
    await expect(page.locator('input[type="radio"][name="truck_package_id"][value="hr-16t-2men"]')).toBeEnabled();
    await expect(page.locator("main p[role=alert]")).toContainText("This truck is currently unavailable for online booking. Please call 0491 704 136 or choose another truck.");
    await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
    const text = await page.locator("main").innerText();
    assert.doesNotMatch(text, /database|vehicle_type|configure/i);
  } finally { await page.close(); }
});

test("four packages keep their rates and same-customer enquiries have independent subjects", async () => {
  const subjects = new Set();
  for (const [id, rate] of [["hr-16t-2men", 7900], ["mr-12t-2men", 7400], ["small-8t-2men", 6900], ["3-men", 9900]]) {
    const page = await isolatedPage();
    let fields;
    let capture;
    await page.route("**/api/quote/capture", async route => {
      capture = route.request().postDataJSON();
      await route.fulfill({ status: 201, json: { success: true } });
    });
    await page.route(endpoint, async route => {
      fields = await new Response(route.request().postDataBuffer(), { headers: { "Content-Type": route.request().headers()["content-type"] } }).formData();
      await route.fulfill({ json: { success: true } });
    });
    try {
      await page.goto(id === "3-men" ? `${runtime.base}/contact` : runtime.base);
      await fillQuote(page);
      await page.locator(`input[type="radio"][name="truck_package_id"][value="${id}"]`).check();
      await page.locator(".form-submit").click();
      await expect(page.locator("#quote-form-status")).toContainText("quote request has been received");
      await expect.poll(() => capture?.id).toBe(fields.get("quote_reference"));
      assert.equal(fields.get("rate_per_30_min_cents"), String(rate));
      assert.equal(fields.get("truck_package_id"), id);
      assert.equal(fields.get("replyto"), fields.get("email"));
      assert.equal(capture.fields.email, fields.get("replyto"));
      assert.equal(fields.get("from_name"), "HF Removals Adelaide Website");
      const reference = fields.get("quote_reference");
      assert.match(reference, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
      const subject = fields.get("subject");
      assert.equal(subject, `HF Quote | Regression Test | 2099-01-01 | ${reference}`);
      subjects.add(subject);
    } finally { await page.close(); }
  }
  assert.equal(subjects.size, 4);
});

test("a retry after a local preflight failure reuses the unsent UUID", async () => {
  const page = await isolatedPage();
  await page.addInitScript(() => {
    const setItem = Storage.prototype.setItem;
    let failed = false;
    Storage.prototype.setItem = function (key, value) {
      if (key === "hf:pending-quote-reference" && !failed) {
        failed = true;
        this.setItem("test:first-attempt", value);
        throw new Error("Mocked storage write failure");
      }
      return setItem.call(this, key, value);
    };
  });
  let requests = 0;
  let fields;
  await page.route(endpoint, async route => {
    requests++;
    fields = await new Response(route.request().postDataBuffer(), { headers: { "Content-Type": route.request().headers()["content-type"] } }).formData();
    await route.fulfill({ json: { success: true } });
  });
  try {
    await page.goto(runtime.base);
    await fillQuote(page);
    const submit = page.locator(".form-submit");
    await submit.click();
    await expect(page.locator("#quote-form-status")).toContainText("before trying again");
    assert.equal(requests, 0);
    await submit.click();
    await expect(page.locator("#quote-form-status")).toContainText("quote request has been received");
    assert.equal(requests, 1);
    assert.equal(fields.get("quote_reference"), await page.evaluate(() => sessionStorage.getItem("test:first-attempt")));
  } finally { await page.close(); }
});
