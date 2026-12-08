# Figures and home's opening

What Elliot picked and said about the look is in `docs/DESIGN.md`. This file covers how those things are built and what broke along the way.

## The business shape

- Every figure draws the business as one irregular shape: `BUSINESS` in `site/figures/kit.js`, drawn by `subject()`. It has a flat opaque fill, an ink outline, and an ember boundary around it. `/test/fixtures/figure.html` shows the whole set.
- Because the fill is opaque, anything drawn before the business shows only outside it. That's how ripples and hatching get cut to the business's edge without a mask.
- A business that grows passes `grows` to `subject()`. The story is always the same: the business asks (a ripple), the boundary makes room, then the business grows into it. `test/figures.test.js` fails a business that grows past its boundary.
- A step drawn as a filled block looked like a rendering fault (a black box in dark theme).

## /how-we-work

- The loop (`site/figures/loop.js`) is a stage of 5 seconds: it plays once when it comes into view and holds still, and low motion, no JavaScript and print show its last frame. At 5 seconds or less it needs no play or pause button.
- It is the old /engineering-department loop cleaned up (2026-12-08). The small box in it stood for a "Download to Excel" request from the shop's ledger of timed requests, and once the ledger left nobody could tell what it was, so it went. The boundary's tick marks went too (`subject({ ticked: false })`), the middle says "Your business", and the business is drawn a little smaller (R 58) so the side labels never touch it on a phone, where "Your business" wraps to two lines.
- It runs one lap: the business asks at the bottom, the boundary makes room, the business grows into it, and the marker parks at "Tell us".
- `/engineering-department` had a survey sheet, a contrast, four timed laps, the shop's numbers and a recording. They are in git history before 2026-12-08.

## Home's first view

Elliot calls this part "awesome" (2026-11-19), so change it carefully.

- **The stage** is one continuous ember line he picked from a board of options. Each scene holds for its reading time (`readingTime` in `site/figures/stage.js`), because he said the text "disappears too quickly to read". `test/stage.test.js` fails a scene that says "family" or "Lisbon", because the line under the headline already says it. The stage waits for the pen (`data-delay` 2.6), so two ember lines never draw at once.
- **The pen on the headline** is a set of inline svgs on non-wrapping spans in the H1. An svg inside an inline span is placed against the font's line box, not the letters, so the marks are positioned from measured ink: the cap top is at about 0.31em and the baseline at about 0.94em. Safari draws `pathLength` dashes badly under `non-scaling-stroke`, so each mark's viewBox is in hundredths of an em.
- **Order on small screens**: under 760px the first screen is one column in the order H1, stage, field, descriptor, sub. From 1100px the first view is one screen.
- **Below the first view**, home is four questions and a close on a plain background. Elliot's picks are on the artifact "Chama Homepage Picks" (https://claude.ai/artifact/H9Lzf2LDNrjTDGenNv9xmz).

## /build's devices, retired

`/build` showed each project's real pages scrolling inside a laptop and a phone (`drawDevices` in worlds.js), from 2026-11-12. On 2026-12-05 Elliot approved folding /build into /work, because all five of its projects had become case studies there, and the page, its devices and their 8 MB of screenshots were deleted. The code is in git history before that merge. What it taught: cross-fading two identical device frames makes the bezels look thin halfway through, Playwright's Chromium picks from `srcset` differently from installed Chrome, and a pinned section whose last pictures stop moving before it lets go leaves a stretch where the scroll feels dead (Elliot, 2026-11-12). The laptop and phone that remain are the still `plate()` in `site/parts/plate.js`.

## /coaching

- /coaching's first figure (2026-12-05). The Nov 16 redraw of the old site's session drew a lit coin on a platform with a thick ember curve rising out of it to the top right, and Elliot saw it read as male anatomy. He'd felt it was off for weeks before he could name it. The ball plus the long rising shaft made the shape. Moving the same pieces around didn't help: a level arrow out of the same ball still read the same way lying on its side, and Elliot didn't like the new compositions either. What he liked was the old site's session (`original/assets/worlds.js`, drawSession): an open ember ring around the flame, and the line leaving level off the top of the ring. That drawing is back, in today's paint.
- /coaching's middle (2026-12-08). Elliot approved, from a sketch, replacing the thinking-effort knob, the enablement layers and the members' Hearth figure with two sections of real pictures: the start of the Hearth's public sample record, and three pictures of the demo company Larkhaven (the memory graph, sharing between teams, and the company score with its suggested session). The Hearth has one look, a dark app whose records are cream paper, so the pictures don't swap with the site's theme: on a dark page the record sits the way it does in the Hearth, and the dark pictures carry a faint ring so they don't dissolve into the dark ground. The record and the score panel come from the Hearth's public pages (`/for-you`, `/for-companies`), the graph and the teams chord from the demo after "Open the demo". Each was shot at about the width it is shown, so its text is close to the Hearth's own size, and the record has its own phone crop (`<picture>`), because the desktop crop's text came out about 8px on a phone. A `view()` timeline on an element inside a horizontal scroller follows that scroller, not the page, and with no vertical scroll there it's inactive, so the swipe row's pictures don't rise on a phone and sit still instead of waiting hidden. The rig fails text held at opacity 0.01 by a view timeline in its one-column state, so the rise moves the pictures and never fades their captions.
