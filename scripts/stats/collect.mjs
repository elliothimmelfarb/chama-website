import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSnapshot, claudeDays, claudeTotals, cloudRunsFrom, countByDay, deployTotals, mergeLedger, prTotals, readTranscript, WINDOW_DAYS } from "./numbers.js";

const HOME = homedir();
const STATE_DIR = process.env.CHAMA_STATS_DIR ?? join(HOME, "Library/Application Support/chama-stats");
const PROJECTS = join(HOME, ".claude/projects");
const ENDPOINT = process.env.CHAMA_STATS_ENDPOINT ?? "https://chamainteligente.com/api/stats";
const HERE = dirname(fileURLToPath(import.meta.url));
const DAY = 86400000;

const readJson = async (path, fallback) => (existsSync(path) ? JSON.parse(await readFile(path, "utf8")) : fallback);
const writeJson = (path, value) => writeFile(path, JSON.stringify(value));
const log = (...a) => console.log(new Date().toISOString(), ...a);

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else if (entry.name.endsWith(".jsonl")) yield p;
  }
}

function toolResultTexts(text) {
  const out = [];
  for (const line of text.split("\n")) {
    if (!line.includes("trigger_id") || !line.includes("tool_result")) continue;
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      continue;
    }
    for (const c of Array.isArray(row?.message?.content) ? row.message.content : []) {
      if (c?.type !== "tool_result") continue;
      out.push({ ts: row.timestamp ?? null, text: typeof c.content === "string" ? c.content : (c.content ?? []).map((x) => x?.text ?? "").join("") });
    }
  }
  return out;
}

async function cloudRunsIn(text) {
  const runs = [];
  let seenAt = null;
  for (const { ts, text: result } of toolResultTexts(text)) {
    const saved = result.match(/Full output saved to: (\S+\.txt)/);
    const found = cloudRunsFrom(saved && existsSync(saved[1]) ? await readFile(saved[1], "utf8") : result);
    runs.push(...found);
    if (found.length && ts && (!seenAt || ts > seenAt)) seenAt = ts;
  }
  return { runs, seenAt };
}

async function scanTranscripts() {
  const cachePath = join(STATE_DIR, "transcripts-cache.json");
  const cache = await readJson(cachePath, {});
  const next = {};
  for await (const file of walk(PROJECTS)) {
    const { mtimeMs, size } = await stat(file);
    const hit = cache[file];
    if (hit && hit.mtimeMs === mtimeMs && hit.size === size) {
      next[file] = hit;
      continue;
    }
    const text = await readFile(file, "utf8");
    const t = readTranscript(text);
    next[file] = {
      mtimeMs,
      size,
      kind: file.includes("/subagents/") ? "subagent" : "session",
      start: t.start,
      messages: t.messages.map((m) => [m.id, m.ts, m.total]),
      ...(await cloudRunsIn(text)),
    };
  }
  await writeJson(cachePath, next);
  const entries = Object.values(next);
  return {
    transcripts: entries.map((e) => ({ kind: e.kind, start: e.start, messages: e.messages.map(([id, ts, total]) => ({ id, ts, total })) })),
    runs: entries.flatMap((e) => e.runs),
    runsSeenAt: entries.map((e) => e.seenAt).filter(Boolean).sort().at(-1) ?? null,
  };
}

async function claude(state, now) {
  const { transcripts, runs, runsSeenAt } = await scanTranscripts();
  const days = claudeDays(transcripts);
  const pick = (k) => Object.fromEntries(Object.entries(days).map(([d, v]) => [d, v[k]]));
  state.ledgers.sessions = mergeLedger(state.ledgers.sessions, pick("sessions"));
  state.ledgers.subagents = mergeLedger(state.ledgers.subagents, pick("subagents"));
  state.ledgers.tokens = mergeLedger(state.ledgers.tokens, pick("tokens"));
  state.totals.claude = claudeTotals(transcripts, now);
  state.asOf.claude = now.toISOString();

  const known = new Map(Object.entries(state.cloudRuns ?? {}));
  for (const r of runs) known.set(r.id, r.date);
  state.cloudRuns = Object.fromEntries(known);
  const observed = countByDay([...known.values()]);
  const seed = await readJson(join(HOME, "code/resume/data/cloud.json"), { daily: [] });
  const seeded = Object.fromEntries(seed.daily.map((d) => [d.date, d.count]));
  state.ledgers.cloud = mergeLedger(mergeLedger(state.ledgers.cloud, seeded), observed);
  state.asOf.cloud = [state.asOf.cloud, runsSeenAt, seed.generatedAt].filter(Boolean).sort().at(-1) ?? null;
}

function cloudTotals(ledger, now) {
  const firstDay = new Date(now.getTime() - (WINDOW_DAYS - 1) * DAY).toISOString().slice(0, 10);
  const yearStart = `${now.getUTCFullYear()}-01-01`;
  const sum = (from) => Object.entries(ledger ?? {}).reduce((n, [d, v]) => (d >= from ? n + v : n), 0);
  return { d60: sum(firstDay), year: sum(yearStart), all: sum("") };
}

function gql(query, vars = {}) {
  const args = ["api", "graphql", "-f", `query=${query}`];
  for (const [k, v] of Object.entries(vars)) if (v != null) args.push("-F", `${k}=${v}`);
  for (let attempt = 1; ; attempt++) {
    try {
      return JSON.parse(execFileSync("gh", args, { maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] }).toString()).data;
    } catch (e) {
      if (attempt >= 5) throw e;
      execFileSync("sleep", [String(attempt * 3)]);
    }
  }
}

const PR_QUERY = `query($q:String!,$after:String){ search(query:$q,type:ISSUE,first:50,after:$after){ issueCount
  pageInfo{hasNextPage endCursor}
  nodes{ ... on PullRequest { createdAt mergedAt repository{nameWithOwner} } } } }`;

function fetchRange(login, from, to, out) {
  let after = null;
  do {
    const d = gql(PR_QUERY, { q: `author:${login} is:pr created:${from}..${to}`, after });
    if (!after && d.search.issueCount > 950 && from !== to) {
      for (let t = Date.parse(from); t <= Date.parse(to); t += DAY) {
        const day = new Date(t).toISOString().slice(0, 10);
        fetchRange(login, day, day, out);
      }
      return;
    }
    for (const n of d.search.nodes) if (n.createdAt) out.push({ createdAt: n.createdAt, mergedAt: n.mergedAt, repo: n.repository.nameWithOwner });
    after = d.search.pageInfo.hasNextPage ? d.search.pageInfo.endCursor : null;
  } while (after);
}

async function github(state, now) {
  const cachePath = join(STATE_DIR, "prs-cache.json");
  const cache = await readJson(cachePath, { login: null, through: null, prs: [] });
  const login = cache.login ?? gql("query{ viewer{ login } }").viewer.login;
  const refetchFrom = cache.through
    ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1))
    : new Date(Date.UTC(2015, 0, 1));
  const fresh = [];
  for (let m = new Date(refetchFrom); m <= now; m = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1))) {
    const from = m.toISOString().slice(0, 10);
    const to = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 0)).toISOString().slice(0, 10);
    fetchRange(login, from, to, fresh);
  }
  const cut = refetchFrom.toISOString();
  const prs = [...cache.prs.filter((p) => p.createdAt < cut), ...fresh];
  await writeJson(cachePath, { login, through: now.toISOString(), prs });
  state.ledgers.prs = mergeLedger(state.ledgers.prs, countByDay(prs.map((p) => p.createdAt.slice(0, 10))));
  state.totals.github = prTotals(prs, now);
  state.asOf.github = now.toISOString();
}

async function vercel(state, now) {
  const auth = await readJson(join(HOME, "Library/Application Support/com.vercel.cli/auth.json"));
  const api = async (path) => {
    const r = await fetch(`https://api.vercel.com${path}`, { headers: { Authorization: `Bearer ${auth.token}` } });
    if (!r.ok) throw new Error(`${r.status} ${path}`);
    return r.json();
  };
  const { user } = await api("/v2/user");
  const { teams } = await api("/v2/teams");
  const deploys = [];
  for (const team of teams) {
    let until;
    for (;;) {
      const q = new URLSearchParams({ teamId: team.id, since: String(Date.UTC(2023, 0, 1)), limit: "100" });
      if (until) q.set("until", String(until));
      const page = await api(`/v6/deployments?${q}`);
      for (const d of page.deployments)
        if (d.creator?.uid === user.id) deploys.push({ created: d.created, team: team.slug, project: d.name, target: d.target ?? "preview" });
      if (!page.pagination?.next) break;
      until = page.pagination.next;
    }
  }
  state.ledgers.deploys = mergeLedger(state.ledgers.deploys, countByDay(deploys.map((d) => new Date(d.created).toISOString().slice(0, 10))));
  const wrapped = await readJson(join(HERE, "wrapped-2026.json"));
  state.totals.vercel = deployTotals(deploys, state.ledgers.deploys, wrapped, now);
  state.asOf.vercel = now.toISOString();
}

function combine(state, now) {
  const v = state.totals.vercel;
  const g = state.totals.github;
  const c = state.totals.claude;
  const cloud = cloudTotals(state.ledgers.cloud, now);
  const out = {};
  for (const k of ["d60", "year", "all"]) {
    out[k] = {
      ...v?.[k],
      ...g?.[k],
      sessions: (c?.[k]?.sessions ?? 0) + cloud[k],
      cloudSessions: cloud[k],
      subagents: c?.[k]?.subagents ?? 0,
      tokens: c?.[k]?.tokens ?? 0,
    };
  }
  return out;
}

async function send(snapshot) {
  const secret = execFileSync("security", ["find-generic-password", "-s", "chama-stats-ingest", "-a", "chama", "-w"]).toString().trim();
  const r = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
    body: JSON.stringify(snapshot),
  });
  if (!r.ok) throw new Error(`ingest ${r.status} ${await r.text()}`);
}

export async function collect({ now = new Date(), only = null, dryRun = false } = {}) {
  await mkdir(STATE_DIR, { recursive: true });
  const statePath = join(STATE_DIR, "state.json");
  const state = await readJson(statePath, { ledgers: {}, totals: {}, asOf: {} });
  const parts = { vercel, github, claude };
  for (const [name, run] of Object.entries(parts)) {
    if (only && !only.includes(name)) continue;
    try {
      await run(state, now);
      log(name, "ok");
    } catch (e) {
      log(name, "failed, keeping the last good numbers:", e.message);
    }
  }
  await writeJson(statePath, state);
  const wrapped = await readJson(join(HERE, "wrapped-2026.json"));
  const snapshot = buildSnapshot({ now, ledgers: state.ledgers, totals: combine(state, now), sources: state.asOf, wrapped });
  await writeFile(join(STATE_DIR, "snapshot.json"), JSON.stringify(snapshot, null, 2));
  if (!dryRun) {
    await send(snapshot);
    log("sent", ENDPOINT);
  }
  return snapshot;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const only = args.filter((a) => !a.startsWith("--"));
  const snapshot = await collect({ only: only.length ? only : null, dryRun: args.includes("--dry-run") });
  console.log(JSON.stringify(snapshot.totals, null, 2));
}
