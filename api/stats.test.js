import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { cleanSnapshot, handle, STATS_KEY } from "./stats.js";

const FIXTURE = readFileSync(new URL("../test/fixtures/stats-snapshot.json", import.meta.url), "utf8");
const good = () => JSON.parse(FIXTURE);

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

test("a real snapshot passes through unchanged", () => {
  assert.deepEqual(cleanSnapshot(good()), good());
});

test("a snapshot keeps only the fields the page shows", () => {
  const dirty = good();
  dirty.daily.repoNames = [1];
  dirty.totals.title = 4;
  dirty.peak.prompt = 1;
  dirty.actions[0].detail = "ran rm -rf";
  dirty.projects[0].path = "/Users/x/client";
  dirty.sources.extra = { asOf: null, what: "x" };
  dirty.wrapped.source = "an email to someone@example.com";
  dirty.runs.cloud.title = "client work";
  dirty.note = "anything";
  assert.deepEqual(cleanSnapshot(dirty), good());
});

test("a snapshot with a wrong shape or unknown words is refused", () => {
  const cases = [
    (s) => (s.v = 1),
    (s) => s.daily.prs.pop(),
    (s) => (s.daily.tokens[0] = -1),
    (s) => (s.daily.actions[1] = 1.5),
    (s) => (s.daily.deploys[0] = "4"),
    (s) => delete s.daily.agents,
    (s) => (s.start = "yesterday"),
    (s) => (s.end = "2030-01-01"),
    (s) => (s.totals.deploys = "lots"),
    (s) => (s.totals.cachePct = 140),
    (s) => (s.hours[2] = s.hours[2].slice(1)),
    (s) => (s.actions[0].label = "Read Elliot's email"),
    (s) => (s.models[0].label = "gpt-5"),
    (s) => (s.languages[0].label = "<script>"),
    (s) => (s.routines[0].kind = "LA Metal feedback"),
    (s) => (s.projects[0].name = "<b>x</b>"),
    (s) => (s.projects[0].name = null),
    (s) => (s.projects[0].kind = "secret"),
    (s) => (s.totals.codeAdded = s.totals.codeLines),
    (s) => (s.totals.actions += 1),
    (s) => (s.daily.sessions[0] += 1),
    (s) => ((s.daily.cloud[0] += 1), (s.totals.cloudSessions += 1)),
    (s) => (s.daily.runMinutes[0] += 1),
    (s) => (s.runs.cloud.timed += 1),
    (s) => (s.runs.cloud.longestOn = "a while ago"),
    (s) => delete s.runs.local,
    (s) => (s.projects = Array.from({ length: 200 }, () => s.projects[0])),
    (s) => (s.sources.git.what = "x".repeat(500)),
    (s) => (s.calendar.start = "soon"),
  ];
  for (const breakIt of cases) {
    const s = good();
    breakIt(s);
    assert.equal(cleanSnapshot(s), null, breakIt.toString());
  }
});

test("POST without the secret is refused and stores nothing", async () => {
  const s = store();
  for (const secret of ["wrong", ""]) assert.equal((await handle(post(good(), secret), { env, ...s })).status, 401);
  assert.equal((await handle(post(good()), { env: {}, ...s })).status, 401);
  assert.equal(s.blobs.size, 0);
});

test("POST with the secret stores the cleaned snapshot, and GET serves it with an edge cache", async () => {
  const s = store();
  assert.equal((await handle(post({ ...good(), note: "dropped" }), { env, ...s })).status, 204);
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
  assert.equal((await handle(new Request("https://chamainteligente.com/api/stats"), { env, ...store() })).status, 503);
});

test("other methods are a 405", async () => {
  assert.equal((await handle(new Request("https://chamainteligente.com/api/stats", { method: "DELETE" }), { env, ...store() })).status, 405);
});
