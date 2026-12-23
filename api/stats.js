import { get, put } from "@vercel/blob";
import { timingSafeEqual } from "node:crypto";

export const STATS_KEY = "stats/snapshot.json";

const DAILY = ["code", "prs", "merged", "deploys", "agents", "sessions", "cloud", "local", "runMinutes", "timed", "parallel", "ciRuns", "ciPassed", "testRuns", "prompts", "promptActions", "actions", "tokens"];
const TOTALS = ["prsOpened", "prsMerged", "prRepos", "deploys", "previews", "vercelProjects", "daysDeployed", "busiestDeploys", "repos", "reposPushed", "codeLines", "codeAdded", "codeDeleted", "testsWritten", "testFilesAdded", "testsNow", "testRuns", "ciRuns", "ciPassed", "ciRepos", "sessions", "cloudSessions", "localSessions", "subagents", "prompts", "promptActions", "promptMedian", "actions", "filesTouched", "projects", "tokens", "contributions"];
const ALL_TIME = ["sessions", "subagents", "tokens", "testRuns", "projects", "prsOpened", "prsMerged", "prRepos"];
const WRAPPED = ["deployments", "longestStreakDays", "daysDeployed", "busiestMonthDeploys", "projectsCreated"];
const SOURCES = ["claude", "cloud", "git", "github", "ci", "vercel", "wrapped"];
const ACTIONS = new Set(["Ran commands", "Started subagents", "Wrote and edited code", "Read files", "Drove a browser", "Searched the web"]);
const LANGUAGES = new Set(["TypeScript", "HTML", "JavaScript", "CSS", "Python", "Other"]);
const KINDS = new Set(["Feedback", "Engineering", "Security review", "Check-ups", "Other"]);
const MODEL = /^(Opus|Sonnet|Haiku|Fable) \d{1,2}\.\d{1,2}$|^Other$/;
const LABEL = /^[A-Za-z0-9][A-Za-z0-9 .'-]{0,39}$/;
const PROJECT_KINDS = new Set(["product", "client", "open", "prototype", "internal", "other"]);
const SAME = [["actions", "actions"], ["prompts", "prompts"], ["promptActions", "promptActions"], ["merged", "prsMerged"], ["prs", "prsOpened"], ["deploys", "deploys"], ["sessions", "sessions"], ["cloud", "cloudSessions"], ["local", "localSessions"], ["code", "codeLines"], ["testRuns", "testRuns"], ["ciRuns", "ciRuns"], ["ciPassed", "ciPassed"]];
const MAX_DAYS = 400;
const DAY_MS = 86400000;

const isCount = (n) => Number.isSafeInteger(n) && n >= 0;
const isDay = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));
const isTime = (t) => typeof t === "string" && t.length <= 40 && !Number.isNaN(Date.parse(t));
const isText = (t) => typeof t === "string" && t.length <= 200;

class Bad extends Error {}
const must = (ok) => {
  if (!ok) throw new Bad();
};
const counts = (o, keys) => Object.fromEntries(keys.map((k) => (must(isCount(o?.[k])), [k, o[k]])));
const list = (v, max, item) => (must(Array.isArray(v) && v.length <= max), v.map(item));

function clean(s) {
  must(s?.v === 2 && isTime(s.generatedAt) && isDay(s.start) && isDay(s.end));
  const n = (Date.parse(s.end) - Date.parse(s.start)) / DAY_MS + 1;
  must(Number.isInteger(n) && n >= 1 && n <= MAX_DAYS);
  const daily = Object.fromEntries(
    DAILY.map((k) => (must(Array.isArray(s.daily?.[k]) && s.daily[k].length === n && s.daily[k].every(isCount)), [k, s.daily[k]])),
  );
  const t = s.totals;
  must(typeof t?.cachePct === "number" && t.cachePct >= 0 && t.cachePct <= 100);
  must(t.busiestDeployDay === null || isDay(t.busiestDeployDay));
  const totals = { ...counts(t, TOTALS), cachePct: t.cachePct, busiestDeployDay: t.busiestDeployDay };
  const sumOf = (series) => daily[series].reduce((n, v) => n + v, 0);
  for (const [series, total] of SAME) must(sumOf(series) === totals[total]);
  must(daily.sessions.every((v, i) => v === daily.cloud[i] + daily.local[i]));
  const runs = Object.fromEntries(["cloud", "local"].map((k) => (must(s.runs?.[k] && (s.runs[k].longestOn === null || isDay(s.runs[k].longestOn))), [k, { ...counts(s.runs[k], ["minutes", "timed", "longest"]), longestOn: s.runs[k].longestOn }])));
  must(sumOf("runMinutes") === runs.cloud.minutes + runs.local.minutes && sumOf("timed") === runs.cloud.timed + runs.local.timed);
  must(totals.codeAdded + totals.codeDeleted === totals.codeLines);
  const p = s.peak;
  must(isTime(p?.agentsAt) && isTime(p.sessionsAt));
  const peak = { agents: counts(p, ["agents"]).agents, agentsAt: p.agentsAt, sessions: counts(p, ["sessions"]).sessions, sessionsAt: p.sessionsAt };
  must(Array.isArray(s.hours) && s.hours.length === 7);
  const hours = s.hours.map((row) => (must(Array.isArray(row) && row.length === 24 && row.every(isCount)), row));
  const actions = list(s.actions, 10, (a) => (must(ACTIONS.has(a?.label) && isCount(a.count)), { label: a.label, count: a.count }));
  const models = list(s.models, 8, (m) => (must(MODEL.test(m?.label ?? "") && isCount(m.count)), { label: m.label, count: m.count }));
  const languages = list(s.languages, 10, (l) => (must(LANGUAGES.has(l?.label) && isCount(l.lines)), { label: l.label, lines: l.lines }));
  const projects = list(s.projects, 80, (r) => (must(LABEL.test(r?.name ?? "") && PROJECT_KINDS.has(r?.kind)), { name: r.name, kind: r.kind, ...counts(r, ["merged", "tests", "ciRuns", "ciPassed"]) }));
  const routines = list(s.routines, 8, (r) => (must(KINDS.has(r?.kind) && isCount(r.runs)), { kind: r.kind, runs: r.runs }));
  must(isDay(s.calendar?.start) && Array.isArray(s.calendar.counts) && s.calendar.counts.length <= MAX_DAYS && s.calendar.counts.every(isCount));
  const calendar = { start: s.calendar.start, counts: s.calendar.counts };
  must(s.allTime && (s.allTime.since === null || isDay(s.allTime.since)));
  const allTime = { since: s.allTime.since, ...counts(s.allTime, ALL_TIME) };
  const w = s.wrapped;
  must(isText(w?.percentile) && isDay(w.from) && isDay(w.to) && /^\d{4}-\d{2}$/.test(w.busiestMonth ?? ""));
  const c = counts(w, WRAPPED);
  const wrapped = {
    deployments: c.deployments,
    percentile: w.percentile,
    from: w.from,
    to: w.to,
    longestStreakDays: c.longestStreakDays,
    daysDeployed: c.daysDeployed,
    busiestMonth: w.busiestMonth,
    busiestMonthDeploys: c.busiestMonthDeploys,
    projectsCreated: c.projectsCreated,
  };
  const sources = Object.fromEntries(
    SOURCES.map((k) => {
      const src = s.sources?.[k];
      must(src && isText(src.what) && (src.asOf === null || isTime(src.asOf)));
      return [k, { asOf: src.asOf, what: src.what }];
    }),
  );
  return { v: 2, generatedAt: s.generatedAt, start: s.start, end: s.end, daily, totals, runs, peak, hours, actions, models, languages, projects, routines, calendar, allTime, wrapped, sources };
}

export function cleanSnapshot(s) {
  try {
    return clean(s);
  } catch (e) {
    if (e instanceof Bad || e instanceof TypeError) return null;
    throw e;
  }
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
