import assert from "node:assert/strict";
import test from "node:test";

import { cleanSnapshot, handle, STATS_KEY } from "./stats.js";

const good = () => ({
  v: 1,
  generatedAt: "2026-12-18T12:00:00.000Z",
  start: "2026-12-16",
  end: "2026-12-18",
  series: { deploys: [1, 2, 3], prs: [0, 1, 0], sessions: [4, 5, 6], subagents: [0, 0, 1], tokens: [10, 20, 30] },
  totals: {
    d60: { deploys: 6, production: 2, projects: 1, prs: 1, merged: 1, repos: 1, sessions: 15, cloudSessions: 2, subagents: 1, tokens: 60 },
    year: { deploys: 3317, prs: 1, merged: 1, repos: 1, sessions: 15, cloudSessions: 2, subagents: 1, tokens: 60 },
    all: { deploys: 3317, prs: 1, merged: 1, repos: 1, sessions: 15, cloudSessions: 2, subagents: 1, tokens: 60 },
  },
  sources: {
    vercel: { asOf: "2026-12-18T12:00:00.000Z", what: "Deployments Elliot created, from the Vercel API" },
    github: { asOf: "2026-12-18T12:00:00.000Z", what: "Pull requests Elliot authored, from GitHub search" },
    claude: { asOf: "2026-12-18T12:00:00.000Z", what: "Claude Code sessions" },
    cloud: { asOf: null, what: "Routine runs" },
  },
  wrapped: { from: "2026-01-01", to: "2026-11-30", deployments: 3311, percentile: "top 1% of Vercel deployers", asOf: "2026-12-17", what: "Vercel Wrapped 2026" },
});

const store = () => {
  const blobs = new Map();
  return {
    blobs,
    put: async (key, body) => void blobs.set(key, body),
    get: async (key) => (blobs.has(key) ? { text: async () => blobs.get(key) } : null),
  };
};

const post = (body, secret = "s3cret") =>
  new Request("https://chamainteligente.com/api/stats", {
    method: "POST",
    headers: { authorization: `Bearer ${secret}`, "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const env = { STATS_INGEST_SECRET: "s3cret" };

test("a snapshot keeps only counts, dates and the named sources", () => {
  const dirty = good();
  dirty.series.repoNames = ["client/secret-repo"];
  dirty.totals.d60.titles = "a prompt";
  dirty.sources.extra = { asOf: null, what: "x" };
  dirty.note = "anything";
  const clean = cleanSnapshot(dirty);
  assert.deepEqual(clean, good());
});

test("a snapshot with a wrong shape is refused", () => {
  const cases = [
    (s) => (s.series.deploys = [1, 2]),
    (s) => (s.series.tokens[0] = -1),
    (s) => (s.series.prs[1] = 1.5),
    (s) => (s.series.sessions[0] = "4"),
    (s) => (s.start = "yesterday"),
    (s) => (s.end = "2026-12-15"),
    (s) => (s.totals.d60.deploys = "lots"),
    (s) => (s.sources.vercel.what = "x".repeat(500)),
    (s) => (s.v = 2),
    (s) => delete s.series.deploys,
  ];
  for (const breakIt of cases) {
    const s = good();
    breakIt(s);
    assert.equal(cleanSnapshot(s), null, breakIt.toString());
  }
});

test("POST without the secret is refused and stores nothing", async () => {
  const s = store();
  for (const secret of ["wrong", ""]) {
    const r = await handle(post(good(), secret), { env, ...s });
    assert.equal(r.status, 401);
  }
  assert.equal((await handle(post(good()), { env: {}, ...s })).status, 401);
  assert.equal(s.blobs.size, 0);
});

test("POST with the secret stores the cleaned snapshot, and GET serves it with an edge cache", async () => {
  const s = store();
  const dirty = { ...good(), note: "dropped" };
  assert.equal((await handle(post(dirty), { env, ...s })).status, 204);
  assert.deepEqual(JSON.parse(s.blobs.get(STATS_KEY)), good());

  const r = await handle(new Request("https://chamainteligente.com/api/stats"), { env, ...s });
  assert.equal(r.status, 200);
  assert.match(r.headers.get("vercel-cdn-cache-control"), /max-age=\d+/);
  assert.equal(r.headers.get("content-type"), "application/json; charset=utf-8");
  assert.deepEqual(await r.json(), good());
});

test("POST with a bad body is a 400", async () => {
  const s = store();
  assert.equal((await handle(post("not json"), { env, ...s })).status, 400);
  assert.equal((await handle(post({ ...good(), v: 9 }), { env, ...s })).status, 400);
  assert.equal(s.blobs.size, 0);
});

test("GET before any snapshot is a 503 the page can show", async () => {
  const r = await handle(new Request("https://chamainteligente.com/api/stats"), { env, ...store() });
  assert.equal(r.status, 503);
});

test("other methods are a 405", async () => {
  const r = await handle(new Request("https://chamainteligente.com/api/stats", { method: "DELETE" }), { env, ...store() });
  assert.equal(r.status, 405);
});
