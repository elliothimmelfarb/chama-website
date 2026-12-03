import { html, raw, inline } from "../html.js";
import { SITE } from "../site.js";
import { page, talkClose, ARROW } from "../parts/chrome.js";
import { plate, PLATE_STYLE } from "../parts/plate.js";
import { work as t, CASES } from "../content/en/work.js";

const OLD_ANCHORS = {
  "metal-stamping-shop": ["stamping"],
  "vsf-lead-automation": ["alves-limited-group"],
  "first-website": ["original-site"],
};

const STYLE = raw(`<style>
${PLATE_STYLE}
.wk { padding: calc(56px + var(--s7)) 0 0; }
.wk-head .lead { margin-top: var(--s4); }
.wk-grid { list-style: none; margin: var(--s7) 0 0; padding: 0; display: grid; gap: var(--s8) var(--s6); }
.wk-card { scroll-margin-top: 88px; }
.wk-card > a { display: flex; flex-direction: column; gap: var(--s4); text-decoration: none; color: inherit; }
.wk-words { display: flex; flex-direction: column; gap: var(--s3); padding: 0 4px; }
.wk-card h2 { margin: var(--s2) 0 0; font-size: var(--t-h3); }
.wk-card p { margin: 0; color: var(--fg-2); max-width: 56ch; text-wrap: pretty; }
.wk-more { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; font-size: var(--t-small); color: var(--accent-text); }
.wk-more .arr { width: 18px; height: 18px; transition: translate var(--dur-quick) var(--ease-spring); }
.wk-card .plate-lap, .wk-card .plate-ph { transition: translate 0.5s var(--ease-out); }
.wk-card .plate { transition: background-color var(--dur-quick) var(--ease-out); }
.wk-card > a:active { scale: 0.99; }
@media (hover: hover) {
  .wk-card > a { transition: scale var(--dur-press) var(--ease-out); }
  .wk-card > a:hover .plate { background: color-mix(in srgb, var(--accent) 12%, transparent); }
  .wk-card > a:hover .plate-lap { translate: 0 -6px; }
  .wk-card > a:hover .plate-ph { translate: 0 -12px; }
  .wk-card > a:hover h2 { color: var(--accent-text); }
  .wk-card > a:hover .arr { translate: 3px 0; }
}
:root[data-motion="low"] .wk-card .plate-lap, :root[data-motion="low"] .wk-card .plate-ph { transition: none; translate: none; }
.wk .talk-close { padding-top: var(--s9, calc(var(--s8) * 1.5)); }
@media (min-width: 760px) {
  .wk-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 1100px) {
  .wk { padding-top: calc(72px + var(--s8)); }
  .wk-head { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--s5); align-items: end; }
  .wk-head h1 { grid-column: 1 / span 7; }
  .wk-head .lead { grid-column: 8 / -1; margin: 0 0 0.6em; }
  .wk-grid { margin-top: var(--s8); }
}
</style>`);

const card = (c, i) => html`<li class="wk-card" id="${c.slug}">${(OLD_ANCHORS[c.slug] || []).map((a) => html`<span id="${a}"></span>`)}<a href="/work/${c.slug}">
  ${plate(c.slug, { eager: i < 2, sizes: "(min-width: 1500px) 470px, (min-width: 760px) 32vw, 62vw", phoneSizes: "(min-width: 760px) 9vw, 17vw" })}
  <div class="wk-words">
    <ul class="tags">${c.tags.map((tag) => html`<li>${tag}</li>`)}</ul>
    <h2>${c.name}</h2>
    <p>${inline(c.card)}</p>
    <span class="wk-more">${t.readMore}${ARROW}</span>
  </div>
</a></li>`;

export function render(p) {
  const main = html`${STYLE}
<section class="world wk" data-world="paper" data-pin="off" data-fill>
  <div class="wrap">
    <div class="wk-head">
      <h1><span class="half">${t.h1}</span></h1>
      <p class="lead">${t.lead}</p>
    </div>
    <ul class="wk-grid">
      ${CASES.map(card)}
    </ul>
  </div>
  ${talkClose(t.close)}
</section>`;
  return page(p, t, main);
}

const plain = (s) => s.replace(/\*([^*]+)\*/g, "$1").replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");

export function text() {
  return [`# ${t.h1}`, t.lead, CASES.map((c) => `- ${c.name}: ${plain(c.card)} (${SITE.origin}/work/${c.slug})`).join("\n")].join("\n\n");
}
