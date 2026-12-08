# How the scroll engine works

The engine is `assets/worlds.js`, `assets/worlds.css`, and `assets/sky.js`. The code calls each full-screen section of a page a "world", and the background colour scheme behind it a "ground" (paper, grid, tides, or ember). `test/engine.test.js` checks most of what follows, and `/test/fixtures/engine.html?theme=dark&motion=low` shows it in a browser.

## Sections

- A `<section class="world" data-world="...">` sticks to the screen for a while as you scroll, unless it says `data-pin="off"`. The part that sticks is its direct child `.pin`.
- How long it sticks is `--h`, in hundredths of a screen. Without it the section sticks for one and a half screens, and the test fails a built page that leaves it out, because sections with no `--h` once scrolled past before their words were readable.
- A section's contents go in a `.frame` with one of the five `data-layout`s in worlds.css. A figure's size comes from its cell through `--ar`.
- Two sections in a row on the same ground look like one section. Where the sky isn't drawn (low motion, no WebGL, one column), a change of ground gets a thin line instead.

## The three variables

- `--u` and `--e` go on the elements that read them (`U_READERS`). `--u` is how far a section has come in, and `--e` how far it has gone out.
- `--p` goes on each `[data-p]` element. It runs from 0 to 1 while the section is stuck.
- `--p` is registered with a starting value of 1, so a figure drawn as "complete at 1" is whole anywhere nothing writes it: no JavaScript, one column, low motion, print. Under `html.pin`, worlds.css sets it to 0 before the first paint, so figures never flash complete.
- A path with `data-morph` changes shape as `--p` moves. The shapes must use the same commands with different numbers. This is done in JavaScript because Safari can't animate `d` in CSS. `kit.morph()` writes the attribute.

## Stages

`[data-stage][data-duration="<seconds>"]` plays its `[data-p]` children over time instead of over scroll. It starts when 60% of it is in view, pauses when it leaves view or the tab is hidden, and never loops. Its buttons use `data-stage-action`, `data-stage-seek`, and `data-stage-step`, and arrow keys step through it. In low motion it's a stepper with no autoplay.

## Theme and motion

`site/parts/boot.js` sets `data-theme` and `data-motion` on `<html>` before the first paint, from `localStorage`. It adds `html.pin` (the sticky layout) when the screen has room. The Display control saves the choice. A motion change reloads the page, because the engine reads motion once at load. A theme change dispatches `chama:theme` on `document`, and the sky eases between palettes over 250 ms.

## The sky

Each ground has a light and a dark palette at the top of `sky.js`. Each ground's main colour must match its `--ground` in tokens.css, so low motion and the sky agree (the test checks this). Neighbouring grounds blend over about a fifth of a screen.

## The router

The router swaps `<main>` when you follow a link between pages, so the sky keeps running.

- Scripts inside `<main>` never run after a swap. Handlers for anything inside it are delegated from `document`, and per-page setup listens for `chama:swapped`.
- `PAGES` in worlds.js must match the `inRouter` pages in `site/site.js` (the test checks). A page swaps in only if the running page already has its scripts and stylesheets; anything else gets a full load. Low motion has no router.
- `pushState` never moves `:target`, so the router marks the entry with `.is-target`, and a target style needs both selectors.
- The browser doesn't scroll to an anchor that's already "in view" inside a stuck section, so the router does that scrolling itself (`anchorY()`, `pinnedY()`, `toHashTurn`).
- Removing a class while its animation runs restarts or cuts the animation, so `.nav-enter` stays until its animations finish, and `html.routed` never comes off.
- The cross-page fade is opted into by an inline `<style>` under `<title>`. An `@view-transition` in a stylesheet that's still loading counts as none.
- Playwright's `route()` cancels every cross-document transition, so test them with CDP network throttling instead.
- Speculation rules list only named public pages. A prefetch carries cookies, and a wildcard once prefetched a magic link's callback.
