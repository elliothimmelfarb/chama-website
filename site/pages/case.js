import { html, raw, inline, plain } from "../html.js";
import { SITE } from "../site.js";
import { page, talkClose, ARROW, OUT } from "../parts/chrome.js";
import { plate, PLATE_STYLE, TAG_STYLE } from "../parts/plate.js";
import { lineChart } from "../figures/line-chart.js";
import { work, caseCopy as t, CASES, caseBySlug } from "../content/en/work.js";

const STYLE = raw(`<style>
${PLATE_STYLE}
${TAG_STYLE}
.cs { padding: calc(56px + var(--s6)) 0 0; }
.cs-back { display: inline-flex; align-items: center; gap: 6px; font-size: var(--t-small); color: var(--fg-2); text-decoration: none; }
.cs-back .arr { width: 16px; height: 16px; rotate: 180deg; }
.cs-head { margin-top: var(--s6); display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s4); }
.cs-head h1 { margin: 0; }
.cs-head .lead { margin: 0; max-width: 40ch; color: var(--fg-2); text-wrap: pretty; }
.cs-go { justify-self: start; max-width: 100%; white-space: normal; text-align: left; }
.cs-go .arr { width: 18px; height: 18px; }
.cs-hero { margin-top: var(--s7); }
.cs-hero .plate { aspect-ratio: 16 / 10; }
.cs-facts { margin: var(--s7) 0 0; padding: var(--s5) 0 0; border-top: 1px solid var(--line); display: grid; gap: var(--s5) var(--s5); grid-template-columns: repeat(2, minmax(0, 1fr)); }
.cs-facts dt { font-size: var(--t-small); color: var(--fg-2); }
.cs-facts dd { margin: 6px 0 0; font-family: var(--display); font-weight: 600; font-size: clamp(1.0625rem, 0.95rem + 0.5vw, 1.375rem); line-height: 1.25; }
.cs-body { margin-top: var(--s8); display: grid; gap: var(--s8); }
.cs-sec { display: grid; gap: var(--s4); }
.cs-sec h2 { margin: 0; font-size: clamp(1.5rem, 1.1rem + 1.4vw, 2.25rem); line-height: 1.1; }
.cs-text { display: grid; gap: var(--s4); max-width: 62ch; }
.cs-text p { margin: 0; font-size: clamp(1.0625rem, 1rem + 0.3vw, 1.3125rem); line-height: 1.55; text-wrap: pretty; }
.cs-text ul { margin: 0; padding: 0; list-style: none; display: grid; gap: var(--s3); }
.cs-text li { position: relative; padding-left: 1.4em; font-size: clamp(1rem, 0.96rem + 0.2vw, 1.125rem); line-height: 1.55; text-wrap: pretty; }
.cs-text li > em:first-child { font-style: normal; font-weight: 600; }
.cs-text li::before { content: ""; position: absolute; left: 0.2em; top: 0.68em; width: 0.45em; height: 2px; background: var(--accent-text); }
.cs-text a { color: var(--accent-text); }
.cs-chart { margin: 0; display: grid; gap: var(--s3); }
.cs-chart-title { margin: 0; font-family: var(--display); font-weight: 600; font-size: clamp(1.5rem, 1.1rem + 1.4vw, 2.25rem); line-height: 1.1; }
.cs-chart svg { display: block; width: 100%; height: auto; overflow: visible; }
.cs-chart figcaption { font-size: var(--t-small); color: var(--fg-2); max-width: 70ch; }
.lc-grid { stroke: var(--line); stroke-width: 1; }
.lc-line { fill: none; stroke: var(--accent); stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
.lc-area { fill: color-mix(in srgb, var(--accent) 14%, transparent); }
.lc-dot { fill: var(--accent); }
.lc-axis { fill: var(--fg-2); font-size: 13px; }
.lc-value { fill: var(--fg); font-size: 14px; font-weight: 600; }
.cs-shots { margin: 0; padding: 0; list-style: none; display: grid; gap: var(--s6) var(--s5); }
.cs-shots figure { margin: 0; display: grid; gap: var(--s3); }
.cs-shots figcaption { font-size: var(--t-small); color: var(--fg-2); max-width: 56ch; text-wrap: pretty; }
.cs-next { margin-top: var(--s9, calc(var(--s8) * 1.5)); padding-top: var(--s6); border-top: 1px solid var(--line); }
.cs-next-label { margin: 0; font-size: var(--t-small); color: var(--fg-2); }
.cs-next a { margin-top: var(--s4); display: grid; gap: var(--s5); text-decoration: none; color: inherit; }
.cs-next h2 { margin: 0; display: flex; align-items: center; gap: 0.3em; font-size: clamp(1.75rem, 1.2rem + 2vw, 3.25rem); }
.cs-next h2 .arr { width: 0.7em; height: 0.7em; color: var(--accent-text); transition: translate var(--dur-quick) var(--ease-spring); }
.cs-next p { margin: var(--s3) 0 0; color: var(--fg-2); max-width: 56ch; }
@media (hover: hover) {
  .cs-back:hover, .cs-next a:hover h2 { color: var(--accent-text); }
  .cs-next a:hover .arr { translate: 4px 0; }
}
@media (min-width: 760px) {
  .cs-shots { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cs-shots[data-odd] > :first-child { grid-column: 1 / -1; }
  .cs-facts { grid-template-columns: repeat(var(--n, 4), minmax(0, 1fr)); }
  .cs-next a { grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr); align-items: center; }
}
@media (min-width: 1100px) {
  .cs { padding-top: calc(72px + var(--s7)); }
  .cs-head { grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--s5); align-items: end; }
  .cs-head > :not(.cs-go) { grid-column: 1 / span 8; }
  .cs-go { grid-column: 9 / -1; grid-row: 1 / span 3; justify-self: end; align-self: end; }
  .cs-sec { grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--s5); }
  .cs-sec h2 { grid-column: 1 / span 4; }
  .cs-text { grid-column: 6 / -1; }
  .cs-chart { grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--s5); }
  .cs-chart > * { grid-column: 6 / -1; }
  .cs-chart .cs-chart-title { grid-column: 1 / span 4; grid-row: 1 / span 3; }
}
</style>`);

const external = (href) => /^https?:/.test(href);

const section = (s, i) => html`<section class="cs-sec" aria-labelledby="cs-${i}">
  <h2 id="cs-${i}">${s.h2}</h2>
  <div class="cs-text">
    ${(s.body || []).map((p) => html`<p>${inline(p)}</p>`)}
    ${s.list ? html`<ul>${s.list.map((li) => html`<li>${inline(li)}</li>`)}</ul>` : ""}
  </div>
</section>`;

const chart = (c) => html`<figure class="cs-chart">
  <h2 class="cs-chart-title">${c.title}</h2>
  ${lineChart(c)}
  <figcaption>${c.caption}</figcaption>
</figure>`;

const shots = (c) => html`<ul class="cs-shots"${c.shots.length % 2 ? raw(" data-odd") : ""}>${c.shots.map((s, n) => html`<li><figure>
  ${plate(`${c.slug}-${s.file}`, { sizes: c.shots.length % 2 && n === 0 ? "(min-width: 1500px) 1000px, 68vw" : "(min-width: 760px) 34vw, 90vw", alt: { laptop: t.onLaptop(c.name), phone: t.onPhone(c.name) } })}
  <figcaption>${s.caption}</figcaption>
</figure></li>`)}</ul>`;

export function render(p) {
  const c = caseBySlug(p.case);
  const i = CASES.indexOf(c);
  const next = CASES[(i + 1) % CASES.length];
  const meta = { title: `${c.name} | Chama Inteligente`, description: c.card.replace(/\*|\[|\]\([^)]*\)/g, ""), ogAlt: `${c.name}. Chama Inteligente.` };
  const chartAfter = c.chart ? Math.min(c.chart.after ?? c.sections.length, c.sections.length) : -1;
  const shotsAfter = c.shots ? Math.min(c.shotsAfter ?? 1, c.sections.length) : -1;
  const main = html`${STYLE}
<article class="world cs" data-world="paper" data-pin="off" data-fill>
  <div class="wrap">
    <a class="cs-back" href="/work">${ARROW}${t.back}</a>
    <header class="cs-head">
      <ul class="tags">${c.tags.map((tag) => html`<li>${tag}</li>`)}</ul>
      <h1><span class="half">${c.name}</span></h1>
      <p class="lead">${inline(c.lead)}</p>
      ${c.link ? html`<a class="btn btn-accent cs-go" href="${c.link.href}"${external(c.link.href) ? raw(' rel="noopener"') : ""}>${c.link.label}${external(c.link.href) ? OUT : ARROW}</a>` : ""}
    </header>
    <div class="cs-hero">${plate(c.slug, { eager: true, sizes: "(min-width: 1500px) 1000px, 68vw", alt: { laptop: t.onLaptop(c.name), phone: t.onPhone(c.name) } })}</div>
    ${c.facts && c.facts.length ? html`<dl class="cs-facts" style="--n: ${String(c.facts.length)}">${c.facts.map((f) => html`<div><dt>${f.k}</dt><dd>${inline(f.v)}</dd></div>`)}</dl>` : ""}
    <div class="cs-body">
      ${chartAfter === 0 ? chart(c.chart) : ""}
      ${shotsAfter === 0 ? shots(c) : ""}
      ${c.sections.map((s, n) => html`${section(s, n)}${n + 1 === chartAfter ? chart(c.chart) : ""}${n + 1 === shotsAfter ? shots(c) : ""}`)}
    </div>
    <nav class="cs-next" aria-label="${t.next}">
      <p class="cs-next-label">${t.next}</p>
      <a href="/work/${next.slug}">
        <div><h2>${next.name}${ARROW}</h2><p>${inline(next.card)}</p></div>
        ${plate(next.slug, { sizes: "(min-width: 760px) 30vw, 62vw" })}
      </a>
    </nav>
  </div>
  ${talkClose(work.close)}
</article>`;
  return page(p, meta, main);
}

export function text(p) {
  const c = caseBySlug(p.case);
  return [
    `# ${c.name}`,
    plain(c.lead),
    c.link ? `${c.link.label}: ${external(c.link.href) ? c.link.href : SITE.origin + c.link.href}` : "",
    (c.facts || []).map((f) => `- ${f.k}: ${plain(f.v)}`).join("\n"),
    ...c.sections.map((s) => [`## ${s.h2}`, ...(s.body || []).map(plain), (s.list || []).map((l) => `- ${plain(l)}`).join("\n")].filter(Boolean).join("\n\n")),
    c.shots ? c.shots.map((s) => `Screenshot: ${s.caption}`).join("\n") : "",
    c.chart ? `${c.chart.title}: ${c.chart.caption} ${c.chart.points.map((pt) => `${pt.x} ${pt.y}`).join(", ")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}
