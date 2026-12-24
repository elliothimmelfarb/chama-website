import { html, raw } from "../html.js";
import { page, talkClose, ARROW } from "../parts/chrome.js";
import { SITE } from "../site.js";
import { coaching as t } from "../content/en/coaching.js";
import { sessionFigure, whoGlyph, ASPECT } from "../figures/coaching.js";

// --sw is viewBox units per CSS pixel at each figure width (worlds.css,
// "the figure language").
const sw = (cls, w) => `
.${cls} .fx-svg { --sw: calc(${w} / 330); }
@container fx (min-width: 480px) { .${cls} .fx-svg { --sw: calc(${w} / 540); } }
@container fx (min-width: 600px) { .${cls} .fx-svg { --sw: calc(${w} / 700); } }
@container fx (min-width: 800px) { .${cls} .fx-svg { --sw: calc(${w} / 880); } }`;

const SHOTS = "/assets/coaching";

const STYLE = raw(`<style>
.coaching-page .words > .lead, .coaching-page .words > h2 + .more { margin-top: var(--s4); }
.coaching-page .words > .more { display: inline-flex; margin-top: var(--s5); }

/* the first screen: the words and the session as one group, a screen tall */
.world.coaching-first > .pin > .frame { min-height: 100svh; padding-top: calc(var(--head) + var(--s7)); padding-bottom: var(--s8); }
.coaching-first .eyebrow { margin: 0 0 var(--s4); font-size: var(--t-small); font-weight: 600; color: var(--accent-text); }
.coaching-first .start { display: flex; flex-wrap: wrap; gap: var(--s3); margin-top: var(--s5); }
.coaching-first .start-note { margin: var(--s3) 0 var(--s4); max-width: 44ch; font-size: var(--t-small); line-height: 1.5; color: var(--fg-2); text-wrap: pretty; }

/* C1, a session */
${sw("cf", 600)}
.cf-flame { fill: var(--accent); }
.cf-tube, .cf-tangle, .cf-tint, .cf-way, .cf-head { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.cf-tube { stroke: color-mix(in srgb, var(--fg) 8%, transparent); stroke-width: calc(12px * var(--sw)); }
.cf-tangle { stroke: var(--fx-ink); stroke-width: calc(2px * var(--sw)); }
.cf-tint { stroke: var(--fx-tint); stroke-width: calc(12px * var(--sw)); }
.cf-way, .cf-head { stroke: var(--accent); stroke-width: calc(3px * var(--sw)); }
.cf-you { r: calc(4.5px * var(--sw)); opacity: 0; offset-rotate: 0deg; }
/* Life on a finished picture, once, in time: a point travels the tangle
   into the session, then the ember out of it.
   Nothing here is content, so low and reduced motion leave it out. */
@keyframes cf-travel { 0% { offset-distance: 0%; opacity: 0; } 10%, 88% { opacity: 1; } 100% { offset-distance: 100%; opacity: 0; } }
:root:not([data-motion="low"]) .cf-you-1 { animation: cf-travel 1.9s var(--ease-in-out) 0.5s both; }
:root:not([data-motion="low"]) .cf-you-2 { animation: cf-travel 1.7s var(--ease-in-out) 2.3s both; }
@media (prefers-reduced-motion: reduce) { .cf-you-1, .cf-you-2 { animation: none; } }
/* A figure in a world that scrolls fades as it reaches the header, so it
   never slides under it looking clipped. */
@keyframes cf-under { to { opacity: 0; } }
@supports (animation-timeline: view()) {
  :root:not([data-motion="low"]) .coaching-first .frame > .fig {
    animation: cf-under linear both;
    animation-timeline: view(block var(--head) 0px);
    animation-range: exit 0% exit 40%;
  }
}

/* who it's for: the heading and lead stand while the rows scroll */
.coaching-who .who > h2 { font-size: var(--t-h3); }
.coaching-who ul { list-style: none; margin: var(--s5) 0 0; padding: 0; }
.coaching-who .qa summary h3 { font-size: var(--t-h3); flex: 1; }
.wf { width: 48px; height: 48px; flex: none; overflow: visible; }
.wf circle { fill: var(--fg-2); transition: fill var(--dur-quick) var(--ease-out); }
.wf .wf-hot { fill: var(--accent); stroke: var(--ground, var(--bg)); stroke-width: 1.5; paint-order: stroke; }
.wf .wf-table { fill: color-mix(in srgb, var(--fg) 8%, transparent); }
.qa[open] .wf circle:not(.wf-hot) { fill: var(--fg); }
@media (hover: hover) { .qa summary:hover .wf circle:not(.wf-hot) { fill: var(--fg); } }

/* the record: the words beside the start of a sample record, as the Hearth draws it */
:is(.coaching-record, .coaching-company) .ways { display: flex; flex-direction: column; align-items: flex-start; gap: var(--s3); margin-top: var(--s5); }
:is(.coaching-record, .coaching-company) .ways .more { margin-top: 0; }
.members { display: inline-flex; align-items: center; gap: 6px; font-size: var(--t-small); font-weight: 500; color: var(--fg-2); text-decoration: none; }
.members .arr { width: 16px; height: 16px; transition: translate var(--dur-quick) var(--ease-spring); }
@media (hover: hover) { .members:hover { color: var(--fg); } .members:hover .arr { translate: 3px 0; } }
.shot img { display: block; width: 100%; height: auto; border-radius: var(--r-surface); box-shadow: var(--shadow-float); }
.coaching-record .shot { margin: 0; }
.coaching-record .shot picture { display: block; }
.coaching-record .shot img { max-width: 760px; margin-inline: auto 0; }
:root[data-theme="dark"] .coaching-record .shot img { filter: brightness(0.93); }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .coaching-record .shot img { filter: brightness(0.93); } }

/* the Hearth for companies: the claim, then three pictures from its demo */
.coaching-company .say .lead { margin: 0; }
.coaching-company .say .line { margin: var(--s4) 0 0; max-width: 44ch; color: var(--fg-2); font-size: var(--t-small); line-height: 1.55; text-wrap: pretty; }
.shots { list-style: none; margin: var(--s4) 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--s5); }
.shots figure { margin: 0; }
.shots img { display: block; width: 100%; height: auto; border-radius: var(--r-surface); aspect-ratio: 3 / 4; object-fit: cover; object-position: top; box-shadow: var(--shadow-float), 0 0 0 1px color-mix(in srgb, var(--fg) 10%, transparent); }
.shots figcaption { margin-top: var(--s3); max-width: 34ch; font-size: var(--t-small); line-height: 1.5; color: var(--fg-2); text-wrap: pretty; }
.shots-note { margin: 0; font-size: var(--t-label); color: var(--fg-2); }
.shots:focus-visible { outline-offset: 6px; border-radius: var(--r-surface); }
@media (min-width: 760px) and (min-aspect-ratio: 901/1000) {
  .coaching-company .frame { row-gap: var(--s7); }
  .coaching-company .words { grid-column: 1 / span 5; grid-row: 1; align-self: end; }
  .coaching-company .say { grid-column: 7 / -1; grid-row: 1; align-self: end; }
  .coaching-company .say .lead { max-width: 40ch; }
  .shots { margin-top: 0; }
  .shots-note { margin-top: calc(var(--s4) - var(--s7)); }
}
/* on a phone the pictures are a row you swipe, the next one showing at the edge */
@media (max-width: 759px) {
  .shots {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: calc(100% - 56px);
    gap: var(--s3);
    margin-inline: -16px;
    padding: 4px 16px 20px;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: 16px;
    scrollbar-width: none;
  }
  .shots::-webkit-scrollbar { display: none; }
  .shots > li { scroll-snap-align: start; }
  .shots-note { margin-top: calc(var(--s2) - var(--s5)); }
}
@keyframes shot-rise { from { opacity: 0.01; translate: 0 28px; } }
@keyframes shots-rise { from { translate: 0 36px; } }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    :root:not([data-motion="low"]) .coaching-record .shot { animation: shot-rise linear both; animation-timeline: view(); animation-range: entry 0% entry 70%; }
    :root:not([data-motion="low"]) .coaching-company .shots > li { animation: shots-rise linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
    :root:not([data-motion="low"]) .coaching-company .shots > li:nth-child(2) { animation-range: entry 8% entry 68%; }
    :root:not([data-motion="low"]) .coaching-company .shots > li:nth-child(3) { animation-range: entry 16% entry 76%; }
  }
}

/* The flow worlds pad themselves: each follows a world on its own ground,
   so it needs no room for a blend above it, and only a short one below,
   where the engine's default (a fifth of a screen more) left a third of a
   screen bare at every handoff. */
.world:is(.coaching-who, .coaching-record, .coaching-company) > .pin > .frame { padding-top: var(--s8); padding-bottom: calc(var(--s8) + 10svh); }
html:not(.pin) .world.coaching-record > .pin > .frame { padding-bottom: calc(var(--s8) + 64px); }
.world.coaching-close > .pin > .frame { padding-top: var(--s8); padding-bottom: var(--s9); }

/* the close: the line and the field, as on every page, in the frame */
.coaching-close .talk-close { padding: 0; margin: 0; }

@media (max-width: 759px), (max-aspect-ratio: 9/10) {
  .world.coaching-first > .pin > .frame { min-height: 0; padding-top: calc(var(--head) + var(--s6)); padding-bottom: var(--s7); }
  /* every figure here is wider than tall, so it takes the column's width;
     its height then fits under the words on a 610px screen */
  .coaching-page .frame { --fig-h: 46svh; }
}
@media (max-width: 759px) {
  .world.coaching-record > .pin > .frame { padding-bottom: calc(var(--s7) + 6svh); }
  .world.coaching-company > .pin > .frame { padding-top: var(--s6); }
}
</style>`);

export function render(p) {
  const main = html`${STYLE}
<section class="world first coaching-first coaching-page" data-world="tides" data-pin="off" data-pad="off" data-fill data-label="Coaching">
  <div class="pin"><div class="frame" data-layout="split">
    <div class="words">
      <p class="eyebrow">${t.eyebrow}</p>
      <h1><span class="half">${t.h1}</span></h1>
      <p class="lead">${t.lead}</p>
      <div class="start">
        <a class="btn btn-accent" href="${SITE.hearthForYou}">${t.start.you}</a>
        <a class="btn btn-quiet" href="${SITE.hearthForCompanies}">${t.start.company}</a>
      </div>
      <p class="start-note">${t.start.note}</p>
      <a class="members" href="${SITE.hearthSignIn}">${t.start.member}${ARROW}</a>
    </div>
    <div class="fig" style="--ar:${ASPECT.session.toFixed(3)}">${sessionFigure(t.figure)}</div>
  </div></div>
</section>

<section class="world coaching-who coaching-page" data-world="tides" data-pin="off" data-pad="off" data-fill data-label="${t.forms.h2}">
  <div class="pin"><div class="frame" data-layout="pair">
    <div class="words">
      <h2>${t.figure.h2}</h2>
      <p class="lead">${t.figure.lead}</p>
    </div>
    <div class="who">
      <h2>${t.forms.h2}</h2>
      <ul>
        ${t.forms.items.map(
          (f, i) => html`<li><details class="qa"><summary>${whoGlyph(i)}<h3>${f.q}</h3></summary><div class="qa-a">${f.a.map((a) => html`<p>${a}</p>`)}</div></details></li>`,
        )}
      </ul>
    </div>
  </div></div>
</section>

<section class="world coaching-record coaching-page" data-world="tides" data-pin="off" data-pad="off" data-fill data-label="${t.record.h2}">
  <div class="pin"><div class="frame" data-layout="split">
    <div class="words">
      <h2>${t.record.h2}</h2>
      <p class="lead">${t.record.lead}</p>
      <div class="ways">
        <a class="more" href="${SITE.hearthSample}">${t.record.sample}${ARROW}</a>
        <a class="members" href="${SITE.hearthSignIn}">${t.record.members}${ARROW}</a>
      </div>
    </div>
    <figure class="fig shot">
      <picture>
        <source media="(max-width: 759px)" srcset="${SHOTS}/record-phone-680.webp 680w, ${SHOTS}/record-phone-1000.webp 1000w" sizes="calc(100vw - 32px)" width="1000" height="1195">
        <img src="${SHOTS}/record-900.webp" srcset="${SHOTS}/record-900.webp 900w, ${SHOTS}/record-1500.webp 1500w" sizes="(min-width: 1500px) 760px, 52vw" width="1500" height="958" alt="${t.record.alt}" loading="lazy" decoding="async">
      </picture>
    </figure>
  </div></div>
</section>

<section class="world coaching-company coaching-page" data-world="ember" data-pin="off" data-pad="off" data-fill data-label="${t.company.h2}" id="hearth">
  <div class="pin"><div class="frame" data-layout="wide">
    <div class="words">
      <h2>${t.company.h2}</h2>
    </div>
    <div class="say">
      <p class="lead">${t.company.lead}</p>
      <p class="line">${t.company.line}</p>
      <div class="ways">
        <a class="more" href="${SITE.hearthForCompanies}">${t.company.about}${ARROW}</a>
        <a class="more" href="${SITE.hearthDemo}">${t.company.demo}${ARROW}</a>
      </div>
    </div>
    <ul class="shots" role="list" aria-label="${t.company.pictures}" tabindex="0">
      ${t.company.shots.map(
        (shot) => html`<li><figure class="shot">
        <img src="${SHOTS}/${shot.file}-480.webp" srcset="${SHOTS}/${shot.file}-480.webp 480w, ${SHOTS}/${shot.file}-840.webp 840w" sizes="(min-width: 1500px) 440px, (min-width: 760px) 30vw, calc(100vw - 88px)" width="840" height="1120" alt="${shot.alt}" loading="lazy" decoding="async">
        <figcaption>${shot.caption}</figcaption>
      </figure></li>`,
      )}
    </ul>
    <p class="shots-note">${t.company.note}</p>
  </div></div>
</section>

<section class="world end coaching-close" data-world="ember" data-pin="off" data-pad="off" data-fill data-label="${t.close}">
  <div class="pin"><div class="frame" data-layout="statement">
    <div class="words">${talkClose(t.close, { work: "coaching" })}</div>
  </div></div>
</section>`;
  return page(p, t, main);
}

export function text() {
  return [
    `# ${t.h1}`,
    t.lead,
    [`${t.start.you}: ${SITE.hearthForYou}`, `${t.start.company}: ${SITE.hearthForCompanies}`, `${t.start.member}: ${SITE.hearthSignIn}`].join("\n"),
    t.start.note,
    `## ${t.figure.h2}`,
    t.figure.lead,
    `## ${t.forms.h2}`,
    ...t.forms.items.map((f) => `### ${f.q}\n\n${f.a.join("\n\n")}`),
    `## ${t.record.h2}`,
    t.record.lead,
    `${t.record.sample}: ${SITE.hearthSample}`,
    `## ${t.company.h2}`,
    t.company.lead,
    t.company.line,
    t.company.shots.map((shot) => `- ${shot.caption}`).join("\n"),
    t.company.note,
    `${t.company.about}: ${SITE.hearthForCompanies}`,
    `${t.company.demo}: ${SITE.hearthDemo}`,
  ].join("\n\n");
}
