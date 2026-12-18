import { test } from "node:test";
import assert from "node:assert/strict";
import { readTranscript, claudeDays, claudeTotals, cloudRunsFrom, mergeLedger, deployTotals, prTotals, buildSnapshot } from "./numbers.js";

const NOW = new Date("2026-12-18T12:00:00Z");

const line = (o) => JSON.stringify(o);
const assistant = (id, ts, u) => line({ type: "assistant", timestamp: ts, message: { id, usage: u } });

test("a transcript counts each assistant message once, with input, output and both caches as tokens", () => {
  const text = [
    line({ type: "user", timestamp: "2026-12-01T10:00:00Z" }),
    assistant("m1", "2026-12-01T10:00:05Z", { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 100, cache_creation_input_tokens: 20 }),
    assistant("m1", "2026-12-01T10:00:06Z", { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 100, cache_creation_input_tokens: 20 }),
    "not json",
  ].join("\n");
  const t = readTranscript(text);
  assert.equal(t.start, "2026-12-01T10:00:00Z");
  assert.deepEqual(t.messages, [{ id: "m1", ts: "2026-12-01T10:00:05Z", output: 5, total: 135 }]);
});

const transcripts = [
  { kind: "session", start: "2026-10-01T09:00:00Z", messages: [{ id: "a", ts: "2026-10-01T09:01:00Z", output: 1, total: 10 }] },
  { kind: "session", start: "2026-12-10T09:00:00Z", messages: [{ id: "b", ts: "2026-12-10T09:01:00Z", output: 2, total: 20 }] },
  { kind: "subagent", start: "2026-12-10T09:02:00Z", messages: [{ id: "c", ts: "2026-12-11T00:00:00Z", output: 3, total: 30 }, { id: "b", ts: "2026-12-10T09:01:00Z", output: 2, total: 20 }] },
  { kind: "session", start: null, messages: [] },
];

test("Claude Code days put a session on the day it started and tokens on the day they were spent", () => {
  assert.deepEqual(claudeDays(transcripts), {
    "2026-10-01": { sessions: 1, subagents: 0, tokens: 10 },
    "2026-12-10": { sessions: 1, subagents: 1, tokens: 20 },
    "2026-12-11": { sessions: 0, subagents: 0, tokens: 30 },
  });
});

test("Claude Code totals use the resume's cutoff: now minus the window, to the millisecond", () => {
  const t = claudeTotals(transcripts, NOW);
  assert.deepEqual(t.d60, { sessions: 1, subagents: 1, tokens: 50 });
  assert.deepEqual(t.year, { sessions: 2, subagents: 1, tokens: 60 });
  assert.deepEqual(t.all, { sessions: 2, subagents: 1, tokens: 60 });
});

test("cloud runs are read from RemoteTrigger list_runs results, inline or persisted", () => {
  const body = { trigger_id: "trig_1", data: [{ id: "cse_1", created_at: "2026-12-17T19:15:20Z" }, { id: "cse_2", created_at: "2026-12-16T08:00:00Z" }], next_cursor: "x" };
  const result = `HTTP 200\n${JSON.stringify(body)}\n\n→ older runs exist: pass cursor="x"`;
  assert.deepEqual(cloudRunsFrom(result), [
    { id: "cse_1", date: "2026-12-17" },
    { id: "cse_2", date: "2026-12-16" },
  ]);
  assert.deepEqual(cloudRunsFrom("HTTP 200\n{\"data\":[{\"id\":\"trig_1\"}]}"), []);
  assert.deepEqual(cloudRunsFrom("something else"), []);
});

test("the ledger never forgets a day, and keeps the larger count when a source loses history", () => {
  const old = { "2026-10-01": 5, "2026-10-02": 3 };
  const fresh = { "2026-10-02": 1, "2026-10-03": 7 };
  assert.deepEqual(mergeLedger(old, fresh), { "2026-10-01": 5, "2026-10-02": 3, "2026-10-03": 7 });
});

const wrapped = { from: "2026-01-01", to: "2026-11-30", deployments: 3311 };

test("deploys: 60 days from the API, the year and all time from Wrapped plus every day after it", () => {
  const deploys = [
    { created: Date.parse("2026-12-01T00:00:00Z"), target: "production", project: "a" },
    { created: Date.parse("2026-12-17T00:00:00Z"), target: "preview", project: "b" },
    { created: Date.parse("2026-10-01T00:00:00Z"), target: "preview", project: "a" },
  ];
  const ledger = { "2025-11-12": 2, "2026-10-01": 1, "2026-12-01": 1, "2026-12-17": 1 };
  const t = deployTotals(deploys, ledger, wrapped, NOW);
  assert.deepEqual(t.d60, { deploys: 2, production: 1, projects: 2 });
  assert.deepEqual(t.year, { deploys: 3313 });
  assert.deepEqual(t.all, { deploys: 3315 });
});

test("PRs: authored, by creation time, with merged and repos", () => {
  const prs = [
    { createdAt: "2026-12-01T00:00:00Z", mergedAt: "2026-12-01T01:00:00Z", repo: "x/a" },
    { createdAt: "2026-11-01T00:00:00Z", mergedAt: null, repo: "x/b" },
    { createdAt: "2025-03-01T00:00:00Z", mergedAt: "2025-03-02T00:00:00Z", repo: "x/a" },
  ];
  const t = prTotals(prs, NOW);
  assert.deepEqual(t.d60, { prs: 2, merged: 1, repos: 2 });
  assert.deepEqual(t.year, { prs: 2, merged: 1, repos: 2 });
  assert.deepEqual(t.all, { prs: 3, merged: 2, repos: 2 });
});

test("the snapshot carries only counts, aligned daily series, and each source's time", () => {
  const snap = buildSnapshot({
    now: NOW,
    ledgers: {
      deploys: { "2026-12-16": 4 },
      prs: { "2026-12-15": 2 },
      sessions: { "2026-12-17": 3 },
      cloud: { "2026-12-17": 1 },
      subagents: {},
      tokens: { "2026-12-17": 900 },
    },
    totals: {
      d60: { deploys: 4, production: 1, projects: 1, prs: 2, merged: 2, repos: 1, sessions: 4, subagents: 0, tokens: 900 },
      year: { deploys: 4, prs: 2, merged: 2, repos: 1, sessions: 4, subagents: 0, tokens: 900 },
      all: { deploys: 4, prs: 2, merged: 2, repos: 1, sessions: 4, subagents: 0, tokens: 900 },
    },
    sources: { vercel: "2026-12-18T11:00:00Z", github: "2026-12-18T11:00:00Z", claude: "2026-12-18T11:00:00Z", cloud: "2026-12-18T08:00:00Z" },
    wrapped: { ...wrapped, percentile: "top 1%", asOf: "2026-12-17" },
  });
  assert.equal(snap.start, "2026-12-15");
  assert.equal(snap.end, "2026-12-18");
  assert.deepEqual(snap.series.deploys, [0, 4, 0, 0]);
  assert.deepEqual(snap.series.sessions, [0, 0, 4, 0]);
  assert.deepEqual(snap.series.tokens, [0, 0, 900, 0]);
  assert.equal(snap.sources.cloud.asOf, "2026-12-18T08:00:00Z");
  assert.equal(snap.wrapped.deployments, 3311);
});
