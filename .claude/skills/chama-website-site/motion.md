# How sections arrive and leave, and why scrolling sometimes jitters

Each of these fixed something Elliot saw on his phone or laptop. If you change the mechanism, check that the fault doesn't come back.

## Timing lives in one place

On 2026-11-16 Elliot said the transitions "feel haphazard". Three pages had each invented their own timing. Now all timing comes from tokens.css and the `:root` of worlds.css. Words come in one after another, and a figure comes in after the words. The engine numbers each element's place in that order (`--i`), and no page may set it. The test fails a page that sets `--k`, sets its own `--i`, or forces `--in` or `--out` with `!important`, because that's how the per-page timings crept in.

## A section leaves all at once

Every part of a leaving section starts to fade at the same moment and fades over the same span (`goneOf`, `leaveFrom`, `EXIT_SPAN`). A part leaves early only where something would otherwise cover it (`mustGo`). The next section's words are timed from where they actually sit on screen (`arriveOf`), so the two sections cross-fade instead of leaving a gap. A figure box counts as a section's first words. Counting only the words looked right and made home worse (3 empty-screen misses became 6). On phones, where everything is in one column, the whole section rides up with the scroll like a normal page.

On a phone, words start to leave at about 85% of the way through a stuck section. A figure that finishes later than that is never seen whole there.

## The screenshot rig

`test/shots/run.mjs` scrolls every page and fails any stretch longer than a quarter screen where almost nothing is visible. It also checks how much of the screen each frame fills against a minimum. A section marked `data-fill` fails the run below it, and the rest are reported. Those floors came from Elliot's "a lot of awkward empty space" on 2026-11-16, and a redesign that uses space differently changes them. A still screenshot of a page's end won't show an exit, so look at frames around each one.

## Scrolling jitter

A phone and a laptop trackpad both scroll the page a frame or more ahead of any script. So anything a script holds still by writing a position each frame rides up with the page and snaps back. Only CSS scroll timelines and `position: sticky` keep up. That's why the stretch where a leaving word stays still (its "stand") is a CSS animation on `scroll(root)` (`--rel`, `--stand`, `data-stand`), and the old per-frame path runs only where `animation-timeline` isn't supported.

Anything that changes height while someone scrolls past it shakes every stuck section below it. Two real cases:

- The recording's captions on /engineering-department changed the box's height as each one appeared. They now share one grid cell from the first paint.
- The recording's play button appeared after the engine had measured the page, so the page grew 56px. Chrome kept the first measurement for the stand animation, and the last section's words slid 56px as it let go. The button now takes its space from the first paint, and `measure()` restarts the stand animation of anything it moves.

/build's devices, until the page was folded into /work on 2026-12-05, stood on the same scroll animation, which is how we learned that an animation on `translate` overrides an inline `translate`: their lift had to go on `transform`.

How to find this kind of fault: a headless browser and a scroll-then-measure script both show nothing. A headed window filmed through Chrome's screencast (`Page.startScreencast` over CDP) does. Put a magenta marker on the element, scroll with `Input.synthesizeScrollGesture` (touch or mouse), and track its top across `Page.screencastFrame`s. To test in Elliot's browser, use Comet's binary at `/Applications/Comet.app/Contents/MacOS/Comet` as `executablePath`. Synthetic gestures show the bounce only in some runs, so run each check three times. A sweep that scrolls each page in 120px steps and logs any change in `scrollHeight` finds height changes at every size.
