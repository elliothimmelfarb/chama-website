import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CASES } from "../site/content/en/work.js";
import { plain } from "../site/html.js";

export const casePages = () => CASES.map((c) => ({ path: `/work/${c.slug}`, title: c.name, covers: plain(c.card), live: true }));

export const casePagesSource = () => `export const CASE_PAGES = ${JSON.stringify(casePages(), null, 2)};\n`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "lib", "case-pages.js"), casePagesSource());
}
