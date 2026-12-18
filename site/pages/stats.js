import { html, raw } from "../html.js";
import { page, talkClose } from "../parts/chrome.js";
import { stats as t } from "../content/en/stats.js";

const KEYS = ["deploys", "prs", "sessions", "tokens"];

const STYLE = raw(`<style>
.st { padding: calc(var(--head, 56px) + var(--s7)) 0 var(--s9); }
.st-top { display: flex; justify-content: space-between; align-items: center; gap: var(--s4); flex-wrap: wrap; color: var(--fg-2); font-size: var(--t-small); }
.st-live { display: inline-flex; align-items: center; gap: var(--s2); }
.st-live::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 60%, transparent); }
:root:not([data-motion="low"]) [data-state="live"] .st-live::before { animation: st-pulse 2.4s var(--ease-out) infinite; }
@keyframes st-pulse { 70%, 100% { box-shadow: 0 0 0 9px transparent; } }
.st h1 { margin-top: var(--s6); max-width: 19ch; font-size: clamp(2.125rem, 1.2rem + 4vw, 4.5rem); line-height: 1.02; letter-spacing: -0.025em; text-wrap: balance; }
.st h1 em { font-style: normal; color: var(--accent-text); }
.st .lead { margin-top: var(--s4); max-width: 52ch; color: var(--fg-2); }
.st-bar { display: flex; justify-content: space-between; align-items: end; gap: var(--s4); flex-wrap: wrap; margin-top: var(--s7); }
.st-ranges { display: inline-flex; padding: 4px; gap: 2px; border: 1px solid var(--line); border-radius: var(--r-pill); }
.st-ranges button { font: inherit; font-size: var(--t-small); min-height: 40px; padding: 0 var(--s4); border: 0; border-radius: var(--r-pill); background: none; color: var(--fg-2); cursor: pointer; transition: background-color var(--dur-quick) var(--ease-out), color var(--dur-quick) var(--ease-out); }
.st-ranges button[aria-pressed="true"] { background: var(--fg); color: var(--ground, var(--bg)); }
.st-ranges button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.st-span { font-size: var(--t-small); color: var(--fg-2); font-variant-numeric: tabular-nums; }

.st-rows { margin-top: var(--s5); border-top: 1px solid var(--line); position: relative; outline: none; }
.st-rows:focus-visible { box-shadow: 0 0 0 2px var(--accent); border-radius: 4px; }
.st-row { display: grid; grid-template-columns: minmax(220px, 0.8fr) minmax(0, 2.2fr); gap: var(--s6); align-items: end; padding: var(--s5) 0; border-bottom: 1px solid var(--line); }
.st-num { font-family: var(--display); font-weight: 500; font-size: clamp(2.75rem, 1.6rem + 4.6vw, 5.25rem); line-height: 0.95; letter-spacing: -0.035em; font-variant-numeric: tabular-nums; }
.st-label { margin-top: var(--s3); font-size: var(--t-body); }
.st-note, .st-extra { font-size: var(--t-small); color: var(--fg-2); }
.st-extra:empty { display: none; }
.st-lane { position: relative; height: 104px; touch-action: pan-y; cursor: crosshair; }
.st-lane svg { display: block; width: 100%; height: 100%; overflow: visible; }
.st-line { fill: none; stroke: var(--accent); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-dasharray: 1; }
.st-area { fill: color-mix(in srgb, var(--accent) 16%, transparent); }
.st-lane::after { content: ""; position: absolute; top: -8px; bottom: 0; left: calc(var(--at, 0) * 100%); width: 1px; background: var(--fg); opacity: 0; pointer-events: none; transition: opacity var(--dur-quick) var(--ease-out); }
.is-reading .st-lane::after { opacity: 0.85; }

.st-read[hidden] { display: none; }
.st-read { min-height: 3.25rem; margin-top: var(--s4); display: flex; flex-wrap: wrap; gap: var(--s2) var(--s5); align-items: baseline; font-size: var(--t-small); color: var(--fg-2); }
.st-read b { font-family: var(--display); font-weight: 600; font-size: var(--t-body); color: var(--fg); }
.st-read strong { color: var(--fg); font-weight: 600; font-variant-numeric: tabular-nums; }
.st-hint { margin-top: var(--s4); font-size: var(--t-small); color: var(--fg-2); min-height: 3.25rem; }
.st-read:not([hidden]) + .st-hint { display: none; }

.st-src { margin-top: var(--s8); }
.st-src h2 { font-size: var(--t-h3); }
.st-src ul { list-style: none; margin: var(--s4) 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: var(--s4) var(--s6); }
.st-src li { display: grid; gap: 2px; padding-top: var(--s3); border-top: 1px solid var(--line); font-size: var(--t-small); }
.st-src time { color: var(--fg-2); font-variant-numeric: tabular-nums; }
.st-wrapped { margin-top: var(--s4); max-width: 70ch; font-size: var(--t-small); color: var(--fg-2); }
.st-off { margin-top: var(--s6); padding: var(--s4) var(--s5); border: 1px solid var(--line); border-radius: var(--r-surface); }
[data-state="unavailable"] .st-rows, [data-state="unavailable"] .st-bar { opacity: 0.35; }

@media (max-width: 760px) {
  .st-row { grid-template-columns: minmax(0, 1fr); gap: var(--s3); }
  .st-lane { height: 76px; }
  .st-bar { align-items: start; flex-direction: column; }
}
</style>`);

export function render(p) {
  const words = { more: t.more, metrics: t.metrics, asOf: t.asOf, updated: t.updated };
  const main = html`${STYLE}
<section class="world st" data-world="paper" data-pin="off">
  <div class="wrap" data-stats data-state="loading">
    <div class="st-top"><span>${t.kicker}</span><span class="st-live" data-updated></span></div>
    <h1>One engineer, a team of agents, <em>shipping every day.</em></h1>
    <p class="lead">${t.lede}</p>
    <noscript><p class="st-off">${t.noscript}</p></noscript>
    <div class="st-bar">
      <div class="st-ranges" role="group" aria-label="${t.rangeLabel}">
        ${Object.entries(t.ranges).map(([k, v]) => html`<button type="button" data-range="${k}" aria-pressed="${k === "d60" ? "true" : "false"}">${v}</button>`)}
      </div>
      <span class="st-span" data-span></span>
    </div>
    <p class="st-off" data-unavailable hidden>${t.unavailable}</p>
    <div class="st-rows" data-chart tabindex="0" aria-label="${t.readHint}">
      ${KEYS.map(
        (k) => html`<div class="st-row">
        <div data-metric="${k}">
          <div class="st-num" data-value>0</div>
          <div class="st-label">${t.metrics[k].label}</div>
          <div class="st-note">${t.metrics[k].note}</div>
          <div class="st-extra" data-extra></div>
        </div>
        <div class="st-lane" data-lane="${k}"><svg preserveAspectRatio="none" aria-hidden="true" focusable="false"></svg></div>
      </div>`,
      )}
    </div>
    <p class="st-read" data-readout aria-live="polite" hidden></p>
    <p class="st-hint">${t.readHint}</p>
    <section class="st-src">
      <h2>${t.sourcesLabel}</h2>
      <ul data-sources></ul>
      <p class="st-wrapped">${t.wrappedNote}</p>
    </section>
    <script type="application/json" id="stats-words">${raw(JSON.stringify(words).replace(/</g, "\\u003c"))}</script>
  </div>
</section>
<section class="world end" data-world="ember" data-pin="off">
  ${talkClose(t.close)}
</section>
<script src="/assets/stats-chart.js" defer></script>
<script src="/assets/stats.js" defer></script>`;
  return page(p, t, main);
}

export function text() {
  return `${t.h1}\n\n${t.lede} Deploys he triggered on Vercel, pull requests he authored on GitHub, Claude Code sessions (on his Mac and in cloud routines), subagents and tokens, over the last 60 days, this year and all time.`;
}
