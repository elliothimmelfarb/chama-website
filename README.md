# chama-website

This is the source for **https://chamainteligente.com** and the company's brand assets. The repository is public. The private repository, with the wiki and the history of the site's copy, is `../chama-inteligente/`. It's never connected to Vercel or any other host.

Read the section you need, then the file it points to:

| When you're working on | Read |
|---|---|
| The "Talk to us" chat, its prompt, contact requests, the watchdog or `/admin` | [docs/chat.md](docs/chat.md) |
| Old addresses, redirects, or links to the Hearth | [docs/redirects.md](docs/redirects.md) |
| Why scripts carry `?v=`, cache headers, or DNS records | [docs/caching-and-dns.md](docs/caching-and-dns.md) |
| What the site is for and what Elliot has decided about its design | [docs/DESIGN.md](docs/DESIGN.md) |
| Who decides what on each page, and how PMs bring work | [docs/pm.md](docs/pm.md) |
| Working an issue a PM filed | [docs/routine.md](docs/routine.md) |
| `/stats`, its numbers and the sync on Elliot's Mac | [docs/stats.md](docs/stats.md) |

## Where things are

| Path | What it is |
|---|---|
| `site/site.js` | The list of public pages (`PAGES`) and the facts every page shares (`SITE`). |
| `site/pages/<id>.js` | Each page's markup, as a function that returns the whole document. |
| `site/content/en/<id>.js` | Each page's words, kept apart from the markup. `common.js` has the header, menu and footer. |
| `site/parts/` | What pages share: the header and footer (`chrome.js`), the snippet that sets theme and motion before the first paint (`boot.js`), and client logos (`logos.js`). |
| `site/figures/` | The animated SVG figures. `kit.js` holds what they share. |
| `site/machine.js` | `sitemap.xml`, `llms.txt` and `llms-full.txt`, built from the same copy as the pages. |
| `*.html` at the root | The generated pages. Never edit them by hand. |
| `assets/` | Styles, scripts, fonts, logos and images. Colours are defined only in `tokens.css`. `worlds.*` and `sky.js` are the scroll engine. `talk.*` is the chat. |
| `api/`, `lib/` | The serverless functions: the chat, contact requests, the watchdog, the admin area and Chama's payment notices. |
| `evals/` | The chat's evals (`npm run evals`, `npm run evals:conversations`). They spend API credit, so they aren't part of `npm run check`. |
| `original/` | The old site at `/original`, frozen on 2026-11-16. Its chat still calls the live `/api/chat`, so it depends on the [chat event contract](docs/chat.md#chat-event-contract). |
| `brand/` | Logo sources, sharing cards and the media kit. See `brand/mark/README.md`. |
| `og-*.png` | Sharing cards. They sit at the root because messengers cache them by URL, so a new card gets a new filename. Render one with `sh brand/og/render.sh <out.png> <source.html>`. Each case study has its own card, a laptop and phone beside its name, at `assets/work/cases/<slug>-og-<date>.png`. `node brand/og/render-cases.mjs <date>` renders all of them from `brand/og/og-case.html`, or only the slugs named after the date. The date in `CASE_PAGES` in `site/site.js` points the pages at them, and a case rendered on its own later names its date as `ogDate` in its content file. |
| `<64 hex>.txt` | The IndexNow key file. Don't rename or delete it. |
| `vercel.json` | Headers, redirects, rewrites and cron schedules. |
| `test/` | Unit tests, and the screenshot rig in `test/shots/` (see its README). |
| `docs/` | Design notes, reports and the deeper docs above. Not deployed. |

## Making a change

Vercel runs no build. You build the pages here and commit them, and `test/build.test.js` fails if what's committed differs from what the build makes.

- After changing anything in `site/`, run `npm run pages`.
- After changing anything in `assets/` or a hand-written page, run `npm run stamp`.
- Before pushing, run `npm run check`. It runs every unit test with no network.
- To preview locally, run `vercel dev --listen 4990`.

To add a page, add it to `PAGES` in `site/site.js`, write `site/pages/<id>.js` and `site/content/en/<id>.js`, add a line to `lib/site-pages.js` with `live: true`, and run `npm run pages`. The page file exports `render(page, site)`, and `text()` for its words in `llms-full.txt`. Without `text()` the page is left out of that file with no error. A `nav` label puts it in the header and footer. `inRouter: true` lets the router swap it in, and then it also goes in `PAGES` in `worlds.js`. A new page is a new public surface, so it's Elliot's call.

Theme and motion are set on `<html>` before the first paint: `data-theme` is light or dark, and `data-motion="low"` when the visitor chose low motion or their system asks for reduced motion. Low motion is a full design of its own, with no sticky sections, no page router and no autoplay.

## Copy and brand

The words are in `site/content/en/`, written in the brand language in the private repo (`strategy/2026-11-16-brand-reframing/brand-language.md`). The private wiki keeps the history of the copy in `wiki/topics/website-content-chamainteligente-com.md`. Each product's PM decides what its own pages say and show, and Website PM decides the rest ([docs/pm.md](docs/pm.md)). Elliot decides anything the rest of the site newly claims, including which clients and logos appear. When you change a page's copy, bump its `lastmod` in `site/site.js` in the same change.

`test/site.test.js` checks every built page for these:

- No em dash, no price, and no phone or WhatsApp link.
- The only email address is `info@chamainteligente.com`. It appears in the footer's legal line, on `/privacy`, and in the chat only after even the plain form has failed. `/privacy` also gives the Hearth's own address, `support@hearth.chamainteligente.com`, for requests about the Hearth.
- `/coaching`, the Hearth's cases and the Hearth section of `/privacy` say "your coach" and "your AI", never a person's or a model's name.
- These retired lines never come back: "Your process, your words, your rules", "Your business, your rules", "whenever you ask", "intelligent flame is", "shrink-wrapped", "almost any".
- "Shama" and Rozalie are named only on `/about`.
- LA Metal isn't named while `SITE.laMetalNamed` is `false`. Only Elliot flips it.

`/work` is a grid of cards, one per thing we've made, and each card opens its case study at `/work/<slug>`. The order is `CASES` in `site/content/en/work.js`, and each case's words are in `site/content/en/work/<slug>.js`. Every case page is built by `site/pages/case.js`, from a `PAGES` entry with `module: "case"`. The laptop and phone pictures are `assets/work/cases/<slug>-desk-*.webp` and `-phone.webp`. A case can show more screens further down: each entry in its `shots` names a `file`, whose pictures are `<slug>-<file>-desk-*.webp` and `-phone.webp`, and a caption, and `shotsAfter` says which section they follow. `npm run pages` also writes `lib/case-pages.js`, the agent's list of case pages, because `site/` is never deployed and `lib/` can't import from it. Logos are `CLIENTS` and `PARTNERS` in `site/parts/logos.js`. Private work shows demo data, never real records. `/work` also carries what `/build` used to say about websites, apps and building products with founders: `/build` was folded into it on 2026-12-05 and redirects there.

## Deploying

Merging to `main` deploys through Vercel's GitHub integration (project `chama-inteligente/chama-inteligente`), and every PR gets a preview URL. Don't run `vercel deploy` by hand. Previews sit behind Vercel's login: `npm run preview -- share <pr> <issue> [/page]` comments a link on the issue that opens one for 24 hours. The admin area and the crons stay closed there, because their secrets are in production only. `.vercelignore` keeps `docs/`, `evals/`, `scripts/`, `site/` and `test/` out of every deploy.

Storage and email are Vercel resources: the private Blob store `chama-inteligente-intake` in Paris, and the Resend integration `chama-inteligente-email`. Their keys live only in Vercel. Two crons run: the contact-request cleanup daily at 03:15 UTC, and the chat watchdog at `:05` and `:35` past each hour. The `/stats` numbers live in the same store at `stats/snapshot.json`, sent hourly from Elliot's Mac (see [docs/stats.md](docs/stats.md)).

### Payment notices

Chama has one Stripe account for all its products and clients, and each payment needs a Portuguese certified invoice (fatura). `api/payments.js` is where Stripe tells Chama, as the company, that money arrived. It emails `elliot@chamainteligente.com` from `payments@chamainteligente.com` with what the accountant needs, names the app from the payment's `metadata.app`, and stores nothing. It leaves out the Hearth's and ShopIntake's payments, because those apps ask for their own. A payment with no tag still sends an email, marked "no app tag", so none is missed. `STRIPE_WEBHOOK_SECRET` is set in production only, so a preview answers `503`.

## Search

- The sitemap is generated from `PAGES`.
- `llms.txt` and `llms-full.txt` come from the same copy as the pages. Their opening summary is `SUMMARY` in `site/machine.js`, and it must name both software and coaching.
- Every page carries the same JSON-LD from `site/parts/chrome.js`. After changing it, check a live URL at `validator.schema.org`.
- After a change worth announcing, send it to IndexNow. A `202` means it was accepted. Google doesn't take IndexNow, so use Request indexing in Search Console (the Domain property on `elliot@chamainteligente.com`).

```bash
KEY=$(basename "$(ls [0-9a-f]*.txt)" .txt) && curl -s -o /dev/null -w "%{http_code}\n" -X POST https://api.indexnow.org/indexnow -H "Content-Type: application/json" -d "{\"host\":\"chamainteligente.com\",\"key\":\"$KEY\",\"keyLocation\":\"https://chamainteligente.com/$KEY.txt\",\"urlList\":[\"https://chamainteligente.com/\"]}"
```
