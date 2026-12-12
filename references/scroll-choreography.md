# Continuous scroll choreography

Use this reference when a brief calls for a long page, a sequence of transitions, or several kinds of motion in one document. It is a vocabulary for choosing mechanisms, not a mandate to use every one.

## Start with the changing relationship

For each narrative beat, answer:

- What real information or useful action belongs here?
- Which object, word, boundary, path or role survives the change?
- What is structurally different at the beginning and end?
- Does scroll explain this change better than a direct control?
- What can the visitor do at the stable end state?

If the answer is only “make this section appear”, do not add a signature scene. A complete page may contain one exceptional mechanism and several quiet, readable sections. An atlas is a deliberate exception: its subject is the comparison of mechanisms themselves.

## Eighteen reusable directions

The names below describe transformations, not preset visual skins. `assets/demo-atlas/data.mjs` records concrete subjects, states, inputs, return paths and reduced-motion alternatives for the executable examples.

| Direction | Structural transformation | Appropriate content reason |
|---|---|---|
| Semantic zoom | Scale reveals a new information level | Overview → region → component; argument → evidence → detail |
| Topological reindexing | Members change coordinate systems and connectors | List → dependency network → selected center |
| Boundary morphing | A line becomes a container, divider or layout axis | Emphasis → grouping → allocation of responsibility |
| Shared DOM identity | The original node acquires a new role and returns home | Index title → article heading; selected item → workspace |
| Whole-scene handoff | A supporting object takes over the entire composition | Question → connection → answer; story → proof |
| Cross-document continuity | A shared visual identity crosses real URLs | Independent pages with a meaningful object in common |
| Typographic measure | Line length and breaks expose semantic hierarchy | A complex sentence becomes a clear argument |
| Text on a path | Reading travels through meaningful stations | Sequence, route, chronology, process |
| Semantic roles | Existing words exchange emphasis and reading order | Evidence → explanation → decision |
| Distance falloff | Proximity changes hierarchy and available space | Exploration, spatial focus, neighboring relationships |
| Spring propagation | An action travels through unequal constraints | Dependent steps, linked values, physical handoff |
| Rank threshold | Values crossing thresholds reorder real content | Weighting, prioritization, comparison |
| Circular index | Boundary crossing preserves identity without a hard reset | Repeating collections, cyclic time, looped navigation |
| Time as layout | A shared time parameter changes layout and density | Day/night reading, schedule, temporal context |
| Overlapping timeline | Different roles lead, overlap and yield | Title → evidence → action with no lockstep stagger |
| Split comparison | A movable boundary exchanges space and priority | Before/after, alternatives, competing arguments |
| Latest intent | A new target takes over from rendered geometry | Rapid selection, changing configuration, interruption |
| Structural cutaway | Surface layers reveal the structure beneath | Explanation of composition, system anatomy, hidden dependencies |

Do not select by novelty alone. Pick the mechanism whose change makes the content easier to understand or use. Avoid repeating scale + rounded rectangles + a curved connector as the answer to every brief.

## One native document, local scene ownership

Use the document's own scroll position. A sticky stage can hold a scene while its parent supplies scroll distance; do not put every stage in a nested scrolling box or cancel normal wheel/touch behavior.

When adapting an embedded experiment, remove inherited `overscroll-behavior:contain` from a native-story stage. Even with `overflow:hidden`, it can prevent scroll chaining to the document and make wheel input appear frozen. Set `overscroll-behavior:auto` and test real wheel input from the stage center, not only from the scrollbar or an outside control.

```js
const range = Math.max(1, section.offsetHeight - innerHeight);
const target = Math.max(0, Math.min(1, -section.getBoundingClientRect().top / range));
```

For non-scroll-led scenes, use their actual entry into the viewport to introduce a stable state. A local slider, pointer, drag, selection or link can then take ownership without scroll unexpectedly resetting it.

Keep three kinds of state separate:

1. **Document state**: current chapter and overall reading progress.
2. **Scene state**: normalized target, rendered progress, selected item and local input.
3. **Tour state**: optional guidance, which is always subordinate to real user input.

Scroll updates a scroll-led scene without writing a new scroll position back. Explicit phase buttons may synchronize document position when necessary. This separation prevents an adjacent chapter from pulling the visitor back into the previous one.

## Handoffs need an object and a reason

Before two adjacent scenes meet, decide what one lends to the other: a boundary, a selected item, a reading axis, a color field, a route, or simply a completed idea. Do not force unrelated scenes to share fake geometry.

A handoff is not necessarily a full-screen wipe. It can be a title yielding its measure to evidence, a selected node becoming the next chapter's center, or a completed scene remaining readable as the next enters. Preserve a recognizable middle frame and a stable final composition.

A gallery of motion techniques is not automatically a coherent commercial page. For production work, derive a smaller sequence from the content: establish → relate → commit → use → return. Do not pad a short brief with eighteen unrelated scenes.

## Timing and direct manipulation

- Scroll-led primary geometry follows the document closely. Long damping makes input feel detached.
- Direct manipulation updates its target in the next frame. Connectors and secondary detail may follow with their own constraints.
- Overlap roles through named time intervals instead of assigning every element the same delay.
- Stop rendering when settled or outside the active viewport region. Decorative loops must not keep off-screen scenes alive.
- Re-measure actual viewport and scroll range on resize. Do not mistake a section's full scroll distance for its visible height.

## Reversal, interruption and fallback

Every direction needs a reverse policy, not just a reset button:

- Scroll reverses the same spatial relationship.
- A shared node returns to its recorded original parent and sibling position, then restores focus when appropriate.
- Rapid choices update the authoritative target immediately; obsolete timers, frames and animation callbacks cannot win later.
- Wheel, touch, keyboard and explicit pause cancel guided scrolling. The tour never treats its own pause button as a reason to restart.
- Reduced motion exposes stable states, all content and working controls without perpetual animation.
- Cross-document effects are progressive enhancement. The independent pages and ordinary links remain useful without them.

## Executable review

`assets/demo-atlas/` deliberately places all eighteen mechanisms in one native-scroll document to make their differences inspectable. It is a technical atlas, not a default composition or an aesthetic benchmark.

```bash
node tools/serve.mjs assets/demo-atlas 8800
node tools/check-atlas.mjs
node tools/atlas-story-audit.mjs "http://127.0.0.1:8800/?motion=on" "audit-atlas"
```

The story audit exercises all desktop and mobile states, local input, reset, shared-node identity and focus, rapid chapter switching, frame cleanup, real wheel interruption, explicit tour pause, real A/B navigation, reduced motion and runtime errors. Inspect the contact sheets and operate the page; passing these checks does not establish originality or aesthetic quality.
