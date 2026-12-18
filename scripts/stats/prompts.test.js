import assert from "node:assert/strict";
import test from "node:test";
import { eventsIn, promptStats } from "./prompts.js";

const me = (ts, uuid, text) => ({ type: "user", timestamp: ts, uuid, origin: { kind: "human" }, message: { content: text } });
const other = (ts, uuid, text, kind) => ({ type: "user", timestamp: ts, uuid, ...(kind ? { origin: { kind } } : {}), message: { content: text } });
const calls = (ts, ...ids) => ({ type: "assistant", timestamp: ts, message: { content: ids.map((id) => ({ type: "tool_use", id, name: id.startsWith("r") ? "Read" : "Bash" })) } });
const result = (ts) => ({ type: "user", timestamp: ts, uuid: `res-${ts}`, message: { content: [{ type: "tool_result", content: "ok" }] } });
const file = (session, subagent, ...rows) => ({ session, ...eventsIn(rows.map((r) => JSON.stringify(r)).join("\n"), subagent) });
const days = ["2026-12-17", "2026-12-18"];

test("tool calls after a prompt count towards it, subagents' included, on the day it was typed", () => {
  const s = promptStats(
    [
      file("a", false, me("2026-12-17T10:00:00Z", "p1", "build it"), calls("2026-12-17T10:01:00Z", "b1", "r1"), result("2026-12-17T10:02:00Z"), me("2026-12-18T09:00:00Z", "p2", "ship it"), calls("2026-12-18T09:01:00Z", "b2")),
      file("a", true, other("2026-12-17T10:03:00Z", "brief", "look into X"), calls("2026-12-17T10:04:00Z", "b3", "b4")),
    ],
    days,
  );
  assert.deepEqual(s.prompts, [1, 1]);
  assert.deepEqual(s.promptCalls, [4, 1]);
  assert.deepEqual(s.calls, [4, 1]);
  assert.equal(s.median, 2.5);
  assert.deepEqual(s.tools, [{ name: "Bash", count: 4 }, { name: "Read", count: 1 }]);
});

test("a finished background task carries on the same prompt, and isn't a prompt itself", () => {
  const s = promptStats(
    [file("a", false, me("2026-12-18T09:00:00Z", "p1", "go"), calls("2026-12-18T09:01:00Z", "b1"), other("2026-12-18T09:05:00Z", "n", "<task-notification>done</task-notification>", "task-notification"), calls("2026-12-18T09:06:00Z", "b2"))],
    days,
  );
  assert.deepEqual(s.prompts, [0, 1]);
  assert.deepEqual(s.promptCalls, [0, 2]);
});

test("work started by another session or a schedule is counted as tool calls but not as anyone's prompt", () => {
  const s = promptStats(
    [
      file("a", false, me("2026-12-18T09:00:00Z", "p1", "go"), calls("2026-12-18T09:01:00Z", "b1"), other("2026-12-18T10:00:00Z", "x", '<system-reminder>The session "B" sent this</system-reminder> please fix'), calls("2026-12-18T10:01:00Z", "b2", "b3")),
      file("c", false, me("2026-12-18T11:00:00Z", "cron", '<scheduled-task name="x">check</scheduled-task>'), calls("2026-12-18T11:01:00Z", "b4")),
    ],
    days,
  );
  assert.deepEqual(s.prompts, [0, 1]);
  assert.deepEqual(s.promptCalls, [0, 1]);
  assert.deepEqual(s.calls, [0, 4]);
});

test("a forked session's copied history counts once", () => {
  const rows = [me("2026-12-18T09:00:00Z", "p1", "go"), calls("2026-12-18T09:01:00Z", "b1")];
  const s = promptStats([file("a", false, ...rows), file("fork", false, ...rows, calls("2026-12-18T09:09:00Z", "b2"))], days);
  assert.deepEqual(s.prompts, [0, 1]);
  assert.deepEqual(s.calls, [0, 2]);
  assert.deepEqual(s.promptCalls, [0, 2]);
});

test("a prompt typed under a system reminder still counts, and one outside the window doesn't", () => {
  const s = promptStats([file("a", false, me("2026-12-01T09:00:00Z", "old", "go"), calls("2026-12-01T09:01:00Z", "b0"), me("2026-12-18T09:00:00Z", "p1", "<system-reminder>note</system-reminder>\nfix it"))], days);
  assert.deepEqual(s.prompts, [0, 1]);
  assert.deepEqual(s.calls, [0, 0]);
  assert.equal(s.median, 0);
});
