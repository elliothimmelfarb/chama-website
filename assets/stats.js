(() => {
  const root = document.querySelector("[data-stats]");
  if (!root) return;
  const DAY = 86400000;
  const KEYS = ["deploys", "prs", "sessions", "tokens"];
  const low = () => document.documentElement.dataset.motion === "low";
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const words = JSON.parse($("#stats-words").textContent);

  const fmt = (n, key) => {
    if (key === "tokens") {
      if (n >= 1e9) return `${(n / 1e9).toFixed(n >= 1e11 ? 0 : 1)}B`;
      if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
      if (n >= 1e3) return `${Math.round(n / 1e3)}K`;
    }
    return Math.round(n).toLocaleString("en-US");
  };
  const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const stamp = (iso) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
  const ago = (iso) => {
    const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
    if (m < 1) return "just now";
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
  };

  function valid(s) {
    if (s?.v !== 1 || !s.series || !s.totals?.d60 || !s.sources) return false;
    const n = (Date.parse(s.end) - Date.parse(s.start)) / DAY + 1;
    return KEYS.every((k) => Array.isArray(s.series[k]) && s.series[k].length === n);
  }

  function slice(s, range) {
    const n = s.series.deploys.length;
    let from = 0;
    if (range === "d60") from = Math.max(0, n - 60);
    if (range === "year") from = Math.max(0, (Date.parse(`${s.end.slice(0, 4)}-01-01`) - Date.parse(s.start)) / DAY);
    if (range === "all") {
      const firsts = KEYS.filter((k) => k !== "prs").map((k) => s.series[k].findIndex((v) => v > 0)).filter((i) => i >= 0);
      from = firsts.length ? Math.max(0, Math.min(...firsts) - 30) : 0;
    }
    const dates = [];
    for (let i = from; i < n; i++) dates.push(new Date(Date.parse(s.start) + i * DAY).toISOString().slice(0, 10));
    return { dates, series: Object.fromEntries(KEYS.map((k) => [k, s.series[k].slice(from)])) };
  }

  function count(el, to, key) {
    const from = Number(el.dataset.n || 0);
    el.dataset.n = to;
    if (low() || from === to) {
      el.textContent = fmt(to, key);
      return;
    }
    const t0 = performance.now();
    const ms = from === 0 ? 1400 : 700;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      el.textContent = fmt(from + (to - from) * (1 - (1 - p) ** 4), key);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  let snap = null;
  let range = "d60";
  let cur = null;
  const chart = $("[data-chart]");
  const readout = $("[data-readout]");

  function render() {
    for (const b of $$("[data-range]")) b.setAttribute("aria-pressed", String(b.dataset.range === range));
    cur = slice(snap, range);
    const t = snap.totals[range] ?? {};
    for (const k of KEYS) count($(`[data-metric="${k}"] [data-value]`), t[k] ?? 0, k);
    const extra = {
      deploys: range === "d60" && t.production != null ? `${fmt(t.production)} ${words.more.production}` : "",
      prs: t.merged != null ? `${fmt(t.merged)} ${words.more.merged}` : "",
      sessions: t.subagents != null ? `+ ${fmt(t.subagents)} ${words.more.subagents}` : "",
      tokens: "",
    };
    for (const k of KEYS) $(`[data-metric="${k}"] [data-extra]`).textContent = extra[k];
    $("[data-span]").textContent = `${day(cur.dates[0])} – ${day(cur.dates.at(-1))}`;
    window.StatsChart.draw(chart, cur, { animate: !low() });
    idle();
  }

  function idle() {
    readout.hidden = true;
    window.StatsChart.mark(chart, null);
  }

  function read(i) {
    readout.hidden = false;
    readout.replaceChildren();
    const d = document.createElement("b");
    d.textContent = day(cur.dates[i]);
    readout.append(d);
    for (const k of KEYS) {
      const span = document.createElement("span");
      const v = document.createElement("strong");
      v.textContent = fmt(cur.series[k][i], k);
      span.append(`${words.metrics[k].label} `, v);
      readout.append(span);
    }
    window.StatsChart.mark(chart, i);
  }

  const indexAt = (x) => {
    const box = window.StatsChart.plot(chart).getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (x - box.left) / box.width));
    return Math.min(cur.dates.length - 1, Math.round(f * (cur.dates.length - 1)));
  };
  const onLane = (e) => cur && e.target.closest?.("[data-lane]");
  chart.addEventListener("pointermove", (e) => onLane(e) ? read(indexAt(e.clientX)) : e.pointerType === "mouse" && cur && idle());
  chart.addEventListener("pointerdown", (e) => onLane(e) && read(indexAt(e.clientX)));
  chart.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && cur && idle());
  chart.addEventListener("keydown", (e) => {
    if (!cur || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const at = Number(chart.dataset.at ?? cur.dates.length - 1);
    const next = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: cur.dates.length - 1 }[e.key];
    const i = Math.min(cur.dates.length - 1, Math.max(0, next));
    chart.dataset.at = i;
    read(i);
  });
  chart.addEventListener("blur", idle);

  for (const b of $$("[data-range]"))
    b.addEventListener("click", () => {
      if (!snap || range === b.dataset.range) return;
      range = b.dataset.range;
      delete chart.dataset.at;
      render();
    });

  function sources() {
    const list = $("[data-sources]");
    list.replaceChildren();
    for (const s of Object.values(snap.sources)) {
      const li = document.createElement("li");
      li.dataset.source = "";
      const what = document.createElement("span");
      what.textContent = s.what;
      const when = document.createElement("time");
      if (s.asOf) when.dateTime = s.asOf;
      when.textContent = s.asOf ? `${words.asOf} ${stamp(s.asOf)}` : "";
      li.append(what, when);
      list.append(li);
    }
    const w = snap.wrapped;
    if (w) {
      const li = document.createElement("li");
      li.dataset.source = "";
      const what = document.createElement("span");
      what.textContent = `${w.what}: ${fmt(w.deployments)} deploys, ${day(w.from)} – ${day(w.to)}, ${w.percentile}`;
      const when = document.createElement("time");
      when.dateTime = w.asOf;
      when.textContent = `${words.asOf} ${day(w.asOf)}`;
      li.append(what, when);
      list.append(li);
    }
    $("[data-updated]").textContent = `${words.updated} ${ago(snap.generatedAt)}`;
  }

  function unavailable() {
    root.dataset.state = "unavailable";
    $("[data-unavailable]").hidden = false;
  }

  fetch("/api/stats", { headers: { accept: "application/json" } })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null)
    .then((s) => {
      if (!valid(s)) return unavailable();
      snap = s;
      root.dataset.state = "live";
      sources();
      render();
      setInterval(() => ($("[data-updated]").textContent = `${words.updated} ${ago(snap.generatedAt)}`), 30000);
    });
})();
