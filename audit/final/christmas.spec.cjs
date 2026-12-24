const { test, expect } = require("@playwright/test");
const url = "http://127.0.0.1:3100/";

test("Christmas story, visitor preferences and card navigation", async ({ page }) => {
  await page.goto(url + "?christmas=preview");
  const scene = page.locator(".x-scene");
  await expect(scene).toBeVisible();
  for (const width of [320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: width === 768 ? 375 : 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await page.setViewportSize({ width: 375, height: 800 });
  const effects = page.getByRole("button", { name: "Effects", exact: true });
  const timing = await page.locator(".x-story").evaluate(stage => {
    const actors = stage.querySelectorAll(".hf-flight, .xg-carton, .xg-roo, .xg-truck");
    return Array.from(actors, actor => getComputedStyle(actor).animationDuration);
  });
  expect(timing).toEqual(["14s", "14s", "14s", "14s"]);
  const story = await page.locator(".x-story").elementHandle();
  await effects.click();
  await page.getByText("Replay Santa’s flight").click();
  expect(await story.evaluate(el => el.isConnected)).toBe(false);
  await page.locator(".x-snooze").click();
  await expect(scene.locator("[role=status]")).not.toBeEmpty();
  await effects.click();
  await page.getByLabel("Snowfall").uncheck();
  await page.getByLabel("Reduce motion").check();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator(".x-still")).toBeVisible();
  await expect(page.locator(".x-snow")).toHaveCount(0);
  await page.locator(".x-gift").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".x-gift")).toBeFocused();
  await page.locator(".x-gift").click();
  await page.locator(".x-dialog a").click();
  await expect(page.locator("#quote")).toBeInViewport();
  await page.keyboard.press("Control+Home");
  await effects.click();
  await page.getByText("Turn Christmas off").click();
  await page.reload();
  await expect(page.locator(".x-off")).toBeVisible();
  await expect(page.locator(".x-hat, .x-story")).toHaveCount(0);
});

test("off-season loading and homepage scope", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-07-01T12:00Z"));
  const assets = [];
  page.on("request", request => {
    if (request.url().includes("/christmas/")) assets.push(request.url());
  });
  for (const path of ["", "about?christmas=preview"]) {
    const response = await page.goto(url + path);
    expect(response.status()).toBe(200);
    await page.waitForLoadState("networkidle");
    await expect(page.locator(".x-scene")).toHaveCount(0);
    expect(assets).toEqual([]);
  }
});
