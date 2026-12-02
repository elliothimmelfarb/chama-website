# Writing the site's words

The words live in `site/content/en/`. The rules the tests hold (no em dash, no prices, which names appear where) are in the README under "Copy and brand".

## What good copy sounds like here

Write it the way Elliot would say it to a business owner across a table. Elliot's own words, in `docs/DESIGN.md` and in his messages, are the best source. DESIGN.md, the README and this skill were written by sessions to explain the design to each other, not to visitors. On 2026-12-02 a DESIGN.md sentence was found on /engineering-department word for word, during a cleanup of site copy Elliot said reads like AI wrote it.

On 2026-11-11 Elliot called the first drafts for the built projects "Claude speak", "not really talking about what it's for or why it's there or what it can do". What he approved says who it's for, what was in the way, then what it can do, in ordinary sentences of uneven length. It names the whole system, not just the page you can see:

> Getting an order to the supplier used to take a lot of manual back and forth. We built an app where a team designs its own kit and places the order, and a command center behind it where the operators and the supplier keep track of everything.

When he has described a project out loud, his description is the source.

## Clients and logos

- The repo is public, so a client's name or logo is published the moment it's pushed. Which clients appear is Elliot's call.
- Logos are shown as ink: `grayscale(1) brightness(0.62) contrast(1.5)` with `mix-blend-mode: multiply`. Plain grayscale makes gold marks disappear. Each logo has its own dark-theme treatment.
- A logo a company draws in code captures best from its own site, with Playwright at `deviceScaleFactor: 4` and `omitBackground`.
- Screenshots of signed-in apps come from that project's seeded local server, so no real customer appears. ffmpeg here can't write WebP, so convert through Chrome's canvas `toDataURL("image/webp")` in Playwright.
