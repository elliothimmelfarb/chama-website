import { pathToFileURL } from "node:url";

const day = (ts) => ts.slice(0, 10);

export function cloudRunsFrom(result) {
  if (typeof result !== "string" || !result.startsWith("HTTP 200\n")) return [];
  let parsed;
  try {
    parsed = JSON.parse(result.slice(9).split("\n")[0]);
  } catch {
    return [];
  }
  if (typeof parsed?.trigger_id !== "string" || !Array.isArray(parsed.data)) return [];
  return parsed.data
    .filter((r) => typeof r?.id === "string" && typeof r.created_at === "string")
    .map((r) => ({
      id: r.id,
      at: r.created_at,
      routine: String(r.title ?? "").replace(/^\W+/u, "").trim(),
      quiet: r.worker_status === "idle" && typeof r.last_event_at === "string" ? r.last_event_at : null,
    }));
}

const REOPENED_AFTER = 24 * 60;

const tally = (list, key) => {
  const out = {};
  for (const x of list) out[key(x)] = (out[key(x)] ?? 0) + 1;
  return out;
};

const atLeast = (counts, floors) => Object.fromEntries([...new Set([...Object.keys(floors), ...Object.keys(counts)])].map((k) => [k, Math.max(counts[k] ?? 0, floors[k] ?? 0)]));

function minutesOf(run) {
  if (!run.quiet) return null;
  const minutes = Math.round((Date.parse(run.quiet) - Date.parse(run.at)) / 60000);
  return minutes >= 0 && minutes <= REOPENED_AFTER ? minutes : null;
}

export function mergeCloudRuns(cloud, found, { seenAt, windowStart }) {
  const floors = cloud?.floors ?? { daily: Object.fromEntries((cloud?.daily ?? []).map((d) => [d.date, d.count])), byTrigger: cloud?.byTrigger ?? {} };
  const runs = { ...(cloud?.runs ?? {}) };
  for (const { id, at, routine, quiet } of found) {
    const known = runs[id]?.quiet;
    runs[id] = { at, routine, quiet: known && (!quiet || known < quiet) ? known : quiet };
  }
  const all = Object.values(runs);
  const names = Object.keys(floors.byTrigger).sort((a, b) => b.length - a.length);
  const nameOf = (r) => names.find((k) => r.routine.startsWith(k)) ?? (r.routine || "Other");
  const counts = atLeast(tally(all, (r) => day(r.at)), floors.daily);
  const ran = {};
  let longest = { minutes: 0, date: null };
  for (const r of all) {
    const minutes = minutesOf(r);
    if (minutes === null) continue;
    const date = day(r.at);
    ran[date] ??= { runMinutes: 0, timed: 0 };
    ran[date].runMinutes += minutes;
    ran[date].timed++;
    if (date >= windowStart && minutes > longest.minutes) longest = { minutes, date };
  }
  const daily = Object.keys(counts).sort().map((date) => ({ date, count: counts[date], ...(ran[date] ?? { runMinutes: 0, timed: 0 }) }));
  return {
    generatedAt: [cloud?.generatedAt, seenAt].filter(Boolean).sort().at(-1) ?? null,
    source: "RemoteTrigger list_runs",
    total: daily.reduce((n, d) => n + d.count, 0),
    earliest: daily[0]?.date ?? null,
    byTrigger: atLeast(tally(all, nameOf), floors.byTrigger),
    windowByTrigger: tally(all.filter((r) => day(r.at) >= windowStart), nameOf),
    longest,
    daily,
    floors,
    runs,
  };
}

export function routineKind(name) {
  if (/feedback/i.test(name)) return "Feedback";
  if (/engineering/i.test(name)) return "Engineering";
  if (/security/i.test(name)) return "Security review";
  if (/check-?up/i.test(name)) return "Check-ups";
  return "Other";
}

const NEVER_NAMED = /la-?metal/i;

function modelLabel(id) {
  const m = /^claude-([a-z]+)-(\d+)-(\d+)/.exec(id);
  return m ? `${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2]}.${m[3]}` : "Other";
}

function foldModels(models) {
  const total = models.reduce((n, m) => n + m.count, 0) || 1;
  const out = [];
  let other = 0;
  for (const m of [...models].sort((a, b) => b.count - a.count)) {
    if (m.count / total < 0.02) other += m.count;
    else out.push({ label: modelLabel(m.name), count: m.count });
  }
  if (other) out.push({ label: "Other", count: other });
  return out;
}

function projectLabel(repo, publicRepos, labels) {
  if (NEVER_NAMED.test(repo)) return { name: "Client project", kind: "client" };
  const known = labels[repo];
  if (known) return { name: known[0], kind: known[1] };
  if (publicRepos.has(repo)) return { name: repo, kind: "open" };
  return { name: "Side project", kind: "other" };
}

export function toSnapshot({ stats: s, raw, publicRepos, labels = {}, prompts: p, actions, mergedByRepo }) {
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const days = s.days;
  const ci = new Map((raw.ci?.perRepo ?? []).map((r) => [r.repo, r]));
  const tests = new Map((raw.git?.perRepo ?? []).map((r) => [r.repo, r.testCasesNow ?? 0]));
  const projects = Object.entries(mergedByRepo)
    .filter(([, merged]) => merged > 0)
    .map(([repo, merged]) => ({
      ...projectLabel(repo, publicRepos, labels),
      merged,
      tests: tests.get(repo) ?? 0,
      ciRuns: ci.get(repo)?.runs ?? 0,
      ciPassed: ci.get(repo)?.passed ?? 0,
    }))
    .reduce((out, p) => {
      const same = p.kind === "product" && out.find((o) => o.kind === "product" && o.name === p.name);
      if (!same) return [...out, p];
      for (const k of ["merged", "tests", "ciRuns", "ciPassed"]) same[k] += p[k];
      return out;
    }, [])
    .sort((a, b) => b.merged - a.merged);

  const kinds = new Map();
  for (const [name, runs] of Object.entries(raw.cloud?.windowByTrigger ?? {})) kinds.set(routineKind(name), (kinds.get(routineKind(name)) ?? 0) + runs);
  const routines = [...kinds].map(([kind, runs]) => ({ kind, runs })).sort((a, b) => b.runs - a.runs);

  const w = s.wrapped ?? {};
  const [wFrom, wTo] = (w.period ?? "").slice(0, 22).split("..");
  const at = (x) => x?.generatedAt ?? null;
  const ca = raw.claude?.allTime ?? {};

  return {
    v: 2,
    generatedAt: new Date(s.asOf).toISOString(),
    start: days[0],
    end: days.at(-1),
    daily: {
      code: s.codeDaily,
      prs: s.prsDaily,
      merged: s.mergedDaily,
      deploys: s.deploysDaily,
      agents: s.agentsDaily,
      sessions: s.sessionsDaily,
      cloud: s.cloudDaily,
      local: s.localDaily,
      runMinutes: s.cloudMinutesDaily.map((v, i) => v + s.localMinutesDaily[i]),
      timed: s.cloudTimedDaily.map((v, i) => v + s.localTimedDaily[i]),
      parallel: s.parallelDaily,
      ciRuns: s.ciRunsDaily,
      ciPassed: s.ciPassedDaily,
      testRuns: s.testRunsDaily,
      prompts: p.prompts,
      promptActions: p.promptCalls,
      actions: p.calls,
      tokens: s.tokensDaily,
    },
    totals: {
      prsOpened: s.prsOpened,
      prsMerged: s.prsMerged,
      prRepos: s.prRepos,
      deploys: s.deploys,
      previews: s.previews,
      vercelProjects: s.vercelProjects,
      daysDeployed: raw.vercel?.daysDeployed ?? 0,
      busiestDeployDay: raw.vercel?.busiestDay?.[0] ?? null,
      busiestDeploys: raw.vercel?.busiestDay?.[1] ?? 0,
      repos: s.repos,
      reposPushed: raw.ci?.reposPushed ?? 0,
      codeLines: s.codeLines,
      codeAdded: s.codeAdded,
      codeDeleted: s.codeDeleted,
      testsWritten: s.testsWritten,
      testFilesAdded: s.testFilesAdded,
      testsNow: s.testsNow,
      testRuns: s.testRuns,
      ciRuns: s.ciRuns,
      ciPassed: s.ciPassed,
      ciRepos: s.ciRepos,
      sessions: s.sessions,
      cloudSessions: s.cloudSessions,
      localSessions: s.localSessions,
      subagents: s.subagents,
      prompts: sum(p.prompts),
      promptActions: sum(p.promptCalls),
      promptMedian: Math.round(p.median),
      actions: sum(p.calls),
      filesTouched: s.filesTouched,
      projects: s.projects,
      tokens: s.tokens,
      cachePct: Math.round(s.cacheHitRate * 1000) / 10,
      contributions: s.contributions,
    },
    runs: {
      cloud: { minutes: sum(s.cloudMinutesDaily), timed: sum(s.cloudTimedDaily), longest: s.longestCloud?.minutes ?? 0, longestOn: s.longestCloud?.date ?? null },
      local: { minutes: sum(s.localMinutesDaily), timed: sum(s.localTimedDaily), longest: s.longestLocal?.minutes ?? 0, longestOn: s.longestLocal?.date ?? null },
    },
    peak: { agents: s.peakAgents.peak, agentsAt: s.peakAgents.at, sessions: s.peakSessions.peak, sessionsAt: s.peakSessions.at },
    hours: s.hours,
    actions: actions.map((t) => ({ label: t.label, count: t.count })),
    models: foldModels(s.models),
    languages: s.languages.map((l) => ({ label: l.label, lines: l.lines })),
    projects,
    routines,
    calendar: { start: s.calendar[0]?.date ?? days[0], counts: s.calendar.map((d) => d.count) },
    allTime: {
      since: raw.claude?.since ? day(raw.claude.since) : null,
      sessions: (ca.sessions ?? 0) + (raw.cloud?.total ?? 0),
      subagents: ca.subagents ?? 0,
      tokens: ca.totalTokens ?? 0,
      testRuns: ca.testRuns ?? 0,
      projects: ca.projects ?? 0,
      prsOpened: raw.github?.allTime?.opened ?? 0,
      prsMerged: raw.github?.allTime?.merged ?? 0,
      prRepos: raw.github?.allTime?.repos ?? 0,
    },
    wrapped: {
      deployments: w.deployments,
      percentile: w.percentile,
      from: wFrom,
      to: wTo,
      longestStreakDays: w.longestStreakDays,
      daysDeployed: w.daysDeployed,
      busiestMonth: w.busiestMonth?.month,
      busiestMonthDeploys: w.busiestMonth?.deployments,
      projectsCreated: w.projectsCreated,
    },
    sources: {
      claude: { asOf: at(raw.claude), what: "Claude Code transcripts on Elliot's Mac: sessions, subagents, prompts, tool calls, tokens, models, hours" },
      cloud: { asOf: at(raw.cloud), what: "Cloud routine runs, from the routines API: sessions and how long they ran" },
      git: { asOf: at(raw.git), what: "Git history of each repo's default branch: code lines, tests" },
      github: { asOf: at(raw.github), what: "GitHub: pull requests Elliot authored, contributions" },
      ci: { asOf: at(raw.ci), what: "GitHub Actions runs on Elliot's repos" },
      vercel: { asOf: at(raw.vercel), what: "Vercel releases that went live, from deployments Elliot created" },
      wrapped: { asOf: "2026-12-17T00:00:00.000Z", what: "Vercel Wrapped 2026" },
    },
  };
}

export function startedDirectly(metaUrl, argv1) {
  return typeof argv1 === "string" && metaUrl === pathToFileURL(argv1).href;
}
