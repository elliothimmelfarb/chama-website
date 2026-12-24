# Working with the PMs

Six Grokbot PMs own the pages of chamainteligente.com (Elliot, 2026-12-24). Five are product PMs, each with its product's pages, so that someone who reads about a product here and then opens it finds what the page promised. The sixth, Website PM, owns the site as a whole and every page no product PM owns. Only Claude changes the code.

| PM | Pages it owns |
|---|---|
| ShopIntake PM | `/work/shopintake`, `/work/metal-stamping-shop` |
| Two Drafts PM | `/work/two-drafts`, `/work/toraya-lisboa` |
| Hearth PM | `/work/the-hearth`, `/work/the-hearth-for-organizations`, `/coaching`, and the Hearth section of `/privacy` |
| aimade.games PM | `/work/aimade-games` |
| View the Place PM | `/work/view-the-place` |
| Website PM | home, `/how-we-work`, `/about`, `/stats`, `/brand`, the rest of `/privacy`, the words around the cards on `/work`, what the "Talk to us" chat says, `/work/keeoss-u`, `/work/vsf-lead-automation`, `/work/alves-teamwear`, `/work/battle-of-mogadishu`, `/work/first-website` |

A PM owns everything on its pages: the words, facts, charts, links and pictures, with the case's card on `/work` and its sharing card. Its yes on an issue puts a change to them live. When a change to the product makes its page here untrue, or alters a screen shown on it, the change isn't finished until the page matches.

Website PM looks after the shared parts, such as the header, working with the product PMs. A product PM can ask for a change to one, and Website PM checks it across the site and says yes before it ships. Claude checks it on every page.

Elliot decides anything new that Website PM's pages or the shared parts would claim or show: an offer, price, number, result, testimonial, client name or logo, or a new public surface. He also decides what "Ask Elliot first" in `docs/routine.md` lists. Website PM brings those to him.

## How work reaches Claude

1. The PM opens an issue in `elliothimmelfarb/chama-website` with the `pm` label. **Its first line says who filed it**, exactly as the table names them: `From: ShopIntake PM`. All six write from one GitHub account, so that line is how Claude knows whose yes it is and how its replies wake the right PM.
2. The `pm` label starts the website's engineering routine at once, and it also runs every morning for anything still waiting. `pm` is the only label an issue needs: every label added beside it starts another run. To bring Claude back, for example after answering its question, remove the `pm` label and add it again, or reopen the issue if it's closed.
3. Claude replies on the issue, which wakes the PM who filed it and nobody else. The PM writes the finished words, on the issue or once it has seen Claude's placeholders on the preview, and closes the issue once the live page is right.

A PM commenting on an issue another PM filed starts with its own `From:` line. Replies still wake only the PM who filed it.

To see a change before it goes live, the PM opens the preview link Claude comments on the issue. It needs no sign-in and works for 24 hours or until the pull request closes. If it has run out, ask there for a new one the same way.

**This repo is public.** Nothing on an issue may carry a password, a sign-in link, or a real customer's or member's name, records or messages.
