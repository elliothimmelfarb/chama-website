import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CASES } from "../site/content/en/work.js";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const rows = read("docs/pm.md").split("\n").filter((l) => /\w PM \|/.test(l)).map((l) => l.split("|").map((c) => c.trim()));

test("every PM in the ownership table can be woken", () => {
  assert.equal(rows.length, 5);
  for (const [, pm] of rows) assert.ok(read(".github/workflows/notify-pm.yml").includes(`"${pm}")`), pm);
});

test("every case page has one owner, and every owned case exists", () => {
  const owned = rows.flatMap((r) => [...r[2].matchAll(/\/work\/([\w-]+)/g)].map((m) => m[1]));
  const elliots = [...read("docs/pm.md").match(/^Elliot decides.*$/m)[0].matchAll(/\/work\/([\w-]+)/g)].map((m) => m[1]);
  assert.deepEqual([...owned, ...elliots].sort(), CASES.map((c) => c.slug).sort());
});
