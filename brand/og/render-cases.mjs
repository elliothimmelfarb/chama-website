import { execFileSync } from "node:child_process";
import { CASES } from "../../site/content/en/work.js";

const [slug] = process.argv.slice(2);
const cases = CASES.filter((c) => !slug || c.slug === slug);
if (!cases.length) throw new Error("usage: node brand/og/render-cases.mjs [slug]");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
for (const c of cases) {
  const out = `${process.cwd()}/assets/work/cases/${c.slug}-og-${c.ogDate}.png`;
  const q = new URLSearchParams({ slug: c.slug, name: c.name, tag: c.tags[0] });
  execFileSync(CHROME, ["--headless=new", ...(process.getuid() === 0 ? ["--no-sandbox"] : []), "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--window-size=1200,630", "--virtual-time-budget=3000", `--screenshot=${out}`,
    `file://${process.cwd()}/brand/og/og-case.html?${q}`], { stdio: "ignore" });
  console.log("wrote", out);
}
