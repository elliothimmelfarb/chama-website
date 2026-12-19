import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { cloudRunsFrom, startedDirectly, toSnapshot } from "./numbers.js";
import { eventsIn, promptStats } from "./prompts.js";

const HOME = homedir();
const STATE_DIR = process.env.CHAMA_STATS_DIR ?? join(HOME, "Library/Application Support/chama-stats");
const RESUME = process.env.CHAMA_RESUME_DIR ?? join(HOME, "code/resume");
const PROJECTS = join(HOME, ".claude/projects");
const ENDPOINT = process.env.CHAMA_STATS_ENDPOINT ?? "https://chamainteligente.com/api/stats";
const SCANNERS = ["claude-stats", "git-stats", "ci-stats", "github-stats", "vercel-stats"];
const DAY = 86400000;

const readJson = async (path, fallback) => (existsSync(path) ? JSON.parse(await readFile(path, "utf8")) : fallback);
const log = (...a) => console.log(new Date().toISOString(), ...a);

const renewVercelLogin = () => execFileSync("vercel", ["whoami"], { stdio: "pipe", timeout: 60000 });

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else if (entry.name.endsWith(".jsonl")) yield p;
  }
}

async function runsIn(text) {
  const runs = [];
  let seenAt = null;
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
      const result = typeof c.content === "string" ? c.content : (c.content ?? []).map((x) => x?.text ?? "").join("");
      const saved = result.match(/Full output saved to: (\S+\.txt)/);
      const found = cloudRunsFrom(saved && existsSync(saved[1]) ? await readFile(saved[1], "utf8") : result);
      runs.push(...found);
      if (found.length && row.timestamp && (!seenAt || row.timestamp > seenAt)) seenAt = row.timestamp;
    }
  }
  return { runs, seenAt };
}

async function refreshCloudRuns() {
  const cachePath = join(STATE_DIR, "runs-cache.json");
  const cache = await readJson(cachePath, {});
  const next = {};
  for await (const file of walk(PROJECTS)) {
    const { mtimeMs, size } = await stat(file);
    const hit = cache[file];
    next[file] = hit && hit.mtimeMs === mtimeMs && hit.size === size ? hit : { mtimeMs, size, ...(await runsIn(await readFile(file, "utf8"))) };
  }
  await writeFile(cachePath, JSON.stringify(next));

  const known = new Map();
  let seenAt = null;
  for (const e of Object.values(next)) {
    for (const r of e.runs) known.set(r.id, r);
    if (e.seenAt && (!seenAt || e.seenAt > seenAt)) seenAt = e.seenAt;
  }
  if (!known.size) return;

  const path = join(RESUME, "data/cloud.json");
  const cloud = await readJson(path, { source: "RemoteTrigger list_runs", generatedAt: null, byTrigger: {}, daily: [] });
  const since = cloud.generatedAt ?? "";
  const fresh = [...known.values()].filter((r) => r.at > since);
  if (!fresh.length && !(seenAt > since)) return;
  const daily = Object.fromEntries(cloud.daily.map((d) => [d.date, d.count]));
  const byTrigger = { ...cloud.byTrigger };
  const names = Object.keys(byTrigger).sort((a, b) => b.length - a.length);
  for (const r of fresh) {
    daily[r.date] = (daily[r.date] ?? 0) + 1;
    const name = names.find((k) => r.routine === k || r.routine.startsWith(k)) ?? (r.routine || "Other");
    byTrigger[name] = (byTrigger[name] ?? 0) + 1;
  }
  const days = Object.entries(daily).sort(([x], [y]) => x.localeCompare(y));
  const out = {
    ...cloud,
    generatedAt: [since, seenAt, ...fresh.map((r) => r.at)].filter(Boolean).sort().at(-1),
    total: days.reduce((n, [, c]) => n + c, 0),
    earliest: days[0]?.[0] ?? null,
    byTrigger,
    daily: days.map(([date, count]) => ({ date, count })),
  };
  await writeFile(path, JSON.stringify(out, null, 2));
}

async function readPrompts(days) {
  const cachePath = join(STATE_DIR, "prompts-cache.json");
  const cache = await readJson(cachePath, {});
  const next = {};
  for await (const file of walk(PROJECTS)) {
    const { mtimeMs, size } = await stat(file);
    const hit = cache[file];
    const [owner, agent] = file.split("/subagents/");
    next[file] = hit && hit.mtimeMs === mtimeMs && hit.size === size ? hit : { mtimeMs, size, session: basename(owner, ".jsonl"), ...eventsIn(await readFile(file, "utf8"), agent !== undefined) };
  }
  await writeFile(cachePath, JSON.stringify(next));
  return promptStats(Object.values(next), days);
}

function mergedPerRepo(github, start, end) {
  const search = (repo) => JSON.stringify(`author:${github.login} is:pr is:merged repo:${repo} created:${start}..${end}`);
  const fields = github.window.repoNames.map((repo, i) => `r${i}: search(type: ISSUE, first: 0, query: ${search(repo)}) { issueCount }`);
  const { data } = JSON.parse(execFileSync("gh", ["api", "graphql", "-f", `query={ ${fields.join(" ")} }`], { stdio: ["ignore", "pipe", "pipe"] }).toString());
  return Object.fromEntries(github.window.repoNames.map((repo, i) => [basename(repo), data[`r${i}`].issueCount]));
}

function runScanner(name) {
  execFileSync(process.execPath, [`src/${name}.js`], { cwd: RESUME, stdio: ["ignore", "ignore", "pipe"], timeout: 20 * 60000, maxBuffer: 64 * 1024 * 1024 });
}

async function publicRepos(names) {
  const path = join(STATE_DIR, "visibility.json");
  const cache = await readJson(path, {});
  const fresh = Date.now() - (cache.at ?? 0) < DAY;
  const known = fresh ? cache.repos ?? {} : {};
  for (const name of names) {
    if (name in known) continue;
    try {
      known[name] = execFileSync("gh", ["repo", "view", `elliothimmelfarb/${name}`, "--json", "visibility", "-q", ".visibility"], { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    } catch {
      known[name] = "UNKNOWN";
    }
  }
  await writeFile(path, JSON.stringify({ at: fresh ? cache.at : Date.now(), repos: known }));
  return new Set(Object.entries(known).filter(([, v]) => v === "PUBLIC").map(([k]) => k));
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

export async function collect({ dryRun = false, scan = true } = {}) {
  await mkdir(STATE_DIR, { recursive: true });
  try {
    await refreshCloudRuns();
    log("cloud runs ok");
  } catch (e) {
    log("cloud runs failed:", e.message);
  }
  if (scan)
    for (const name of SCANNERS) {
      try {
        if (name === "vercel-stats") renewVercelLogin();
        runScanner(name);
        log(name, "ok");
      } catch (e) {
        log(name, "failed, keeping its last data:", e.message.split("\n")[0]);
      }
    }

  process.chdir(RESUME);
  const { loadStats, toolGroups } = await import(pathToFileURL(join(RESUME, "src/build.js")).href);
  const stats = await loadStats();
  const raw = {};
  for (const k of ["claude", "git", "github", "ci", "vercel", "cloud"]) raw[k] = await readJson(join(RESUME, `data/${k}.json`), null);
  const mergedByRepo = mergedPerRepo(raw.github, stats.days[0], stats.days.at(-1));
  const prompts = await readPrompts(stats.days);
  const repos = new Set(Object.keys(mergedByRepo));
  const labels = await readJson(join(RESUME, "data/project-labels.json"), {});
  const visible = await publicRepos(repos);
  const unlabelled = [...repos].filter((r) => !(r in labels) && !visible.has(r)).length;
  if (unlabelled) log(`${unlabelled} private repos have no label in project-labels.json; they show as side projects`);
  const snapshot = toSnapshot({ stats, raw, publicRepos: visible, labels, prompts, actions: toolGroups(prompts.tools), mergedByRepo });
  await writeFile(join(STATE_DIR, "snapshot.json"), JSON.stringify(snapshot, null, 2));
  if (!dryRun) {
    await send(snapshot);
    log("sent", ENDPOINT);
  }
  return snapshot;
}

if (startedDirectly(import.meta.url, process.argv[1])) {
  const args = process.argv.slice(2);
  await collect({ dryRun: args.includes("--dry-run"), scan: !args.includes("--no-scan") });
}
