import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { chromium } from "../shots/node_modules/playwright-core/index.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const args = process.argv.slice(2);
const baseArg = args.includes("--base") ? args[args.indexOf("--base") + 1].replace(/\/$/, "") : null;

const FIXTURE = fs.readFileSync(path.join(ROOT, "test/fixtures/stats-snapshot.json"), "utf8");
function fixture() {
  return { ...JSON.parse(FIXTURE), generatedAt: new Date(Date.now() - 12 * 60000).toISOString() };
}

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webp": "image/webp" };
const VERCEL = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));
const HEADER_RULES = VERCEL.headers.map((h) => ({ re: new RegExp(`^${h.source}$`), headers: h.headers }));
let apiMode = "ok";

function serve() {
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(req.url.split("?")[0]);
    const head = {};
    for (const r of HEADER_RULES) if (r.re.test(p)) for (const h of r.headers) head[h.key] = h.value;
    if (p === "/api/stats") {
      if (apiMode === "down") return res.writeHead(503, { ...head, "content-type": "application/json" }), res.end('{"error":"No numbers yet"}');
      if (apiMode === "empty") return res.writeHead(200, { ...head, "content-type": "application/json" }), res.end("{}");
      return res.writeHead(200, { ...head, "content-type": "application/json" }), res.end(JSON.stringify(fixture()));
    }
    if (p.startsWith("/api/")) return res.writeHead(200, { "content-type": "application/json" }), res.end("{}");
    let file = path.join(ROOT, p === "/stats" ? "stats.html" : p);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      file = fs.existsSync(file + ".html") ? file + ".html" : path.join(ROOT, "404.html");
    }
    res.writeHead(200, { ...head, "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server)));
}

const server = baseArg ? null : await serve();
const BASE = baseArg ?? `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const results = [];

async function check(name, fn) {
  try {
    await fn();
    results.push(["ok", name]);
  } catch (e) {
    results.push(["FAIL", name, e.message.split("\n").slice(0, 6).join("\n")]);
  }
}

async function open({ width = 1440, height = 900, motion = null, mobile = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  if (motion) await ctx.addInitScript((m) => localStorage.setItem("chama-motion", m), motion);
  const page = await ctx.newPage();
  const problems = [];
  page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("request", (r) => new URL(r.url()).origin !== new URL(BASE).origin && !r.url().startsWith("data:") && problems.push(`off-origin: ${r.url()}`));
  await page.goto(`${BASE}/stats`, { waitUntil: "load" });
  return { ctx, page, problems };
}

const stat = (page, key) => page.locator(`[data-metric="${key}"] [data-value]`);
const settled = (page, sel, text) => page.waitForFunction(([q, t]) => document.querySelector(q)?.textContent.trim() === t, [sel, text], { timeout: 6000 });
const metric = (k) => `[data-metric="${k}"] [data-value]`;
const scrollThrough = async (page) => {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) await page.evaluate((v) => scrollTo(0, v), y), await page.waitForTimeout(60);
};

const live = !!baseArg;
const f = live ? null : fixture();

await check("the page loads with today's numbers and six 60-day totals", async () => {
  const { ctx, page, problems } = await open();
  assert.match(await page.locator("h1").innerText(), /ships/);
  for (const k of ["prsMerged", "deploys", "perPrompt", "codeLines", "testsWritten", "sessions"]) await stat(page, k).waitFor();
  if (f) {
    await settled(page, metric("prsMerged"), "1,470");
    await settled(page, metric("deploys"), "1,607");
    await settled(page, metric("perPrompt"), "61");
    await settled(page, metric("codeLines"), "1.2M");
    await settled(page, metric("testsWritten"), "10,148");
    await settled(page, metric("sessions"), "1,888");
    await settled(page, '[data-today="merged"] [data-value]', "37");
    await settled(page, '[data-today="deploys"] [data-value]', "135");
    await settled(page, '[data-today="cloud"] [data-value]', "21");
    await settled(page, '[data-today="local"] [data-value]', "27");
    await settled(page, '[data-today="average"] [data-value]', "25m");
    assert.match(await page.locator("[data-today-date]").innerText(), /18 Dec 2026/);
  } else {
    await page.waitForFunction(() => /\d/.test(document.querySelector('[data-metric="deploys"] [data-value]')?.textContent ?? ""), null, { timeout: 8000 });
  }
  assert.deepEqual(problems, []);
  await ctx.close();
});

await check("every panel of the control center draws", async () => {
  const { ctx, page, problems } = await open();
  await stat(page, "deploys").waitFor();
  await scrollThrough(page);
  for (const sel of ['[data-chart="daily"] rect', "[data-gauge] path", '[data-chart="parallel"] rect', '[data-chart="hours"] circle', '[data-list="actions"] li', "[data-ring] circle", "[data-donut] circle", '[data-split="models"] i', '[data-chart="projects"] div', '[data-split="routines"] i', '[data-chart="calendar"] rect'])
    assert.ok((await page.locator(sel).count()) > 0, `nothing drawn for ${sel}`);
  if (f) {
    await settled(page, "[data-peak]", "44");
    assert.match(await page.locator('[data-panel="tests"]').innerText(), /472\/499/);
    assert.equal(await page.locator('[data-chart="projects"] div').count(), f.projects.filter((p) => p.merged > 0).length);
    const spills = await page.evaluate(() => {
      const map = document.querySelector('[data-chart="projects"]').getBoundingClientRect();
      return [...document.querySelectorAll('[data-chart="projects"] div')].filter((d) => d.getBoundingClientRect().right > map.right + 1 || d.getBoundingClientRect().bottom > map.bottom + 1).length;
    });
    assert.equal(spills, 0, "project boxes spill out of the map");
    await settled(page, '[data-all="sessions"] [data-value]', "3,306");
  }
  const panels = (await page.locator(".cc-hero, .cc-tiles, .cc-grid, .cc-all").allInnerTexts()).join(" ");
  assert.doesNotMatch(panels, /authored|on (his|Elliot's) Mac/i);
  assert.doesNotMatch(await page.locator("body").innerText(), /la-?metal|commits?\b/i);
  assert.deepEqual(problems, []);
  await ctx.close();
});

await check("cloud sessions have their own panel, and run times say the average and the longest", async () => {
  const { ctx, page, problems } = await open({ motion: "low" });
  await page.locator('[data-stats][data-state="live"]').waitFor();
  const num = async (sel) => Number((await page.locator(sel).innerText()).replace(/[^0-9]/g, ""));
  const cloud = await num('[data-total="cloud"] [data-value]');
  const local = await num('[data-total="local"] [data-value]');
  assert.equal(cloud + local, await num(metric("sessions")), "cloud and local add up to all sessions");
  assert.ok((await page.locator('[data-chart="cloud"] [data-k="cloud"]').count()) > 0);
  assert.ok((await page.locator('[data-chart="cloud"] [data-k="local"]').count()) > 0);
  for (const k of ["averageCloud", "averageLocal", "longestCloud", "longestLocal"]) assert.match(await page.locator(`[data-run="${k}"] [data-value]`).innerText(), /^\d+(m|h|h \d+m)$/);
  if (f) {
    assert.deepEqual([cloud, local], [846, 1042]);
    const said = await page.locator('[data-panel="runs"]').innerText();
    for (const t of ["18m", "30m", "7h 34m", "31h", "18 Dec", "8 Nov"]) assert.ok(said.includes(t), `${t} missing from: ${said}`);
  }
  assert.deepEqual(problems, []);
  await ctx.close();
});

await check("no series runs past today, and the chart ends on today", async () => {
  const { ctx, page } = await open();
  await stat(page, "deploys").waitFor();
  const days = await page.evaluate(() => [...document.querySelectorAll('[data-chart="daily"] rect')].length);
  if (f) assert.equal(days, f.daily.sessions.length);
  assert.match(await page.locator('[data-chart="daily"]').innerText(), /Today/);
  if (f) {
    const cells = await page.locator('[data-chart="calendar"] rect').count();
    assert.equal(cells, f.calendar.counts.length);
  }
  await ctx.close();
});

await check("a number shown twice is the same number: tiles match the chart's totals, and today matches the chart's last day", async () => {
  const { ctx, page, problems } = await open({ motion: "low" });
  await page.locator('[data-stats][data-state="live"]').waitFor();
  const num = (t) => Number(t.replace(/[^0-9]/g, ""));
  const footer = await page.locator("[data-readout] span").allInnerTexts();
  const total = (label) => num(footer.find((t) => t.endsWith(` ${label}`)) ?? "");
  const perPrompt = num(await stat(page, "perPrompt").innerText());
  assert.match(await page.locator("[data-actions-foot]").innerText(), new RegExp(`about ${perPrompt} for every prompt`));
  assert.equal(total("pull requests merged"), num(await stat(page, "prsMerged").innerText()));
  assert.equal(total("deploys"), num(await stat(page, "deploys").innerText()));
  assert.equal(total("agent sessions"), num(await stat(page, "sessions").innerText()));
  const chart = page.locator('[data-chart="daily"]');
  await chart.focus();
  await page.keyboard.press("End");
  const today = await page.locator("[data-readout]").innerText();
  for (const [key, label] of [["actions", "tool calls"], ["merged", "pull requests merged"], ["deploys", "deploys"]]) {
    const shown = (await page.locator(`[data-today="${key}"] [data-value]`).innerText()).trim();
    assert.match(today, new RegExp(`${shown} ${label}`), `${key}: today says ${shown}`);
  }
  const todays = async (k) => num(await page.locator(`[data-today="${k}"] [data-value]`).innerText());
  assert.match(today.replace(/,/g, ""), new RegExp(`\\b${(await todays("cloud")) + (await todays("local"))} agent sessions`));
  const extra = await page.locator('[data-metric="codeLines"] [data-extra]').innerText();
  if (f) assert.equal(f.totals.codeAdded + f.totals.codeDeleted, f.totals.codeLines);
  assert.match(extra, /added/);
  assert.deepEqual(problems, []);
  await ctx.close();
});

await check("the day buttons zoom the chart, and the legend hides a series", async () => {
  const { ctx, page, problems } = await open();
  await stat(page, "deploys").waitFor();
  const d14 = page.locator('[data-range="d14"]');
  await d14.click();
  assert.equal(await d14.getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator('[data-range="d60"]').getAttribute("aria-pressed"), "false");
  assert.equal(await page.locator('[data-chart="daily"] rect').count(), 14);
  if (f) assert.match(await page.locator("[data-readout]").innerText(), /Last 14 days\s+261 pull requests merged/);
  const sessions = page.locator('[data-series="sessions"]');
  await sessions.click();
  assert.equal(await sessions.getAttribute("aria-pressed"), "false");
  assert.equal(await page.locator('[data-chart="daily"] rect').count(), 0);
  await sessions.click();
  assert.deepEqual(problems, []);
  await ctx.close();
});

await check("hovering the chart reads that day's values", async () => {
  const { ctx, page, problems } = await open();
  const chart = page.locator('[data-chart="daily"]');
  await page.locator('[data-stats][data-state="live"]').waitFor();
  await chart.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const box = await chart.boundingBox();
  await page.mouse.move(box.x + box.width - 3, box.y + box.height / 2);
  const text = await page.locator("[data-readout]").innerText();
  if (f) {
    assert.match(text, /18 Dec 2026/);
    assert.match(text, /2,793 tool calls/);
    assert.match(text, /37 pull requests merged/);
    assert.match(text, /135 deploys/);
  } else assert.match(text, /\d{1,2} [A-Z][a-z]{2} \d{4}/);
  assert.deepEqual(problems, []);
  await ctx.close();
});

await check("every source says where its numbers come from and when", async () => {
  const { ctx, page } = await open();
  await page.locator("[data-source]").first().waitFor();
  const sources = await page.locator("[data-source]").allInnerTexts();
  assert.ok(sources.length >= 6, `only ${sources.length} sources`);
  for (const s of sources) assert.match(s, /as of/i, s);
  assert.doesNotMatch(await page.locator("body").innerText(), /elliot|himmelfarb/i);
  await ctx.close();
});

await check("on a phone it fits the width, and a touch on the chart reads a day", async () => {
  const { ctx, page, problems } = await open({ width: 364, height: 610, mobile: true });
  await stat(page, "deploys").waitFor();
  await scrollThrough(page);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(over <= 0, `overflows by ${over}px`);
  const chart = page.locator('[data-chart="daily"]');
  await chart.scrollIntoViewIfNeeded();
  const box = await chart.boundingBox();
  await page.touchscreen.tap(box.x + box.width * 0.5, box.y + box.height / 2);
  assert.match(await page.locator("[data-readout]").innerText(), /\d{4}/);
  assert.deepEqual(problems, []);
  await ctx.close();
});

await check("in low motion the numbers are there at once", async () => {
  const { ctx, page, problems } = await open({ motion: "low" });
  await stat(page, "prsMerged").waitFor();
  if (f) {
    await page.waitForTimeout(150);
    assert.equal((await stat(page, "prsMerged").innerText()).trim(), "1,470");
    assert.equal((await page.locator('[data-all="sessions"] [data-value]').innerText()).trim(), "3,306");
  }
  assert.deepEqual(problems, []);
  await ctx.close();
});

if (!live) {
  for (const mode of ["down", "empty"]) {
    await check(`when the numbers can't be read (${mode}) the page says so and doesn't break`, async () => {
      apiMode = mode;
      const { ctx, page, problems } = await open();
      await page.locator("[data-unavailable]").waitFor({ state: "visible", timeout: 5000 });
      assert.deepEqual(problems.filter((p) => !p.includes("503")), []);
      await ctx.close();
      apiMode = "ok";
    });
  }
}

await browser.close();
server?.close();
for (const [s, name, detail] of results) console.log(`${s === "ok" ? "✔" : "✖"} ${name}${detail ? `\n    ${detail.replace(/\n/g, "\n    ")}` : ""}`);
const failed = results.filter(([s]) => s !== "ok").length;
console.log(`${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
