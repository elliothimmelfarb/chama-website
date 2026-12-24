// The public site as built from site/: every page exists and is reachable,
// asks no other host for anything, keeps the brand's rules, follows the
// visitor's theme from the first paint, and every old address still leads
// somewhere. test/build.test.js holds the files to their sources.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { PAGES, SITE } from "../site/site.js";
import { BOOT } from "../site/parts/boot.js";
import { privacy } from "../site/content/en/privacy.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = (f) => readFileSync(path.join(ROOT, f), "utf8");
const built = PAGES.filter((p) => existsSync(path.join(ROOT, "site/pages", p.id + ".js")));
const html = Object.fromEntries(built.map((p) => [p.id, file(p.file)]));
const vercel = JSON.parse(file("vercel.json"));
const HEARTH = "https://hearth.chamainteligente.com";

// What a visitor reads: the page without scripts, styles, comments and tags.
const visible = (doc) =>
  doc
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ");

test("every page in site/site.js has a source and a built file", () => {
  for (const p of PAGES) {
    assert.ok(existsSync(path.join(ROOT, "site/pages", (p.module ?? p.id) + ".js")), `site/pages/${p.module ?? p.id}.js is missing`);
    assert.ok(existsSync(path.join(ROOT, p.file)), `${p.file} is missing. Run npm run pages.`);
  }
});

for (const p of built) {
  test(`${p.path} asks no other host for anything`, () => {
    const doc = html[p.id];
    const fetched = [
      ...doc.matchAll(/<(?:script|img|source|video|audio|iframe)\b[^>]*\s(?:src|poster)="([^"]+)"/g),
      ...doc.matchAll(/<link\b[^>]*rel="(?:stylesheet|preload|modulepreload|icon|apple-touch-icon)"[^>]*href="([^"]+)"/g),
      ...doc.matchAll(/url\(['"]?([^'")]+)/g),
      ...doc.matchAll(/srcset="([^"]+)"/g),
    ].flatMap((m) => m[1].split(",").map((s) => s.trim().split(/\s+/)[0]));
    const away = fetched.filter((u) => /^(https?:)?\/\//.test(u) && !u.startsWith(SITE.origin));
    assert.deepEqual(away, []);
  });

  test(`${p.path} sets the visitor's theme and motion before any stylesheet`, () => {
    const doc = html[p.id];
    const boot = doc.indexOf(BOOT);
    assert.ok(boot > 0, "the boot snippet is missing or differs from site/parts/boot.js");
    assert.ok(boot < doc.indexOf('rel="stylesheet"'), "a stylesheet loads before the boot snippet");
    assert.match(doc, /<style>@media \(prefers-reduced-motion: no-preference\) \{ @view-transition \{ navigation: auto; \} \}<\/style>/);
  });

  test(`${p.path} keeps the brand's rules`, () => {
    const text = visible(html[p.id]);
    assert.ok(!/—/.test(html[p.id]), "an em dash");
    for (const retired of ["Your process, your words, your rules", "Your business, your rules", "whenever you ask", "intelligent flame is", "shrink-wrapped", "almost any"]) {
      assert.ok(!text.toLowerCase().includes(retired.toLowerCase()), `the retired line "${retired}"`);
    }
    // Pricing is a conversation; the price shape has no numbers.
    assert.ok(!/(€|\$|\bEUR\b|\bCAD\b|\bUSD\b)\s?\d/.test(text), "a price");
    assert.ok(!/(tel:|wa\.me|whatsapp\.com)/i.test(html[p.id]), "a phone or WhatsApp link");
    const emails = [...html[p.id].matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)].map((m) => m[0]).filter((e) => !e.endsWith(".webp") && !e.endsWith(".png"));
    assert.ok(emails.every((e) => e === "info@chamainteligente.com" || (p.id === "privacy" && e === "support@hearth.chamainteligente.com")), `an email address other than info@: ${emails}`);
    if (p.id !== "about") {
      assert.ok(!/\bShama\b/.test(text), `"Shama" outside About`);
      assert.ok(!/Rozalie/.test(text), "Rozalie named outside About");
    }
    if (!SITE.laMetalNamed) assert.ok(!/LA Metal/i.test(text), "LA Metal named while the flag is off");
  });

  test(`${p.path} shows coaching members the way into the Hearth in the header, outside the menu`, () => {
    const top = /<div class="top-end">([\s\S]*?)<\/div>/.exec(html[p.id])?.[1] ?? "";
    const link = /<a class="[^"]*\bmembers-link\b[^"]*" href="([^"]*)"[^>]*>/.exec(top);
    assert.ok(link, "no Members link in the header");
    assert.equal(link[1], `${HEARTH}/?from=members`, "the Members link tells the Hearth who is coming");
    assert.equal(html[p.id].split(`href="${HEARTH}/?from=members"`).length - 1, 3, "the header, the phone menu and the footer each carry the Members link");
  });

  test(`${p.path} links to the Hearth itself, never to the old /hearth address`, () => {
    assert.deepEqual([...html[p.id].matchAll(/href="((?:https:\/\/(?:www\.)?chamainteligente\.com)?\/hearth[^"]*)"/g)].map((m) => m[1]), []);
  });

  test(`${p.path} has its own title, description and canonical`, () => {
    const doc = html[p.id];
    assert.match(doc, /<title>[^<]{10,}<\/title>/);
    assert.match(doc, /<meta name="description" content="[^"]{50,}">/);
    assert.ok(doc.includes(`<link rel="canonical" href="${SITE.origin}${p.path === "/404" ? "/404" : p.path}">`), "no canonical");
    assert.equal(/noindex/.test(/<meta name="robots" content="([^"]*)"/.exec(doc)[1]), !!p.noindex, "robots meta disagrees with site.js");
    JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(doc)[1]);
  });
}

test("/agent stays out of search: it is the chat alone, and would compete with / for the brand name", () => {
  assert.equal(PAGES.find((p) => p.id === "agent").noindex, true);
});

test("the media kit files keep their names, because other sites link to them directly", () => {
  for (const f of ["chama-logo-light.png", "chama-logo-dark.png", "chama-mark.svg", "chama-mark-1024.png", "chama-avatar-light-1024.png", "chama-avatar-dark-1024.png", "chama-inteligente-media-kit.zip"]) {
    assert.ok(existsSync(path.join(ROOT, "brand/kit", f)), f);
  }
});

test("the sitemap lists exactly the indexable pages", () => {
  const locs = [...file("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
  assert.deepEqual(locs, PAGES.filter((p) => !p.noindex).map((p) => SITE.origin + p.path).sort());
});

test("no stylesheet or page writes a colour outside tokens.css", () => {
  const sheets = ["assets/base.css", "assets/talk.css"].filter((f) => existsSync(path.join(ROOT, f)));
  for (const f of sheets) assert.ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d/.test(file(f).replace(/\/\*[\s\S]*?\*\//g, "")), `${f} writes a colour`);
  for (const p of built) {
    for (const [, css] of html[p.id].matchAll(/<style>([\s\S]*?)<\/style>/g)) {
      assert.ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d/.test(css), `${p.file} writes a colour in its <style>`);
    }
  }
});

test("each @keyframes name is defined once across the shared stylesheets", () => {
  const names = ["assets/base.css", "assets/worlds.css", "assets/talk.css"]
    .filter((f) => existsSync(path.join(ROOT, f)))
    .flatMap((f) => [...file(f).matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]));
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
});

test("every old address redirects to a page that exists, in one step", () => {
  const pages = new Set(PAGES.map((p) => p.path));
  const sources = new Set(vercel.redirects.filter((r) => !r.has).map((r) => r.source));
  for (const old of ["/build", "/built", "/clients", "/work.html", "/simple", "/simple/coaching", "/simple/about", "/simple/built", "/simple/clients", "/training", "/worlds"]) {
    const r = vercel.redirects.find((x) => x.source === old || x.source === old.replace(/\.html$/, ""));
    if (old === "/work.html") continue; // cleanUrls serves /work
    assert.ok(r, `${old} has no redirect`);
    assert.ok(pages.has(r.destination), `${old} leads to ${r.destination}, which is not a page`);
    assert.ok(!sources.has(r.destination), `${old} redirects twice`);
  }
  for (const p of PAGES) assert.ok(!sources.has(p.path), `${p.path} is a page and a redirect source`);
});

test("the old site's addresses redirect for good, so browsers and search engines forget them", () => {
  const old = vercel.redirects.filter((r) => /^\/(built|clients|simple)(\/|\.html|$)/.test(r.source));
  assert.ok(old.length >= 13, `only ${old.length} old-site redirects found`);
  for (const r of old) assert.equal(r.permanent, true, r.source);
});

test("the pages the old site served are gone, so nothing serves them before the redirects", () => {
  for (const f of ["built.html", "clients.html", "simple.html", "simple/coaching.html"]) assert.ok(!existsSync(path.join(ROOT, f)), `${f} still exists`);
});

test("/build sends visitors to /work, for now temporarily, and nothing serves the page", () => {
  for (const source of ["/build", "/build.html"]) {
    assert.deepEqual(vercel.redirects.filter((r) => r.source === source), [{ source, destination: "/work", permanent: false }], source);
  }
  assert.ok(!existsSync(path.join(ROOT, "build.html")), "build.html would be served before the redirect");
  assert.ok(!PAGES.some((p) => p.path === "/build"), "/build is a page in site/site.js");
});

// The Hearth lives at hearth.chamainteligente.com, in its own repo, with its
// own front page. Every address the room or its public page used to answer
// here leads there, so links in old emails and old posts keep working.
test("/hearth and /hearth-public send visitors to the Hearth's front page, for now temporarily", () => {
  for (const source of ["/hearth", "/hearth-public"]) {
    const rules = vercel.redirects.filter((r) => r.source === source);
    assert.deepEqual(rules, [{ source, destination: `${HEARTH}/`, permanent: false }], source);
  }
  assert.ok(!vercel.rewrites.some((r) => r.source === "/hearth" || r.destination === "/hearth-public"), "a rewrite still serves a page at /hearth");
  for (const f of ["hearth.html", "hearth-public.html", "hearth-room.html"]) assert.ok(!existsSync(path.join(ROOT, f)), `${f} would be served on this site`);
  assert.ok(!vercel.headers.some((h) => h.source === "/hearth" || h.source.startsWith("/hearth/")), "/hearth needs no headers of its own");
});

test("the sitemap and the files for agents no longer list /hearth as a page here", () => {
  assert.ok(!PAGES.some((p) => p.path === "/hearth"), "/hearth is a page in site/site.js");
  for (const f of ["sitemap.xml", "llms.txt", "llms-full.txt"]) {
    assert.ok(!/chamainteligente\.com\/hearth(?![-.\w])/.test(file(f)), `${f} still lists chamainteligente.com/hearth`);
  }
});

// Vercel reads a source the way path-to-regexp does: "/x/:p*" also matches a
// bare "/x", "/x/:p+" needs at least one segment, and ":p" is one segment.
function vercelMatches(source, address) {
  const pattern = source
    .replace(/[.]/g, "\\.")
    .replace(/\/:\w+\*/g, "(?:/.*)?")
    .replace(/\/:\w+\+/g, "/.+")
    .replace(/:\w+/g, "[^/]+");
  return new RegExp(`^${pattern}$`).test(address);
}

test("each Hearth address on this site is caught by exactly one redirect", () => {
  const onThisHost = vercel.redirects.filter((r) => !(r.has || []).some((c) => c.type === "host"));
  for (const [address, destination] of [
    ["/hearth", `${HEARTH}/`],
    ["/hearth-public", `${HEARTH}/`],
    ["/hearth/sign-in", `${HEARTH}/:path+`],
    ["/hearth-room", `${HEARTH}/`]
  ]) {
    assert.deepEqual(onThisHost.filter((r) => vercelMatches(r.source, address)).map((r) => r.destination), [destination], address);
  }
});

test("the room's old addresses redirect to the Hearth's own host for good", () => {
  const to = (source) => vercel.redirects.find((r) => r.source === source);
  for (const [source, destination] of [
    ["/hearth/:path+", `${HEARTH}/:path+`],
    ["/hearth-room", `${HEARTH}/`],
    ["/api/hearth/:path+", `${HEARTH}/api/hearth/:path+`],
    ["/api/oauth/:path+", `${HEARTH}/api/oauth/:path+`],
    ["/.well-known/oauth-authorization-server", `${HEARTH}/.well-known/oauth-authorization-server`],
    ["/.well-known/oauth-protected-resource", `${HEARTH}/.well-known/oauth-protected-resource`]
  ]) {
    assert.ok(to(source), source);
    assert.equal(to(source).destination, destination, source);
    assert.equal(to(source).permanent, true, source);
  }
});

// A redirect would drop an agent's Authorization header and a POST's body,
// so /mcp and the public feed are forwarded instead.
test("agents on /mcp and readers of the public feed are forwarded to the Hearth", () => {
  const rewrite = (source) => vercel.rewrites.find((r) => r.source === source)?.destination;
  assert.equal(rewrite("/mcp"), `${HEARTH}/mcp`);
  assert.equal(rewrite("/feed"), `${HEARTH}/api/feed`);
  assert.equal(rewrite("/feed.xml"), `${HEARTH}/api/feed?format=xml`);
  assert.equal(rewrite("/feed/:slug"), `${HEARTH}/api/feed?path=:slug`);
});

test("the website runs none of the Hearth's code or jobs", () => {
  for (const f of ["lib/hearth", "api/hearth.js", "api/mcp.js", "api/oauth.js", "api/feed.js", "api/hearth-cron.js", "api/stripe-webhook.js", "assets/hearth.js"]) {
    assert.ok(!existsSync(path.join(ROOT, f)), `${f} still exists`);
  }
  assert.ok(!vercel.crons.some((c) => c.path === "/api/hearth-cron"));
});

test("the privacy page says where the Hearth runs and who it sends members' words to", () => {
  const said = privacy.hearth.paras.join(" ");
  assert.match(said, /Vercel and Neon[^.]*in Frankfurt/);
  assert.match(said, /TypeSafe/);
  assert.match(said, /Feedback chat[^.]*Anthropic/);
  assert.ok(!/Paris|GitHub|Discord/.test(said), "the Hearth no longer runs in Paris or signs in with GitHub or Discord");
});

test("the privacy page sums up the Hearth's own notice, links to it, and names the coach as your coach", () => {
  const said = [...privacy.hearth.paras, privacy.hearth.contact.email, privacy.keep.paras[1]].join(" ");
  for (const fact of [/transcript/, /13 months/, /24 months/, /3 years/, /private coaching stays private/i, /read only/, /profile/, /do not sell/, /train/, /standard contractual clauses/, /Article 6\(1\)\(b\)/, /Article 6\(1\)\(f\)/, /support@hearth\.chamainteligente\.com/]) assert.match(said, fact);
  assert.ok(!/Elliot|Claude/.test(said), "a person or a model is named");
  assert.ok(html.privacy.includes(`href="${HEARTH}/privacy"`), "no link to the Hearth's notice");
});

test("both places on the privacy page that say how long the Hearth keeps an account also wait for the company seat to end", () => {
  const retention = [...privacy.hearth.paras, ...privacy.keep.paras].filter((para) => /3 years/.test(para));
  assert.equal(retention.length, 2);
  for (const para of retention) assert.match(para, /Once your private coaching has ended and you have no company seat/);
});

test("the Hearth's own pages speak of your coach and your AI, never a person or a model", () => {
  for (const id of ["coaching", "work/the-hearth", "work/the-hearth-for-organizations"]) {
    const main = visible(/<main\b[\s\S]*<\/main>/.exec(file(`${id}.html`))[0]);
    assert.ok(!/Elliot|Claude|Command center/.test(main), `${id} names a person or a model`);
  }
});

test("every media kit file linked from /brand and llms.txt exists", () => {
  if (!html.brand) return;
  const links = [...new Set((html.brand + file("llms.txt")).match(/\/brand\/kit\/[\w.-]+/g) || [])];
  for (const link of links) assert.ok(existsSync(path.join(ROOT, link)), `${link} is missing`);
});

test("the live stats page is one click away: from every page's header, phone menu and footer, and from Elliot's section on About", () => {
  for (const p of built.filter((p) => p.id !== "agent")) {
    const nav = html[p.id].match(/<nav class="nav"[\s\S]*?<\/nav>/)?.[0] ?? "";
    assert.match(nav, /href="\/about"[^>]*>About<\/a>\s*<a class="nav-link" href="\/stats"/, `${p.file} header has no Live stats link after About`);
    assert.match(html[p.id].match(/<ul class="menu-pages">[\s\S]*?<\/ul>/)?.[0] ?? "", /href="\/stats"/, `${p.file} phone menu has no link to /stats`);
    assert.equal((html[p.id].match(/<footer class="foot">[\s\S]*?<\/footer>/)?.[0].match(/href="\/stats"/g) ?? []).length, 1, `${p.file} footer should link to /stats once`);
    const foot = html[p.id].match(/<footer class="foot">[\s\S]*?<\/footer>/)?.[0] ?? "";
    assert.match(foot, /<a href="\/stats">[^<]+<\/a>/, `${p.file} footer has no link to /stats`);
  }
  const elliot = html.about.match(/<section class="world ab-elliot[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.match(elliot, /<a [^>]*href="\/stats"/, "About's Elliot section has no link to /stats");
});

const NAMES_ELLIOT = ["about", "work-shopintake", "work-metal-stamping-shop", "work-view-the-place"];

test("the site speaks as Chama: Elliot is named only on About and the cases whose PMs keep him", () => {
  const shared = (doc) => doc.replace(/<main\b[\s\S]*<\/main>/, "");
  for (const p of PAGES) {
    const doc = file(p.file);
    if (!NAMES_ELLIOT.includes(p.id)) assert.doesNotMatch(doc, /elliot|himmelfarb/i, `${p.path} names Elliot`);
    else if (p.id !== "about") assert.doesNotMatch(shared(doc), /elliot|himmelfarb/i, `${p.path} names Elliot in a shared part`);
  }
});

test("About is the page that tells machines who founded Chama", () => {
  assert.match(html.about, /"founder":\{"@type":"Person","name":"Elliot Himmelfarb"\}/);
});
