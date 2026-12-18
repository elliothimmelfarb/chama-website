import { get, put } from "@vercel/blob";
import { timingSafeEqual } from "node:crypto";

export const STATS_KEY = "stats/snapshot.json";

const SERIES = ["deploys", "prs", "sessions", "subagents", "tokens"];
const TOTALS = {
  d60: ["deploys", "production", "projects", "prs", "merged", "repos", "sessions", "cloudSessions", "subagents", "tokens"],
  year: ["deploys", "prs", "merged", "repos", "sessions", "cloudSessions", "subagents", "tokens"],
  all: ["deploys", "prs", "merged", "repos", "sessions", "cloudSessions", "subagents", "tokens"],
};
const SOURCES = ["vercel", "github", "claude", "cloud"];
const MAX_DAYS = 5000;
const DAY_MS = 86400000;

const isCount = (n) => Number.isSafeInteger(n) && n >= 0;
const isDay = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));
const isTime = (t) => typeof t === "string" && t.length <= 40 && !Number.isNaN(Date.parse(t));
const isText = (t) => typeof t === "string" && t.length <= 200;

export function cleanSnapshot(s) {
  if (s?.v !== 1 || !isTime(s.generatedAt) || !isDay(s.start) || !isDay(s.end)) return null;
  const days = (Date.parse(s.end) - Date.parse(s.start)) / DAY_MS + 1;
  if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) return null;

  const series = {};
  for (const k of SERIES) {
    const v = s.series?.[k];
    if (!Array.isArray(v) || v.length !== days || !v.every(isCount)) return null;
    series[k] = v;
  }
  const totals = {};
  for (const [range, keys] of Object.entries(TOTALS)) {
    totals[range] = {};
    for (const k of keys) {
      const n = s.totals?.[range]?.[k];
      if (n === undefined) continue;
      if (!isCount(n)) return null;
      totals[range][k] = n;
    }
  }
  const sources = {};
  for (const k of SOURCES) {
    const src = s.sources?.[k];
    if (!src || !isText(src.what) || !(src.asOf === null || isTime(src.asOf))) return null;
    sources[k] = { asOf: src.asOf, what: src.what };
  }
  const w = s.wrapped;
  if (!w || !isDay(w.from) || !isDay(w.to) || !isCount(w.deployments) || !isText(w.percentile) || !isDay(w.asOf) || !isText(w.what)) return null;
  const wrapped = { from: w.from, to: w.to, deployments: w.deployments, percentile: w.percentile, asOf: w.asOf, what: w.what };

  return { v: 1, generatedAt: s.generatedAt, start: s.start, end: s.end, series, totals, sources, wrapped };
}

function authorized(request, secret) {
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return given.length === want.length && timingSafeEqual(given, want);
}

const json = (body, status, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", ...headers } });

export async function handle(request, deps) {
  if (request.method === "GET" || request.method === "HEAD") {
    let text = null;
    try {
      const blob = await deps.get(STATS_KEY, { access: "private" });
      text = blob ? (typeof blob.text === "function" ? await blob.text() : await new Response(blob.stream).text()) : null;
    } catch (error) {
      console.error("Stats read failed", error instanceof Error ? error.name : "UnknownError");
    }
    if (!text) return json({ error: "No numbers yet" }, 503);
    return new Response(text, {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "vercel-cdn-cache-control": "max-age=60, stale-while-revalidate=86400",
      },
    });
  }

  if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: { allow: "GET, POST" } });
  if (!authorized(request, deps.env.STATS_INGEST_SECRET)) return new Response("Unauthorized", { status: 401 });

  let body;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  const clean = cleanSnapshot(body);
  if (!clean) return new Response("Bad snapshot", { status: 400 });
  await deps.put(STATS_KEY, JSON.stringify(clean), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
  return new Response(null, { status: 204 });
}

export default {
  fetch(request) {
    return handle(request, { env: process.env, get, put });
  },
};
