import { execFileSync } from "node:child_process";
import { CASES } from "../../site/content/en/work.js";

const STAMP = process.argv[2];
if (!STAMP) throw new Error("usage: node brand/og/render-cases.mjs YYYY-MM-DD");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
for (const c of CASES) {
  const out = `${process.cwd()}/assets/work/cases/${c.slug}-og-${STAMP}.png`;
  const q = new URLSearchParams({ slug: c.slug, name: c.name, tag: c.tags[0] });
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--window-size=1200,630", "--virtual-time-budget=3000", `--screenshot=${out}`,
    `file://${process.cwd()}/brand/og/og-case.html?${q}`], { stdio: "ignore" });
  console.log("wrote", out);
}
