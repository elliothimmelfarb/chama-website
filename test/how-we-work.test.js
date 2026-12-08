import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { how as t } from "../site/content/en/how-we-work.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(path.join(ROOT, f), "utf8");
const HTML = read("how-we-work.html");
const MAIN = /<main\b[\s\S]*<\/main>/.exec(HTML)[0];
const text = (html) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/\s+/g, " ");
const FIGURE = /<figure class="fx loop-fig"[\s\S]*?<\/figure>/.exec(MAIN)[0];

function at(style, prop, p) {
  const m = new RegExp(`(?:^|;)${prop}:([^;]*)`).exec(style);
  if (!m) return null;
  const js = m[1].replace(/var\(--p\)/g, `(${p})`).replace(/calc\(/g, "(").replace(/clamp\(/g, "CLAMP(").replace(/pow\(/g, "Math.pow(").replace(/min\(/g, "Math.min(").replace(/max\(/g, "Math.max(").replace(/(\d)px/g, "$1").replace(/ \* 100%/, "");
  return Function("CLAMP", `return (${js});`)((a, v, b) => Math.min(Math.max(v, a), b));
}
const moving = [...FIGURE.matchAll(/<(\w+) class="([^"]+)" data-p[^>]*style="([^"]*)"/g)].map(([, tag, cls, style]) => ({ tag, cls, style: style.replace(/&#39;/g, "'") }));

test("the headline says it gets built, and the page has one loop drawing", () => {
  assert.match(MAIN, /<h1><span>Tell us what you need\.<\/span> <span>It gets built\.<\/span> <\/h1>/);
  assert.equal((MAIN.match(/class="fx-svg loop-svg"/g) || []).length, 1);
  assert.equal((MAIN.match(/<svg class="fx-svg/g) || []).length, 1, "no other drawing");
});

test("the loop plays once, in five seconds or less, so it needs no controls", () => {
  const seconds = +/data-stage data-duration="([\d.]+)"/.exec(FIGURE)[1];
  assert.ok(seconds <= 5, `it plays in ${seconds}s`);
  assert.ok(!/data-stage-(action|seek)/.test(FIGURE), "no play, pause or seek: low motion shows it finished");
});

test("the loop is clean: no box, no tick marks, and the middle says Your business", () => {
  assert.ok(!/fx-ticks|loop-export/.test(FIGURE));
  assert.match(text(FIGURE), /Your business/);
  for (const s of t.loop.stations) assert.ok(text(FIGURE).includes(s), `it names "${s}"`);
});

test("the loop holds a finished picture: everything shown and the marker parked at Tell us", () => {
  assert.ok(moving.length > 10, `found its moving parts (${moving.length})`);
  for (const { cls, style } of moving) {
    const o = at(style, "opacity", 1);
    if (/fx-ripple|loop-tail/.test(cls)) assert.ok(o < 0.001, `${cls} is gone at the end`);
    else if (o !== null) assert.ok(o > 0.999, `${cls} is shown at the end`);
    const off = at(style, "stroke-dashoffset", 1);
    if (off !== null && !/loop-tail/.test(cls)) assert.ok(Math.abs(off) < 1e-6, `${cls} is drawn whole at the end`);
  }
  const marker = moving.find((m) => /loop-marker/.test(m.cls));
  assert.ok(Math.abs(at(marker.style, "offset-distance", 1) - 1) < 1e-6, "one whole lap, back at Tell us");
  assert.ok(Math.abs(at(marker.style, "offset-distance", 0)) < 1e-6, "it starts at Tell us");
});

test("how it goes: four steps, the old system running under the first two, the fees where they fall due", () => {
  const steps = [...MAIN.matchAll(/<li class="([^"]*)">([\s\S]*?)<\/li>/g)].filter((m) => /hw-dot/.test(m[2]));
  assert.equal(steps.length, 4);
  assert.deepEqual(steps.map((s) => /hw-old/.test(s[2])), [true, true, false, false]);
  assert.deepEqual(steps.map((s) => /<span class="hw-tag">([^<]*)/.exec(s[2])?.[1] ?? ""), [t.goes.old, "", "Setup fee", "Monthly fee"]);
  assert.match(steps[2][1], /is-due/);
});

test("four questions, with their answers showing", () => {
  const qs = /<ul class="hw-qa">([\s\S]*?)<\/ul>/.exec(MAIN)[1];
  assert.equal((qs.match(/<h3>/g) || []).length, 4);
  assert.ok(!/<details/.test(MAIN), "nothing to tap open");
});

test("it closes on the line, the chat, and a person reading every conversation", () => {
  const close = /<section id="close"[\s\S]*?<\/section>\s*<\/div>/.exec(MAIN)[0];
  assert.match(text(close), new RegExp(`${t.close}.*A person reads every conversation\\.`));
  assert.match(close, /data-talk-form/);
});

test("the header reads Work, How we work, Coaching, About", () => {
  const nav = /<nav class="nav"[\s\S]*?<\/nav>/.exec(HTML)[0];
  assert.deepEqual([...nav.matchAll(/>([^<]+)<\/a>/g)].map((m) => m[1]), ["Work", "How we work", "Coaching", "About"]);
});

test("the old address sends people here, and Home's first door opens this page", () => {
  const vercel = JSON.parse(read("vercel.json"));
  for (const source of ["/engineering-department", "/engineering-department.html"]) {
    const r = vercel.redirects.find((x) => x.source === source);
    assert.ok(r, `${source} redirects`);
    assert.equal(r.destination, "/how-we-work");
    assert.equal(r.permanent, false, "temporary while it might still be rolled back");
  }
  const door = /<li class="door" data-door="engineering-department"><a href="([^"]+)"/.exec(read("index.html"));
  assert.equal(door[1], "/how-we-work");
});
