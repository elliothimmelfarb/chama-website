import { html } from "../html.js";

const W = 720;
const H = 280;
const PAD = { l: 8, r: 8, t: 36, b: 34 };

const niceMax = (v) => {
  const step = 10 ** Math.floor(Math.log10(v || 1));
  return Math.ceil(v / step) * step;
};

const fmt = (n) => Math.round(n).toLocaleString("en-US");

export function lineChart({ title, unit, points }) {
  const max = niceMax(Math.max(...points.map((p) => p.y)));
  const x = (i) => PAD.l + (i * (W - PAD.l - PAD.r)) / Math.max(points.length - 1, 1);
  const y = (v) => H - PAD.b - (v / max) * (H - PAD.t - PAD.b);
  const xy = points.map((p, i) => [x(i), y(p.y)]);
  const line = xy.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)} ${b.toFixed(1)}`).join("");
  const area = `${line}L${x(points.length - 1).toFixed(1)} ${H - PAD.b}L${x(0).toFixed(1)} ${H - PAD.b}Z`;
  const last = points.length - 1;
  const label = `${title}. ${points.map((p) => `Week of ${p.x}: ${fmt(p.y)} ${unit}`).join(". ")}.`;
  return html`<svg viewBox="0 0 ${String(W)} ${String(H)}" role="img" aria-label="${label}" focusable="false">
  ${[0, 0.5, 1].map((f) => html`<line class="lc-grid" x1="${String(PAD.l)}" x2="${String(W - PAD.r)}" y1="${y(max * f).toFixed(1)}" y2="${y(max * f).toFixed(1)}"/>`)}
  <text class="lc-axis" x="${String(PAD.l)}" y="${(y(max) - 8).toFixed(1)}">${fmt(max)} ${unit}</text>
  <path class="lc-area" d="${area}"/>
  <path class="lc-line" d="${line}"/>
  ${xy.map(([a, b]) => html`<circle class="lc-dot" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4"/>`)}
  <text class="lc-value" x="${xy[last][0].toFixed(1)}" y="${(xy[last][1] + (last && points[last - 1].y > points[last].y ? 26 : -14)).toFixed(1)}" text-anchor="end">${fmt(points[last].y)}</text>
  <text class="lc-axis" x="${String(PAD.l)}" y="${String(H - 8)}">${points[0].x}</text>
  <text class="lc-axis" x="${String(W - PAD.r)}" y="${String(H - 8)}" text-anchor="end">${points[last].x}</text>
</svg>`;
}
