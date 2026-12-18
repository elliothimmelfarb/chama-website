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
    .map((r) => ({ id: r.id, at: r.created_at, date: day(r.created_at), routine: String(r.title ?? "").replace(/^\W+/u, "").trim() }));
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

export function toSnapshot({ stats: s, raw, publicRepos }) {
  const days = s.days;
  const along = (list, field) => {
    const m = new Map((list ?? []).map((d) => [d.date, d]));
    return days.map((d) => (m.has(d) ? field(m.get(d)) ?? 0 : 0));
  };
  const ci = new Map((raw.ci?.perRepo ?? []).map((r) => [r.repo, r]));
  const projects = (raw.git?.perRepo ?? [])
    .map((r) => ({
      name: publicRepos.has(r.repo) && !NEVER_NAMED.test(r.repo) ? r.repo : null,
      commits: r.commits,
      tests: r.testCasesNow ?? 0,
      ciRuns: ci.get(r.repo)?.runs ?? 0,
      ciPassed: ci.get(r.repo)?.passed ?? 0,
    }))
    .sort((a, b) => b.commits - a.commits);

  const kinds = new Map();
  for (const [name, runs] of Object.entries(raw.cloud?.byTrigger ?? {})) kinds.set(routineKind(name), (kinds.get(routineKind(name)) ?? 0) + runs);
  const routines = [...kinds].map(([kind, runs]) => ({ kind, runs })).sort((a, b) => b.runs - a.runs);
  const cloudAll = routines.reduce((n, r) => n + r.runs, 0);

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
      merged: along(raw.github?.daily, (d) => d.merged),
      deploys: s.deploysDaily,
      agents: s.agentsDaily,
      parallel: s.parallelDaily,
      commits: along(raw.git?.daily, (d) => d.commits),
      ciRuns: along(raw.ci?.daily, (d) => d.runs),
      ciPassed: along(raw.ci?.daily, (d) => d.passed),
      testRuns: along(raw.claude?.daily, (d) => d.testRuns),
      prompts: along(raw.claude?.daily, (d) => d.prompts),
      actions: along(raw.claude?.daily, (d) => d.toolCalls),
      tokens: along(raw.claude?.daily, (d) => d.totalTokens),
    },
    totals: {
      prsOpened: s.prsOpened,
      prsMerged: s.prsMerged,
      prRepos: s.prRepos,
      deploys: s.deploys,
      prodDeploys: s.prodDeploys,
      vercelProjects: s.vercelProjects,
      daysDeployed: raw.vercel?.daysDeployed ?? 0,
      busiestDeployDay: raw.vercel?.busiestDay?.[0] ?? null,
      busiestDeploys: raw.vercel?.busiestDay?.[1] ?? 0,
      commits: s.commits,
      repos: s.repos,
      reposPushed: raw.ci?.reposPushed ?? 0,
      codeLines: s.codeLines,
      linesAdded: raw.git?.linesAdded ?? 0,
      linesDeleted: raw.git?.linesDeleted ?? 0,
      testsWritten: s.testsWritten,
      testFilesAdded: s.testFilesAdded,
      testsNow: s.testsNow,
      testRuns: s.testRuns,
      ciRuns: s.ciRuns,
      ciPassed: s.ciPassed,
      ciRepos: s.ciRepos,
      sessions: s.sessions,
      cloudSessions: s.cloudSessions,
      subagents: s.subagents,
      prompts: s.prompts,
      actions: s.toolCalls,
      filesTouched: s.filesTouched,
      projects: s.projects,
      tokens: s.tokens,
      cachePct: Math.round(s.cacheHitRate * 1000) / 10,
      contributions: s.contributions,
    },
    peak: { agents: s.peakAgents.peak, agentsAt: s.peakAgents.at, sessions: s.peakSessions.peak, sessionsAt: s.peakSessions.at },
    hours: s.hours,
    actions: s.tools.map((t) => ({ label: t.label, count: t.count })),
    models: foldModels(s.models),
    languages: s.languages.map((l) => ({ label: l.label, lines: l.lines })),
    projects,
    routines,
    calendar: { start: s.calendar[0]?.date ?? days[0], counts: s.calendar.map((d) => d.count) },
    allTime: {
      since: raw.claude?.since ? day(raw.claude.since) : null,
      sessions: (ca.sessions ?? 0) + cloudAll,
      subagents: ca.subagents ?? 0,
      tokens: ca.totalTokens ?? 0,
      prompts: ca.prompts ?? 0,
      actions: ca.toolCalls ?? 0,
      commits: ca.commits ?? 0,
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
      claude: { asOf: at(raw.claude), what: "Claude Code transcripts on Elliot's Mac: sessions, subagents, prompts, actions, tokens, models, hours" },
      cloud: { asOf: at(raw.cloud), what: "Cloud routine runs, from the routines API" },
      git: { asOf: at(raw.git), what: "Git history of each repo's default branch: commits, code lines, tests" },
      github: { asOf: at(raw.github), what: "GitHub: pull requests Elliot authored, contributions" },
      ci: { asOf: at(raw.ci), what: "GitHub Actions runs on Elliot's repos" },
      vercel: { asOf: at(raw.vercel), what: "Vercel deployments Elliot created" },
      wrapped: { asOf: "2026-12-17T00:00:00.000Z", what: "Vercel Wrapped 2026" },
    },
  };
}
