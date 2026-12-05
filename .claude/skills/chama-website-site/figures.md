# Figures, home's opening and /build's devices

What Elliot picked and said about the look is in `docs/DESIGN.md`. This file covers how those things are built and what broke along the way.

## The business shape

- Every figure draws the business as one irregular shape: `BUSINESS` in `site/figures/kit.js`, drawn by `subject()`. It has a flat opaque fill, an ink outline, and an ember boundary around it. `/test/fixtures/figure.html` shows the whole set.
- Because the fill is opaque, anything drawn before the business shows only outside it. That's how ripples and hatching get cut to the business's edge without a mask.
- A business that grows passes `grows` to `subject()`. The story is always the same: the business asks (a ripple), the boundary makes room, then the business grows into it. `test/figures.test.js` fails a business that grows past its boundary.
- A step drawn as a filled block looked like a rendering fault (a black box in dark theme).

## /engineering-department

- The first picture (`survey.js`) is a stage of about 17 seconds. It has no seek points, so low motion, no JavaScript, and print show its last frame.
- The loop does one lap per step: "Tell us", "It gets built", "You use it". In each lap the boundary makes room and then the business grows. Before 2026-11-20 only the outline changed, and Elliot noticed the business never moved.

## Home's first view

Elliot calls this part "awesome" (2026-11-19), so change it carefully.

- **The stage** is one continuous ember line he picked from a board of options. Each scene holds for its reading time (`readingTime` in `site/figures/stage.js`), because he said the text "disappears too quickly to read". `test/stage.test.js` fails a scene that says "family" or "Lisbon", because the line under the headline already says it. The stage waits for the pen (`data-delay` 2.6), so two ember lines never draw at once.
- **The pen on the headline** is a set of inline svgs on non-wrapping spans in the H1. An svg inside an inline span is placed against the font's line box, not the letters, so the marks are positioned from measured ink: the cap top is at about 0.31em and the baseline at about 0.94em. Safari draws `pathLength` dashes badly under `non-scaling-stroke`, so each mark's viewBox is in hundredths of an em.
- **Order on small screens**: under 760px the first screen is one column in the order H1, stage, field, descriptor, sub. From 1100px the first view is one screen.
- **Below the first view**, home is four questions and a close on a plain background. Elliot's picks are on the artifact "Chama Homepage Picks" (https://claude.ai/artifact/H9Lzf2LDNrjTDGenNv9xmz).

## /build's devices

`/build` shows each project's real pages scrolling inside a laptop and a phone (`drawDevices` in worlds.js).

- Cross-fading two identical device frames makes the bezels look thin halfway through, so the old frame stays opaque underneath until the new one is in.
- On a phone every project's devices are the same size (`devicesFit`), measured with `offsetTop` because the hidden words carry a slide.
- Pictures after the first load lazily, and neighbours load only once the pair on screen has arrived. Playwright's Chromium picks from `srcset` differently from installed Chrome.
- The last project's pictures keep scrolling until the section lets go, so the scroll never goes dead (Elliot, 2026-11-12).
- The devices must be gone before the next section's words arrive. A taller device or longer last words leave a gap between sections, which is why the last project's words are short on a phone.
- `--h` for this section is 100 + `data-open` + 135 per project (the test checks).
- /coaching's first figure (2026-12-05). The Nov 16 redraw of the old site's session drew a lit coin on a platform with a thick ember curve rising out of it to the top right, and Elliot saw it read as male anatomy. He'd felt it was off for weeks before he could name it. The ball plus the long rising shaft made the shape. Moving the same pieces around didn't help: a level arrow out of the same ball still read the same way lying on its side, and Elliot didn't like the new compositions either. What he liked was the old site's session (`original/assets/worlds.js`, drawSession): an open ember ring around the flame, and the line leaving level off the top of the ring. That drawing is back, in today's paint.
