import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { CASES } from "../site/content/en/work.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("every case has its laptop and phone pictures", () => {
  for (const c of CASES) {
    for (const f of [`${c.slug}-desk-640.webp`, `${c.slug}-desk-1080.webp`, `${c.slug}-phone.webp`]) {
      assert.ok(existsSync(path.join(ROOT, "assets/work/cases", f)), `assets/work/cases/${f} is missing`);
    }
  }
});

test("every case has its sharing card, and no replaced card stays in the folder", () => {
  const cards = readdirSync(path.join(ROOT, "assets/work/cases")).filter((f) => f.includes("-og-")).sort();
  assert.deepEqual(cards, CASES.map((c) => `${c.slug}-og-${c.ogDate ?? "2026-12-08"}.png`).sort());
});

test("every case has a unique slug, a lastmod, tags, a card line and at least one section", () => {
  assert.equal(new Set(CASES.map((c) => c.slug)).size, CASES.length);
  for (const c of CASES) {
    assert.match(c.slug, /^[a-z0-9-]+$/, c.slug);
    assert.match(c.lastmod, /^\d{4}-\d{2}-\d{2}$/, `${c.slug} has no lastmod`);
    assert.ok(c.tags.length && c.card && c.lead && c.sections.length, c.slug);
    assert.ok((c.facts || []).length <= 4, `${c.slug} has more facts than the row holds`);
  }
});

test("a case's chart sits after one of its own sections", () => {
  for (const c of CASES.filter((x) => x.chart)) {
    assert.ok(Number.isInteger(c.chart.after) && c.chart.after >= 0 && c.chart.after <= c.sections.length, `${c.slug} chart.after`);
    assert.ok(c.chart.points.length >= 2, `${c.slug} chart needs two points`);
  }
});
