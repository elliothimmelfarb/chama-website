import { html, raw } from "../html.js";

const DIR = "/assets/work/cases";

export function plate(slug, { eager = false, sizes, alt } = {}) {
  const load = eager ? raw(' fetchpriority="high"') : raw(' loading="lazy"');
  return html`<div class="plate"${alt ? "" : raw(' aria-hidden="true"')}>
  <div class="plate-lap"><div class="plate-screen"><img src="${DIR}/${slug}-desk-1080.webp" srcset="${DIR}/${slug}-desk-640.webp 640w, ${DIR}/${slug}-desk-1080.webp 1080w" sizes="${sizes}" alt="${alt ? alt.laptop : ""}" width="1080" height="675" decoding="async"${load}></div><div class="plate-base"></div></div>
  <div class="plate-ph"><img src="${DIR}/${slug}-phone.webp" alt="${alt ? alt.phone : ""}" width="390" height="780" decoding="async"${load}></div>
</div>`;
}

export const PLATE_STYLE = `
.plate { position: relative; aspect-ratio: 16 / 11; border-radius: calc(var(--r-surface) + 6px); background: color-mix(in srgb, var(--fg) 7%, transparent); overflow: hidden; }
.plate-lap { position: absolute; left: 7%; top: 12%; width: 68%; }
.plate-screen { background: var(--ink); border-radius: 12px 12px 4px 4px; padding: 2.2% 2.2% 2.6%; box-shadow: 0 0 0 1px var(--line); }
.plate-screen img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 10; object-fit: cover; object-position: top; border-radius: 3px; }
.plate-base { height: 0; padding-bottom: 3.2%; margin: 0 -6%; background: linear-gradient(color-mix(in srgb, var(--fg-2) 45%, var(--ground)), color-mix(in srgb, var(--fg-2) 80%, var(--ground))); border-radius: 2px 2px 14px 14px; }
.plate-ph { position: absolute; right: 8%; bottom: 8%; width: 19%; background: var(--ink); border-radius: 14% / 7%; padding: 1.6%; box-shadow: 0 0 0 1px var(--line), 0 30px 50px -24px color-mix(in srgb, var(--ink) 55%, transparent); }
.plate-ph img { display: block; width: 100%; height: auto; aspect-ratio: 1 / 2; object-fit: cover; object-position: top; border-radius: 11% / 5.5%; }
`;

export const TAG_STYLE = `
.tags { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.tags li { font-size: var(--t-label, 0.8125rem); line-height: 1; color: var(--fg-2); border: 1px solid var(--line-strong); border-radius: var(--r-pill); padding: 6px 11px; }
`;
