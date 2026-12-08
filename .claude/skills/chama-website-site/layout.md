# Layout traps

- Elliot's phone renders at about 364 by 610 CSS pixels with text at about 106% (set it with `Page.setFontSizes`, standard 17, through CDP). A plain 390-wide emulator hides most of the crowding he sees.
- The sticky layout is `html.pin`, and the sticky element is `.pin`. A bare `.pin { ... }` rule also styles `<html>` and turns the page into one clipped screen. So every rule for the sticky element is `.world > .pin`, and the code finds one with `closest(".world > .pin")`. The test fails a selector that starts with a bare `.pin`.
- `boot.js` and the engine decide on the sticky layout with the same media query (the test checks). If the engine hasn't started 4 seconds after the HTML has loaded (`DOMContentLoaded`), the boot snippet removes `html.pin`, because otherwise the words stay hidden.
- When the layout drops to one column, `layFlat()` undoes what the frame loop wrote. Anything new the loop writes needs an undo added there. Check at 610x364 and 640x360, and resize from wide to narrow and back.
- The header row is full. Buttons are sized in px and their text in rem, so a breakpoint guessed from the font size is wrong. To check it, sweep every width from 300 to 1200px at default fonts of 16, 17, and 20px. Look for anything in `.top-end` passing the right padding and any `.nav-link` that wraps, and compare against the `main` branch served on another port.
- A page's class name can collide with one in base.css. Home's `.qa` once picked up the objections list's border. Home's logo selectors once dashed the header logo, which is `svg.mark`. The test fails home styles that select the logo's classes.
- `.backed` puts a soft patch of the background behind text so grid lines don't cross words. With more than 16px of sideways inset, it widened a 364px phone page to 420px.
- A section that scrolls under the fixed header shows through it, unless there's a strip behind the header (`data-strip`).
- Pressed states use the `scale` property, not `transform`, so they combine with the transforms the engine writes.
- Chrome counts an element for LCP the first time it paints at any opacity, so entrance animations start at 0.01, not 0.
- base.css caps every svg at `max-width: 100%`. A decoration that must overflow its word needs `max-width: none`.
