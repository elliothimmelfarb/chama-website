import { html, raw } from "../html.js";
import { c, n, out, bump, shape, place, subject, ripple, label, BUSINESS } from "./kit.js";

export const LOOP_VIEW = [-240, -170, 480, 340];
export const LOOP_SECONDS = 5;
const R = 58;
const RX = 200, RY = 128;
const RING = `M0 ${-RY} A${RX} ${RY} 0 1 1 0 ${RY} A${RX} ${RY} 0 1 1 0 ${-RY} Z`;
const STATIONS = [[0, -RY], [RX, 0], [0, RY], [-RX, 0]];

const ROOM = { 4: 1.06, 5: 1.2 };
const GROWN = BUSINESS.map((r, i) => ROOM[i] ?? r);
const [low, lower] = Object.keys(ROOM).map((i) => shape(R, BUSINESS)[i]);
const ASK_FROM = [(low[0] + lower[0]) / 2, (low[1] + lower[1]) / 2];

const START = 0.26, PARK = 0.92, LAP = PARK - START;
const LAP_RUN = out(START, PARK);
const lapAt = (f) => START + LAP * (1 - Math.cbrt(1 - f));

const GROWS = {
  shapes: [BUSINESS, GROWN],
  fit: [[lapAt(0.25), 0], [lapAt(0.45), 1]],
  body: [[lapAt(0.5), 0], [lapAt(0.72), 1]],
};
const WARMS = `opacity:min(1, ${bump(lapAt(0.5), 0.05)} + ${c(PARK - 0.04, PARK)})`;
const SHOWN = (a, b) => `opacity:${c(a, b)}`;

const figureSvg = () => `<svg class="fx-svg loop-svg" viewBox="${LOOP_VIEW.join(" ")}" aria-hidden="true" focusable="false">
  <ellipse class="fx-plat" data-p rx="${RX}" ry="${RY}" style="${SHOWN(0, 0.06)}"/>
  <path class="fx-ring loop-ring" data-p d="${RING}" style="${SHOWN(0, 0.08)}"/>
  ${ripple(ASK_FROM, lapAt(0.02), lapAt(0.24))}
  ${subject({ R, ticked: false, warm: WARMS, grows: GROWS })}
  <path class="loop-station" data-p d="${STATIONS.map(([x, y]) => `M${x - 5.5} ${y}a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0`).join("")}" style="${SHOWN(0.04, 0.1)}"/>
  <path class="loop-tail" data-p pathLength="1" d="${RING}" style="stroke-dasharray:0.111 0.889;stroke-dashoffset:calc(0.111 - ${LAP_RUN});opacity:calc(0.35 * ${c(START - 0.02, START + 0.04)} * (1 - ${c(PARK - 0.04, PARK)}))"/>
  <circle class="fx-mk loop-marker" data-p r="7.5" style="offset-path:path('${RING}');offset-rotate:0deg;offset-distance:calc(${LAP_RUN} * 100%);opacity:${c(0.06, 0.12)}"/>
</svg>`;

const SIDES = ["at-top", "at-right", "at-bottom", "at-left"];

export function loop({ label: name, middle, stations }) {
  return html`<figure class="fx loop-fig" data-stage data-duration="${LOOP_SECONDS}" role="img" aria-label="${name}">
  ${raw(figureSvg())}
  <span class="fx-lb is-live loop-middle" data-p aria-hidden="true" style="${place(LOOP_VIEW, 0, -4)};${label(0.14)}">${middle}</span>
  ${stations.map(
    (s, k) => html`<span class="fx-lb is-live loop-stop ${SIDES[k]}" data-p aria-hidden="true" style="${place(LOOP_VIEW, ...STATIONS[k])};${label(n(0.06 + 0.02 * k))}">${s}</span>`,
  )}
</figure>`;
}
