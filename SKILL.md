---
name: web-design-archive
description: Content-first creative web design and motion prototyping. Generate three distinct dynamic concepts, validate their structure, build a focused prototype, then implement and verify a complete page with real browser audits.
---

# Creative Web Design and Motion Prototyping

## What this skill does

Turns a brief into an original page through content observation, art direction, motion invention and real browser verification. It does not choose a site to copy and does not treat animation as decoration.

The archive's third-party source code, photographs and commercial fonts are not included. Use only assets the user owns or is allowed to publish.

## Default workflow

1. **Build the content model**: business, audience, essential content, actions, assets and constraints.
2. **Write the design thesis**: who it is for, the visual protagonist, intended character, composition and anti-goals.
3. **Inspect real assets**: image subject, crop room, resolution, color, font variants and publishing rights. Never use a gradient block as a photograph substitute.
4. **Invent three dynamic concepts**: read `references/invention.md`, write cards following `references/concept-schema.json`, and make them differ in spatial model, time model or input model—not just appearance.
5. **Prototype before the full page**: run `node tools/check-concepts.mjs path/to/concepts.json`, then build a 5–15 second core interaction with real assets. Reject or revise weak mechanisms instead of patching them with more effects.
6. **Implement the complete page**: semantic HTML, responsive composition, working navigation and controls, keyboard focus, alt text and reduced-motion behavior. Do not add a framework unless the project already uses one.
7. **Verify and review**: run static and motion audits, inspect screenshots and video, and change one visual variable at a time.

Read `references/build.md` for design decisions and `references/motion.md` for implementation patterns.

## Required quality gates

A concept is not ready when any of these are true:

- Replacing the brand leaves the motion unchanged and equally meaningful.
- It is only a named effect: parallax, floating particles, liquid gradients or a custom cursor.
- Input merely starts playback; it cannot influence the process.
- The middle state loses orientation, content or continuity.
- Reduced motion removes information or controls.
- The prototype depends on a long wait, scroll hijacking or a large dependency without justification.

A concept card describes a rule. A prototype proves the rule. A polished screenshot alone never proves the interaction.

## Concept card check

From this skill directory:

```bash
node tools/check-concepts.mjs references/concepts-architecture.json
```

This checks structure, required fields, state count, input diversity and fallback coverage. It cannot judge originality or taste.

## Local demo

The included architecture demo uses original procedural SVG artwork and system fonts, with no third-party assets.

```bash
node tools/serve.mjs assets/demo-architecture-v4 8787
```

Open `http://127.0.0.1:8787`.

The spatial hero splits one illustration into seven structural bays. Scroll assembles them, the button explodes or assembles them, and pointer input adjusts the viewing angle. Project filters, shared-image dialogs, mobile navigation and a motion switch are included.

## Browser verification

With the demo server running:

```bash
node tools/browser-audit.mjs "http://127.0.0.1:8787" "audit-output"
node tools/motion-audit.mjs "http://127.0.0.1:8787" "audit-motion"
```

Requirements: Node.js 22+, Chrome or Chromium, and ffmpeg for video output. Override automatic detection when needed:

```bash
CHROME=/path/to/chrome FFMPEG=/path/to/ffmpeg AUDIT_TMP=/writable/tmp node tools/motion-audit.mjs "http://127.0.0.1:8787" "audit-motion"
```

The audits check horizontal overflow, image decoding, placeholder links, used fonts, runtime exceptions, same-origin request failures, external dependencies, common demo interactions, spatial geometry, scroll settling, long tasks and reduced-motion behavior. They save screenshots and `motion.mp4`.

Passing checks prove technical behavior, not aesthetic quality. Always inspect the actual frames and interactions.

## Source research

When studying another site, investigate one concrete question at a time: how a shared element moves, how media is prefetched, how a transition settles, or how reduced motion is handled. Do not redistribute source code or assets without permission, and do not transplant a site's layout into a new brief.
