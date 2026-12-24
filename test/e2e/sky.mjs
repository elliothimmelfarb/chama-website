import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "../shots/node_modules/playwright-core/index.mjs";
import { PAGES } from "../../site/site.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webp": "image/webp", ".mp4": "video/mp4" };
const PHONE = [390, 844];
const SIDEWAYS = [610, 364];
const WIDER = [[700, 900], [1440, 900]];
const JOBS = 2;
const [part, parts] = (process.argv[2] ?? "1/1").split("/").map(Number);

const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split("?")[0]);
  const file = path.join(ROOT, PAGES.find((x) => x.path === p)?.file ?? p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

const unpaintedRows = (page, png) => page.evaluate(async (b64) => {
  const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
  const canvas = new OffscreenCanvas(image.width, image.height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, 1, image.height);
  return Array.from({ length: image.height }, (_, y) => data[y * 4 + 3]).filter((a) => a < 255).length;
}, png.toString("base64"));

const failures = [];
let skyScreens = 0;
const queue = [...PAGES.flatMap((p) => [[p, PHONE], [p, SIDEWAYS]]), ...WIDER.map((size) => [PAGES.find((p) => p.id === "coaching"), size])].filter((_, i) => i % parts === part - 1);

async function work() {
  for (let job; (job = queue.shift());) {
    const [p, [width, height]] = job;
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    await page.goto(base + p.path, { waitUntil: "load" });
    await page.evaluate(() => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * 0.4, behavior: "instant" }));
    await page.waitForTimeout(450);
    if (await page.evaluate(() => document.documentElement.classList.contains("gl"))) skyScreens++;
    const rows = await unpaintedRows(page, await page.screenshot());
    if (rows) failures.push(`${p.path} at ${width}x${height}: ${rows}px unpainted`);
    await context.close();
  }
}

await Promise.all(Array.from({ length: JOBS }, work));
await browser.close();
server.close();
if (!skyScreens) failures.push("no screen painted the sky, so nothing was checked");
console.log(failures.length ? failures.join("\n") : `the sky fills the screen on ${skyScreens} screens`);
process.exit(failures.length ? 1 : 0);
