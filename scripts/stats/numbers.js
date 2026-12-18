const DAY = 86400000;
export const WINDOW_DAYS = 60;

const day = (ts) => ts.slice(0, 10);
const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);
const cutoffOf = (now) => new Date(now.getTime() - WINDOW_DAYS * DAY).toISOString();
const yearStartOf = (now) => `${now.getUTCFullYear()}-01-01`;

export function readTranscript(text) {
  let start = null;
  const seen = new Map();
  for (const line of text.split("\n")) {
    if (!line.includes('"timestamp"')) continue;
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      continue;
    }
    if (!row.timestamp) continue;
    if (row.type === "user" || row.type === "assistant") start ??= row.timestamp;
    const m = row.message;
    if (row.type !== "assistant" || !m?.usage || !m.id || seen.has(m.id)) continue;
    const u = m.usage;
    const output = u.output_tokens ?? 0;
    const total = (u.input_tokens ?? 0) + output + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
    seen.set(m.id, { id: m.id, ts: row.timestamp, output, total });
  }
  return { start, messages: [...seen.values()] };
}

function eachCounted(transcripts, onTranscript, onMessage) {
  const seen = new Set();
  for (const t of transcripts) {
    if (!t.start || t.messages.length === 0) continue;
    onTranscript(t, t.kind === "session" ? "sessions" : "subagents");
    for (const m of t.messages) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      onMessage(m);
    }
  }
}

export function claudeDays(transcripts) {
  const days = {};
  const at = (d) => (days[d] ??= { sessions: 0, subagents: 0, tokens: 0 });
  eachCounted(
    transcripts,
    (t, key) => at(day(t.start))[key]++,
    (m) => (at(day(m.ts)).tokens += m.total),
  );
  return Object.fromEntries(Object.entries(days).sort(([a], [b]) => a.localeCompare(b)));
}

export function claudeTotals(transcripts, now) {
  const from = { d60: cutoffOf(now), year: yearStartOf(now), all: "" };
  const totals = Object.fromEntries(Object.keys(from).map((k) => [k, { sessions: 0, subagents: 0, tokens: 0 }]));
  eachCounted(
    transcripts,
    (t, key) => {
      for (const k in from) if (t.start >= from[k]) totals[k][key]++;
    },
    (m) => {
      for (const k in from) if (m.ts >= from[k]) totals[k].tokens += m.total;
    },
  );
  return totals;
}

export function cloudRunsFrom(result) {
  if (typeof result !== "string" || !result.startsWith("HTTP 200\n")) return [];
  const body = result.slice(9).split("\n")[0];
  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch {
    return [];
  }
  if (typeof parsed?.trigger_id !== "string" || !Array.isArray(parsed.data)) return [];
  return parsed.data
    .filter((r) => typeof r?.id === "string" && typeof r.created_at === "string")
    .map((r) => ({ id: r.id, date: day(r.created_at) }));
}

export function mergeLedger(old = {}, fresh = {}) {
  const out = { ...old };
  for (const [d, n] of Object.entries(fresh)) out[d] = Math.max(out[d] ?? 0, n);
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

const sumDays = (ledger, test) => Object.entries(ledger).reduce((n, [d, v]) => (test(d) ? n + v : n), 0);

export function deployTotals(deploys, ledger, wrapped, now) {
  const cutoff = now.getTime() - WINDOW_DAYS * DAY;
  const recent = deploys.filter((d) => d.created >= cutoff);
  const outside = (d) => d < wrapped.from || d > wrapped.to;
  const span = (from) => sumDays(ledger, (d) => d >= from && outside(d)) + (wrapped.from >= from ? wrapped.deployments : 0);
  return {
    d60: {
      deploys: recent.length,
      production: recent.filter((d) => d.target === "production").length,
      projects: new Set(recent.map((d) => `${d.team}/${d.project}`)).size,
    },
    year: { deploys: span(yearStartOf(now)) },
    all: { deploys: span("") },
  };
}

export function prTotals(prs, now) {
  const tally = (list) => ({
    prs: list.length,
    merged: list.filter((p) => p.mergedAt).length,
    repos: new Set(list.map((p) => p.repo)).size,
  });
  return {
    d60: tally(prs.filter((p) => p.createdAt >= cutoffOf(now))),
    year: tally(prs.filter((p) => p.createdAt >= yearStartOf(now))),
    all: tally(prs),
  };
}

export const countByDay = (dates) => {
  const out = {};
  for (const d of dates) out[d] = (out[d] ?? 0) + 1;
  return out;
};

export const SERIES = ["deploys", "prs", "sessions", "subagents", "tokens"];

export function buildSnapshot({ now, ledgers, totals, sources, wrapped }) {
  const sessions = mergeSum(ledgers.sessions, ledgers.cloud);
  const byName = { deploys: ledgers.deploys, prs: ledgers.prs, sessions, subagents: ledgers.subagents, tokens: ledgers.tokens };
  const firsts = SERIES.map((k) => Object.keys(byName[k] ?? {})[0]).filter(Boolean).sort();
  const start = firsts[0] ?? dayOf(now.getTime());
  const end = dayOf(now.getTime());
  const days = [];
  for (let t = Date.parse(start); t <= Date.parse(end); t += DAY) days.push(dayOf(t));
  const series = Object.fromEntries(SERIES.map((k) => [k, days.map((d) => byName[k]?.[d] ?? 0)]));
  const asOf = (k) => ({ asOf: sources[k] ?? null });
  return {
    v: 1,
    generatedAt: now.toISOString(),
    start,
    end,
    series,
    totals,
    sources: {
      vercel: { ...asOf("vercel"), what: "Deployments Elliot created, from the Vercel API" },
      github: { ...asOf("github"), what: "Pull requests Elliot authored, from GitHub search" },
      claude: { ...asOf("claude"), what: "Claude Code sessions, subagents and tokens, from the transcripts on Elliot's Mac" },
      cloud: { ...asOf("cloud"), what: "Claude Code routine runs in the cloud, from the routines API" },
    },
    wrapped: {
      from: wrapped.from,
      to: wrapped.to,
      deployments: wrapped.deployments,
      percentile: wrapped.percentile,
      asOf: wrapped.asOf,
      what: "Vercel Wrapped 2026",
    },
  };
}

function mergeSum(a = {}, b = {}) {
  const out = { ...a };
  for (const [d, n] of Object.entries(b)) out[d] = (out[d] ?? 0) + n;
  return Object.fromEntries(Object.entries(out).sort(([x], [y]) => x.localeCompare(y)));
}
