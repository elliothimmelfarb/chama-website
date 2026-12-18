window.StatsChart = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const W = 1000;
  const H = 100;

  const svgEl = (name, attrs = {}) => {
    const el = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };

  function shape(vals) {
    const max = Math.max(1, ...vals);
    const n = vals.length;
    const x = (i) => (n === 1 ? W / 2 : (i / (n - 1)) * W);
    const y = (v) => H - (v / max) * (H - 4);
    let line = "";
    vals.forEach((v, i) => (line += `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(v).toFixed(2)}`));
    return { line, area: `${line}L${W} ${H}L0 ${H}Z`, peak: vals.indexOf(Math.max(...vals)), x, y };
  }

  function draw(chart, cur, { animate }) {
    for (const lane of chart.querySelectorAll("[data-lane]")) {
      const key = lane.dataset.lane;
      const vals = cur.series[key];
      const s = shape(vals);
      const svg = lane.querySelector("svg");
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.replaceChildren(
        svgEl("path", { class: "st-area", d: s.area }),
        svgEl("path", { class: "st-line", d: s.line, pathLength: "1" }),
      );
      lane.dataset.points = vals.length;
      if (animate) {
        svg.lastChild.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1300, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
        svg.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 300, easing: "ease-out", fill: "backwards" });
      }
    }
  }

  function mark(chart, i) {
    chart.classList.toggle("is-reading", i !== null);
    for (const lane of chart.querySelectorAll("[data-lane]")) {
      const n = Number(lane.dataset.points || 1);
      const f = i === null ? 0 : n === 1 ? 0.5 : i / (n - 1);
      lane.style.setProperty("--at", f);
    }
  }

  const plot = (chart) => chart.querySelector("[data-lane] svg");

  return { draw, mark, plot };
})();
