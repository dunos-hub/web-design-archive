import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validateMotionMap } from './check-motion-map.mjs';

const fixture = JSON.parse(fs.readFileSync(new URL('../assets/demo-transitions/motion.json', import.meta.url), 'utf8'));
const change = callback => {
  const map = structuredClone(fixture);
  callback(map);
  return validateMotionMap(map);
};

test('accepts a complete continuous motion contract', () => {
  assert.deepEqual(validateMotionMap(fixture), []);
});

test('rejects fewer than three visual states', () => {
  assert.match(change(map => { map.states = map.states.slice(0, 2); }).join('\n'), /at least three/);
});

test('rejects an opacity-only state', () => {
  assert.match(change(map => { map.states[1].changes = ['opacity', 'color']; }).join('\n'), /structural change/);
});

test('rejects unordered progress and incomplete endpoints', () => {
  const errors = change(map => { map.states[1].at = 0.75; map.states[2].at = 0.65; });
  assert.match(errors.join('\n'), /strictly increasing/);
  assert.match(errors.join('\n'), /cover progress 0 and 1/);
});

test('requires shared geometry through every scene handoff', () => {
  assert.match(change(map => { map.continuity = []; }).join('\n'), /at least one shared object/);
  assert.match(change(map => { map.continuity = map.continuity.slice(1); }).join('\n'), /shared-object handoff/);
  assert.match(change(map => { map.continuity[1].properties = ['opacity']; }).join('\n'), /structural geometry/);
});

test('requires explicit cancellation and a useful reduced-motion path', () => {
  assert.match(change(map => { delete map.cancellation.returnPath; }).join('\n'), /returnPath/);
  assert.match(change(map => { map.cancellation.cleanup = []; }).join('\n'), /cleanup/);
  assert.match(change(map => { map.reducedMotion.manualControls = false; }).join('\n'), /manualControls/);
  assert.match(change(map => { map.reducedMotion.preserves = []; }).join('\n'), /preserves/);
});

test('rejects unknown states and real-input omissions', () => {
  assert.match(change(map => { map.reducedMotion.staticState = 'missing'; }).join('\n'), /declared state/);
  assert.match(change(map => { map.input = {}; }).join('\n'), /process input/);
});
