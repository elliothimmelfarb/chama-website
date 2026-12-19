const textOf = (content) => {
  if (typeof content === "string") return content;
  if (!Array.isArray(content) || content.some((b) => b.type === "tool_result")) return null;
  return content.filter((b) => b.type === "text").map((b) => b.text).join(" ");
};

const REMINDERS = /^(\s*<system-reminder>[\s\S]*?<\/system-reminder>)+/;
const CARRIES_ON = /^(<(task-notification|command-|local-command|bash-)|This session is being continued|\[Request interrupted|$)/;
const MACHINE = /^<(scheduled-task|relay|cross-session|wake|side-sessions|ci-monitor|artifact-content)/;

function author(row, text) {
  const said = text.replace(REMINDERS, "").trim();
  if (CARRIES_ON.test(said)) return null;
  return row.origin?.kind === "human" && !MACHINE.test(said) ? "me" : "other";
}

export function eventsIn(text, subagent) {
  const calls = [];
  const turns = [];
  for (const line of text.split("\n")) {
    if (!line.includes('"tool_use"') && !line.includes('"user"')) continue;
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      continue;
    }
    if (!row?.timestamp) continue;
    const content = row.message?.content;
    if (row.type === "assistant" && Array.isArray(content)) {
      for (const b of content) if (b.type === "tool_use") calls.push([row.timestamp, b.id, b.name]);
    } else if (row.type === "user" && !subagent && !row.isMeta && row.hostSaysNotTyped !== true) {
      const said = textOf(content);
      const by = said === null ? null : author(row, said);
      if (by) turns.push([row.timestamp, row.uuid, by]);
    }
  }
  return { calls, turns };
}

const median = (list) => {
  if (!list.length) return 0;
  const v = [...list].sort((a, b) => a - b);
  const mid = v.length >> 1;
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
};

export function promptStats(files, days) {
  const sessions = new Map();
  for (const f of files) {
    const s = sessions.get(f.session) ?? sessions.set(f.session, []).get(f.session);
    for (const [ts, id, by] of f.turns) s.push({ ts, id, by });
    for (const [ts, id, name] of f.calls) s.push({ ts, id, name });
  }
  const ordered = [...sessions.values()].filter((s) => s.length).map((s) => s.sort((a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0)));
  ordered.sort((a, b) => (a[0].ts < b[0].ts ? -1 : 1));

  const at = new Map(days.map((d, i) => [d, i]));
  const calls = days.map(() => 0);
  const tools = new Map();
  const prompts = new Map();
  const counted = new Set();
  for (const events of ordered) {
    let current = null;
    for (const e of events) {
      if (e.by) {
        if (e.by === "me" && !prompts.has(e.id)) prompts.set(e.id, { day: at.get(e.ts.slice(0, 10)), calls: 0 });
        current = e.by === "me" ? prompts.get(e.id) : null;
        continue;
      }
      if (counted.has(e.id)) continue;
      counted.add(e.id);
      if (current) current.calls++;
      const i = at.get(e.ts.slice(0, 10));
      if (i === undefined) continue;
      calls[i]++;
      tools.set(e.name, (tools.get(e.name) ?? 0) + 1);
    }
  }
  const mine = [...prompts.values()].filter((p) => p.day !== undefined);
  const perDay = (value) => mine.reduce((out, p) => ((out[p.day] += value(p)), out), days.map(() => 0));
  return {
    calls,
    prompts: perDay(() => 1),
    promptCalls: perDay((p) => p.calls),
    median: median(mine.map((p) => p.calls)),
    tools: [...tools].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
  };
}
