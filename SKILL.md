---
name: web-design-archive
description: Content-first art direction and unified interactive motion systems. Invent distinct concepts, prove a signature prototype, build complete pages, and verify real browser and motion behavior. Includes optional shared-surface WebGL techniques for high-creativity briefs.
---

# Creative Web Design and Motion Prototyping

## Purpose

Turn a brief into an original page through content observation, art direction, motion invention and real browser verification. Do not choose a website to copy and do not treat animation as decoration.

For a highly creative brief, a normal landing page with a few reveals is not a successful result. Create one coherent visual protagonist and one shared interaction system. The page should have a recognizable idea even when its colors and logo are removed.

The archive's third-party source code, photographs and commercial fonts are not included. Use only assets the user owns or is allowed to publish.

## Choose the appropriate route

### Focused production page

For a clear business, product, portfolio or editorial requirement, use semantic HTML and the least complex rendering that serves the content. Do not force WebGL, shaders or a long scroll scene onto an ordinary task.

### Signature experience

Use this route when the user asks for an experimental, exceptional, highly creative or reference-level result. The default response is not "build the usual sections, then add particles."

1. Find one visual protagonist that can only belong to this brief: a material, a typographic structure, a causal process, a spatial model or a living data system.
2. Write three genuinely different dynamic concepts following `references/invention.md` and `references/concept-schema.json`.
3. For each concept, describe its shared state, geometry, typography role, input mapping and three visual keyframes before choosing libraries.
4. Choose the strongest mechanism and build the 5–15 second core interaction first. Review its start, middle and end states plus the pointer/input response before building the full page.
5. If the prototype is weak, change the mechanism. Do not disguise it with more particles, gradients, speed or decorative UI.
6. Expand into a complete page with semantic content, responsive composition, working navigation and controls, keyboard focus, useful text alternatives and reduced-motion behavior.
7. Verify the real result in a browser. Record the actual motion, inspect representative frames, test input and exports, and check that the animation settles. Never substitute a syntax check or screenshot for interaction verification.

## Business and production contract

For personal and commercial sites, visual invention and practical outcomes are equally important. A beautiful art experiment is not automatically a successful business site.

Define `projectType` and, for `personal` or `commercial`, a `business` object in the concept file:

- `audience`: who the page is for and what they already know.
- `offer`: the specific service, product, expertise or opportunity.
- `proof`: user-provided projects, experience, testimonials, credentials or other real evidence. Never invent customers, numbers, awards or testimonials.
- `primaryAction`: the next meaningful action and its real destination or behavior.
- `realContent`: which copy, media and facts are supplied or permitted. If the work is a fictional prototype, label it as an experiment instead of presenting invented business claims as real.

The visitor must be able to understand identity, offer and the next action without waiting through an intro. The main action must not be hidden behind spectacle.

Production requirements:

- Keep substantive business copy, services, cases, prices and contact details in semantic HTML. Canvas or WebGL may carry the visual protagonist, not replace the entire document.
- Provide meaningful titles and descriptions, real navigation, visible keyboard focus, readable contrast, touch-friendly controls and a reduced-motion path.
- Contact, download, filtering and form controls must have real outcomes. Never use empty links, fake submissions or fabricated live data.
- Avoid autoplay audio. Respect device capability, loading cost and the user's ability to skip animation.
- Test cancellation, rapid repeated input, resize, WebGL context loss where applicable, and error fallbacks.
- Use real browser evidence for overflow, requests, long tasks, input and rendering. Do not claim full accessibility compliance, perfect performance or award-level aesthetics from a checklist alone.

## The signature-system contract

For a high-creativity result, these questions must have concrete answers before implementation:

- **Protagonist**: what is the one thing the viewer watches or manipulates?
- **Shared state**: which normalized state or small set of states drives the whole scene?
- **Geometry**: what changes in space, structure, topology or material—not merely opacity?
- **Typography**: how does type participate as an actor, surface, anchor or instrument? A static headline over an animated background is not enough for a signature scene.
- **Input**: how does pointer, touch, scroll, keyboard or real data change the process rather than just start playback?
- **Continuity**: what preserves identity, orientation and content during the middle state?
- **Composition**: why is the first frame visually strong before motion begins?
- **Return path**: how can the user go back, reset or reach a stable readable state?
- **Degradation**: what remains when WebGL, JavaScript, motion or a network request is unavailable?

One strong system is usually better than six independent effects. Supporting transitions should clarify navigation and state, not compete with the protagonist.

## Prototype before the full page

A signature prototype must demonstrate all of these:

1. A strong initial composition, not an empty loading screen.
2. At least three distinct visual states driven by the same mechanism.
3. A meaningful middle state with real continuity.
4. Direct input that changes the process.
5. A readable end state and a way back.
6. An explicit static or reduced-motion presentation.

Run `node tools/check-concepts.mjs path/to/concepts.json` before implementation. The checker verifies structure, not creativity or taste. Reject generic ideas even when the JSON is valid.

Do not finish the navigation, footer and six sections first and then discover the hero has no interesting mechanism.

## Rendering is a consequence, not a style

| Need | Appropriate tool |
|---|---|
| Semantic sections, simple state changes, native controls | HTML + CSS |
| Shared-element navigation, filters, detail transitions | DOM + View Transitions with fallback |
| Shape-based diagrams, paths, typographic contours | SVG |
| Dense flow fields, trails, pixel-oriented drawings | Canvas 2D |
| Shared vertex deformation, perspective, spatial materials, lighting, texture distortion | Native WebGL and shaders |

WebGL is justified when geometry, material or lighting is the protagonist. It is not a badge of quality. Read `references/surface-rendering.md` before building a shared-surface scene.

Do not add a framework or large engine unless the project already uses it or the requirement clearly needs it. A small indexed mesh and a custom shader can be enough.

## Hard rejection criteria

Reject or revise the direction when any of these is true:

- The effect is only a named particle field, parallax layer, liquid gradient, custom cursor or entrance sequence.
- The page has many animations but no coherent protagonist or shared state.
- Typography stays outside the scene while the background supplies all the movement.
- Input only starts a canned clip, or a button is used to conceal that direct manipulation is weak.
- A mask reveal is presented as a substitute for spatial or structural transformation.
- The middle state loses orientation, content or continuity.
- The mobile version merely shrinks the desktop composition until the protagonist becomes insignificant.
- Reduced motion removes information, controls or the ability to reach a stable state.
- A large dependency, scroll hijack or long loading sequence is introduced without a content reason.
- The work depends on the reference site's recognizable combination of palette, typography, layout and signature mechanism.
- A technical demo is presented as world-class, user-approved or a complete commercial-site example without a separate aesthetic and business review.

Passing automated checks cannot rescue a generic concept.

## Reference-site boundary

When studying another site, investigate one abstract question at a time:

- How does one state drive several visual roles?
- How does typography participate in the geometry?
- How does an object preserve identity through a transition?
- How are media and rendering resources prepared before a state change?
- How does the animation settle, reverse or reduce motion?

Reconstruct the principle from the new content. Do not transplant a site's layout, source code, artwork, font, exact timing set or signature visual composition. The test is not whether the code looks different; it is whether the new page has its own reason to exist.

## Design and implementation references

- `references/invention.md`: concept generation, scene-state thinking and rejection criteria.
- `references/build.md`: content, composition, responsive layout and functional completeness.
- `references/motion.md`: continuous state, damping, transitions, scroll and input.
- `references/surface-rendering.md`: shared WebGL surfaces, texture typography, lighting, pointer deformation and lifecycle.

Read only the references relevant to the current prototype; do not turn them into a list of effects that must all be used.

## Local examples

### Shared WebGL surface

**FOLD is a rendering probe, not an approved visual benchmark.** It verifies shared geometry, typographic texture deformation, lighting, input, reversal and context recovery. It is not a complete commercial-site example and must not be presented as proof of world-class aesthetics. Do not reuse its acid palette, condensed display font or folding motif as a default answer.

`assets/demo-fold/` is an original example of a typographic poster carried by one three-dimensional mesh. Pointer input bends the surface; scroll moves it from plane to crease to roll. The typography and guides share the same geometry, lighting and return path.

```bash
node tools/serve.mjs assets/demo-fold 8792
```

Open `http://127.0.0.1:8792/?motion=on`.

### DOM and shared-element example

`assets/demo-architecture-v4/` demonstrates spatial assembly, filters, shared-image dialogs, mobile navigation and a motion switch using original procedural SVG artwork.

```bash
node tools/serve.mjs assets/demo-architecture-v4 8787
```

These are examples of two different routes, not templates to recolor. A new brief requires a new protagonist and mechanism.

## Browser verification

With the relevant server running:

```bash
node tools/browser-audit.mjs "http://127.0.0.1:8792" "audit-browser"
node tools/surface-audit.mjs "http://127.0.0.1:8792/?motion=on" "audit-surface" "assets/demo-fold/scene.json"
```

For the architecture example:

```bash
node tools/browser-audit.mjs "http://127.0.0.1:8787" "audit-browser"
node tools/motion-audit.mjs "http://127.0.0.1:8787" "audit-motion"
```

Requirements: Node.js 22+, Chrome or Chromium, and ffmpeg for video output. Override automatic detection when needed:

```bash
CHROME=/path/to/chrome FFMPEG=/path/to/ffmpeg AUDIT_TMP=/writable/tmp node tools/surface-audit.mjs "http://127.0.0.1:8792/?motion=on" "audit-surface" "assets/demo-fold/scene.json"
```

The surface audit accepts a scene description rather than assuming a particular demo's selectors. It checks phase progression, pointer deformation, scroll settling, PNG pixel export, reduced-motion stability, mobile overflow, long tasks and runtime errors. Adapt its scene JSON for a new page.

Automated download directories and headless user-activation behavior can differ. Verify a real download once through an actual browser click and inspect the resulting file; do not treat a generated blob URL as proof that a file was saved.

Passing checks proves technical behavior, not aesthetic quality. Always inspect the actual first, middle and final frames and operate the interaction yourself. Record `technical validation` and `aesthetic acceptance` separately. If the user does not approve the result, do not describe it as a finished design or promote the prototype to a benchmark.
