// The figures on /coaching, in the figure
// language (kit.js): each part that moves reads --p inline, and every one is
// whole at --p 1, so a figure is complete wherever nothing writes --p (no
// JavaScript, low motion, one column, print). Their paint lives in
// site/pages/coaching.js, beside the frames they sit in.
import { html, raw } from "../html.js";
import { n, place } from "./kit.js";

const svg = (cls, vb, body) => `<svg class="fx-svg ${cls}" viewBox="${vb.join(" ")}" aria-hidden="true" focusable="false">${body}</svg>`;
// an HTML label on its part; one that reads --p carries data-p
const lb = (vb, text, [x, y], style = "", cls = "") =>
  html`<span class="fx-lb${cls ? " " + cls : ""}"${raw(/--p/.test(style) ? " data-p" : "")} style="${place(vb, x, y)}${style ? ";" + style : ""}" aria-hidden="true">${text}</span>`;

// The mark's spark (assets/favicon.svg), the flame.
const SPARK = "M45.04 27.44C48.27 24.22 51.63 24.75 56.33 24.49C54.78 26.84 54.38 28.85 54.18 30.67C55.19 30.46 56.13 30.06 57 29.32C56.46 31.88 55.66 34.16 53.91 35.91C51.16 38.66 47.33 38.73 44.91 36.31C42.49 33.89 42.22 30.26 45.04 27.44Z";

// ---- C1. A session: the first screen's figure ----------------------------
// The old site's session, in today's paint. You arrive unsure: a line that
// loops back on itself. It reaches the session, the flame, goes round it
// once in ember, and leaves level from the top, straight, with a direction.
// On 2026-12-05 Elliot saw that the version before this one, a lit coin with
// a long ember curve rising out of it, read as anatomy; this is the drawing
// he liked. It is the first thing on the page, so it is drawn whole from the
// first paint and never waits for the scroll or a timer; once it is on
// screen, a point travels the line once, into the session and out along
// the ember (site/pages/coaching.js, .cf-life).
const SV = [0, 28, 600, 372];
const SC = [300, 236]; // the session
const ORBIT = 78;
// the tangle, from the left edge into the orbit's left side: loops that
// shrink as it nears the session
const TANGLE = (() => {
  const [x0, y0] = [26, 268], [x1, y1] = [SC[0] - ORBIT, SC[1]], N = 160, pts = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, th = Math.PI + u * 4.5 * 2 * Math.PI, lr = 46 * Math.pow(1 - u, 0.6) * (0.78 + 0.22 * Math.sin(u * 13));
    pts.push([x0 + (x1 - x0) * u + lr * (1 + Math.cos(th)), y0 + (y1 - y0) * u + 12 * Math.sin(u * 7) * (1 - u) + lr * Math.sin(th) * 1.12]);
  }
  return "M" + pts.map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join(" L");
})();
// once round the session in ember, clockwise from its left, then out level
// from the top to the right
const [L, R, T] = [SC[0] - ORBIT, SC[0] + ORBIT, SC[1] - ORBIT];
const END = [574, T];
const WAY = `M${L} ${SC[1]} A${ORBIT} ${ORBIT} 0 0 1 ${R} ${SC[1]} A${ORBIT} ${ORBIT} 0 0 1 ${L} ${SC[1]} A${ORBIT} ${ORBIT} 0 0 1 ${SC[0]} ${T} L${END[0]} ${END[1]}`;
const HEAD = `M${END[0] - 13} ${END[1] - 9} L${END[0]} ${END[1]} L${END[0] - 13} ${END[1] + 9}`;
// the flame it circles: the mark's spark, centred on 50.1, 31.5
const FLAME_K = 5.2;

export function sessionFigure({ labels, alt }) {
  const [where, session, going] = labels;
  const body = `<path class="cf-tube" d="${TANGLE}"/>
  <path class="cf-tangle" d="${TANGLE}"/>
  <g class="cf-flame" transform="translate(${n(SC[0] - 50.1 * FLAME_K)} ${n(SC[1] - 31.5 * FLAME_K)}) scale(${FLAME_K})"><path d="${SPARK}"/></g>
  <path class="cf-tint" d="${WAY}"/>
  <path class="cf-way" d="${WAY}"/>
  <path class="cf-head" d="${HEAD}"/>
  <circle class="fx-dot cf-you cf-you-1" r="4.5" style="offset-path:path('${TANGLE}')"/>
  <circle class="fx-mk cf-you cf-you-2" r="5.5" style="offset-path:path('${WAY}')"/>`;
  return html`<figure class="fx cf" aria-label="${alt}">
  ${raw(svg("cf-svg", SV, body))}
  ${lb(SV, where, [96, 346])}
  ${lb(SV, session, [SC[0], T - 26])}
  ${lb(SV, going, [END[0], END[1] + 16], "--tx:-100%;--ty:0;width:max-content;max-width:30%;white-space:normal;text-align:right", "is-live")}
</figure>`;
}

// ---- C2. Who it's for: one small group per row ---------------------------
// You and Elliot, a table of leaders, an engineering team, a whole company.
// The ember dot is the coach, ringed in the ground so it stands clear.
const dots = (pts, hot) => pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === hot ? 3.6 : 2.7}"${i === hot ? ' class="wf-hot"' : ""}/>`).join("");
const ring = Array.from({ length: 14 }, (_, i) => [20 + 14 * Math.cos((i / 14) * 2 * Math.PI - Math.PI / 2), 20 + 14 * Math.sin((i / 14) * 2 * Math.PI - Math.PI / 2)].map((v) => +v.toFixed(2)));
const GROUPS = [
  dots([[13, 20], [27, 20]], 1),
  `<ellipse class="wf-table" cx="20" cy="20" rx="10" ry="5.5"/>` + dots([[11, 12], [20, 10.5], [29, 12], [14, 28], [26, 28]], 1),
  dots([[11, 11], [20, 11], [29, 11], [11, 20], [20, 20], [29, 20], [11, 29], [20, 29], [29, 29]], 4),
  dots([[20, 20], ...ring], 0),
];
export const whoGlyph = (i) => raw(`<svg class="wf" viewBox="0 0 40 40" aria-hidden="true" focusable="false">${GROUPS[i]}</svg>`);

// the viewBox's aspect, for the frame's --ar
export const ASPECT = { session: SV[2] / SV[3] };
