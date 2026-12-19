import { test } from "node:test";
import assert from "node:assert/strict";
import { cloudRunsFrom, routineKind, startedDirectly, toSnapshot } from "./numbers.js";

test("cloud runs are read from RemoteTrigger list_runs results, with the routine's name from the run title", () => {
  const body = {
    trigger_id: "trig_1",
    data: [
      { id: "cse_1", title: "⚡ Hearth engineering", created_at: "2026-12-17T19:15:20Z" },
      { id: "cse_2", title: "⚡ Hearth engineering", created_at: "2026-12-16T08:00:00Z" },
    ],
    next_cursor: "x",
  };
  const result = `HTTP 200\n${JSON.stringify(body)}\n\n→ older runs exist: pass cursor="x"`;
  assert.deepEqual(cloudRunsFrom(result), [
    { id: "cse_1", at: "2026-12-17T19:15:20Z", date: "2026-12-17", routine: "Hearth engineering" },
    { id: "cse_2", at: "2026-12-16T08:00:00Z", date: "2026-12-16", routine: "Hearth engineering" },
  ]);
  assert.deepEqual(cloudRunsFrom('HTTP 200\n{"data":[{"id":"trig_1"}]}'), []);
  assert.deepEqual(cloudRunsFrom("something else"), []);
});

test("routines are shown by the kind of job, never by the client they run for", () => {
  assert.equal(routineKind("LA Metal feedback"), "Feedback");
  assert.equal(routineKind("Hearth engineering"), "Engineering");
  assert.equal(routineKind("LA Metal weekly security review"), "Security review");
  assert.equal(routineKind("VSF weekly bot check-up"), "Check-ups");
  assert.equal(routineKind("Arcade drop"), "Other");
});

const days = ["2026-12-16", "2026-12-17", "2026-12-18"];
const stats = {
  asOf: new Date("2026-12-18T17:00:00Z"),
  days,
  codeDaily: [100, 200, 300],
  prsDaily: [3, 4, 5],
  deploysDaily: [6, 7, 8],
  agentsDaily: [9, 10, 11],
  sessionsDaily: [5, 6, 7],
  mergedDaily: [0, 0, 4],
  testRunsDaily: [0, 5, 6],
  ciRunsDaily: [0, 3, 0],
  ciPassedDaily: [0, 3, 0],
  tokensDaily: [0, 900, 100],
  parallelDaily: [2, 3, 4],
  calendar: [{ date: "2026-12-13", count: 1 }, { date: "2026-12-18", count: 9 }],
  contributions: 9849,
  prsMerged: 11, prsOpened: 12, prRepos: 3, deploys: 21, prodDeploys: 9, vercelProjects: 2, repos: 4,
  codeLines: 600, codeAdded: 450, codeDeleted: 150, testsWritten: 40, testFilesAdded: 5, testsNow: 400, testRuns: 50, ciRuns: 10, ciPassed: 9, ciRepos: 2,
  sessions: 30, cloudSessions: 10, subagents: 7, filesTouched: 70, projects: 6,
  peakAgents: { peak: 44, at: "2026-11-17T09:26:18.502Z" },
  peakSessions: { peak: 14, at: "2026-11-17T09:26:39.112Z" },
  tokens: 1000, cacheHitRate: 0.976,
  hours: Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, (_, h) => d + h)),
  models: [{ name: "claude-opus-5-5", count: 93 }, { name: "claude-fable-5-2", count: 6 }, { name: "claude-opus-4-6", count: 1 }],
  languages: [{ label: "TypeScript", lines: 500 }, { label: "Other", lines: 100 }],
  wrapped: {
    source: "Vercel Wrapped 2026 email to someone@example.com",
    period: "2026-01-01..2026-11-30 (UTC)",
    deployments: 3311,
    percentile: "top 1% of Vercel deployers",
    projectsCreated: 48,
    busiestMonth: { month: "2026-11", deployments: 1619 },
    longestStreakDays: 43,
    daysDeployed: 110,
    requestsServed: 4100000,
  },
};
const raw = {
  claude: {
    generatedAt: "2026-12-18T16:52:37Z",
    since: "2026-06-28T15:49:48Z",
    allTime: { sessions: 2237, subagents: 6346, totalTokens: 63e9, prompts: 17620, toolCalls: 388029, prsCreated: 2233, projects: 74, testRuns: 20539 },
    daily: [
      { date: "2026-12-17", testRuns: 5, prompts: 2, toolCalls: 40, totalTokens: 900 },
      { date: "2026-12-18", testRuns: 6, prompts: 3, toolCalls: 60, totalTokens: 100 },
    ],
  },
  git: {
    generatedAt: "2026-12-18T16:58:06Z",
    linesAdded: 500, linesDeleted: 100,
    perRepo: [
      { repo: "chama-hearth", testCasesNow: 1263 },
      { repo: "la-metal", testCasesNow: 3529 },
      { repo: "chama-website", testCasesNow: 362 },
    ],
  },
  github: { generatedAt: "2026-12-18T16:57:25Z", allTime: { opened: 2146, merged: 2113, repos: 38 }, daily: [{ date: "2026-12-18", opened: 5, merged: 4 }] },
  ci: { generatedAt: "2026-12-18T16:55:53Z", reposPushed: 34, daily: [{ date: "2026-12-17", runs: 3, passed: 3 }], perRepo: [{ repo: "chama-hearth", runs: 18, passed: 18 }, { repo: "la-metal", runs: 4, passed: 3 }] },
  vercel: { generatedAt: "2026-12-18T17:02:46Z", daysDeployed: 47, busiestDay: ["2026-11-26", 166] },
  cloud: { generatedAt: "2026-12-18T16:21:52Z", byTrigger: { "LA Metal feedback": 769, "VSF feedback": 47, "Hearth engineering": 20, "Arcade drop": 142 } },
};
const counted = {
  prompts: { prompts: [0, 2, 3], promptCalls: [0, 30, 50], calls: [0, 40, 60], median: 7.5, tools: [] },
  actions: [{ label: "Ran commands", count: 75 }, { label: "Read files", count: 25 }],
  mergedByRepo: { "chama-hearth": 144, "la-metal": 280, "chama-website": 136, "opened-never-merged": 0 },
};

test("tool calls and prompts come from the prompt counter, and each total is the sum of its days", () => {
  const s = toSnapshot({ ...counted, stats, raw, publicRepos: new Set() });
  assert.deepEqual([s.daily.prompts, s.daily.promptActions, s.daily.actions], [[0, 2, 3], [0, 30, 50], [0, 40, 60]]);
  assert.deepEqual([s.totals.prompts, s.totals.promptActions, s.totals.actions, s.totals.promptMedian], [5, 80, 100, 8]);
  assert.deepEqual(s.actions, counted.actions);
});

test("the snapshot carries the resume's numbers, aligned to the same days, ending today", () => {
  const s = toSnapshot({ ...counted, stats, raw, publicRepos: new Set(["chama-website", "la-metal"]) });
  assert.equal(s.v, 2);
  assert.equal(s.start, "2026-12-16");
  assert.equal(s.end, "2026-12-18");
  assert.deepEqual(s.daily.code, [100, 200, 300]);
  assert.deepEqual(s.daily.prs, [3, 4, 5]);
  assert.deepEqual(s.daily.merged, [0, 0, 4]);
  assert.deepEqual(s.daily.ciRuns, [0, 3, 0]);
  assert.deepEqual(s.daily.testRuns, [0, 5, 6]);
  assert.deepEqual(s.daily.tokens, [0, 900, 100]);
  assert.equal(s.totals.prsMerged, 11);
  assert.equal(s.totals.sessions, 30);
  assert.equal(s.totals.cachePct, 97.6);
  assert.equal(s.totals.codeAdded, 450);
  assert.equal(s.totals.codeDeleted, 150);
  assert.equal(s.totals.codeAdded + s.totals.codeDeleted, s.totals.codeLines);
  assert.deepEqual(s.daily.sessions, [5, 6, 7]);
  assert.equal(s.totals.reposPushed, 34);
  assert.deepEqual(s.peak, { agents: 44, agentsAt: "2026-11-17T09:26:18.502Z", sessions: 14, sessionsAt: "2026-11-17T09:26:39.112Z" });
  assert.equal(s.hours.length, 7);
  assert.equal(s.hours[0].length, 24);
  assert.deepEqual(s.calendar, { start: "2026-12-13", counts: [1, 9] });
  assert.equal(s.allTime.sessions, 2237 + 978);
  assert.equal(s.allTime.since, "2026-06-28");
});

const labels = { "chama-hearth": ["The Hearth", "product"], "la-metal": ["Client project", "client"] };

test("every project is sized by its merged pull requests and labelled: products by name, client work as client work, public repos by name", () => {
  const s = toSnapshot({ ...counted, stats, raw, publicRepos: new Set(["chama-website", "la-metal"]), labels, mergedByRepo: { ...counted.mergedByRepo, "some-new-thing": 3 } });
  assert.deepEqual(s.projects, [
    { name: "Client project", kind: "client", merged: 280, tests: 3529, ciRuns: 4, ciPassed: 3 },
    { name: "The Hearth", kind: "product", merged: 144, tests: 1263, ciRuns: 18, ciPassed: 18 },
    { name: "chama-website", kind: "open", merged: 136, tests: 362, ciRuns: 0, ciPassed: 0 },
    { name: "Side project", kind: "other", merged: 3, tests: 0, ciRuns: 0, ciPassed: 0 },
  ]);
});

test("a product split across repos shows as one project", () => {
  const split = { ...raw, git: { ...raw.git, perRepo: [{ repo: "ai-made-games", testCasesNow: 10 }, { repo: "aimade-drops", testCasesNow: 1 }] }, ci: { ...raw.ci, perRepo: [{ repo: "aimade-drops", runs: 2, passed: 2 }] } };
  const s = toSnapshot({ ...counted, stats, raw: split, publicRepos: new Set(), labels: { "ai-made-games": ["aimade.games", "product"], "aimade-drops": ["aimade.games", "product"] }, mergedByRepo: { "ai-made-games": 50, "aimade-drops": 6 } });
  assert.deepEqual(s.projects, [{ name: "aimade.games", kind: "product", merged: 56, tests: 11, ciRuns: 2, ciPassed: 2 }]);
});

test("LA Metal is never named, even if its repo turns public with no label, and the Wrapped email is dropped", () => {
  const s = toSnapshot({ ...counted, stats, raw, publicRepos: new Set(["chama-website", "la-metal"]), labels: {} });
  assert.equal(s.projects[0].name, "Client project");
  const text = JSON.stringify(s);
  assert.doesNotMatch(text, /la-metal|LA Metal|VSF|Hearth engineering|@/);
  assert.deepEqual(s.routines, [
    { kind: "Feedback", runs: 816 },
    { kind: "Other", runs: 142 },
    { kind: "Engineering", runs: 20 },
  ]);
  assert.deepEqual(s.wrapped, { deployments: 3311, percentile: "top 1% of Vercel deployers", from: "2026-01-01", to: "2026-11-30", longestStreakDays: 43, daysDeployed: 110, busiestMonth: "2026-11", busiestMonthDeploys: 1619, projectsCreated: 48 });
});

test("models are shown by family and version, and the tiny ones fold into Other", () => {
  const s = toSnapshot({ ...counted, stats, raw, publicRepos: new Set() });
  assert.deepEqual(s.models, [
    { label: "Opus 5.5", count: 93 },
    { label: "Fable 5.2", count: 6 },
    { label: "Other", count: 1 },
  ]);
});

test("each source keeps its own time", () => {
  const s = toSnapshot({ ...counted, stats, raw, publicRepos: new Set() });
  assert.equal(s.sources.git.asOf, "2026-12-18T16:58:06Z");
  assert.equal(s.sources.vercel.asOf, "2026-12-18T17:02:46Z");
  assert.equal(s.sources.cloud.asOf, "2026-12-18T16:21:52Z");
  assert.ok(Object.values(s.sources).every((x) => typeof x.what === "string" && x.what.length > 10));
});

test("the collector knows it was started directly, even from a folder with a space in its name", () => {
  assert.equal(startedDirectly("file:///Users/x/Library/Application%20Support/chama-stats/bin/collect.mjs", "/Users/x/Library/Application Support/chama-stats/bin/collect.mjs"), true);
  assert.equal(startedDirectly("file:///Users/x/code/collect.mjs", "/Users/x/code/collect.mjs"), true);
  assert.equal(startedDirectly("file:///Users/x/code/collect.mjs", "/Users/x/code/other.mjs"), false);
  assert.equal(startedDirectly("file:///Users/x/code/collect.mjs", undefined), false);
});
