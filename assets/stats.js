(() => {
  const root = document.querySelector("[data-stats]");
  if (!root) return;
  const DAY = 86400000;
  const NS = "http://www.w3.org/2000/svg";
  const W = JSON.parse(document.getElementById("stats-words").textContent);
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const low = () => document.documentElement.dataset.motion === "low";
  const ease = "cubic-bezier(0.23, 1, 0.32, 1)";

  const full = (n) => Math.round(n).toLocaleString("en-US");
  const short = (n) => {
    const a = Math.abs(n);
    if (a >= 1e9) return `${(n / 1e9).toFixed(a >= 1e11 ? 0 : 1)}B`;
    if (a >= 1e6) return `${(n / 1e6).toFixed(a >= 1e8 ? 0 : 1)}M`;
    if (a >= 1e4) return `${Math.round(n / 1e3)}K`;
    return full(n);
  };
  const pct = (x) => `${x >= 10 ? Math.round(x) : x.toFixed(1)}%`;
  const lasted = (m) => (m < 60 ? `${Math.round(m)}m` : m < 600 ? `${Math.floor(m / 60)}h ${Math.round(m % 60)}m` : `${Math.round(m / 60)}h`);
  const average = (minutes, n) => (n ? Math.round(minutes / n) : 0);
  const dayName = (iso, year = true) =>
    new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });
  const stamp = (iso) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
  const ago = (iso) => {
    const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
    if (m < 1) return "just now";
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
  };
  const el = (tag, attrs = {}, text) => {
    const e = tag.startsWith("svg:") ? document.createElementNS(NS, tag.slice(4)) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text != null) e.textContent = text;
    return e;
  };
  const svg = (name, attrs) => el(`svg:${name}`, attrs);

  const tip = $("[data-tip]");
  const showTip = (x, y, lines) => {
    tip.replaceChildren(...lines.map((l, i) => (i ? el("div", {}, l) : el("b", {}, l))));
    tip.classList.add("on");
    const r = tip.getBoundingClientRect();
    const left = Math.min(window.innerWidth - r.width - 8, Math.max(8, x - r.width / 2));
    const top = y - r.height - 14 < 8 ? y + 18 : y - r.height - 14;
    tip.style.transform = `translate(${left}px, ${top}px)`;
  };
  const hideTip = () => tip.classList.remove("on");
  const hoverable = (node, lines) => {
    const show = (e) => showTip(e.clientX, e.clientY, lines());
    node.addEventListener("pointerenter", show);
    node.addEventListener("pointermove", show);
    node.addEventListener("pointerdown", show);
    node.addEventListener("pointerleave", hideTip);
  };

  function count(node, to, fmt = full) {
    const from = Number(node.dataset.n || 0);
    node.dataset.n = to;
    if (low() || from === to) {
      node.textContent = fmt(to);
      return;
    }
    const t0 = performance.now();
    const ms = from === 0 ? 1400 : 600;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      node.textContent = fmt(from + (to - from) * (1 - (1 - p) ** 4));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          io.unobserve(e.target);
          e.target.dispatchEvent(new Event("cc:show"));
        }
    },
    { threshold: 0.2 },
  );
  const onShow = (node, fn) => {
    if (low()) return fn(false);
    node.addEventListener("cc:show", () => fn(true), { once: true });
    io.observe(node);
  };
  const grow = (nodes, prop = "scaleX", spread = 40) =>
    nodes.forEach((n, i) => n.animate([{ transform: `${prop}(0)` }, { transform: `${prop}(1)` }], { duration: 900, delay: i * spread, easing: ease, fill: "backwards" }));
  const draw1 = (path, ms = 1400) => path?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, easing: ease, fill: "backwards" });

  let S;
  const dates = [];
  const width = (node) => Math.max(200, Math.round(node.clientWidth));
  const cssVar = (name) => getComputedStyle(root).getPropertyValue(name).trim() || "currentColor";

  const averages = () => S.daily.runMinutes.map((m, i) => average(m, S.daily.timed[i]));

  function header() {
    $("[data-updated]").textContent = `· ${W.updated} ${ago(S.generatedAt)}`;
    $("[data-today-date]").textContent = dayName(S.end);
    for (const li of $$("[data-today]")) {
      const k = li.dataset.today;
      k === "average" ? count($("[data-value]", li), averages().at(-1), lasted) : count($("[data-value]", li), S.daily[k].at(-1));
    }
    $("[data-span]").textContent = `${dayName(S.start)} to ${dayName(S.end)}`;
  }

  function spark(node, vals, color, label) {
    const w = width(node);
    const h = 44;
    node.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const max = Math.max(1, ...vals);
    const x = (i) => (i / Math.max(1, vals.length - 1)) * w;
    const y = (v) => h - 2 - (v / max) * (h - 8);
    const d = vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
    const area = svg("path", { d: `${d}L${w} ${h}L0 ${h}Z`, fill: color, "fill-opacity": "0.14" });
    const line = svg("path", { d, fill: "none", stroke: color, "stroke-width": "1.75", "stroke-linejoin": "round", pathLength: "1", "stroke-dasharray": "1" });
    const dot = svg("circle", { r: "3.5", fill: color, cx: x(vals.length - 1), cy: y(vals.at(-1)) });
    const hit = svg("rect", { x: 0, y: -10, width: w, height: h + 10, fill: "transparent" });
    node.replaceChildren(area, line, dot, hit);
    const rest = () => {
      dot.setAttribute("cx", x(vals.length - 1));
      dot.setAttribute("cy", y(vals.at(-1)));
    };
    hit.addEventListener("pointermove", (e) => {
      const r = node.getBoundingClientRect();
      const i = Math.max(0, Math.min(vals.length - 1, Math.round(((e.clientX - r.left) / r.width) * (vals.length - 1))));
      dot.setAttribute("cx", x(i));
      dot.setAttribute("cy", y(vals[i]));
      showTip(e.clientX, r.top, [dayName(dates[i]), `${full(vals[i])} ${label}`]);
    });
    hit.addEventListener("pointerleave", () => {
      hideTip();
      rest();
    });
    return line;
  }

  const TILE = {
    prsMerged: { color: "--c1", series: "merged", unit: "merged", fmt: full, sub: (t) => `${full(t.prsOpened)} opened, in ${t.prRepos} repos` },
    deploys: { color: "--c4", series: "deploys", unit: "deploys", fmt: full, sub: (t) => `in ${t.vercelProjects} projects, plus ${full(t.previews)} test builds` },
    perPrompt: { color: "--c2", series: "perPrompt", unit: "tool calls per prompt", fmt: full, sub: (t) => `average, with a median of ${full(t.promptMedian)}` },
    codeLines: { color: "--c3", series: "code", unit: "lines of code", fmt: short, sub: (t) => `+${short(t.codeAdded)} added, −${short(t.codeDeleted)} removed` },
    testsWritten: { color: "--c5", series: "testRuns", unit: "test runs", fmt: full, sub: (t) => `${full(t.testFilesAdded)} new test files` },
    sessions: { color: "--accent", series: "sessions", unit: "agent sessions", fmt: full, sub: (t) => `${full(t.cloudSessions)} cloud, ${full(t.localSessions)} local` },
  };

  const perPrompt = (actions, prompts) => (prompts ? Math.round(actions / prompts) : 0);
  const seriesOf = (k) => (k === "perPrompt" ? S.daily.prompts.map((n, i) => perPrompt(S.daily.promptActions[i], n)) : S.daily[k]);

  function drawSparks(animate) {
    for (const tile of $$("[data-metric]")) {
      const c = TILE[tile.dataset.metric];
      const line = spark($("[data-spark]", tile), seriesOf(c.series), cssVar(c.color), c.unit);
      if (animate) draw1(line, 1300);
    }
  }

  function tiles() {
    for (const tile of $$("[data-metric]")) {
      const k = tile.dataset.metric;
      const c = TILE[k];
      tile.style.setProperty("--tc", `var(${c.color})`);
      $("[data-extra]", tile).textContent = c.sub(S.totals);
      onShow(tile, () => count($("[data-value]", tile), k === "perPrompt" ? perPrompt(S.totals.promptActions, S.totals.prompts) : S.totals[k], c.fmt));
    }
    drawSparks(false);
    onShow($(".cc-tiles"), (anim) => anim && drawSparks(true));
  }

  const SERIES = { sessions: { color: "--c2", kind: "bar" }, merged: { color: "--c1", kind: "line" }, deploys: { color: "--c4", kind: "area" } };
  const daily = { range: 60, on: new Set(Object.keys(SERIES)), at: null };

  function drawDaily(animate) {
    const plot = $('[data-chart="daily"]');
    const node = $("svg", plot);
    const n = Math.min(daily.range, dates.length);
    const from = dates.length - n;
    const w = width(plot);
    const h = w < 520 ? 210 : 270;
    const pad = { l: 34, r: 6, t: 8, b: 22 };
    const iw = w - pad.l - pad.r;
    const ih = h - pad.t - pad.b;
    node.setAttribute("viewBox", `0 0 ${w} ${h}`);
    node.setAttribute("width", w);
    node.setAttribute("height", h);
    const on = [...daily.on];
    const vals = (k) => S.daily[k].slice(from);
    const rawMax = Math.max(1, ...on.flatMap((k) => vals(k)));
    const mag = 10 ** Math.floor(Math.log10(rawMax));
    const step = rawMax / mag > 5 ? 2 * mag : rawMax / mag > 2 ? mag : mag / 2;
    const max = Math.ceil(rawMax / step) * step;
    const x = (i) => pad.l + (i + 0.5) * (iw / n);
    const y = (v) => pad.t + ih - (v / max) * ih;
    const kids = [];
    for (let v = 0; v <= max + 1e-9; v += step) {
      kids.push(svg("line", { x1: pad.l, x2: w - pad.r, y1: y(v), y2: y(v), stroke: "var(--line)" }));
      const t = svg("text", { x: pad.l - 6, y: y(v) + 4, "text-anchor": "end" });
      t.textContent = short(v);
      kids.push(t);
    }
    const color = (k) => `var(${SERIES[k].color})`;
    const bars = [];
    if (daily.on.has("sessions")) {
      const bw = Math.max(2, (iw / n) * 0.62);
      vals("sessions").forEach((v, i) => {
        const b = svg("rect", { x: x(i) - bw / 2, y: y(v), width: bw, height: Math.max(0, y(0) - y(v)), rx: Math.min(3, bw / 2), fill: color("sessions"), "fill-opacity": "0.8", style: `transform-origin: 0 ${y(0)}px` });
        bars.push(b);
        kids.push(b);
      });
    }
    const pathOf = (vs) => vs.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
    let area;
    if (daily.on.has("deploys")) {
      const d = pathOf(vals("deploys"));
      area = svg("g", {});
      area.append(svg("path", { d: `${d}L${x(n - 1)} ${y(0)}L${x(0)} ${y(0)}Z`, fill: color("deploys"), "fill-opacity": "0.2" }), svg("path", { d, fill: "none", stroke: color("deploys"), "stroke-width": "1.5" }));
      kids.push(area);
    }
    let line;
    if (daily.on.has("merged")) {
      line = svg("path", { d: pathOf(vals("merged")), fill: "none", stroke: color("merged"), "stroke-width": "2.5", "stroke-linejoin": "round", pathLength: "1", "stroke-dasharray": "1" });
      kids.push(line);
    }
    for (const i of [...new Set([0, Math.floor((n - 1) / 2), n - 1])]) {
      const t = svg("text", { x: x(i), y: h - 4, "text-anchor": i === 0 ? "start" : i === n - 1 ? "end" : "middle" });
      t.textContent = i === n - 1 ? "Today" : dayName(dates[from + i], false);
      kids.push(t);
    }
    const hair = svg("line", { y1: pad.t, y2: pad.t + ih, stroke: "var(--fg)", "stroke-opacity": "0" });
    const dots = on.filter((k) => SERIES[k].kind !== "bar").map((k) => svg("circle", { r: "4.5", fill: color(k), stroke: "var(--panel)", "stroke-width": "2", opacity: "0", "data-k": k }));
    kids.push(hair, ...dots);
    node.replaceChildren(...kids);

    const out = $("[data-readout]");
    const line1 = (title, parts) => {
      out.replaceChildren(el("b", {}, title));
      for (const [v, label] of parts) {
        const s = el("span");
        s.append(el("strong", {}, full(v)), ` ${label}`);
        out.append(s);
      }
    };
    const read = (i) => {
      daily.at = i;
      const at = from + i;
      hair.setAttribute("x1", x(i));
      hair.setAttribute("x2", x(i));
      hair.setAttribute("stroke-opacity", "0.5");
      for (const d of dots) {
        d.setAttribute("cx", x(i));
        d.setAttribute("cy", y(S.daily[d.dataset.k][at]));
        d.setAttribute("opacity", "1");
      }
      line1(dayName(dates[at]), [
        [S.daily.merged[at], "pull requests merged"],
        [S.daily.deploys[at], "deploys"],
        [S.daily.actions[at], "tool calls"],
        [S.daily.sessions[at], "agent sessions"],
        [S.daily.code[at], "lines of code"],
      ]);
    };
    const idle = () => {
      daily.at = null;
      hair.setAttribute("stroke-opacity", "0");
      for (const d of dots) d.setAttribute("opacity", "0");
      const sum = (k) => S.daily[k].slice(from).reduce((a, b) => a + b, 0);
      line1(`Last ${n} days`, [
        [sum("merged"), "pull requests merged"],
        [sum("deploys"), "deploys"],
        [sum("actions"), "tool calls"],
        [sum("sessions"), "agent sessions"],
      ]);
    };
    plot.onpointermove = plot.onpointerdown = (e) => {
      const r = node.getBoundingClientRect();
      read(Math.max(0, Math.min(n - 1, Math.floor((((e.clientX - r.left) / r.width) * w - pad.l) / (iw / n)))));
    };
    plot.onpointerleave = (e) => e.pointerType === "mouse" && idle();
    plot.onkeydown = (e) => {
      const keys = { ArrowLeft: -1, ArrowRight: 1 };
      if (!(e.key in keys) && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      const cur = daily.at ?? n - 1;
      read(e.key === "Home" ? 0 : e.key === "End" ? n - 1 : Math.max(0, Math.min(n - 1, cur + keys[e.key])));
    };
    plot.onblur = idle;
    daily.at != null && daily.at < n ? read(daily.at) : idle();
    if (animate) {
      grow(bars, "scaleY", 600 / n);
      draw1(line);
      area?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 300, easing: "ease-out", fill: "backwards" });
    }
  }

  function dailyPanel() {
    for (const b of $$("[data-range]"))
      b.addEventListener("click", () => {
        daily.range = Number(b.dataset.range.slice(1));
        daily.at = null;
        for (const o of $$("[data-range]")) o.setAttribute("aria-pressed", String(o === b));
        drawDaily(!low());
      });
    for (const b of $$("[data-series]"))
      b.addEventListener("click", () => {
        const k = b.dataset.series;
        if (daily.on.has(k) && daily.on.size === 1) return;
        daily.on.has(k) ? daily.on.delete(k) : daily.on.add(k);
        b.setAttribute("aria-pressed", String(daily.on.has(k)));
        drawDaily(false);
      });
    drawDaily(false);
    onShow($('[data-panel="daily"]'), (anim) => anim && drawDaily(true));
  }

  function dayBars(mini, vals, say, animate, h = 56) {
    const w = width(mini.parentElement);
    mini.setAttribute("viewBox", `0 0 ${w} ${h}`);
    mini.setAttribute("width", w);
    mini.setAttribute("height", h);
    const max = Math.max(1, ...vals);
    const bw = w / vals.length;
    const bars = vals.map((v, i) => {
      const bh = Math.max(1, (v / max) * h);
      const b = svg("rect", { x: i * bw + bw * 0.15, width: Math.max(1, bw * 0.7), y: h - bh, height: bh, rx: 1.5, fill: v === max ? "var(--accent)" : "var(--c0)", style: `transform-origin: 0 ${h}px` });
      hoverable(b, () => [dayName(dates[i]), say(v)]);
      return b;
    });
    mini.replaceChildren(...bars);
    if (animate) grow(bars, "scaleY", 12);
  }

  const drawParallel = (animate) => dayBars($('[data-chart="parallel"]'), S.daily.parallel, (v) => `${v} agents at once, at most`, animate);
  const drawRuns = (animate) => dayBars($('[data-chart="runs"]'), averages(), (v) => `${lasted(v)} on average`, animate, 150);

  function drawCloud(animate) {
    const box = $('[data-chart="cloud"]');
    const w = width(box);
    const h = 170;
    const foot = 20;
    const base = h - foot;
    const node = svg("svg", { viewBox: `0 0 ${w} ${h}`, width: w, height: h, "aria-hidden": "true", focusable: "false" });
    const max = Math.max(1, ...S.daily.sessions);
    const step = w / dates.length;
    const bw = Math.max(2, step * 0.7);
    const bars = [];
    dates.forEach((d, i) => {
      const x = i * step + (step - bw) / 2;
      const day = svg("g", { style: `transform-origin: 0 ${base}px` });
      let y = base;
      for (const [k, fill] of [["cloud", "var(--c1)"], ["local", "var(--c0)"]]) {
        const bh = (S.daily[k][i] / max) * (base - 4);
        if (!bh) continue;
        y -= bh;
        day.append(svg("rect", { x, y, width: bw, height: bh, fill, "data-k": k }));
      }
      const hit = svg("rect", { x: i * step, y: 0, width: step, height: base, fill: "transparent" });
      hoverable(hit, () => [dayName(d), `${full(S.daily.cloud[i])} ${W.cloud.total}, ${full(S.daily.local[i])} ${W.cloud.beside}`]);
      bars.push(day);
      node.append(day, hit);
    });
    for (const [i, anchor] of [[0, "start"], [dates.length - 1, "end"]]) {
      const t = svg("text", { x: i ? w : 0, y: h - 4, "text-anchor": anchor });
      t.textContent = i ? "Today" : dayName(dates[i], false);
      node.append(t);
    }
    box.replaceChildren(node);
    if (animate) grow(bars, "scaleY", 10);
  }

  function runTimes() {
    const { cloud, local } = S.runs;
    const v = { averageCloud: average(cloud.minutes, cloud.timed), averageLocal: average(local.minutes, local.timed), longestCloud: cloud.longest, longestLocal: local.longest };
    const on = { longestCloud: cloud.longestOn, longestLocal: local.longestOn };
    for (const d of $$("[data-run]")) {
      const k = d.dataset.run;
      if (on[k]) $("span", d).textContent = `${W.runs[k]}, ${dayName(on[k], false)}`;
      onShow(d, () => count($("[data-value]", d), v[k], lasted));
    }
    onShow($('[data-panel="runs"]'), drawRuns);
  }

  function gauge() {
    const node = $("[data-gauge]");
    const peak = S.peak.agents;
    const top = Math.max(10, Math.ceil((peak * 1.15) / 10) * 10);
    const cx = 120;
    const cy = 124;
    const r = 100;
    const pt = (f, rr = r) => [cx - rr * Math.cos(Math.PI * f), cy - rr * Math.sin(Math.PI * f)];
    const arc = (f) => {
      const [x, y] = pt(f);
      return `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`;
    };
    const kids = [svg("path", { d: arc(1), fill: "none", stroke: "var(--track)", "stroke-width": "16", "stroke-linecap": "round" })];
    const val = svg("path", { d: arc(peak / top), fill: "none", stroke: "var(--accent)", "stroke-width": "16", "stroke-linecap": "round", pathLength: "1", "stroke-dasharray": "1" });
    kids.push(val);
    for (let i = 0; i <= 5; i++) {
      const v = (top / 5) * i;
      const [x1, y1] = pt(i / 5, r - 14);
      const [x2, y2] = pt(i / 5, r - 20);
      kids.push(svg("line", { x1, y1, x2, y2, stroke: "var(--fg-2)", "stroke-width": "1.5" }));
      const [tx, ty] = pt(i / 5, r - 32);
      const t = svg("text", { x: tx, y: ty + 4, "text-anchor": "middle" });
      t.textContent = v;
      kids.push(t);
    }
    node.replaceChildren(...kids);
    $("[data-peak-note]").textContent = `${S.peak.sessions} sessions and their subagents, ${dayName(S.peak.agentsAt.slice(0, 10))}`;
    onShow($('[data-panel="gauge"]'), (anim) => {
      count($("[data-peak]"), peak);
      if (anim) draw1(val, 1600);
      drawParallel(anim);
    });
  }

  function hours(animate) {
    const box = $('[data-chart="hours"]');
    const w = width(box);
    const lab = 34;
    const cell = (w - lab) / 24;
    const rh = Math.max(cell, 20);
    const h = 7 * rh + 22;
    const node = svg("svg", { viewBox: `0 0 ${w} ${h}`, width: w, height: h });
    const max = Math.max(1, ...S.hours.flat());
    const dots = [];
    S.hours.forEach((row, d) => {
      const t = svg("text", { x: 0, y: d * rh + rh / 2 + 4 });
      t.textContent = W.hours.days[d];
      node.append(t);
      row.forEach((v, hr) => {
        const rr = v ? Math.max(1.5, Math.sqrt(v / max) * Math.min(cell, rh) * 0.5) : 1;
        const c = svg("circle", { cx: lab + hr * cell + cell / 2, cy: d * rh + rh / 2, r: rr.toFixed(2), fill: v ? "var(--accent)" : "var(--c0)", "fill-opacity": v ? (0.3 + 0.7 * (v / max)).toFixed(2) : "0.6" });
        hoverable(c, () => [`${W.hours.days[d]} ${String(hr).padStart(2, "0")}:00`, `${full(v)} agent messages`]);
        dots.push(c);
        node.append(c);
      });
    });
    for (let hr = 0; hr < 24; hr += 3) {
      const t = svg("text", { x: lab + hr * cell + cell / 2, y: h - 4, "text-anchor": "middle" });
      t.textContent = `${String(hr).padStart(2, "0")}h`;
      node.append(t);
    }
    box.replaceChildren(node);
    if (animate) dots.forEach((c, i) => c.animate([{ r: 0 }, { r: c.getAttribute("r") }], { duration: 700, delay: (i % 24) * 18 + Math.floor(i / 24) * 30, easing: ease, fill: "backwards" }));
  }

  function bars(list, items, value, colors, fmtv = short) {
    const max = Math.max(1, ...items.map(value));
    const fills = [];
    list.replaceChildren(
      ...items.map((it, i) => {
        const li = el("li");
        const tr = el("span", { class: "tr" });
        const fl = el("span", { class: "fl", style: `width:${(value(it) / max) * 100}%;--bc:var(${colors[i % colors.length]})` });
        fills.push(fl);
        tr.append(fl);
        li.append(el("span", {}, it.label), tr, el("b", {}, fmtv(value(it))));
        hoverable(li, () => [it.label, `${full(value(it))} in 60 days`]);
        return li;
      }),
    );
    return fills;
  }

  function actions() {
    const fills = bars($('[data-list="actions"]'), S.actions, (a) => a.count, ["--c1"]);
    $("[data-actions-foot]").replaceChildren(el("b", {}, short(S.totals.actions)), ` ${W.actions.total} `, el("b", {}, String(perPrompt(S.totals.promptActions, S.totals.prompts))), ` ${W.actions.per}`);
    onShow($('[data-panel="actions"]'), (anim) => anim && grow(fills, "scaleX", 70));
  }

  function tests() {
    const t = S.totals;
    const f = t.ciPassed / Math.max(1, t.ciRuns);
    const node = $("[data-ring]");
    const r = 50;
    const c = 2 * Math.PI * r;
    const v = svg("circle", { cx: 60, cy: 60, r, fill: "none", stroke: "var(--c4)", "stroke-width": "12", "stroke-linecap": "round", "stroke-dasharray": `${c * f} ${c}`, transform: "rotate(-90 60 60)" });
    const label = svg("text", { x: 60, y: 67, "text-anchor": "middle", style: "font-size:21px;font-weight:600;fill:var(--fg)" });
    label.textContent = pct(f * 100);
    node.replaceChildren(svg("circle", { cx: 60, cy: 60, r, fill: "none", stroke: "var(--track)", "stroke-width": "12" }), v, label);
    const one = (n, text) => {
      const d = el("div");
      d.append(el("b", {}, n), el("span", {}, text));
      return d;
    };
    $("[data-ci]").replaceChildren(one(`${full(t.ciPassed)}/${full(t.ciRuns)}`, `${W.tests.ci}, ${t.ciRepos} repos`));
    $("[data-tests]").replaceChildren(one(full(t.testsNow), W.tests.now), one(full(t.testsWritten), W.tests.written), one(full(t.testFilesAdded), W.tests.files), one(full(t.testRuns), W.tests.runs));
    onShow($('[data-panel="tests"]'), (anim) => anim && v.animate([{ strokeDasharray: `0 ${c}` }, { strokeDasharray: `${c * f} ${c}` }], { duration: 1400, easing: ease }));
  }

  const PALETTE = ["--c1", "--c2", "--c3", "--c4", "--c5"];
  const colorFor = (label, i) => (label === "Other" ? "--c0" : PALETTE[i % PALETTE.length]);
  const nameOf = (it) => it.label ?? it.kind;

  function key(list, items, value, total) {
    list.replaceChildren(
      ...items.map((it, i) => {
        const li = el("li", { style: `--kc:var(${it.color ?? colorFor(nameOf(it), i)})` });
        li.append(el("i"), el("span", {}, nameOf(it)), el("b", {}, pct((value(it) / total) * 100)));
        hoverable(li, () => [nameOf(it), full(value(it))]);
        return li;
      }),
    );
  }

  function split(node, items, value, total, tipLine) {
    const segs = items.map((it, i) => {
      const s = el("i", { style: `flex:${value(it) / total};--kc:var(${it.color ?? colorFor(nameOf(it), i)})` });
      hoverable(s, () => [nameOf(it), tipLine(it)]);
      return s;
    });
    node.replaceChildren(...segs);
    return segs;
  }

  function languages() {
    const items = S.languages.filter((l) => l.lines > 0);
    const total = items.reduce((a, l) => a + l.lines, 0) || 1;
    const node = $("[data-donut]");
    const r = 46;
    const c = 2 * Math.PI * r;
    let off = 0;
    const segs = items.map((l, i) => {
      const len = (l.lines / total) * c;
      const s = svg("circle", { cx: 60, cy: 60, r, fill: "none", stroke: `var(${colorFor(l.label, i)})`, "stroke-width": "18", "stroke-dasharray": `${Math.max(0.5, len - 2)} ${c}`, "stroke-dashoffset": -off, transform: "rotate(-90 60 60)" });
      off += len;
      hoverable(s, () => [l.label, `${short(l.lines)} lines, ${pct((l.lines / total) * 100)}`]);
      return s;
    });
    const t = svg("text", { x: 60, y: 60, "text-anchor": "middle", style: "font-size:18px;font-weight:600;fill:var(--fg)" });
    t.textContent = pct((items[0].lines / total) * 100);
    const t2 = svg("text", { x: 60, y: 76, "text-anchor": "middle" });
    t2.textContent = items[0].label;
    node.replaceChildren(...segs, t, t2);
    key($('[data-list="languages"]'), items, (l) => l.lines, total);
    const lines = $("[data-lines]");
    const a = el("span");
    a.append(el("b", {}, `+${short(S.totals.codeAdded)}`), ` ${W.languages.added}`);
    const d = el("span");
    d.append(el("b", {}, `−${short(S.totals.codeDeleted)}`), ` ${W.languages.deleted}`);
    lines.replaceChildren(a, d);
    onShow($('[data-panel="languages"]'), (anim) => anim && segs.forEach((s, i) => s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: i * 120, fill: "backwards" })));
  }

  function models() {
    const total = S.models.reduce((a, m) => a + m.count, 0) || 1;
    const a = split($('[data-split="models"]'), S.models, (m) => m.count, total, (m) => `${pct((m.count / total) * 100)} of replies`);
    key($('[data-list="models"]'), S.models, (m) => m.count, total);
    const t = S.totals;
    const cache = Math.round((t.tokens * t.cachePct) / 100);
    const b = split($('[data-split="tokens"]'), [{ label: W.models.cached, n: cache, color: "--c3" }, { label: W.models.fresh, n: t.tokens - cache, color: "--c2" }], (x) => x.n, t.tokens || 1, (x) => `${short(x.n)} tokens`);
    $("[data-tokens]").replaceChildren(el("b", {}, short(t.tokens)), ` ${W.models.tokens}, ${pct(t.cachePct)} ${W.models.cache}`);
    onShow($('[data-panel="models"]'), (anim) => anim && grow([...a, ...b], "scaleX", 90));
  }

  function squarify(items, x, y, w, h) {
    const total = items.reduce((a, it) => a + it.v, 0) || 1;
    const out = [];
    let rest = items.map((it) => ({ ...it, a: (it.v * w * h) / total }));
    while (rest.length) {
      const side = Math.min(w, h);
      const worst = (r) => {
        const s = r.reduce((a, it) => a + it.a, 0);
        return Math.max(...r.map((it) => Math.max((side * side * it.a) / (s * s), (s * s) / (side * side * it.a))));
      };
      const row = [rest[0]];
      let i = 1;
      while (i < rest.length && worst([...row, rest[i]]) <= worst(row)) row.push(rest[i++]);
      const s = row.reduce((a, it) => a + it.a, 0);
      const thick = s / side;
      let off = 0;
      for (const it of row) {
        const len = it.a / thick;
        out.push(w >= h ? { ...it, x, y: y + off, w: thick, h: len } : { ...it, x: x + off, y, w: len, h: thick });
        off += len;
      }
      if (w >= h) {
        x += thick;
        w -= thick;
      } else {
        y += thick;
        h -= thick;
      }
      rest = rest.slice(i);
    }
    return out;
  }

  const KIND_COLOR = { product: "--c1", client: "--c4", open: "--c2", prototype: "--c5", internal: "--c3", other: "--c0" };

  function projects(animate) {
    const box = $('[data-chart="projects"]');
    const w = width(box);
    const h = box.clientHeight || 300;
    const items = S.projects.filter((p) => p.merged > 0).map((p) => ({ ...p, v: p.merged }));
    const cells = squarify(items, 0, 0, w, h);
    const tiles = cells.map((c) => {
      const d = el("div", { style: `left:${c.x + 1.5}px;top:${c.y + 1.5}px;width:${Math.max(0, c.w - 3)}px;height:${Math.max(0, c.h - 3)}px;--mc:var(${KIND_COLOR[c.kind] ?? "--c0"})`, "data-kind": c.kind });
      if (c.w > 70 && c.h > 36) d.append(el("b", {}, c.name), el("span", {}, `${full(c.merged)} merged`));
      hoverable(d, () => [c.name, `${full(c.merged)} merged`, `${full(c.tests)} tests`, c.ciRuns ? `${c.ciPassed} of ${c.ciRuns} CI runs passed` : "No CI runs"]);
      return d;
    });
    const kinds = [...new Set(items.map((p) => p.kind))].sort((a, b) => Object.keys(KIND_COLOR).indexOf(a) - Object.keys(KIND_COLOR).indexOf(b));
    $('[data-list="kinds"]').replaceChildren(...kinds.map((k) => {
      const li = el("li", { style: `--kc:var(${KIND_COLOR[k] ?? "--c0"})` });
      li.append(el("i"), el("span", {}, W.projects.kinds[k] ?? k), el("b", {}, full(items.filter((p) => p.kind === k).reduce((n, p) => n + p.merged, 0))));
      return li;
    }));
    box.replaceChildren(...tiles);
    if (animate) tiles.forEach((t, i) => t.animate([{ opacity: 0, transform: "scale(0.9)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: i * 22, easing: ease, fill: "backwards" }));
  }

  function cloud() {
    for (const d of $$("[data-total]")) onShow(d, () => count($("[data-value]", d), S.totals[`${d.dataset.total}Sessions`]));
    const total = S.routines.reduce((a, r) => a + r.runs, 0) || 1;
    const segs = split($('[data-split="routines"]'), S.routines, (r) => r.runs, total, (r) => `${full(r.runs)} ${W.cloud.total}`);
    key($('[data-list="routines"]'), S.routines, (r) => r.runs, total);
    drawCloud(false);
    onShow($('[data-panel="cloud"]'), (anim) => {
      if (!anim) return;
      drawCloud(true);
      grow(segs, "scaleX", 90);
    });
  }

  function calendar(animate) {
    const box = $('[data-chart="calendar"]');
    const counts = S.calendar.counts;
    const start = Date.parse(`${S.calendar.start}T00:00:00Z`);
    const firstDow = (new Date(start).getUTCDay() + 6) % 7;
    const weeks = Math.ceil((counts.length + firstDow) / 7);
    const w = width(box);
    const gap = 3;
    const size = Math.max(6, Math.min(26, (w - 30) / weeks - gap));
    const node = svg("svg", { width: Math.min(w, 30 + weeks * (size + gap)), height: 7 * (size + gap) + 18 });
    const max = Math.max(1, ...counts);
    const cells = [];
    let lastMonth = "";
    counts.forEach((v, i) => {
      const t = start + i * DAY;
      const pos = i + firstDow;
      const col = Math.floor(pos / 7);
      const row = pos % 7;
      const iso = new Date(t).toISOString().slice(0, 10);
      const month = new Date(t).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
      if (month !== lastMonth && (row === 0 || i === 0)) {
        lastMonth = month;
        const lbl = svg("text", { x: 30 + col * (size + gap), y: 10 });
        lbl.textContent = month;
        node.append(lbl);
      }
      const c = svg("rect", { x: 30 + col * (size + gap), y: 16 + row * (size + gap), width: size, height: size, rx: 2.5, fill: v ? "var(--accent)" : "var(--track)", "fill-opacity": v ? (0.25 + 0.75 * Math.sqrt(v / max)).toFixed(2) : "1" });
      hoverable(c, () => [dayName(iso), `${full(v)} contributions`]);
      cells.push(c);
      node.append(c);
    });
    for (const [row, label] of [[0, "Mon"], [2, "Wed"], [4, "Fri"]]) {
      const t = svg("text", { x: 0, y: 16 + row * (size + gap) + size - 1 });
      t.textContent = label;
      node.append(t);
    }
    box.replaceChildren(node);
    if (animate) cells.forEach((c, i) => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: Math.floor(i / 7) * 22, fill: "backwards" }));
  }

  function wrapped() {
    $('[data-wrapped="deployments"]').textContent = full(S.wrapped.deployments);
    $('[data-wrapped="streak"]').textContent = full(S.wrapped.longestStreakDays);
  }

  function allTime() {
    const a = S.allTime;
    $("[data-since]").textContent = a.since ? `${W.allTime.since} ${dayName(a.since)}` : "";
    const v = { sessions: a.sessions, subagents: a.subagents, prs: a.prsOpened, tokens: a.tokens, testRuns: a.testRuns, projects: a.projects };
    for (const d of $$("[data-all]")) onShow(d, () => count($("[data-value]", d), v[d.dataset.all], d.dataset.all === "tokens" ? short : full));
  }

  function sources() {
    $("[data-sources]").replaceChildren(
      ...Object.entries(S.sources).map(([key, s]) => {
        const li = el("li", { "data-source": "" });
        li.append(el("span", {}, W.sources[key] ?? s.what), el("time", s.asOf ? { datetime: s.asOf } : {}, s.asOf ? `${W.asOf} ${stamp(s.asOf)}` : ""));
        return li;
      }),
    );
  }

  function valid(s) {
    if (s?.v !== 2 || !s.daily || !s.totals || !s.runs || !s.peak || !Array.isArray(s.hours)) return false;
    const n = Math.round((Date.parse(s.end) - Date.parse(s.start)) / DAY) + 1;
    return n > 0 && ["actions", "prompts", "promptActions", "merged", "deploys", "agents", "sessions", "cloud", "local", "runMinutes", "timed", "code", "parallel", "testRuns"].every((k) => Array.isArray(s.daily[k]) && s.daily[k].length === n);
  }

  function draw() {
    header();
    tiles();
    dailyPanel();
    gauge();
    hours(false);
    onShow($('[data-panel="hours"]'), (anim) => anim && hours(true));
    actions();
    tests();
    languages();
    models();
    projects(false);
    onShow($('[data-panel="projects"]'), (anim) => anim && projects(true));
    cloud();
    runTimes();
    calendar(false);
    onShow($('[data-panel="calendar"]'), (anim) => anim && calendar(true));
    wrapped();
    allTime();
    sources();
    let lastW = root.clientWidth;
    new ResizeObserver(() => {
      if (Math.abs(root.clientWidth - lastW) < 8) return;
      lastW = root.clientWidth;
      drawDaily(false);
      drawSparks(false);
      drawParallel(false);
      drawRuns(false);
      drawCloud(false);
      hours(false);
      projects(false);
      calendar(false);
    }).observe(root);
    setInterval(() => ($("[data-updated]").textContent = `· ${W.updated} ${ago(S.generatedAt)}`), 30000);
  }

  fetch("/api/stats", { headers: { accept: "application/json" } })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null)
    .then((s) => {
      if (!valid(s)) {
        root.dataset.state = "unavailable";
        $("[data-unavailable]").hidden = false;
        return;
      }
      S = s;
      for (let t = Date.parse(`${s.start}T00:00:00Z`); t <= Date.parse(`${s.end}T00:00:00Z`); t += DAY) dates.push(new Date(t).toISOString().slice(0, 10));
      root.dataset.state = "live";
      draw();
    });
})();
