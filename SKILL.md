---
name: web-design-archive
description: Motion-first creative direction for exceptional personal and commercial websites. Invent original continuous transitions, semantic zoom, shared-element choreography, scene handoffs and direct manipulation from the brief, then verify real browser playback, interruption and reduced-motion behavior. No reference site copying or photography, texture, WebGL or framework requirement.
---

# Creative Web Design and Motion Prototyping

## Purpose

Turn a brief into an original page through content observation, art direction, motion invention and real browser verification. Do not choose a website to copy and do not treat animation as decoration.

For a highly creative brief, a normal landing page with a few reveals is not a successful result. Create one coherent visual protagonist and one shared interaction system. The page should have a recognizable idea even when its colors and logo are removed.

The archive's third-party source code, photographs and commercial fonts are not included. Use only assets the user owns or is allowed to publish.

## Choose the appropriate route

### Focused production page

For a clear business, product, portfolio or editorial requirement, use semantic HTML and the least complex rendering that serves the content. Do not force a scroll spectacle onto an ordinary task. UI conventions, readable layout, useful components and accessibility remain necessary, but they are not a substitute for motion direction.

### Signature motion experience

Use this route when the user asks for an experimental, exceptional, highly creative or reference-level result. **The change itself must become the protagonist.** Do not default to photography, textures, 3D, a grid-to-timeline demo or a normal landing page with effects added afterward.

1. Establish the content truth: audience, offer, proof, meaningful actions, relationships in the content, and the information that makes this a complete site rather than a short demo.
2. Read `references/motion-direction.md`. Write a motion sentence that identifies input, a stable protagonist, an unexpected but understandable transformation, and what the visitor learns or can do afterward.
3. Write three genuinely different dynamic concepts following `references/invention.md` and `references/concept-schema.json`. Vary continuity, topology or input—not just palette, timing or renderer. Type, data, components, paths or the page itself can be the protagonist.
4. Write `motion.json` with `states / continuity / input / cancellation / reducedMotion`. Run `node tools/check-motion-map.mjs path/to/motion.json`. At least three different states need shared-object handoffs; opacity and color alone are not structural transformations.
5. Prove the core transition before building a full page: grid is not always the start, a detail page is not always the destination, and an arbitrary 3D scene is not an upgrade. Use the simplest medium that can carry the intended geometry.
6. For a long page or several different transformations, read `references/scroll-choreography.md`. Choose mechanisms from the content relationship; preserve native document scrolling, assign local input ownership, and design the object or idea that each scene hands to the next. Do not repeat one scale-and-card template or force all 18 atlas mechanisms into a production page.
7. Inspect actual start, middle and end frames plus pointer/input response in both directions. Test rapid repeated intent, reversal, cancellation, focus restoration and a stable reduced-motion presentation.
8. If the prototype is weak, change the mechanism or visual direction. Do not disguise it with more particles, gradients, speed, decorative UI, giant type, procedural 3D or extra code.
9. Expand into the full narrative with semantic content, meaningful actions, responsive composition, working navigation and controls, keyboard focus and useful text alternatives. A motion study must be labeled as such rather than pretending to be a commercial website.
10. Verify the real result in a browser. Record actual motion, inspect representative frames, test input and exports, and check settling. Separately run an adversarial review for thin content, generic composition, derivative styling, meaningless transitions and weak interaction.

For an explicitly image-led brief, `references/photography-narrative.md` is optional. It is not the default route and must not turn a motion brief into a photography showcase.

## Content and medium contract

For a personal or commercial site, truthful content, useful actions and a coherent motion idea matter more than the novelty of the renderer. Photography and material rendering are optional media, not quality requirements.

- **Prove the medium first**: a distinctive typographic system, meaningful diagram, interactive component, real data structure or real product model can be the protagonist. Do not choose raw 3D merely because it sounds advanced.
- **Do not invent an asset dependency**: when the brief asks for motion and transitions, original HTML, CSS and SVG are sufficient. Use supplied or licensed imagery only when it genuinely serves the content.
- **Do not fake evidence**: no invented customer results, fictitious live data or technical probes presented as finished commercial work. If the content is fictional, label the experiment clearly.
- **Require narrative substance**: a signature personal/commercial page normally needs several meaningful beats, such as promise → proof → mechanism → detail → use → action/support. Do not pad or add long empty scrolling to make the site feel bigger.
- **Give motion a narrative job**: position, geometry, reading order and transitions should reveal a relationship or enable an action. Do not use a transition just because it looks technical.
- **Keep the practical path complete**: read, compare, understand, configure, download, contact or purchase as appropriate. `Save frame` is not a substitute for a real business action.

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
- **Geometry**: what changes in space, structure, topology or reading order—not merely opacity?
- **Typography**: how does type participate as an actor, label, boundary, measure or instrument? A static headline over an animated background is not enough for a signature scene.
- **Input**: how does pointer, touch, scroll, keyboard or real data change the process rather than just start playback?
- **Continuity**: which stable selector, element or geometric identity survives every handoff, and what remains understandable in the middle state?
- **Scene ownership**: which scene owns input at each phase, and exactly what does it hand to the next scene?
- **Cancellation**: when a new intent arrives mid-transition, does the latest win from the currently rendered geometry without stale callbacks, lost focus or stranded temporary styles?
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

For signature, personal and commercial work, also write `production.json` with meaningful story beats, reviewed assets, real actions and separate technical/aesthetic review states. Run `node tools/check-production.mjs path/to/production.json`. It rejects thin narratives, missing assets, fake actions and unsupported aesthetic approval. A pending or rejected aesthetic review must not be presented as a completed design.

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

- `references/motion-direction.md`: **required for signature motion**. Motion sentences, six continuity mechanisms, scene handoffs, input ownership, interruption, reduced motion and playback review.
- `references/scroll-choreography.md`: **required for continuous long pages**. Eighteen transformation directions, native-scroll orchestration, local ownership, natural handoffs and executable review.
- `references/invention.md`: concept generation, scene-state thinking and rejection criteria.
- `references/build.md`: content, composition, responsive layout and functional completeness.
- `references/motion.md`: continuous state, damping, transitions, scroll and input.
- `references/surface-rendering.md`: shared WebGL surfaces, texture typography, lighting, pointer deformation and lifecycle.
- `references/photography-narrative.md`: original image production, asset rejection, consistent variants, cinematic storytelling and complete product narratives.

Read only the references relevant to the current prototype; do not turn them into a list of effects that must all be used.

## Local examples

### Eighteen mechanisms in one continuous scroll

`assets/demo-atlas/` is **MOTION ATLAS, a technical comparison atlas, not an aesthetic benchmark or a production-page template**. All 18 mechanisms live in one native-scroll document: scroll to encounter spatial, handoff, typographic, manipulation, continuous-state and transition systems. No experiment selector or nested stage scrolling is required. It supports local input, forward/reverse states, guided-scroll interruption, stable reduced-motion controls and real A/B documents.

```bash
node tools/serve.mjs assets/demo-atlas 8800
node tools/check-atlas.mjs
node tools/atlas-story-audit.mjs "http://127.0.0.1:8800/?motion=on" "audit-atlas"
```

Open `http://127.0.0.1:8800/?motion=on`. Read `references/scroll-choreography.md` for the mechanisms' appropriate content uses and composition rules. The atlas proves breadth; a real brief still needs its own protagonist and a selective, coherent sequence.

### Complete motion showcase

`assets/demo-depth/` is **DEPTH, a complete technical showcase, not an approved aesthetic benchmark or a universal template**. One nested SVG camera travels from a letter into a relationship and then a usable mechanism before exiting to a new content index. Three full-screen laboratories demonstrate typographic reordering, frame handoffs and continuous parameter input without photography or 3D.

```bash
node tools/serve.mjs assets/demo-depth 8798
node tools/surface-audit.mjs "http://127.0.0.1:8798/?motion=on" "audit-depth" "assets/demo-depth/scene.json"
node tools/interaction-audit.mjs "http://127.0.0.1:8798/?motion=on" "audit-interaction" "assets/demo-depth/interactions.json"
```

Open `http://127.0.0.1:8798/?motion=on`. Try forward/reverse zoom, all three laboratories, rapid navigation, native range keys, Escape, touch and the real JSON downloads. Internal rapid navigation deliberately uses persistent DOM geometry rather than making View Transitions mandatory. Read `production.json` for actual technical evidence, aesthetic pending status and the current automated-download environment limitation.

### Continuous DOM and SVG handoffs

`assets/demo-transitions/` is **RELAY, a motion-mechanism probe, not a template or an approved visual benchmark**. Four persistent DOM objects and 48 persistent SVG paths change from collection to connected sequence to a selected workspace. Pointer input changes real path geometry. It includes three different concept candidates and a machine-readable motion contract.

```bash
node tools/serve.mjs assets/demo-transitions 8797
node tools/surface-audit.mjs "http://127.0.0.1:8797/?motion=on" "audit-transitions" "assets/demo-transitions/scene.json"
```

Open `http://127.0.0.1:8797/?motion=on`. Try forward/reverse scroll, rapid selections, Escape, motion off, touch and the real JSON download. Do not reuse its four cards, colors, title or grid-to-timeline structure as the default answer to a new brief.

### Optional rendering probes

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

The surface audit accepts a scene description rather than assuming a particular demo's selectors. It checks phase progression, pointer deformation, scroll settling, PNG pixel export, reduced-motion stability, mobile overflow, long tasks and runtime errors. Adapt its scene JSON for a new page. For HTML/CSS/SVG scenes set `surface: false`; `pointerPhase` establishes the state for direct input and `pointerElement` + `pointerFractions` locate it. `pathSelector` verifies actual geometry changes, not just different screenshots. WebGL scenes use `surface: true`.

For continuous navigation, `continuity` can declare stable element/path selectors, rapid-input targets, the selected-state attribute and reset control. The audit then checks DOM/SVG identity, structural geometry across handoffs, latest-intent selection and focus restoration. `reverseScroll`, `mobilePhase` and `respectReducedMotion` add real reverse-scroll, touch and system-preference checks. Uneven phase positions can use a `{progress, readout}` array for `reverseScroll`. See `assets/demo-transitions/scene.json` and `references/motion-direction.md`; these options do not prove originality or aesthetics.

For multiple interactive experiments, `tools/interaction-audit.mjs` takes a scene-specific `interactions.json` and exercises actual pointer, keyboard and touch input, including rapid navigation, stable identities, geometry, focus restoration and real downloads. See `assets/demo-depth/interactions.json`. A canceled browser download must remain a failed or environment-blocked check, never a visual-success claim.

Automated download directories and headless user-activation behavior can differ. Verify a real download once through an actual browser click and inspect the resulting file; do not treat a generated blob URL as proof that a file was saved.

Passing checks proves technical behavior, not aesthetic quality. Always inspect the actual first, middle and final frames and operate the interaction yourself. Record `technical validation` and `aesthetic acceptance` separately. If the user does not approve the result, do not describe it as a finished design or promote the prototype to a benchmark.
