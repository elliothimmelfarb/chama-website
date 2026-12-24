// The site's one list of public pages and the facts every page shares.
// Adding a page: an entry here, site/pages/<id>.js, its copy in
// site/content/en/<id>.js, then npm run pages.

import { CASES } from "./content/en/work.js";

export const SITE = {
  origin: "https://chamainteligente.com",
  name: "Chama Inteligente",
  legalName: "Chama Inteligente, Lda.",
  nipc: "519425235",
  lang: "en",
  // Elliot decides when LA Metal can be named. Until then the proof is
  // described without the name.
  laMetalNamed: false,
  // Measured 2026-11-16 on LA Metal: 127 requests paired with their
  // shipped changes, 123 of them since the first full day (2026-09-29).
  // Every claim about change time on the site comes from here.
  changeTime: "Most changes are live in under an hour.",
  changeCaption:
    "Median 30 minutes from request to live, across 123 requests since 2026-09-29. 88% were live within the hour, and every one the same day.",
  ogImage: "/og-2026-11-17.png",
  hearthMembers: "https://hearth.chamainteligente.com/?from=members",
  hearthSignIn: "https://hearth.chamainteligente.com/sign-in",
  hearthForYou: "https://hearth.chamainteligente.com/for-you",
  hearthForCompanies: "https://hearth.chamainteligente.com/for-companies",
  hearthSample: "https://hearth.chamainteligente.com/for-you#sample",
  hearthDemo: "https://demo.hearth.chamainteligente.com/demo",
};

// nav: the label in the header, in order. inRouter: swapped by worlds.js
// without a full load. lastmod: bump in the same change as the page's copy.
const CASE_PAGES = CASES.map((c) => ({ id: `work-${c.slug}`, module: "case", case: c.slug, path: `/work/${c.slug}`, file: `work/${c.slug}.html`, nav: null, inRouter: false, priority: "0.6", lastmod: c.lastmod, ogImage: `/assets/work/cases/${c.slug}-og-${c.ogDate ?? "2026-12-08"}.png` }));

export const PAGES = [
  { id: "home", path: "/", file: "index.html", nav: null, inRouter: true, priority: "1.0", lastmod: "2026-12-05" },
  { id: "work", path: "/work", file: "work.html", nav: "Work", inRouter: true, priority: "0.8", lastmod: "2026-12-24" },
  { id: "how-we-work", path: "/how-we-work", file: "how-we-work.html", nav: "How we work", inRouter: true, priority: "0.9", lastmod: "2026-12-08" },
  { id: "coaching", path: "/coaching", file: "coaching.html", nav: "Coaching", inRouter: true, priority: "0.8", lastmod: "2026-12-24", ogImage: "/og-coaching-2026-12-05b.png" },
  ...CASE_PAGES,
  { id: "about", path: "/about", file: "about.html", nav: "About", inRouter: true, priority: "0.6", lastmod: "2026-11-17" },
  { id: "stats", path: "/stats", file: "stats.html", nav: "Live stats", inRouter: false, priority: "0.5", lastmod: "2026-12-18", ogImage: "/og-stats-2026-12-18b.png" },
  { id: "privacy", path: "/privacy", file: "privacy.html", nav: null, inRouter: false, priority: "0.3", lastmod: "2026-12-24" },
  { id: "brand", path: "/brand", file: "brand/index.html", nav: null, inRouter: false, priority: "0.3", lastmod: "2026-11-16" },
  { id: "agent", path: "/agent", file: "agent.html", nav: null, inRouter: false, noindex: true, lastmod: "2026-11-16" },
  { id: "not-found", path: "/404", file: "404.html", nav: null, inRouter: false, noindex: true, lastmod: "2026-11-16" },
];

export const pageById = (id) => PAGES.find((p) => p.id === id);
export const url = (path) => SITE.origin + path;
