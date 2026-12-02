# Keeping scrolling cheap

- When a custom property changes on an element, Chrome restyles everything inside it, whether or not the children use it. So anything written every frame goes on the elements that read it, never on a container. That's why the shade behind the words is its own element (`.pin-shade`) and `--p` goes on each path, not on the svg. A `<g data-p>` may hold at most three elements (`test/figures.test.js`).
- `--u` is held still while an element is fully in and not yet leaving, and it's written only when its value changes. A new kind of element that reads `--u` some other way gets written every frame.
- The frame loop reads no layout. Positions come from `measure()`, which runs on scroll and when the page resizes. A layout read inside an animation frame forces that frame's style.
- A still page draws every other frame. Anything that must move every frame while the page is still registers itself in `stirred()`.
- `offset-path` along a long path is slow. A dot that rides a path is the round cap of a tiny dash, moved by `stroke-dashoffset`.
- A local variable in the frame loop that shares a name with an outer one breaks the engine with no error. A `var last` once turned the sky black. The tests don't catch this, so take a screenshot after any change to the loop.

## Measuring frame cost

Count restyled elements per frame, not milliseconds, because the count holds steady while milliseconds swing about 30%. Scroll 4000px with a touch gesture at 4x CPU slowdown, add up `elementCount` from the `UpdateLayoutTree` trace events, and divide by the number of `FireAnimationFrame` events. Throw away a run that didn't scroll the whole way or caught fewer than 50 frames. Only compare a before and an after from the same machine.
