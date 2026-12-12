# Motion direction: make change itself the protagonist

Use this reference for experimental sites, portfolios, editorial experiences and commercial pages whose distinguishing feature is continuous motion. It is not a library of entrance effects. Do not require photography, textures, WebGL or a particular layout.

The unit of design is not an animated element. It is a **traceable change of relationships**: the same object, idea or interface becomes something else while the visitor understands what happened.

## 1. Write the motion sentence first

Complete this sentence from the brief, before choosing a renderer:

> When the visitor **[input]**, the same **[protagonist]** changes from **[state A]** through **[transitional relationship]** to **[state B]**, revealing **[new understanding or action]**.

Examples of genuinely different directions:

- A collection of case studies becomes a chronological route, then one case becomes the working canvas.
- A comparison table separates its columns into competing arguments; the selected argument becomes the new reading order.
- A sentence's clauses detach into a decision tree; choosing a branch rearranges the remaining sentence.
- A group of navigation links becomes a spatial index; the active link lends its underline to the page's progress indicator.
- Four process nodes exchange their connectors to explain dependencies; the selected process retains its node while the others become a dock.

If every subject can use the same sentence unchanged, the direction is still generic. Do not default to cards, a grid, a timeline or this document's examples.

## 2. Separate content, state and rendering

A real motion system has three layers:

1. **Content model**: stable IDs, labels, relationships, selected item, reading order and available actions.
2. **Motion model**: normalized progress, phase boundaries, selection, pointer target, current interpolated values and cancellation state.
3. **Renderer**: HTML geometry, SVG paths, Canvas drawing, optional WebGL, color and typography.

Do not encode the entire idea as a chain of CSS classes. Do not let each component own an unrelated timer. A scene may have one progress driver and a few clearly named input channels. All visual roles should read the same authoritative state.

A minimal motion map:

```json
{
  "id": "content-specific-name",
  "protagonist": "the stable thing whose identity survives",
  "stateDriver": "progress",
  "states": [
    {"id": "collection", "at": 0, "changes": ["position", "size", "path-d"]},
    {"id": "relationship", "at": 0.5, "changes": ["order", "position", "path-d"]},
    {"id": "focus", "at": 1, "changes": ["size", "position", "detail"]}
  ],
  "continuity": [
    {"selector": "[data-item]", "from": "collection", "to": "relationship", "properties": ["x", "y", "width", "height"]},
    {"selector": "[data-item]", "from": "relationship", "to": "focus", "properties": ["x", "y", "width", "height", "path-d"]}
  ],
  "input": {"scroll": "progress", "pointer": "local geometry", "keyboard": "selection and escape"},
  "cancellation": {
    "strategy": "latest-intent-wins",
    "returnPath": "reset restores the last stable collection",
    "cleanup": ["pending frames", "transition names", "traps", "temporary styles"]
  },
  "reducedMotion": {
    "staticState": "collection",
    "manualControls": true,
    "preserves": ["all copy", "navigation", "details", "actions"]
  }
}
```

Run `node tools/check-motion-map.mjs path/to/motion.json`. This rejects incomplete engineering contracts, not boring art direction. Opacity, color and background are supporting channels; they never count as structural change by themselves.

## 3. Choose a continuity mechanism, not an effect name

### A. Role transfer / shared element

An existing object acquires a new responsibility: index item → hero, chapter marker → navigation, selected option → workspace. Keep one semantic object whenever practical. Measure its old and new rectangles and interpolate actual geometry.

```js
const x = from.x + (to.x - from.x) * eased;
const y = from.y + (to.y - from.y) * eased;
const width = from.width + (to.width - from.width) * eased;
const height = from.height + (to.height - from.height) * eased;
element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
element.style.width = `${width}px`;
element.style.height = `${height}px`;
```

Do not scale a whole card until its text becomes blurry. Animate the outer rectangle and lay out meaningful text separately. A View Transition may take snapshots for a document/state exchange, but that is a different implementation from a persistent DOM element; do not falsely claim that a cloned snapshot preserves DOM identity.

**Good for**: portfolio detail, product configuration, tabs with a spatial relationship, expanding a data point.
**Reject when**: only a rectangular zoom is happening and no new meaning or interaction arrives.

### B. Coordinate reindexing

The same members move between coordinate systems: unordered collection → ranked axis → selected hierarchy. Their relationship is the content. Preserve item IDs and let position, order, connectors and labels explain the change.

**Good for**: process, comparison, chronology, filtering, dependencies, exploration.
**Reject when**: it is just a grid sliding sideways, or every item follows the same delayed translate.

### C. Structural connector / shared geometry

A line, path, bracket, boundary or word skeleton connects states. Its endpoints and curvature are derived from the objects it relates. When the layout changes, the structure reorganizes rather than playing an unrelated background loop.

SVG is often enough. Use actual path interpolation, compatible path commands or a shared point model. Preserve meaning when removing motion: the final diagram must still communicate the relationship.

**Good for**: flows, transformations, annotations, systems, causality, routes.
**Reject when**: it is a generic waveform, particle trail or decorative spline that could belong to any page.

### D. Whole-scene handoff

The outgoing scene does not simply fade away. Its active object, boundary, axis or typography becomes the incoming scene's organizing structure. Global background, foreground, header, stage and content read from the same phase. One scene relinquishes control at an explicit boundary; the next scene accepts it without a blank frame.

Use a scene ownership table:

| Scene | Owns | Receives | Hands over |
|---|---|---|---|
| Collection | members and their order | selection | selected member and axis |
| Relationship | connectors and comparison | selected member | geometry and reading focus |
| Detail | selected member and its controls | previous geometry | member back to its current index |

**Good for**: chapters with different jobs, story → evidence → action, navigation between real routes.
**Reject when**: it is a full-screen wipe used to hide that two pages are unrelated.

### E. Text as a changing system

Words can reorder, split into meaningful clauses, align to data, change measure or become labels on a diagram. Respect actual words, selection, screen-reader text and language wrapping. Do not scramble arbitrary letters as a default creative trick.

**Good for**: editorial arguments, instructions, poetry, semantic comparison, narrative indexes.
**Reject when**: giant type simply changes color, rotates or repeats a marquee.

### F. Continuous process input

Pointer, touch, scroll or keyboard changes a parameter in the process: curvature, ordering threshold, comparison position, focus or number of visible relationships. The response must be observable in the geometry itself. Moving a custom cursor or tilting a card is not sufficient.

Use different channels for different responsibilities, for example scroll → global phase, pointer → local curvature, click → selected identity. One channel must not unexpectedly overwrite another.

## 4. Compose a sequence, not a pile of scenes

A useful signature sequence normally contains:

1. **Establish**: a complete composition, identity, content and an obvious way forward.
2. **Relate**: spatial structure reveals a relationship that was not visible initially.
3. **Commit**: the visitor selects or manipulates something, and the interface reorganizes around that intent.
4. **Use**: the final state is stable enough to read, compare, configure or act.
5. **Return**: the same protagonist carries the visitor back without losing their place.

Not every site needs five phases or a long scroll. A two-screen tool can have a stronger transition than a ten-screen story. The minimum signature prototype is three **visually different** states; more states require new understanding, not more waiting.

For each phase boundary ask:

- What is visually preserved?
- What is allowed to leave?
- Which new information arrives?
- Can the visitor predict the reverse movement?
- Is there a stable stopping point before and after?
- Does this transition exist in the content model, or only in the renderer?

## 5. Timing is a hierarchy

Do not give every property the same duration and easing. A scene usually needs three layers:

- **Primary geometry**: the identity-carrying change, often 450–1000ms for an intentional navigation transition.
- **Structural compensation**: connectors, labels, surrounding layout and scene palette, overlapping the primary change.
- **Detail resolution**: fine labels, controls and local input, appearing once their container can support them.

These are starting ranges, not a signature style. Scroll-linked geometry follows scroll without a long trailing delay. Direct manipulation should respond in the next frame. Do not chain several long transitions before the visitor can act.

Use a small set of curves with distinct jobs:

```js
const smooth = t => t * t * (3 - 2 * t);
const segment = (p, start, end) => smooth(Math.max(0, Math.min(1, (p - start) / (end - start))));
const damp = (current, target, dt, tau) => current + (target - current) * (1 - Math.exp(-dt / tau));
```

`segment` maps overlapping story beats, not independent timers. `damp` uses elapsed time, not a frame-dependent fraction. Clamp a large `dt` when returning from a background tab and snap below a documented epsilon. Infinite ambience must not keep a page consuming frames when nothing changes.

Scroll progress should normally be native:

```js
const rect = stage.getBoundingClientRect();
const distance = stage.offsetHeight - window.innerHeight;
const target = Math.max(0, Math.min(1, -rect.top / Math.max(1, distance)));
```

A sticky viewport can hold the stage while the document retains native scrolling. Do not cancel every wheel/touch event, replace the scrollbar or force visitors through an intro. For explicit controls, set the model target directly and synchronize the scroll position; do not rely on smooth-scroll support to make the state arrive.

## 6. Interruption is part of the design

Write down the policy before implementing:

- **Latest intent wins**: rapid selections update the authoritative target immediately. Start the new geometry from its current rendered value, not from the obsolete origin.
- **Reverse**: reverse the same relationships, preserving the current selected item and its place in the collection.
- **Cancel**: Escape or a clear reset action reaches a stable state, releases temporary input ownership and restores sensible focus.
- **Pending work**: stale asynchronous responses cannot overwrite a newer selection. Use a sequence/token or an abort mechanism where relevant.
- **Resize**: measure from current state, recalculate targets and retain progress/selection; never leave stale off-screen rectangles.
- **Visibility**: suspend unnecessary rendering in hidden tabs and resume at the correct state without a giant time step.

Native View Transitions require special care: `finished` can reject when interrupted, callback updates are not necessarily committed in the same stack, and temporary `view-transition-name` values need cleanup in `finally`. A native `<dialog>` needs an intentional `cancel` path. Do not leave focus inside removed or visually collapsed content.

## 7. Accessibility and alternative presentations

Reduced motion is an equivalent way to navigate, not a blank static screenshot.

- Honor `prefers-reduced-motion` by default; provide a visible override when the product calls for it.
- A local Windows animation preference may produce a reduced-motion signal in Chromium. Do not silently remove all intentional transitions for a motion-focused prototype; expose an explicit, user-controlled `motion=on/off` choice while keeping the safe default.
- Manual phase and selection controls must work without scroll-linked interpolation or perpetual rAF.
- Preserve real headings, paragraphs, links, controls and accessible names. Do not place the only copy inside Canvas, SVG or an animated texture.
- Never require fine pointer precision, hover, dragging or rapid scrolling to reach content.
- Stop decorative infinite loops in reduced mode. Do not animate flashing, high-contrast full-screen oscillation or uncontrolled vestibular zoom.
- Maintain logical DOM order, visible focus, meaningful selected state, and a predictable Escape/return path.

Touch receives stable states and direct taps. A smaller screen needs a new composition, not merely a shrunken desktop stage.

## 8. Performance is continuity

A visually ambitious transition that drops frames is not finished.

- Pre-measure stable layout at phase boundaries; do not repeatedly read layout after writing styles in the same frame.
- Prefer transforms and opacity for independent labels. Animate outer geometry or SVG attributes only when the change requires them.
- Keep path/point counts bounded. Cache static values, reuse objects in hot loops and stop when settled.
- Prepare the next scene's resources before the handoff. Keep the previous frame usable until the next is ready.
- Only apply `will-change` around active work. Permanent layer promotion on a whole page wastes memory.
- Test on an actual mid-range touch device when available. A desktop browser with a mobile viewport is not device performance evidence.

## 9. Motion-specific review

Review actual playback, not a hero screenshot. At minimum capture the beginning, middle and end of both the forward and reverse transitions.

Reject the result when:

- The middle is an empty gap, an unreadable crossfade or an arbitrary rotation.
- A big effect is disconnected from the visitor's selection or the content's meaning.
- Everything moves with the same easing and stagger; there is no hierarchy.
- A static headline watches a decorative background animate.
- The only originality is a new palette, font, particle shape or 3D camera.
- The site becomes an effect browser with too little real content or no useful action.
- The effect works only in one direction, on the first click, or when input is slow.
- Reduced motion loses content or manual controls.
- The prototype copies a reference's recognizable combination of composition, typography, color and mechanism.

Record separately:

- `technical validation`: actual input, continuity, settling, reversal, errors and fallback checks.
- `aesthetic acceptance`: a human's assessment of composition, originality, clarity, rhythm and desirability.

The first can pass while the second fails. Never substitute a checklist for the visitor's judgment.


## 10. Same-document and cross-document transitions

These are not the same mechanism. Choose deliberately:

- **Persistent same-document scene**: the original DOM/SVG nodes continue to exist. You can verify object identity, retain local state and derive every intermediate frame. Best for a continuous workspace, comparison or spatial narrative.
- **Native same-document View Transition**: the browser captures old/new visual states. Useful for filtering, dialogs and discrete UI changes. Snapshots can preserve visual continuity but do not preserve the original node through both states.
- **Cross-document navigation**: two independently readable URLs participate in a same-origin View Transition where supported. Each document must work on its own; DOM identity does not survive a real document navigation.

For eligible multi-page sites, progressive enhancement can use:

```css
@view-transition { navigation: auto; }
```

Assign a shared `view-transition-name` only to the identity-carrying object, not the whole document. Keep header, media and content transitions coordinated, preserve the destination's reading position and provide meaningful titles/URLs. Avoid duplicate names. Restore state on `pageshow`, including back/forward-cache restoration, and skip transitional decoration when reduced motion is requested.

Do not build an SPA solely to obtain transitions. Do not delay a real link while assets are unprepared. If the browser, request or media fails, ordinary navigation must still work.

## 11. Executable transition review

`tools/surface-audit.mjs` accepts scene-specific selectors. A continuous DOM/SVG scene can declare:

```json
{
  "surface": false,
  "stage": "#sequence",
  "canvas": "#field",
  "phaseReadout": "#phase-number",
  "phases": [
    {"selector": "[data-progress='0']", "readout": "000"},
    {"selector": "[data-progress='0.5']", "readout": "050"},
    {"selector": "[data-progress='1']", "readout": "100"}
  ],
  "pointerPhase": "[data-progress='1']",
  "pointerElement": "#workspace",
  "pointerFractions": [[0.3,0.4], [0.7,0.6]],
  "pathSelector": "#field path",
  "continuity": {
    "elements": "[data-item]",
    "paths": "#field path",
    "pathCount": 48,
    "rapid": ["[data-item='a']", "[data-item='b']"],
    "selectedElement": "#sequence",
    "selectedAttribute": "data-selected",
    "expectedSelected": "b",
    "reset": "#reset"
  },
  "reverseScroll": true,
  "reducedScroll": true,
  "respectReducedMotion": true,
  "mobilePhase": {
    "selector": "[data-progress='1']",
    "readout": "100",
    "selected": "[data-item][aria-pressed='true']",
    "detail": ".detail"
  }
}
```

This is an example schema, not a required DOM structure. `pointerPhase` establishes the appropriate scene before pointer input; `pointerFractions` are relative to the target rectangle. `mobilePhase` sends a real touch start/end and checks that meaningful detail is exposed without horizontal overflow. `reverseScroll` drives the native scroll range backward. `respectReducedMotion` emulates the system preference and removes the explicit URL override.

The audit verifies DOM/SVG identity, geometry changes, path changes, latest intent and reset focus where configured. It also captures actual frames and checks settling, runtime exceptions and long tasks. See `assets/demo-transitions/scene.json` for a complete working example.

Inspect the video and first/middle/final frames yourself. Verify at least one real browser download and inspect its contents. Check the no-JavaScript presentation when required, and test actual touch hardware where available. An emulated viewport is not proof of physical-device performance; automated evidence cannot confer aesthetic approval.


## 12. Semantic zoom and interactive scene handoffs

Use semantic zoom when the content contains meaningful levels of abstraction: argument → evidence → mechanism → action, map → district → street, or collection → relationship → component. It is not a substitute for a 3D model and should not be used just to make a logo fly toward the visitor.

### One vector world, not enlarged screenshots

A nested SVG can keep a letter, diagram and workspace in one coordinate system. Nest each subsequent scene inside the frame that gives it meaning. Keep the camera and scene identities stable, and use logarithmic scale interpolation so zoom speed feels consistent across orders of magnitude:

```js
const zoom = Math.exp(Math.log(startZoom) + (Math.log(endZoom) - Math.log(startZoom)) * eased);
const transform = `translate(${viewportX / 2} ${viewportY / 2}) scale(${zoom}) translate(${-focusX} ${-focusY})`;
```

At each stable scale, compose a complete visual state rather than leaving a tiny, unreadable version of the previous scene. Typography, connectors and controls may change their level of detail, but the nested frames and camera preserve continuity. Do not rasterize a small heading and enlarge it until it becomes blurry. Hide off-screen detail deliberately when it costs rendering time or creates visual noise, not to disguise a missing transition.

The zoom must reveal new meaning or an action. A complete showcase can then add different but related mechanisms, such as typographic role changes, shared-frame handoffs and parameter control. These are demonstrations, not a requirement to put every mechanism on every commercial page.

### Keep input ownership separate

Scroll can control camera scale while pointer or a native range controls local geometry. One channel must not unexpectedly overwrite the other. The final state must be stable enough to read and use. Mobile can use direct stable phases instead of reproducing a long desktop scroll range; this is a composition choice, not removal of content.

### Choose the transition implementation that accepts rapid input

Native View Transitions can work well for a discrete open/close or shared-title handoff. During rapid internal navigation, however, snapshot coverage, update timing and temporary names can make input and cleanup harder. Do not force the API when persistent DOM geometry would be clearer.

A robust split can be:

- Native View Transition for opening and closing a full-screen experiment, with cleanup in `finally`.
- The same title element, FLIP or WAAPI geometry for rapid internal navigation. Commit the latest state immediately and start from the currently rendered rectangle.
- Explicitly non-interactive transition pseudo-elements and no stale names. Do not use a transition overlay as an excuse for missed clicks.

Cancel an obsolete transition and invalidate stale callbacks. Restore scroll ownership and focus on close. If native input behaves differently from synthetic input, record `elementFromPoint`, actual pointer/touch events and `navigator.userActivation.isActive` before deciding where the defect lives.

### Downloads are actions, not visual feedback

When a modal dialog is open, keep the temporary download anchor inside the active dialog rather than the inert page outside it. Generate a real file, use a meaningful filename and revoke its object URL after a sensible delay.

A status message such as “JSON generated” is not proof of a saved file. Check the actual download event and inspect the saved bytes. Browser automation can cancel downloads because of its environment, policy or control channel. If a minimal independent page shows the same environment failure, do not damage the working page to chase it. Record the blocked automated check separately from a real browser download that was clicked and verified. Never turn an unverified download into a passing test.

`tools/interaction-audit.mjs` exercises real pointer, keyboard and touch input, rapid selections, focus restoration, frame geometry, path changes and real downloads using a scene-specific `interactions.json`. It records failures rather than converting them into aesthetic or technical approval. See `assets/demo-depth/` for the complete example and `production.json` for its actual validation boundary.
