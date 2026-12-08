# Writing the site's words

The words live in `site/content/en/`. The rules the tests hold (no em dash, no prices, which names appear where) are in the README under "Copy and brand".

## What good copy sounds like here

Write it the way Elliot would say it to a business owner across a table. Elliot's own words, in `docs/DESIGN.md` and in his messages, are the best source. DESIGN.md, the README, and this skill were written by sessions to explain the design to each other, not to visitors. On 2026-12-02 a DESIGN.md sentence was found on /engineering-department word for word, during a cleanup of site copy Elliot said reads like AI wrote it.

On 2026-11-11 Elliot called the first drafts for the built projects "Claude speak", "not really talking about what it's for or why it's there or what it can do". What he approved says who it's for, what was in the way, then what it can do, in ordinary sentences of uneven length. It names the whole system, not just the page you can see:

> Getting an order to the supplier used to take a lot of manual back and forth. We built an app where a team designs its own kit and places the order, and a command center behind it where the operators and the supplier keep track of everything.

When he has described a project out loud, his description is the source.

## Clients and logos

- The repo is public, so a client's name or logo is published the moment it's pushed. Which clients appear is Elliot's call.
- Logos are shown as ink: `grayscale(1) brightness(0.62) contrast(1.5)` with `mix-blend-mode: multiply`. Plain grayscale makes gold marks disappear. Each logo has its own dark-theme treatment.
- A logo a company draws in code captures best from its own site, with Playwright at `deviceScaleFactor: 4` and `omitBackground`.
- Screenshots of signed-in apps come from that project's seeded local server, so no real customer appears. ffmpeg here can't write WebP, so convert through Chrome's canvas `toDataURL("image/webp")` in Playwright.

## Case studies on /work

On 2026-12-03 Elliot dictated every project's story in one voice note and asked for one writer per project, each checking his words against that project's repo. Speech to text got most proper nouns wrong ("Shama", "Kiosk U", "Shop and Take", "Job Boss"), so each name was checked in the repo before it went on the page. Where his memory and the repo disagreed (a game every three hours, not four; about a month, not a week), the page says what the repo shows.

He expected the pages not to fit one template, and they didn't. Most kept "What was in the way" and "How we built it", but our own products had no client in the way and opened with where the idea came from, prototypes needed a "Where it stands", and the metal stamping shop needed its full feature list and a chart. The page shape in `site/pages/case.js` takes any list of sections, an optional bulleted list in each, and an optional chart placed after any section.

His reactions while the grid was designed (2026-12-02):
- He called it a metal stamping *shop*, not a plant.
- A live floor screenshot where presses sat in the wrong places "look really bad". The good one used the layout the shop saved in production, drawn on demo data.
- Springlar came off /work because nothing was built for them; they're a coaching client.
- "Alves Limited Group" is the client. The thing we built is the VSF lead automation command center, its real name.

When he refreshed the screenshots (2026-12-08):
- He chose from a published page of options per project, current picture first, and asked to keep the runners-up he liked as extra screens on the case page. That is what `shots` in a case file is for.
- The first Hearth shots were of the old app at the repo root, not v3, and he spotted it at once. Hearth v3 shots came from a v3 local seed with a made-up client (Marta Silva) for the individual side, and from the public Larkhaven demo at demo.hearth.chamainteligente.com for organizations, whose thin demo bar stays in the shot.
- The Hearth became two cases, for individuals (`the-hearth`, so its LinkedIn link kept working) and for organizations (`the-hearth-for-organizations`).
- aimade.games' unfiltered lists show other makers' games built on someone else's franchise (a Halo 3 thumbnail, a Strikers 1945 remake). The arcade's main picture is the list filtered to Arcade, `/games?category=arcade`, which shows only originals.
- LinkedIn keeps the old preview of a page it has seen until the page is re-inspected in its Post Inspector, even with a new og:image filename.
