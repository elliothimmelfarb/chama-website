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

const DAY = 86400000;
function fixture() {
  const start = "2026-10-01", end = "2026-12-18";
  const n = (Date.parse(end) - Date.parse(start)) / DAY + 1;
  const series = {
    deploys: Array.from({ length: n }, (_, i) => (i * 7) % 41),
    prs: Array.from({ length: n }, (_, i) => (i * 5) % 23),
    sessions: Array.from({ length: n }, (_, i) => 10 + (i % 17)),
    subagents: Array.from({ length: n }, (_, i) => i % 9),
    tokens: Array.from({ length: n }, (_, i) => 1e8 + i * 3e6),
  };
  series.deploys[n - 1] = 166;
  series.prs[n - 1] = 44;
  series.sessions[n - 1] = 61;
  series.tokens[n - 1] = 1234500000;
  return {
    v: 1,
    generatedAt: new Date(Date.now() - 12 * 60000).toISOString(),
    start,
    end,
    series,
    totals: {
      d60: { deploys: 1518, production: 899, projects: 18, prs: 1480, merged: 1459, repos: 24, sessions: 1881, cloudSessions: 835, subagents: 2330, tokens: 41324067969 },
      year: { deploys: 3882, prs: 2100, merged: 2072, repos: 30, sessions: 3294, cloudSessions: 1057, subagents: 6345, tokens: 63099485307 },
      all: { deploys: 3886, prs: 2136, merged: 2105, repos: 38, sessions: 3294, cloudSessions: 1057, subagents: 6345, tokens: 63099485307 },
    },
    sources: {
      vercel: { asOf: "2026-12-18T16:32:00.000Z", what: "Deployments Elliot created, from the Vercel API" },
      github: { asOf: "2026-12-18T16:32:00.000Z", what: "Pull requests Elliot authored, from GitHub search" },
      claude: { asOf: "2026-12-18T16:32:00.000Z", what: "Claude Code sessions, subagents and tokens, from the transcripts on Elliot's Mac" },
      cloud: { asOf: "2026-12-18T16:29:00.000Z", what: "Claude Code routine runs in the cloud, from the routines API" },
    },
    wrapped: { from: "2026-01-01", to: "2026-11-30", deployments: 3311, percentile: "top 1% of Vercel deployers", asOf: "2026-12-17", what: "Vercel Wrapped 2026" },
  };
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
const settled = (page, key, text) => page.waitForFunction(([k, t]) => document.querySelector(`[data-metric="${k}"] [data-value]`)?.textContent.trim() === t, [key, text], { timeout: 5000 });

const live = !!baseArg;
const want = live ? null : fixture().totals;

await check("the page loads with its heading and the four headline numbers", async () => {
  const { ctx, page, problems } = await open();
  assert.match(await page.locator("h1").innerText(), /\S/);
  for (const k of ["deploys", "prs", "sessions", "tokens"]) await stat(page, k).waitFor();
  if (want) {
    await settled(page, "deploys", "1,518");
    await settled(page, "prs", "1,480");
    await settled(page, "sessions", "1,881");
    await settled(page, "tokens", "41.3B");
  } else {
    await page.waitForFunction(() => /\d/.test(document.querySelector('[data-metric="deploys"] [data-value]')?.textContent ?? ""), null, { timeout: 8000 });
  }
  assert.deepEqual(problems, []);
  await ctx.close();
});

await check("the range buttons switch every number between 60 days, the year and all time", async () => {
  const { ctx, page, problems } = await open();
  await page.locator('[data-metric="deploys"] [data-value]').waitFor();
  const year = page.locator('[data-range="year"]');
  await year.click();
  assert.equal(await year.getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator('[data-range="d60"]').getAttribute("aria-pressed"), "false");
  if (want) {
    await settled(page, "deploys", "3,882");
    await settled(page, "prs", "2,100");
  }
  await page.locator('[data-range="all"]').click();
  if (want) await settled(page, "prs", "2,136");
  await page.locator('[data-range="d60"]').click();
  if (want) await settled(page, "prs", "1,480");
  assert.deepEqual(problems, []);
  await ctx.close();
});

await check("hovering the chart reads that day's values", async () => {
  const { ctx, page, problems } = await open();
  const chart = page.locator("[data-lane]").first();
  await chart.waitFor();
  const box = await chart.boundingBox();
  await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2);
  const readout = page.locator("[data-readout]");
  await readout.waitFor({ state: "visible" });
  const text = await readout.innerText();
  if (want) {
    assert.match(text, /18 Dec 2026/);
    assert.match(text, /166/);
    assert.match(text, /44/);
    assert.match(text, /61/);
  } else assert.match(text, /\d{1,2} [A-Z][a-z]{2} \d{4}/);
  assert.deepEqual(problems, []);
  await ctx.close();
});

await check("every source says where its numbers come from and when", async () => {
  const { ctx, page } = await open();
  await page.locator("[data-source]").first().waitFor();
  const sources = await page.locator("[data-source]").allInnerTexts();
  assert.ok(sources.length >= 4, `only ${sources.length} sources`);
  for (const s of sources) assert.match(s, /as of|Wrapped/i, s);
  assert.match(sources.join(" "), /Vercel/);
  assert.match(sources.join(" "), /GitHub/);
  assert.match(sources.join(" "), /Claude Code/);
  await ctx.close();
});

await check("on a phone it fits the width, and a touch on the chart reads a day", async () => {
  const { ctx, page, problems } = await open({ width: 364, height: 610, mobile: true });
  await page.locator('[data-metric="deploys"] [data-value]').waitFor();
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(over <= 0, `overflows by ${over}px`);
  const chart = page.locator("[data-lane]").first();
  await chart.scrollIntoViewIfNeeded();
  const box = await chart.boundingBox();
  await page.touchscreen.tap(box.x + box.width * 0.5, box.y + box.height / 2);
  await page.locator("[data-readout]").waitFor({ state: "visible" });
  assert.match(await page.locator("[data-readout]").innerText(), /\d{4}/);
  assert.deepEqual(problems, []);
  await ctx.close();
});

await check("in low motion the numbers are there at once", async () => {
  const { ctx, page, problems } = await open({ motion: "low" });
  await page.locator('[data-metric="prs"] [data-value]').waitFor();
  if (want) {
    await page.waitForTimeout(150);
    assert.equal((await stat(page, "prs").innerText()).trim(), "1,480");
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
