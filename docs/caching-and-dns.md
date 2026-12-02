# Caching and DNS

## Caching

Every script and stylesheet under `/assets` is asked for as `/assets/<file>?v=<first 10 hex of its sha256>`, and `vercel.json` serves an address as `public, max-age=31536000, immutable` only when its `v` is one of this deploy's versions (`npm run stamp` writes the list). A changed file gets a new address, so a browser fetches it once and never asks about an unchanged one again. The same path without `?v`, or with any other `v`, is `public, max-age=0, must-revalidate`: it still works, and the browser checks it every time. Vercel does not look at `v` when it picks the file, so without the list any `v` was cached for a year: since the repo is public, a version worked out from a commit before its deploy finished could pin the old body under the new address in a visitor's browser.

Why this scheme: the HTML is always revalidated, and it names the exact bytes of everything it runs, so a page and its scripts always come from one deploy. A content hash in the query needs no renamed files and no build step on Vercel: the committed files are the deployed files. Vercel ignores the query string when it caches a static file and keeps a separate cache per deployment (docs: CDN cache, cache keys), so the edge always answers with the deployment's own file and the version only steers the browser. A per-deploy version for all files would have been simpler, but every deploy would download every file again.

The snapshot in `original/` is left out of the stamp: its scripts and stylesheets are asked for without `?v` and have no rule, so they get Vercel's default and are revalidated on each visit (a `304` while nothing changes). It is frozen and rarely visited, so a year's cache would save little, and leaving it out kept its addresses and the stamp's rules as they were.

Images (and the recording's posters) are cached for a day in the browser and a week at the edge. Fonts and the recording's `.mp4` files carry no version and have no rule, so they get Vercel's default and are revalidated on each visit; a changed font or recording goes out under a new filename.

The rules `scripts/stamp.js` keeps, and `test/stamp.test.js` enforces:

- Every address is a whole quoted literal from the root: the pages' tags, `talk.js` adding `talk.css`. Building one at run time (`"/assets/" + name`) fails the check, because no stamp can reach it.
- A file's version covers the versions it carries, so changing `talk.css` re-versions `talk.js` and the pages. `npm run stamp` repeats until nothing moves.
- `vercel.json`'s three `/assets/(.*)\.(js|css)` header rules carry the tree's versions, and the check fails while they are stale.
- The tree is what is added to git, symlinks left out: an address to an asset nobody has added fails the check rather than 404 in production, and the stamp never writes outside the repository.
- The router only swaps in a page whose scripts and stylesheets the running page already has. Anything else is another deploy and gets a full load.

The list also closes the gap between a page and its scripts coming from two deploys: if production switches deploy between a browser getting the HTML and its scripts, the new deploy answers the old address with its new body, but not as cacheable, so nothing outlives that one view.

## DNS

Namecheap is authoritative (PremiumDNS).

| Record | Value | Purpose |
|---|---|---|
| `A @`, `A www` | `76.76.21.21` | Vercel |
| `MX @` | `1 smtp.google.com` | Google Workspace receives company mail |
| `TXT @` | `v=spf1 include:_spf.google.com ~all` | Google Workspace may send |
| `MX send`, `TXT send` | Resend's EU return path and SPF | Resend sending |
| `TXT resend._domainkey` | Resend DKIM key | Resend sending |
