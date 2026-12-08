import { html, raw } from "../html.js";
import { page, talkField, talkClose } from "../parts/chrome.js";
import { how as t } from "../content/en/how-we-work.js";
import { loop, LOOP_VIEW } from "../figures/loop.js";

const sw = (cls, w) => `
.${cls} { --sw: calc(${w} / 330); }
@container fx (min-width: 480px) { .${cls} { --sw: calc(${w} / 520); } }
@container fx (min-width: 600px) { .${cls} { --sw: calc(${w} / 700); } }`;

const STYLE = raw(`<style>
.hw-eyebrow { margin: 0 0 var(--s4); font-size: var(--t-small); font-weight: 600; color: var(--accent-text); }
.hw-first h1 { font-size: clamp(2.875rem, 1.6rem + 4.6vw, 4.5rem); }
.hw-first .lead { margin-top: var(--s4); max-width: 34ch; }
.hw-first .lead + .lead { margin-top: var(--s2); }
.hw-first .talk-field { margin-top: var(--s6); }
.world.hw-first > .pin > .frame { padding-top: calc(var(--head) + var(--s8)); padding-bottom: var(--s8); }

${sw("loop-svg", 480)}
.loop-station { fill: var(--fx-halo); stroke: var(--fx-ink); stroke-width: calc(1.5px * var(--sw)); }
.loop-tail { fill: none; stroke: var(--accent); stroke-width: calc(4px * var(--sw)); stroke-linecap: round; }
.loop-fig .fx-lb { font-size: var(--t-small); }
.loop-stop.at-top { --ty: calc(-100% - 12px); }
.loop-stop.at-bottom { --ty: 12px; }
.loop-stop.at-right { --tx: calc(-100% - 14px); --ty: calc(-100% + 4px); }
.loop-stop.at-left { --tx: 14px; --ty: calc(-100% + 4px); }
@media (min-width: 1100px) { .loop-fig .fx-lb { font-size: var(--t-lead); } }
@media (max-width: 759px), (max-aspect-ratio: 9/10) {
  .hw-first .frame { --fig-h: 70svh; }
  .hw-first .frame > .fig { margin-block: var(--s5) var(--s6); }
  .loop-fig .fx-lb { font-size: var(--t-label); }
  .loop-middle { width: min-content; white-space: normal; text-align: center; line-height: 1.15; }
  .loop-stop.at-right { --tx: calc(-100% - 6px); --ty: calc(-100% - 8px); }
  .loop-stop.at-left { --tx: 6px; --ty: calc(-100% - 8px); }
}

.hw-goes h2, .hw-qs h2 { max-width: 16ch; }
.hw-steps { --dot: 18px; list-style: none; margin: var(--s6) 0 0; padding: 0; }
.hw-steps li { position: relative; padding: 0 0 var(--s6) calc(var(--dot) + var(--s5)); }
.hw-steps li:last-child { padding-bottom: 0; }
.hw-steps li::before { content: ""; position: absolute; left: calc(var(--dot) / 2); top: 0.75em; bottom: -0.75em; width: 1.5px; translate: -50% 0; background: var(--line-strong); }
.hw-steps li:last-child::before { bottom: 0; background: repeating-linear-gradient(to bottom, var(--line-strong) 0 10px, transparent 10px 18px); }
.hw-dot { position: absolute; z-index: 1; left: 0; top: 0.75em; width: var(--dot); height: var(--dot); translate: 0 -50%; box-sizing: border-box; border-radius: 50%; background: var(--ground, var(--bg)); border: 1.75px solid var(--fg); }
.hw-steps .is-due .hw-dot { background: var(--accent); border-color: var(--accent); }
.hw-old { position: absolute; left: calc(var(--dot) / 2 - 8px); top: 0.75em; bottom: -0.75em; width: 16px; background: repeating-linear-gradient(45deg, var(--line-strong) 0 1px, transparent 1px 6px), color-mix(in srgb, var(--fg-2) 14%, var(--ground, var(--bg))); }
.hw-tag { display: block; margin-bottom: var(--s1); font-size: var(--t-label); font-weight: 600; line-height: 1.3; color: var(--fg-2); }
.hw-steps .is-due .hw-tag { color: var(--accent-text); }
.hw-steps h3 { font-size: var(--t-h3); text-wrap: balance; }
.hw-steps p { margin: var(--s2) 0 0; max-width: 40ch; color: var(--fg-2); text-wrap: pretty; }
.hw-steps li:has(.hw-tag) .hw-dot, .hw-steps li:has(.hw-tag)::before, .hw-steps li:has(.hw-tag) .hw-old { top: calc(0.75em + 1.3 * var(--t-label) + var(--s1)); }

.hw-qa { list-style: none; margin: 0; padding: 0; display: grid; }
.hw-qa li { border-top: 1px solid var(--line); padding: var(--s5) 0; }
.hw-qa h3 { font-size: var(--t-h3); }
.hw-qa p { margin: var(--s2) 0 0; max-width: 46ch; color: var(--fg-2); text-wrap: pretty; }

.hw-close .talk-close { padding: 0; margin: 0; }
.hw-close .talk-close-note { margin: var(--s4) 0 0; font-size: var(--t-small); color: var(--fg-2); }

@media (min-width: 760px) and (min-aspect-ratio: 901/1000) {
  .world.hw-first > .pin > .frame { min-height: 88svh; }
  .hw-first .frame > .words { grid-column: 1 / span 5; }
  .hw-first .frame > .fig { grid-column: 6 / -1; }
  .hw-qa { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--s7); }
}
@media (min-width: 1100px) {
  .hw-steps { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: var(--s8); padding-top: var(--s6); }
  .hw-steps li { padding: calc(var(--dot) + var(--s5)) var(--s6) 0 0; }
  .hw-steps li::before, .hw-steps li:has(.hw-tag)::before { left: calc(var(--dot) / 2); right: calc(var(--dot) / -2); top: calc(var(--dot) / 2); bottom: auto; width: auto; height: 1.5px; translate: 0 -50%; }
  .hw-steps li:last-child::before { right: 0; background: repeating-linear-gradient(to right, var(--line-strong) 0 10px, transparent 10px 18px); }
  .hw-dot, .hw-steps li:has(.hw-tag) .hw-dot { top: calc(var(--dot) / 2); }
  .hw-old, .hw-steps li:has(.hw-tag) .hw-old { left: calc(var(--dot) / 2); right: 2px; top: calc(var(--dot) / 2 - 22px); bottom: auto; width: auto; height: 14px; }
  .hw-steps li.is-old:first-child .hw-old { right: calc(var(--dot) / -2); }
  .hw-tag { position: absolute; left: 0; bottom: calc(100% - var(--dot) / 2 + 14px); margin: 0; white-space: nowrap; }
  .hw-steps li.is-old .hw-tag { bottom: calc(100% - var(--dot) / 2 + 30px); }
}
</style>`);

const step = (s, i) => {
  const old = i < 2;
  const tag = s.fee || (i === 0 ? t.goes.old : "");
  const due = i === 2;
  return html`<li class="${[old && "is-old", due && "is-due"].filter(Boolean).join(" ")}">${old ? raw('<span class="hw-old" aria-hidden="true"></span>') : ""}<span class="hw-dot" aria-hidden="true"></span>${tag ? html`<span class="hw-tag">${tag}</span>` : ""}<h3>${s.h3}</h3><p>${s.p}</p></li>`;
};

export function render(p) {
  const main = html`${STYLE}
<section class="world first hw-first" data-world="ember" data-pin="off" data-pad="off" data-fill data-label="${t.eyebrow}">
  <div class="pin"><div class="frame">
    <div class="words">
      <p class="hw-eyebrow">${t.eyebrow}</p>
      <h1>${t.h1[0]}<br> ${t.h1[1]}</h1>
      ${t.lead.map((line) => html`<p class="lead">${line}</p>`)}
      ${talkField({ id: "ask-how" })}
    </div>
    <div class="fig" style="--ar:${+(LOOP_VIEW[2] / LOOP_VIEW[3]).toFixed(4)}">${loop(t.loop)}</div>
  </div></div>
</section>

<section id="goes" class="world hw-goes" data-world="paper" data-pin="off" data-pad="off" data-fill data-label="${t.goes.h2}">
  <div class="pin"><div class="frame" data-layout="wide">
    <div class="words"><h2>${t.goes.h2}</h2></div>
    <ol class="hw-steps">${t.goes.steps.map(step)}</ol>
  </div></div>
</section>

<section id="questions" class="world hw-qs" data-world="paper" data-pin="off" data-pad="off" data-fill data-label="${t.questions.h2}">
  <div class="pin"><div class="frame" data-layout="pair">
    <div class="words"><h2>${t.questions.h2}</h2></div>
    <ul class="hw-qa">${t.questions.items.map((o) => html`<li><h3>${o.q}</h3><p>${o.a}</p></li>`)}</ul>
  </div></div>
</section>

<section id="close" class="world end hw-close" data-world="tides" data-pin="off" data-pad="off" data-fill data-label="${t.close}">
  <div class="pin"><div class="frame" data-layout="statement">
    <div class="words">${talkClose(t.close, { work: "how-we-work", note: t.closeNote })}</div>
  </div></div>
</section>`;
  return page(p, t, main);
}

export function text() {
  return [
    `# ${t.h1.join(" ")}`,
    ...t.lead,
    `${t.loop.stations.join(". ")}.`,
    `## ${t.goes.h2}`,
    ...t.goes.steps.map((s, i) => `${i + 1}. ${s.h3} ${s.p}`),
    `## ${t.questions.h2}`,
    ...t.questions.items.map((o) => `### ${o.q}\n\n${o.a}`),
    t.close,
    t.closeNote,
  ].join("\n\n");
}
