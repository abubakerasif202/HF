import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { request } from "node:http";
import test, { after, before } from "node:test";

const port = 31_487;
const baseUrl = `http://127.0.0.1:${port}`;
let server;

before(async () => {
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
    cwd: new URL("..", import.meta.url),
    env: { ...process.env, NODE_ENV: "production" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let startupError = "";
  server.stderr.on("data", (chunk) => { startupError += chunk; });
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`Next.js exited during startup: ${startupError}`);
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Next.js did not start: ${startupError}`);
});

after(() => {
  server?.kill("SIGTERM");
});

async function render(path = "/", init = {}) {
  return fetch(`${baseUrl}${path}`, { headers: { accept: "text/html", ...(init.headers ?? {}) }, ...init });
}

function requestWithHost(path, host) {
  return new Promise((resolve, reject) => {
    const req = request({ hostname: "127.0.0.1", port, path, headers: { host } }, (response) => {
      response.resume();
      response.once("end", () => resolve(response));
    });
    req.once("error", reject);
    req.end();
  });
}

test("renders the premium HF homepage without placeholder claims", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Adelaide Removalists[\s\S]*The Right Truck[\s\S]*for Every Move/i);
  assert.match(html, /Tell us about your move/i);
  assert.match(html, /id="services"/i);
  assert.match(html, /id="pricing"/i);
  assert.match(html, /id="faq"/i);
  assert.match(html, /Muhammad Rasheed/i);
  // Brand lockup ships as the right-sized derivative, not the 419KB 800px master.
  assert.match(html, /hf-logo-384\.webp/i);
  assert.doesNotMatch(html, /hf-logo-2026(-source)?\.(webp|png)/i);
  assert.match(html, /muhammad-rasheed-ceo\.webp/i);
  assert.match(html, /hf-residential-premium\.webp/i);
  assert.match(html, /hf-packing-premium\.webp/i);
  assert.match(html, /hf-office-premium\.webp/i);
  assert.match(html, /hf-interstate-premium\.webp/i);
  assert.match(html, /hf-apartment-removals\.webp/i);
  assert.match(html, /hf-hero-mobile-480\.webp/i);
  assert.match(html, /hf-hero-mobile-768\.webp/i);
  assert.match(html, /Work in Motion/i);
  assert.match(html, /\$79/);
  assert.match(html, /\$119\.43/);
  assert.match(html, /5\.0 Google rating/i);
  assert.match(html, /<h1>Adelaide Removalists: <em>The Right Truck<\/em> for Every Move<\/h1>/);
  const plain = html.replace(/<!-- -->/g, "");
  assert.match(plain, /Big house\?<\/strong> HR Truck — 16 Ton\./);
  assert.match(plain, /Medium move\?<\/strong> MR Truck — 12 Ton\./);
  assert.match(plain, /Apartment or smaller move\?<\/strong> Small Truck — 8 Ton\./);
  assert.match(plain, /Local house, furniture and office moves, plus interstate moving support\./);
  assert.match(html, /Choose the Right Truck/);
  for (const price of ["$79", "$74", "$69"]) assert.ok(html.includes(price), `${price} / 30 min rendered on the homepage`);
  assert.match(html, /500(?:<!-- -->)? reviews/i);
  assert.doesNotMatch(html, /\b45[15]\b/);
  assert.match(html, /Open 24 hours/);
  assert.doesNotMatch(html, /7:00 am–8:00 pm|7am–8pm/i);
  // Visible "Open 24 hours" must agree with the MovingCompany opening hours in schema.
  const business = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"].find((node) => node["@type"] === "MovingCompany");
  assert.deepEqual(business.openingHoursSpecification, [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "00:00", closes: "23:59" }]);
  assert.equal(business.aggregateRating, undefined, "Google's third-party rating must not be marked up as a first-party aggregate");
  assert.doesNotMatch(html, /24\/7|24h Enquiries/i);
  assert.match(html, /25–45 m³/i);
  assert.match(html, /40–60 m³/i);
  // The Google rating/count are third-party profile data, not reviews this site collects, so they must
  // not be marked up as first-party aggregateRating on the LocalBusiness node.
  assert.doesNotMatch(html, /AggregateRating|"ratingValue"/);
  assert.doesNotMatch(html, /"@type":"Review"/);
  // ...while the visible, Google-attributed section is unchanged.
  assert.match(html, /Read all reviews on Google/i);
  assert.match(html, /maps\.google\.com/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /<title>Adelaide Removalists \| Free Quotes \| 5\.0★ HF Removals<\/title>/i);
  assert.doesNotMatch(html, /HF Removals Adelaide \| HF Removals Adelaide<\/title>/i);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|5\.0 from|200\+ happy|#1 Adelaide|award.winning/i);
  assert.doesNotMatch(html, /Hamza Khan|Jessica Taylor|David Miller|Sarah Jenkins/i);
  assert.match(html, /Mishaal/i);
  assert.match(html, /Max Lazzaris/i);
  assert.match(html, /Ayan Ali/i);
  assert.match(html, /shagun sharma/i);
  assert.match(html, /Muhammad and the team at HF Removals provided an exceptional house moving service/i);
  assert.match(html, /Verified visible excerpt/i);
});

test("renders service, area, route, guide and contact routes", async () => {
  const paths = [
    ["/services/residential-removals", /House Removals Adelaide/i],
    ["/areas/salisbury", /Coordinate homes, units and workplaces/i],
    ["/interstate/adelaide-melbourne", /\$119\.43/i],
    ["/guides/office-relocation-checklist", /Office Relocation Checklist/i],
    ["/contact", /Talk to HF Removals Adelaide/i],
  ];
  for (const [path, pattern] of paths) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), pattern, path);
  }

  const about = await render("/about");
  assert.match(await about.text(), /<title>About Our Adelaide Removalists \| HF Removals Adelaide<\/title>/i);

  const contact = await render("/contact");
  const contactHtml = await contact.text();
  assert.match(contactHtml, /<title>Contact HF Removals Adelaide – Free Moving Quote<\/title>/i);
  assert.doesNotMatch(contactHtml, /Free Moving Quote \| HF Removals Adelaide<\/title>/i);
  assert.match(contactHtml, /Google Map showing HF Removals Adelaide/i);
  assert.match(contactHtml, /4v1787515237189/i);
  assert.match(contactHtml, /referrerpolicy="strict-origin-when-cross-origin"/i);
  assert.match(contactHtml, /6MW7\+J5 Elizabeth Vale/i);
  assert.match(contactHtml, /loading="lazy"/i);
  assert.match(contactHtml, /Get directions/i);

  const service = await render("/services/residential-removals");
  assert.match(await service.text(), /FAQPage/);
});

test("serves crawl discovery endpoints and unique guide metadata", async () => {
  const robots = await render("/robots.txt");
  assert.equal(robots.status, 200);
  assert.match(robots.headers.get("content-type") ?? "", /text\/plain/);
  const robotsText = await robots.text();
  assert.match(robotsText, /Sitemap: https:\/\/www\.hfremovalsadelaide\.com\.au\/sitemap\.xml/);
  assert.doesNotMatch(robotsText, /Disallow: \/(?:book|booking)(?:\/|\s|$)/i);

  const sitemap = await render("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.headers.get("content-type") ?? "", /xml/);
  assert.match(await sitemap.text(), /https:\/\/www\.hfremovalsadelaide\.com\.au\/services\/residential-removals/);

  const guide = await render("/guides/office-relocation-checklist");
  const html = await guide.text();
  assert.match(html, /<title>Office Relocation Checklist \| HF Removals Adelaide<\/title>/i);
  assert.doesNotMatch(html, /href="\/(?:services|areas|pricing|about|contact|guides|interstate|privacy|terms)[^"]*\/"/i);
});

test("renders one coherent, accessible Web3Forms quote flow", async () => {
  for (const path of ["/", "/contact"]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();

    assert.doesNotMatch(html, /<form[^>]+action="https:\/\/api\.web3forms\.com\/submit"/i, path);
    assert.match(html, /<input(?=[^>]*name="email")(?=[^>]*type="email")(?=[^>]*required)[^>]*>/i, path);
    assert.match(html, /<input(?=[^>]*name="preferred_moving_date")(?=[^>]*type="date")(?=[^>]*required)[^>]*>/i, path);
    assert.match(html, /name="source_page"/i, path);
    assert.match(html, /<input(?=[^>]*name="botcheck")(?=[^>]*type="checkbox")(?=[^>]*tabindex="-1")[^>]*>/i, path);
    for (const field of ["name", "phone", "email", "moving_from", "moving_to", "move_type", "truck_package_id", "property_size", "preferred_moving_date", "details"]) {
      assert.match(html, new RegExp(`name="${field}"`, "i"), `${path}: ${field}`);
    }
    // The truck choice is a real, required radio group (fieldset + legend) with one radio per package.
    assert.match(html, /<fieldset class="truck-picker"><legend[^>]*>Choose Your Truck/i, path);
    for (const id of ["hr-16t-2men", "mr-12t-2men", "small-8t-2men", "3-men"]) {
      assert.match(html, new RegExp(`<input(?=[^>]*type="radio")(?=[^>]*name="truck_package_id")(?=[^>]*value="${id}")(?=[^>]*required)[^>]*>`, "i"), `${path}: ${id} radio`);
    }
  }

  const client = await readFile(new URL("../app/components/SiteClient.tsx", import.meta.url), "utf8");
  // Web3Forms remains the provider; CRM capture runs only after its successful response.
  assert.match(client, /fetch\(quoteFormEndpoint, \{ method: "POST"/);
  assert.match(client, /void fetch\("\/api\/quote\/capture"/);
  assert.match(client, /name="access_key" value=\{web3FormsAccessKey\}/i);
  assert.doesNotMatch(client, /formData\.append\("access_key"/i);
  assert.match(client, /data\.success/i);
  assert.match(client, /setQuoteEnvelope\(formData, reference\)/);
  assert.match(client, /formData\.set\("source_page", `\$\{window\.location\.origin\}\$\{window\.location\.pathname\}`\)/);
  assert.doesNotMatch(client, /HF_QUOTE_BRIDGE/);
  assert.match(client, /keepalive: true/);
  assert.doesNotMatch(client, /formspree\.io|formsubmit\.co/i);
});

test("keeps verified rates, coverage wording and canonical route inventory centralized", async () => {
  const data = await readFile(new URL("../lib/site-data.ts", import.meta.url), "utf8");
  // Local rates are stored once as cents in movingPackages (displayed as $79 / $99);
  // tests/pricing-source.test.mjs checks every derived display value.
  assert.match(data, /ratePer30MinCents: 7900/);
  assert.match(data, /ratePer30MinCents: 9900/);
  assert.match(data, /\$119\.43/);
  assert.doesNotMatch(data, /\$130\.19|\$164\.04|\$186\.06/);
  assert.match(data, /per m³/);
  assert.match(data, /Up to \$1,000,000 Public Liability & Transit Insurance/);
  assert.match(data, /rating: 5\.0/);
  assert.match(data, /reviewCount: 500/);
  assert.match(data, /\bverifiedAt: "2026-11-28"/);
  assert.match(data, /hoursVerifiedAt: "2026-10-04"/);
  assert.match(data, /hoursLabel: "Open 24 hours"/);
  assert.doesNotMatch(data, /reviewCount: (?:451|486|491)|7:00 am–8:00 pm/);
  assert.doesNotMatch(data, /adelaide-(?:western-sydney|smithfield|brisbane|canberra)/);
  assert.match(data, /Complimentary mattress protection/);
  assert.doesNotMatch(data, /five-star|fully insured|no hidden fees|on-time every time/i);
  // Review excerpts belong with the other supplied business facts, not inside a component.
  assert.match(data, /export const googleReviews/);
  const site = await readFile(new URL("../app/components/Site.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(site, /const reviews = \[/);
  assert.match(site, /googleReviews\.map/);
  // Rating and count come from site-data, never retyped in components.
  const client = await readFile(new URL("../app/components/SiteClient.tsx", import.meta.url), "utf8");
  const home = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const stripComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  for (const [label, source] of [["Site", site], ["SiteClient", client], ["page", home]]) {
    assert.doesNotMatch(stripComments(source), /4\.9|417/, `${label} should read the rating from site-data`);
  }
  // Local rates likewise: they were retyped in the trust strip, the quote form
  // banner and the homepage meta description.
  assert.match(data, /export const entryLocalRate/);
  for (const [label, source] of [["Site", site], ["SiteClient", client], ["page", home]]) {
    assert.doesNotMatch(stripComments(source), /\$\d{2,3}\s*\/\s*30 min|\$\d{2,3}\/30min/, `${label} should read rates from site-data`);
  }
});

test("pricing page renders canonical truck rates and package-specific booking links", async () => {
  const { truckPricing } = await import("../lib/site-data.ts");
  const html = await (await render("/pricing")).text();
  for (const item of truckPricing) {
    assert.ok(html.includes(item.name), `${item.name} rendered`);
    assert.ok(html.includes(`>${item.halfHour}</span>`), `${item.halfHour} rendered as the headline price`);
    assert.ok(html.includes(`${item.hourly}<!-- --> / hr`) || html.includes(`${item.hourly} / hr`), `${item.hourly} / hr rendered as supporting text`);
    assert.match(html, new RegExp(`href="/book\\?package=${item.id}"`));
  }
});

test("homepage truck cards lead with the 30-minute rate and never promote the hourly figure", async () => {
  const { truckPricing } = await import("../lib/site-data.ts");
  const html = await (await render("/")).text();
  const cards = html.slice(html.indexOf('class="truck-cards"'), html.indexOf("truck-announce"));
  assert.ok(cards.length > 0, "truck cards rendered");
  for (const item of truckPricing) {
    assert.ok(cards.includes(`<span class="truck-price-amount">${item.halfHour}</span>`), `${item.name} amount`);
    assert.ok(cards.replace(/<!-- -->/g, "").includes(`Select ${item.name}`), `Select ${item.name} CTA`);
    assert.ok(cards.includes(`${item.capacity}`), `${item.name} capacity`);
    assert.ok(cards.includes(`/book?package=${item.id}`), `${item.name} booking link`);
    // Hourly is rendered only as small supporting text, never as the amount element.
    assert.ok(!cards.includes(`<span class="truck-price-amount">${item.hourly}</span>`), `${item.name} hourly must not be the headline`);
  }
  const hr = cards.indexOf("HR Truck");
  assert.ok(hr > -1 && hr < cards.indexOf("MR Truck") && cards.indexOf("MR Truck") < cards.indexOf("Small Truck"), "HR, MR, Small order");
});

test("structured data stays within the canonical business configuration", async () => {
  const { business } = await import("../lib/site-data.ts");
  const routes = ["/", "/services", "/services/residential-removals", "/areas", "/areas/elizabeth", "/interstate/adelaide-melbourne", "/guides", "/pricing", "/about", "/contact", "/adelaide-removalists", "/privacy", "/terms"];
  const forbidden = ["aggregateRating", "review", "priceRange", "award", "foundingDate", "employee", "sameAs"];
  for (const route of routes) {
    const html = await (await render(route)).text();
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    assert.ok(blocks.length > 0, `${route} has structured data`);
    const json = JSON.stringify(blocks);
    for (const key of forbidden) assert.ok(!json.includes(`"${key}"`), `${route} must not declare ${key}`);
    const nodes = blocks.flatMap((block) => block["@graph"] ?? [block]);
    for (const node of nodes) {
      if (node["@type"] === "MovingCompany") {
        assert.equal(node.name, business.name);
        assert.equal(node.telephone, business.phones[0].display);
        assert.equal(node.email, business.emails[0]);
        assert.equal(node.address.streetAddress, business.address.street);
        assert.equal(node.address.postalCode, business.address.postcode);
      }
      if (node["@type"] === "BreadcrumbList") {
        const visible = [...html.matchAll(/<nav class="breadcrumbs" aria-label="Breadcrumb">([\s\S]*?)<\/nav>/g)].map((m) => m[1]);
        assert.equal(visible.length, 1, `${route} shows one breadcrumb trail`);
        for (const item of node.itemListElement) assert.ok(visible[0].includes(item.name.replace(/&/g, "&amp;")), `${route} breadcrumb "${item.name}" is visible`);
      }
    }
  }
});

async function builtCss() {
  const html = await (await render()).text();
  const hrefs = [...html.matchAll(/href="(\/_next\/static\/[^"]+\.css)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length > 0, "expected at least one built stylesheet");
  const sheets = await Promise.all(hrefs.map(async (href) => (await fetch(`${baseUrl}${href}`)).text()));
  return sheets.join("\n");
}

test("quote fieldsets can shrink instead of overflowing narrow viewports", async () => {
  const css = await builtCss();
  // <fieldset> defaults to min-inline-size:min-content, so the optional-details grid
  // pushed ~32px past a 320px viewport. It was only invisible because an ancestor
  // clips overflow-x, which hid the symptom rather than fixing it.
  assert.match(css, /\.form-grid\{[^}]*min-width:0/);
  assert.match(css, /\.form-grid>label[^{]*\{[^}]*min-width:0/);
  // and the two-column field grid collapses to one column on small screens
  assert.match(css, /@media[^{]*max-width:\s*430px[^{]*\{[^}]*\.form-grid\{grid-template-columns:1fr\}/);
});

test("mobile menu contains its own scrolling", async () => {
  const css = await builtCss();
  assert.match(css, /\.mobile-menu\{[^}]*overflow-y:auto/);
  assert.match(css, /\.mobile-menu\{[^}]*overscroll-behavior:contain/);
});

test("ships HF-branded icons rather than the starter glyph", async () => {
  const html = await (await render()).text();
  assert.match(html, /rel="icon" href="\/favicon\.ico"/);
  assert.match(html, /rel="apple-touch-icon" href="\/apple-touch-icon\.png"/);
  assert.doesNotMatch(html, /favicon\.svg/);
  for (const [path, type] of [["/favicon.ico", /icon|image/], ["/icon-96.png", /image\/png/], ["/apple-touch-icon.png", /image\/png/]]) {
    const response = await fetch(`${baseUrl}${path}`);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("content-type") ?? "", type, path);
  }
});

test("does not serve unreferenced starter or master assets", async () => {
  for (const path of ["/og.png", "/file.svg", "/globe.svg", "/window.svg", "/favicon.svg",
                      "/images/hf-logo-2026-source.png", "/images/hf-logo-source.jpg",
                      "/images/hf-logo-transparent.png", "/images/muhammad-rasheed-original.jpeg"]) {
    const response = await fetch(`${baseUrl}${path}`);
    assert.equal(response.status, 404, `${path} should not be served`);
  }
  // the assets actually referenced still resolve
  for (const path of ["/og.webp", "/images/hf-logo-384.webp"]) {
    assert.equal((await fetch(`${baseUrl}${path}`)).status, 200, path);
  }
});

test("move-type chooser uses valid ARIA for a two-option choice", async () => {
  const html = await (await render()).text();
  assert.match(html, /role="radiogroup"/);
  assert.match(html, /role="radio"[^>]*aria-checked/);
  // role="tab" without tabpanels/aria-controls/arrow-key handling was invalid ARIA
  assert.doesNotMatch(html, /class="form-tabs" role="tablist"/);
  assert.doesNotMatch(html, /role="tab"[^>]*aria-selected/);
});

test("the 404 page is not indexable", async () => {
  const response = await render("/definitely-not-a-real-page");
  assert.equal(response.status, 404);
  assert.match(await response.text(), /name="robots" content="noindex/);
});

test("the production origin is declared once and drives canonical output", async () => {
  const data = await readFile(new URL("../lib/site-data.ts", import.meta.url), "utf8");
  assert.match(data, /export const siteOrigin = "https:\/\/www\.hfremovalsadelaide\.com\.au"/);
  assert.match(data, /export const quoteFormEndpoint = "https:\/\/api\.web3forms\.com\/submit"/);
  assert.match(data, /export const canonicalEmail = "admin@hfremovalsadelaide\.com\.au"/);
  assert.match(data, /NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY/);
  const homeResponse = await render();
  const csp = homeResponse.headers.get("content-security-policy") ?? "";
  assert.match(csp, /script-src[^;]*https:\/\/www\.googletagmanager\.com/i);
  assert.match(csp, /img-src[^;]*https:\/\/www\.google-analytics\.com/i);
  assert.match(csp, /img-src[^;]*https:\/\/www\.google\.com\.au/i);
  assert.match(csp, /connect-src[^;]*https:\/\/www\.google-analytics\.com/i);
  assert.match(csp, /connect-src[^;]*https:\/\/analytics\.google\.com/i);
  assert.match(csp, /connect-src[^;]*https:\/\/stats\.g\.doubleclick\.net/i);
  assert.match(csp, /script-src[^;]*https:\/\/analytics\.ahrefs\.com/i);
  assert.match(csp, /connect-src[^;]*https:\/\/analytics\.ahrefs\.com/i);
  const html = await homeResponse.text();
  assert.match(html, /https:\/\/analytics\.ahrefs\.com\/analytics\.js/);
  assert.match(html, /0gE3gGK\/wklc0HGPuI\/URA/);
  assert.match(html, /rel="canonical" href="https:\/\/www\.hfremovalsadelaide\.com\.au"/);
  assert.match(html, /property="og:url" content="https:\/\/www\.hfremovalsadelaide\.com\.au"/);
  assert.match(html, /mailto:admin@hfremovalsadelaide\.com\.au/);
  assert.doesNotMatch(html, /hfremovalad@gmail\.com/i);
  assert.match(html, /"@type":"MovingCompany"/);
  assert.match(html, /"@type":"WebSite"/);
  assert.match(html, /"publisher":\{"@id":"https:\/\/www\.hfremovalsadelaide\.com\.au\/#business"\}/);
  assert.match(html, /"logo":"https:\/\/www\.hfremovalsadelaide\.com\.au\/images\/hf-logo-384\.webp"/);
  assert.match(html, /"email":"admin@hfremovalsadelaide\.com\.au"/);
  assert.doesNotMatch(html, /"aggregateRating"|"priceRange"|"unitText"/);
  const schemaMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  assert.ok(schemaMatch, "homepage should emit JSON-LD");
  const graph = JSON.parse(schemaMatch[1])["@graph"];
  assert.equal(graph.filter((node) => node["@type"] === "MovingCompany").length, 1);
  assert.equal(graph.filter((node) => node["@type"] === "Organization").length, 0);
  assert.equal(graph.filter((node) => node["@type"] === "WebSite").length, 1);
  assert.equal(graph.filter((node) => node["@type"] === "Offer").length, 0);
  const client = await readFile(new URL("../app/components/SiteClient.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(client, /hf-removals-adelaide\.vercel\.app|hfremovalsadelaide\.com(?!\.au)/);
});

test("all duplicate hostnames permanently redirect to the canonical www .com.au URL", async () => {
  for (const host of [
    "hfremovalsadelaide.com.au",
    "hfremovalsadelaide.com",
    "www.hfremovalsadelaide.com",
  ]) {
    const response = await requestWithHost("/services/residential-removals", host);
    assert.equal(response.statusCode, 308, host);
    assert.equal(
      response.headers.location,
      "https://www.hfremovalsadelaide.com.au/services/residential-removals",
      host,
    );
  }
});

test("legacy WordPress URLs permanently redirect to the closest current page", async () => {
  for (const [source, destination] of [
    ["/about-us", "https://www.hfremovalsadelaide.com.au/about"],
    ["/contact-us", "https://www.hfremovalsadelaide.com.au/contact"],
    ["/interstate-removal-services", "https://www.hfremovalsadelaide.com.au/services/interstate-removals"],
    ["/blog", "https://www.hfremovalsadelaide.com.au/guides"],
  ]) {
    for (const variant of [source, `${source}/`]) {
      const response = await render(variant, { redirect: "manual", headers: { host: "www.hfremovalsadelaide.com.au" } });
      assert.equal(response.status, 308, variant);
      assert.equal(response.headers.get("location"), destination, variant);
    }
  }

  for (const host of [
    "hfremovalsadelaide.com.au",
    "hfremovalsadelaide.com",
    "www.hfremovalsadelaide.com",
  ]) {
    for (const [source, destination] of [
      ["/contact-us/", "https://www.hfremovalsadelaide.com.au/contact"],
      ["/about-us/", "https://www.hfremovalsadelaide.com.au/about"],
      ["/services/", "https://www.hfremovalsadelaide.com.au/services"],
      ["/areas/medindie/", "https://www.hfremovalsadelaide.com.au/areas/medindie"],
    ]) {
      const response = await render(source, { redirect: "manual", headers: { host } });
      assert.equal(response.status, 308, `${host}${source}`);
      assert.equal(response.headers.get("location"), destination, `${host}${source}`);
    }
  }
});

test("canonical routes normalize trailing slashes instead of serving duplicates", async () => {
  for (const source of ["/about/", "/services/", "/services/residential-removals/", "/sitemap.xml/"]) {
    const response = await render(source, { redirect: "manual", headers: { host: "www.hfremovalsadelaide.com.au" } });
    assert.equal(response.status, 308, source);
    assert.equal(response.headers.get("location"), `https://www.hfremovalsadelaide.com.au${source.slice(0, -1)}`, source);
  }
});

test("priority pages keep distinct metadata and useful page-level schema", async () => {
  const home = await (await render("/")).text();
  assert.match(home, /name="description" content="Rated 5\.0 on Google \(500 reviews\)\. Adelaide house, furniture, office and interstate moves\. Free quotes/i);
  assert.doesNotMatch(home, /"priceRange":"\$\$"/);

  const servicesHtml = await (await render("/services")).text();
  assert.match(servicesHtml, /<title>Adelaide Moving Services \| HF Removals Adelaide<\/title>/i);
  assert.match(servicesHtml, /"@type":"CollectionPage"/);
  assert.match(servicesHtml, /"@type":"ItemList"/);
  assert.match(servicesHtml, /"@type":"BreadcrumbList"/);
  assert.match(servicesHtml, /alt="HF Removals Adelaide logo"/);

  const houseHtml = await (await render("/services/residential-removals")).text();
  assert.match(houseHtml, /<title>House Removals Adelaide \| HF Removals Adelaide<\/title>/i);
  assert.match(houseHtml, /<h1>House Removals Adelaide<\/h1>/i);
  assert.match(houseHtml, /Moving house in Adelaide\?/i);
  assert.match(houseHtml, /href="\/guides\/adelaide-moving-checklist"/i);
  assert.match(houseHtml, /href="\/guides\/apartment-moving-preparation"/i);
  assert.match(houseHtml, /href="\/services\/interstate-removals"/i);
  assert.match(houseHtml, /href="\/adelaide-removalists"/i);
  assert.match(houseHtml, /href="\/services\/packing-unpacking"/i);
  assert.match(houseHtml, /Useful next steps for your move/i);
  assert.match(houseHtml, /href="\/pricing"/i);

  const pricingHtml = await (await render("/pricing")).text();
  assert.match(pricingHtml, /<title>Removalist Prices Adelaide &amp; Hourly Rates \| HF Removals Adelaide<\/title>/i);

  const hubHtml = await (await render("/adelaide-removalists")).text();
  assert.match(hubHtml, /<title>Adelaide Removalists: Moving Guide &amp; Planning \| HF Removals<\/title>/i);
});

test("sitemap contains only canonical indexable routes", async () => {
  const xml = await (await render("/sitemap.xml")).text();
  const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.doesNotMatch(xml, /hfremovalsadelaide\.com<|https:\/\/hfremovalsadelaide\.com\.au/i);
  assert.doesNotMatch(xml, /about-us|contact-us|interstate-removal-services|<loc>[^<]*\/blog\/?<\/loc>/i);
  assert.ok(locations.length > 33, "expanded service-area inventory should be discoverable");
  assert.equal(new Set(locations).size, locations.length, "sitemap URLs must be unique");
  assert.ok(locations.includes("https://www.hfremovalsadelaide.com.au/areas/medindie"));
});

const relatedLinksHtml = (html) => (html.match(/<section class="related-links"[\s\S]*?<\/section>/) || [""])[0];
const relatedAnchor = (href, label) => new RegExp(`href="${href}"><strong>${label}</strong>`, "i");

test("inner pages link back to the homepage with varied removalist anchors", async () => {
  for (const [path, label] of [
    ["/areas/adelaide-cbd", "Adelaide removalists"],
    ["/areas/adelaide-hills", "Removalists across Adelaide"],
    ["/areas/unley-park", "Local Adelaide removalists"],
    ["/services/furniture-removals", "Removalists in Adelaide"],
    ["/guides/adelaide-moving-checklist", "Our Adelaide removalists"],
    ["/interstate/adelaide-melbourne", "Our Adelaide removalists"],
  ]) {
    const related = relatedLinksHtml(await (await render(path)).text());
    assert.match(related, relatedAnchor("/", label), `${path} should link home as "${label}"`);
  }
});

test("service pages receive contextual keyword links from areas and guides", async () => {
  const suburb = relatedLinksHtml(await (await render("/areas/unley-park")).text());
  assert.match(suburb, relatedAnchor("/services/furniture-removals", "Furniture removalists in Adelaide"));
  const cbd = relatedLinksHtml(await (await render("/areas/adelaide-cbd")).text());
  assert.match(cbd, relatedAnchor("/services/office-commercial-removals", "Office &amp; commercial removalists"));
  // Residential central suburbs keep the furniture link rather than an office link.
  for (const path of ["/areas/medindie", "/areas/prospect", "/areas/north-adelaide"]) {
    const related = relatedLinksHtml(await (await render(path)).text());
    assert.doesNotMatch(related, /href="\/services\/office-commercial-removals"/, `${path} should not get an office link`);
    assert.match(related, relatedAnchor("/services/furniture-removals", "Furniture removalists in Adelaide"));
  }
  const interstateGuide = relatedLinksHtml(await (await render("/guides/preparing-interstate-move")).text());
  assert.match(interstateGuide, relatedAnchor("/services/backloading", "Backloading from Adelaide"));
});

test("service hero introductions name the service and Adelaide", async () => {
  for (const [slug, pattern] of [
    ["furniture-removals", /Furniture removals in Adelaide/],
    ["office-commercial-removals", /Office and commercial removals in Adelaide/],
    ["interstate-removals", /interstate removals between Adelaide/],
    ["backloading", /Backloading from Adelaide/],
    ["packing-unpacking", /Packing and unpacking support in Adelaide/],
  ]) {
    const html = await (await render(`/services/${slug}`)).text();
    const intro = (html.match(/<h1>[\s\S]*?<\/h1>\s*<p>([\s\S]*?)<\/p>/) || [, ""])[1];
    assert.match(intro, pattern, `${slug} hero intro`);
  }
});

test("area pages provide contextual crawl paths and the directory keeps a nested heading hierarchy", async () => {
  const detail = await (await render("/areas/medindie")).text();
  assert.match(detail, /<title>Removalists Medindie \| HF Removals Adelaide<\/title>/i);
  assert.match(detail, /Medindie removalists for homes, units and furniture moves in Adelaide/i);
  assert.match(detail, /href="\/adelaide-removalists"/i);
  assert.match(detail, /href="\/services\/residential-removals"/i);
  assert.match(detail, /href="\/services\/packing-unpacking"/i);
  assert.match(detail, /href="\/areas\/[^"]+"/i);

  const directory = await (await render("/areas")).text();
  assert.match(directory, /aria-label="Jump to service-area region"/);
  assert.match(directory, /href="#region-northern-adelaide"/);
  assert.match(directory, /href="#region-southern-adelaide"/);
  assert.match(directory, /<h2[^>]*id="region-central-adelaide"/i);
  assert.match(directory, /Central Adelaide(?:<!-- -->)? removalist coverage/i);
  assert.match(directory, /<h3>Adelaide CBD(?:<!-- -->)? removals<\/h3>/i);
});

test("high-intent pricing surfaces expose the ruby package hierarchy", async () => {
  const html = await (await render()).text();
  assert.doesNotMatch(html, /price-card price-card--popular/);
  assert.doesNotMatch(html, /price-popular-badge[^>]*>Most Popular/);
  assert.doesNotMatch(html, /package-option package-option--popular/);
  assert.doesNotMatch(html, /package-popular[^>]*>Popular/);
  const css = await builtCss();
  // The unverified "Most Popular" treatment was retired with its markup; its
  // styles must not linger as a ready-made way to reintroduce the claim.
  assert.doesNotMatch(css, /\.price-card--popular|\.price-popular-badge|\.package-popular/);
  assert.match(css, /\.package-option:has\(input:checked\)\{/);
  // Ruby brand layer: route rates use the accent token, never a raw ruby literal.
  assert.match(css, /\.route-cost strong\{color:var\(--accent\)/);
});

test("layout grids declare a track for every child they render", async () => {
  const css = await builtCss();
  // .detail-bars rows render span + i + strong + b. Only three tracks were declared,
  // so the label was auto-placed into the 6px track and overflowed every detail page.
  assert.match(css, /\.detail-bars>div\{[^}]*grid-template-columns:32px 28px minmax\(0,1fr\) 6px/);
  assert.match(css, /\.detail-bars i\{/);
  assert.match(css, /\.detail-bars strong\{[^}]*min-width:0/);
  // grid/flex children that hold unbreakable content must be allowed to shrink
  assert.match(css, /\.packing-grid>\*\{min-width:0\}/);
  assert.match(css, /\.insurance-panel\{[^}]*container-type:inline-size/);
  assert.match(css, /\.insurance-panel>strong em\{[^}]*font-size:clamp\(2rem,13cqi,5\.2rem\)/);
});


test("the 3D fleet viewer is fully removed", async () => {
  const html = await (await render()).text();
  assert.doesNotMatch(html, /three-section|three-viewport|three-loader|hotspot-/);
  const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.ok(!pkg.dependencies.three, "three should not be a dependency");
  assert.ok(!pkg.devDependencies["@types/three"], "@types/three should not be a devDependency");
});

test("target service pages lead title, H1 and description with the exact query phrase", async () => {
  const cases = [
    ["/services/residential-removals", "House Removals Adelaide", "House removals in Adelaide"],
    ["/services/furniture-removals", "Furniture Removalists Adelaide", "Furniture removalists in Adelaide"],
    ["/services/interstate-removals", "Interstate Removalists Adelaide", "Interstate removalists in Adelaide"],
    ["/services/office-commercial-removals", "Office Removals Adelaide", "Office removals in Adelaide"],
  ];
  const descriptions = new Set();
  for (const [path, phrase, descriptionLead] of cases) {
    const html = await (await render(path)).text();
    const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "";
    const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1] ?? "";
    assert.ok(title.startsWith(phrase), `${path} title must lead with "${phrase}": ${title}`);
    assert.ok(title.length <= 60, `${path} title too long (${title.length})`);
    assert.match(html, new RegExp(`<h1>${phrase}</h1>`), `${path} H1`);
    assert.ok(description.startsWith(descriptionLead), `${path} description must lead with "${descriptionLead}"`);
    assert.ok(description.length <= 155, `${path} description too long (${description.length})`);
    descriptions.add(description);
  }
  assert.equal(descriptions.size, cases.length, "service descriptions must be unique");
});

// GSC 2026-05-26..11-25: office-furniture queries ("office furniture movers",
// "commercial furniture movers", "movers for office furniture") land on the office
// page at positions 15-25, and inbound interstate queries ("removals to adelaide")
// land on the homepage. These snippets name that verified scope explicitly.
test("office and interstate snippets name office furniture and two-way routes", async () => {
  const office = await (await render("/services/office-commercial-removals")).text();
  const officeTitle = office.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "";
  const officeDescription = office.match(/<meta name="description" content="([^"]*)"/i)?.[1] ?? "";
  assert.match(officeTitle, /Furniture Movers/);
  assert.match(officeDescription, /office furniture movers/);
  assert.match(office, /<meta property="og:title" content="Office Removals Adelaide \| Furniture Movers/);

  const interstate = await (await render("/services/interstate-removals")).text();
  const interstateDescription = interstate.match(/<meta name="description" content="([^"]*)"/i)?.[1] ?? "";
  assert.match(interstateDescription, /to and from Melbourne, with a per-m³ reference rate/);
});

test("adelaide-removalists is a planning guide, not a copy of the homepage", async () => {
  const html = await (await render("/adelaide-removalists")).text();
  assert.match(html, /<h1>Adelaide removalists: how to plan your move<\/h1>/i);
  assert.match(html, /href="\/services\/residential-removals"/);
  assert.match(html, /href="\/pricing"/);
  assert.match(html, /rel="canonical" href="https:\/\/www\.hfremovalsadelaide\.com\.au\/adelaide-removalists"/);
});

test("featured suburb pages use their local profile content", async () => {
  const html = await (await render("/areas/salisbury")).text();
  assert.match(html, /Salisbury has a mix of established homes, units and commercial activity/);
  assert.match(html, /Coordinate homes, units and workplaces/);
});


test("local service search descriptions and pricing links disclose minimum charges", async () => {
  for (const path of ["/", "/services/residential-removals", "/services/furniture-removals"]) {
    const response = await render(path);
    assert.equal(response.status, 200);
    const html = await response.text();
    const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1] ?? "";
    assert.match(description, /3-hour minimum \+ 1-hour call-out/);
    if (path !== "/") {
      assert.match(html, /href="\/pricing"[^>]*>Compare truck and crew rates and minimum charges<\/a>/);
      assert.match(html, /including selected-item moves/);
    }
  }
});

test("pricing page links to office removals without a minimum-charge totals table", async () => {
  const html = (await (await render("/pricing")).text()).replace(/<!-- -->/g, "");
  assert.doesNotMatch(html, /What a minimum local move costs/);
  assert.match(html, /href="\/services\/office-commercial-removals">office removals in Adelaide<\/a>/);
});

test("Sydney, Queensland and Perth routes are retired and redirect to the interstate service", async () => {
  const target = "https://www.hfremovalsadelaide.com.au/services/interstate-removals";
  for (const slug of ["adelaide-sydney", "adelaide-queensland", "adelaide-perth", "adelaide-brisbane", "adelaide-western-sydney"]) {
    const response = await render(`/interstate/${slug}`, { redirect: "manual" });
    assert.equal(response.status, 308, slug);
    assert.equal(response.headers.get("location"), target, slug);
  }
  const retired = /Sydney(?!\/)|Queensland|Brisbane|Perth/;
  for (const path of ["/", "/pricing", "/interstate", "/interstate/adelaide-melbourne", "/services/interstate-removals", "/services/backloading", "/guides/preparing-interstate-move", "/sitemap.xml"]) {
    const body = await (await render(path)).text();
    assert.doesNotMatch(body.replaceAll("Australia/Sydney", ""), retired, path);
  }
});

test("published prices carry a small GST note", async () => {
  for (const path of ["/", "/pricing", "/interstate/adelaide-melbourne"]) {
    const html = await (await render(path)).text();
    assert.match(html, /<small class="gst-note">excl\. GST<\/small>/, path);
  }
});

test("priority services remain distinct and legacy interstate routes resolve to their hub", async () => {
  const origin = "https://www.hfremovalsadelaide.com.au";
  for (const [path, title, detail] of [
    ["/services/furniture-removals", /Furniture Removalists Adelaide/, /Photograph tight turns/],
    ["/services/office-commercial-removals", /Office Removals Adelaide.*Furniture Movers/, /reserve the loading dock or goods lift/],
    ["/services/residential-removals", /House Removals Adelaide/, /release the goods lift/],
    ["/services/interstate-removals", /Interstate Removalists Adelaide/, /serves moves between Adelaide and Melbourne in both directions/],
  ]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html.match(/<title>([^<]+)<\/title>/)?.[1] ?? "", title);
    assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`), path);
    assert.match(html, detail);
  }
  const pricing = await (await render("/pricing")).text();
  assert.ok(pricing.includes('href="/services/furniture-removals">moving selected furniture</a>'));
  assert.ok(pricing.includes('href="/services/residential-removals">whole-home removals</a>'));
  const sitemap = await (await render("/sitemap.xml")).text();
  for (const route of ["adelaide-sydney", "adelaide-perth"]) {
    const path = `/interstate/${route}`;
    const response = await render(path, { redirect: "manual" });
    assert.equal(response.status, 308, path);
    assert.equal(new URL(response.headers.get("location"), origin).pathname, "/services/interstate-removals");
    assert.ok(!sitemap.includes(path), path);
  }
});
