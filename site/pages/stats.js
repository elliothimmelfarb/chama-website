import { html, raw } from "../html.js";
import { page, talkClose } from "../parts/chrome.js";
import { stats as t } from "../content/en/stats.js";

const TILES = ["prsMerged", "deploys", "perPrompt", "codeLines", "testsWritten", "sessions"];
const TODAY = ["merged", "deploys", "actions", "cloud", "local", "average"];

const STYLE = raw(`<style>
.cc { --c1: var(--data-1); --c2: var(--data-2); --c3: var(--data-3); --c4: var(--data-4); --c5: var(--data-5); --c0: var(--line-strong); --panel: var(--surface); --track: color-mix(in srgb, var(--fg) 8%, transparent); padding-top: calc(var(--head, 56px) + var(--s7)); padding-bottom: var(--s9); }

.cc-hero { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: var(--s6) var(--s8); align-items: end; }
.cc-kick { display: flex; align-items: center; gap: var(--s3); flex-wrap: wrap; font-size: var(--t-small); color: var(--fg-2); }
.cc-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); flex: none; }
:root:not([data-motion="low"]) [data-state="live"] .cc-dot { animation: cc-pulse 2.4s var(--ease-out) infinite; }
@keyframes cc-pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 55%, transparent); } 70%, 100% { box-shadow: 0 0 0 9px transparent; } }
.cc h1 { margin-top: var(--s5); font-size: clamp(2.125rem, 1.1rem + 3.9vw, 4.25rem); line-height: 1.02; letter-spacing: -0.03em; }
.cc h1 span { display: block; }
.cc h1 span + span { color: var(--accent-text); }
.cc-lede { margin-top: var(--s4); color: var(--fg-2); max-width: 46ch; }
.cc-today { border: 1px solid var(--line); border-radius: var(--r-surface); background: var(--panel); padding: var(--s4) var(--s5); }
.cc-today h2 { font-size: var(--t-small); font-weight: 500; color: var(--fg-2); display: flex; justify-content: space-between; gap: var(--s3); }
.cc-today ul { list-style: none; margin: var(--s3) 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--s4) var(--s3); }
.cc-today b { display: block; font-family: var(--display); font-size: clamp(1.75rem, 1.2rem + 1.6vw, 2.5rem); font-weight: 500; letter-spacing: -0.03em; line-height: 1; font-variant-numeric: tabular-nums; }
.cc-today span { font-size: var(--t-fine); color: var(--fg-2); }

.cc-sec { margin-top: var(--s8); display: flex; justify-content: space-between; align-items: baseline; gap: var(--s4); flex-wrap: wrap; }
.cc-sec h2 { font-size: var(--t-h3); }
.cc-sec span { font-size: var(--t-small); color: var(--fg-2); }
.cc-tiles { margin-top: var(--s4); display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--s3); }
.cc-tile { position: relative; overflow: hidden; border: 1px solid var(--line); border-radius: var(--r-surface); background: var(--panel); padding: var(--s4) var(--s4) 0; display: grid; grid-template-rows: auto auto auto 1fr; min-height: 168px; }
.cc-tile::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 3px; background: var(--tc, var(--c1)); }
.cc-tile h3 { font-size: var(--t-small); font-weight: 500; color: var(--fg-2); }
.cc-big { font-family: var(--display); font-weight: 500; font-size: clamp(2rem, 1.3rem + 1.9vw, 3rem); letter-spacing: -0.035em; line-height: 1; margin-top: var(--s3); font-variant-numeric: tabular-nums; }
.cc-sub { font-size: var(--t-fine); color: var(--fg-2); margin-top: var(--s2); }
.cc-spark { display: block; width: calc(100% + 2 * var(--s4)); margin: var(--s3) calc(-1 * var(--s4)) 0; height: 44px; align-self: end; }

.cc-grid { margin-top: var(--s3); display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--s3); }
.cc-p { border: 1px solid var(--line); border-radius: var(--r-surface); background: var(--panel); padding: var(--s5); min-width: 0; position: relative; }
.cc-p > h2, .cc-head h2 { font-size: var(--t-body); font-weight: 600; letter-spacing: -0.01em; }
.cc-p > p.cc-note { margin-top: 2px; font-size: var(--t-small); color: var(--fg-2); }
.s8 { grid-column: span 8; } .s6 { grid-column: span 6; } .s4 { grid-column: span 4; } .s12 { grid-column: span 12; } .s5 { grid-column: span 5; } .s7 { grid-column: span 7; }
.cc svg { display: block; overflow: visible; }
.cc svg text { font-family: var(--text); fill: var(--fg-2); font-size: 11px; }

.cc-head { display: flex; justify-content: space-between; align-items: center; gap: var(--s3); flex-wrap: wrap; }
.cc-seg { display: inline-flex; padding: 3px; gap: 2px; border: 1px solid var(--line); border-radius: var(--r-pill); }
.cc-seg button { font: inherit; font-size: var(--t-label); min-height: 36px; padding: 0 var(--s3); border: 0; border-radius: var(--r-pill); background: none; color: var(--fg-2); cursor: pointer; }
.cc-seg button[aria-pressed="true"] { background: var(--fg); color: var(--panel); }
.cc button:focus-visible, .cc [tabindex]:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.cc-legend { display: flex; gap: var(--s2) var(--s3); flex-wrap: wrap; margin-top: var(--s3); }
.cc-legend button { font: inherit; font-size: var(--t-small); display: inline-flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 var(--s3) 0 var(--s2); border: 1px solid var(--line); border-radius: var(--r-pill); background: none; color: var(--fg); cursor: pointer; transition: opacity var(--dur-quick) var(--ease-out); }
.cc-legend button[aria-pressed="false"] { opacity: 0.45; }
.cc-legend i { width: 10px; height: 10px; border-radius: 3px; background: var(--sc); }
.cc-plot { position: relative; margin-top: var(--s3); touch-action: pan-y; cursor: crosshair; }
.cc-read { margin-top: var(--s3); min-height: 2.75rem; display: flex; flex-wrap: wrap; gap: 2px var(--s4); align-items: baseline; font-size: var(--t-small); color: var(--fg-2); }
.cc-read b { color: var(--fg); font-family: var(--display); font-weight: 600; }
.cc-read strong { color: var(--fg); font-variant-numeric: tabular-nums; }

.cc-gauge { text-align: center; }
.cc-gauge svg[data-gauge] { width: 100%; max-width: 300px; margin: var(--s3) auto 0; }
.cc-gauge .cc-big { font-size: clamp(3rem, 2rem + 3vw, 4.5rem); margin-top: -3.6rem; }
.cc-mini { margin-top: var(--s4); }
.cc-mini h3 { font-size: var(--t-label); font-weight: 500; color: var(--fg-2); text-align: left; }

.cc-bars { list-style: none; margin: var(--s4) 0 0; padding: 0; display: grid; gap: var(--s3); }
.cc-bars li { display: grid; grid-template-columns: minmax(0, 11rem) minmax(0, 1fr) 4.5rem; align-items: center; gap: var(--s3); font-size: var(--t-small); }
.cc-bars .tr { display: block; height: 10px; border-radius: 5px; background: var(--track); overflow: hidden; }
.cc-bars .fl { display: block; height: 100%; border-radius: 5px; background: var(--bc, var(--c1)); transform-origin: left; }
.cc-bars b { text-align: right; font-variant-numeric: tabular-nums; font-weight: 600; }
.cc-foot { margin-top: var(--s4); font-size: var(--t-small); color: var(--fg-2); }
.cc-foot b { color: var(--fg); font-family: var(--display); font-size: var(--t-h3); font-weight: 600; }

.cc-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s4); margin-top: var(--s4); }
.cc-stats b { display: block; font-family: var(--display); font-weight: 500; font-size: 1.75rem; letter-spacing: -0.03em; line-height: 1.05; font-variant-numeric: tabular-nums; }
.cc-stats span { font-size: var(--t-fine); color: var(--fg-2); }
.cc-row { display: flex; gap: var(--s4); align-items: center; margin-top: var(--s4); }
.cc-row svg { flex: none; }
.cc-key { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; font-size: var(--t-small); flex: 1; min-width: 0; }
.cc-key li, .cc-key > div { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; gap: var(--s2); align-items: center; }
.cc-key i { width: 10px; height: 10px; border-radius: 3px; background: var(--kc); }
.cc-key b { font-variant-numeric: tabular-nums; font-weight: 600; }
.cc-split { display: flex; height: 14px; border-radius: 7px; overflow: hidden; gap: 2px; margin-top: var(--s4); }
.cc-split i { display: block; height: 100%; background: var(--kc); min-width: 3px; }
.cc-ratio { display: flex; gap: var(--s4); margin-top: var(--s4); font-size: var(--t-small); color: var(--fg-2); }
.cc-ratio b { color: var(--fg); font-variant-numeric: tabular-nums; }

.cc-cloud { border-color: color-mix(in srgb, var(--c1) 45%, var(--line)); }
.cc-duo { display: flex; flex-wrap: wrap; gap: var(--s3) var(--s6); margin-top: var(--s4); }
.cc-duo span { display: flex; align-items: center; gap: 6px; font-size: var(--t-small); color: var(--fg-2); }
.cc-duo i { width: 10px; height: 10px; border-radius: 3px; background: var(--kc); }
.cc-stack { margin-top: var(--s4); }
.cc-jobs { margin-top: var(--s4); }
.cc-jobs h3 { font-size: var(--t-label); font-weight: 500; color: var(--fg-2); }
.cc-jobs .cc-split { margin-top: var(--s2); }
.cc-jobs .cc-key { display: flex; flex-wrap: wrap; gap: var(--s2) var(--s4); margin-top: var(--s3); }
.cc-jobs .cc-key li { grid-template-columns: 10px auto auto; }

.cc-kinds { display: flex; flex-wrap: wrap; gap: var(--s2) var(--s4); margin-top: var(--s3); }
.cc-kinds li { grid-template-columns: 10px auto auto; }
.cc-kinds b { font-weight: 400; color: var(--fg-2); }
.cc-map { position: relative; height: 300px; margin-top: var(--s4); }
.cc-map > div { position: absolute; border-radius: 6px; padding: 6px 8px; overflow: hidden; font-size: var(--t-fine); line-height: 1.2; color: var(--data-ink); background: var(--mc); }
.cc-map > div:empty { padding: 0; }
.cc-map > div b { display: block; font-size: var(--t-small); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.cc-cal { margin-top: var(--s4); overflow-x: auto; }
.cc-wrapped { display: grid; align-content: center; text-align: center; background: radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, var(--accent) 24%, var(--panel)) 0%, var(--panel) 72%); }
.cc-wrapped .k { font-size: var(--t-label); color: var(--accent-text); font-weight: 600; }
.cc-wrapped .cc-top { font-family: var(--display); font-size: clamp(3rem, 2rem + 3vw, 4.5rem); font-weight: 600; letter-spacing: -0.04em; line-height: 1; margin-top: var(--s3); color: var(--accent-text); }
.cc-wrapped p { font-size: var(--t-small); color: var(--fg-2); margin-top: var(--s2); }
.cc-wrapped .w2 { display: flex; justify-content: center; gap: var(--s6); margin-top: var(--s5); }
.cc-wrapped .w2 b { display: block; font-family: var(--display); font-size: 1.5rem; font-weight: 500; color: var(--fg); }
.cc-wrapped .w2 p { margin-top: 0; }

.cc-all { margin-top: var(--s3); border: 1px solid var(--line); border-radius: var(--r-surface); padding: var(--s5); display: grid; grid-template-columns: auto repeat(6, minmax(0, 1fr)); gap: var(--s4) var(--s5); align-items: end; background: color-mix(in srgb, var(--accent) 7%, var(--panel)); }
.cc-all h2 { font-size: var(--t-h3); }
.cc-all h2 span { display: block; font-size: var(--t-small); color: var(--fg-2); font-weight: 400; }
.cc-all b { display: block; font-family: var(--display); font-size: clamp(1.5rem, 1.1rem + 1vw, 2.125rem); font-weight: 500; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.cc-all span { font-size: var(--t-fine); color: var(--fg-2); }

.cc-src { margin-top: var(--s7); font-size: var(--t-fine); color: var(--fg-2); }
.cc-src h2 { font-size: var(--t-small); font-weight: 600; color: var(--fg-2); }
.cc-src ul { list-style: none; margin: var(--s2) 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: var(--s2) var(--s5); }
.cc-src time { display: block; }
.cc-off { margin-top: var(--s6); padding: var(--s4) var(--s5); border: 1px solid var(--line); border-radius: var(--r-surface); }
[data-state="unavailable"] .cc-tiles, [data-state="unavailable"] .cc-grid, [data-state="unavailable"] .cc-all, [data-state="loading"] .cc-grid { opacity: 0.35; }
[data-state="unavailable"] .cc-today { visibility: hidden; }

.cc-tip { position: fixed; left: 0; top: 0; z-index: 50; pointer-events: none; padding: 6px 10px; border-radius: 8px; background: var(--fg); color: var(--bg); font-size: var(--t-label); line-height: 1.35; max-width: 260px; box-shadow: var(--shadow-float); opacity: 0; transition: opacity var(--dur-quick) var(--ease-out); }
.cc-tip.on { opacity: 1; }

@media (max-width: 1180px) { .cc-tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); } .s8, .s7 { grid-column: span 12; } .s4, .s5 { grid-column: span 6; } .s6 { grid-column: span 12; } .cc-all { grid-template-columns: repeat(3, minmax(0, 1fr)); } .cc-all h2 { grid-column: 1 / -1; } }
@media (max-width: 760px) {
  .cc-hero { grid-template-columns: minmax(0, 1fr); }
  .cc-today ul { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cc-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cc-tile { min-height: 148px; }
  .s4, .s5, .s6 { grid-column: span 12; }
  .cc-p { padding: var(--s4); }
  .cc-bars li { grid-template-columns: minmax(0, 8.5rem) minmax(0, 1fr) 3.5rem; }
  .cc-all { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cc-map { height: 380px; }
}
</style>`);

export function render(p) {
  const words = {
    tiles: t.tiles,
    daily: t.daily,
    hours: t.hours,
    actions: t.actions,
    tests: t.tests,
    languages: t.languages,
    models: t.models,
    projects: t.projects,
    cloud: t.cloud,
    runs: t.runs,
    calendar: t.calendar,
    gauge: t.gauge,
    allTime: t.allTime,
    sources: t.sources,
    asOf: t.asOf,
    updated: t.updated,
  };
  const panel = (id, cls, h, note, body) =>
    html`<section class="cc-p ${cls}" data-panel="${id}" aria-labelledby="cc-${id}"><h2 id="cc-${id}">${h}</h2>${note ? html`<p class="cc-note">${note}</p>` : ""}${body}</section>`;
  const main = html`${STYLE}
<section class="world" data-world="paper" data-pin="off">
  <div class="wrap cc" data-stats data-state="loading">
    <div class="cc-hero">
      <div>
        <p class="cc-kick"><span class="cc-dot" aria-hidden="true"></span><span>${t.kicker}</span><span data-updated></span></p>
        <h1>${t.h1.map((line) => html`<span>${line}</span>`)}</h1>
        <p class="cc-lede">${t.lede}</p>
      </div>
      <section class="cc-today" aria-labelledby="cc-today">
        <h2 id="cc-today"><span>${t.today}</span><span data-today-date></span></h2>
        <ul>${TODAY.map((k) => html`<li data-today="${k}"><b data-value>0</b><span>${t.todayLabels[k]}</span></li>`)}</ul>
      </section>
    </div>
    <noscript><p class="cc-off">${t.noscript}</p></noscript>
    <p class="cc-off" data-unavailable hidden>${t.unavailable}</p>

    <div class="cc-sec"><h2>${t.window}</h2><span data-span></span></div>
    <div class="cc-tiles">
      ${TILES.map((k) => html`<article class="cc-tile" data-metric="${k}"><h3>${t.tiles[k]}</h3><div class="cc-big" data-value>0</div><div class="cc-sub" data-extra></div><svg class="cc-spark" data-spark="${k}" aria-hidden="true" focusable="false"></svg></article>`)}
    </div>

    <div class="cc-grid">
      <section class="cc-p s8" data-panel="daily" aria-labelledby="cc-daily">
        <div class="cc-head"><h2 id="cc-daily">${t.daily.h}</h2>
          <div class="cc-seg" role="group" aria-label="${t.daily.rangeLabel}">${Object.entries(t.daily.ranges).map(([k, v]) => html`<button type="button" data-range="${k}" aria-pressed="${k === "d60" ? "true" : "false"}">${v}</button>`)}</div>
        </div>
        <div class="cc-legend">${Object.entries(t.daily.series).map(([k, v]) => html`<button type="button" data-series="${k}" aria-pressed="true"><i style="--sc: var(--${{ sessions: "c2", merged: "c1", deploys: "c4" }[k]})"></i>${v}</button>`)}</div>
        <div class="cc-plot" data-chart="daily" tabindex="0" aria-label="${t.readHint}"><svg aria-hidden="true" focusable="false"></svg></div>
        <p class="cc-read" data-readout aria-live="polite"></p>
      </section>
      ${panel("gauge", "s4 cc-gauge", t.gauge.h, "", html`<svg data-gauge viewBox="0 0 240 140" aria-hidden="true" focusable="false"></svg><div class="cc-big" data-peak>0</div><p class="cc-note" data-peak-note></p><div class="cc-mini"><h3>${t.gauge.perDay}</h3><svg data-chart="parallel" aria-hidden="true" focusable="false"></svg></div>`)}
      ${panel("cloud", "s8 cc-cloud", t.cloud.h, t.cloud.sub, html`<div class="cc-duo">${["cloud", "local"].map((k) => html`<div data-total="${k}"><b class="cc-big" data-value>0</b><span style="--kc: var(--${k === "cloud" ? "c1" : "c0"})"><i></i>${t.cloud[k === "cloud" ? "total" : "beside"]}</span></div>`)}</div><div class="cc-stack" data-chart="cloud"></div><div class="cc-jobs"><h3>${t.cloud.jobs}</h3><div class="cc-split" data-split="routines"></div><ul class="cc-key" data-list="routines"></ul></div>`)}
      ${panel("runs", "s4", t.runs.h, "", html`<div class="cc-stats">${["averageCloud", "averageLocal", "longestCloud", "longestLocal"].map((k) => html`<div data-run="${k}"><b data-value>0m</b><span>${t.runs[k]}</span></div>`)}</div><div class="cc-mini"><h3>${t.runs.perDay}</h3><svg data-chart="runs" aria-hidden="true" focusable="false"></svg></div>`)}
      ${panel("hours", "s7", t.hours.h, t.hours.sub, html`<div data-chart="hours"></div>`)}
      ${panel("actions", "s5", t.actions.h, "", html`<ul class="cc-bars" data-list="actions"></ul><p class="cc-foot" data-actions-foot></p>`)}
      ${panel("tests", "s4", t.tests.h, "", html`<div class="cc-row"><svg data-ring viewBox="0 0 120 120" width="112" height="112" aria-hidden="true" focusable="false"></svg><div class="cc-stats" data-ci style="margin-top:0;grid-template-columns:minmax(0,1fr)"></div></div><div class="cc-stats" data-tests></div>`)}
      ${panel("languages", "s4", t.languages.h, "", html`<div class="cc-row"><svg data-donut viewBox="0 0 120 120" width="120" height="120" aria-hidden="true" focusable="false"></svg><ul class="cc-key" data-list="languages"></ul></div><div class="cc-ratio" data-lines></div>`)}
      ${panel("models", "s4", t.models.h, "", html`<div class="cc-split" data-split="models"></div><ul class="cc-key" data-list="models" style="margin-top: var(--s3)"></ul><div class="cc-split" data-split="tokens"></div><p class="cc-foot" data-tokens></p>`)}
      ${panel("projects", "s12", t.projects.h, t.projects.sub, html`<ul class="cc-key cc-kinds" data-list="kinds"></ul><div class="cc-map" data-chart="projects"></div>`)}
      ${panel("calendar", "s8", t.calendar.h, "", html`<div class="cc-cal" data-chart="calendar"></div>`)}
      <section class="cc-p s4 cc-wrapped" aria-label="${t.wrapped.kicker}">
        <div class="k">${t.wrapped.kicker}</div>
        <div class="cc-top">${t.wrapped.top}</div>
        <p>${t.wrapped.of}</p>
        <div class="w2"><div><b data-wrapped="deployments">3,311</b><p>${t.wrapped.deploys}</p></div><div><b data-wrapped="streak">43</b><p>${t.wrapped.streak}</p></div></div>
      </section>
    </div>

    <section class="cc-all" aria-labelledby="cc-all">
      <h2 id="cc-all">${t.allTime.h} <span data-since></span></h2>
      ${["sessions", "subagents", "prs", "tokens", "testRuns", "projects"].map((k) => html`<div data-all="${k}"><b data-value>0</b><span>${t.allTime[k]}</span></div>`)}
    </section>

    <section class="cc-src" aria-labelledby="cc-src">
      <h2 id="cc-src">${t.sourcesLabel}</h2>
      <ul data-sources></ul>
    </section>
    <div class="cc-tip" data-tip role="tooltip"></div>
    <script type="application/json" id="stats-words">${raw(JSON.stringify(words).replace(/</g, "\\u003c"))}</script>
  </div>
</section>
<section class="world end" data-world="ember" data-pin="off">
  ${talkClose(t.close)}
</section>
<script src="/assets/stats.js" defer></script>`;
  return page(p, t, main);
}

export function text() {
  return `${t.h1.join(" ")}\n\n${t.lede} Pull requests merged, deploys, tool calls per prompt, lines of code, tests written, cloud and local agent sessions and how long they run, the most agents at work at once, when they work, what they do, tests and CI, languages, models and projects, over the last 60 days.`;
}
