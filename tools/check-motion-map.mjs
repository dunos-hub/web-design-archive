#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const structural = new Set([
  'x', 'y', 'position', 'width', 'height', 'size', 'scale', 'rotation',
  'clip-path', 'path-d', 'path-points', 'order', 'topology', 'grid',
  'layout', 'shape', 'perspective', 'measure', 'font-size', 'letter-spacing'
]);
const nonStructural = new Set(['opacity', 'color', 'background', 'background-color', 'visibility']);
const text = value => typeof value === 'string' && value.trim().length > 0;
const strings = value => Array.isArray(value) && value.length > 0 && value.every(text);

export function validateMotionMap(map) {
  const errors = [];
  if (!map || typeof map !== 'object' || Array.isArray(map)) return ['root must be an object'];
  for (const field of ['id', 'protagonist', 'stateDriver']) {
    if (!text(map[field])) errors.push(`${field} must be a non-empty string`);
  }
  if (!Array.isArray(map.states) || map.states.length < 3) {
    errors.push('states requires at least three distinct visual states');
    return errors;
  }
  const ids = new Set();
  const positions = new Set();
  map.states.forEach((state, index) => {
    const prefix = `states[${index}]`;
    if (!state || typeof state !== 'object' || Array.isArray(state)) {
      errors.push(`${prefix} must be an object`);
      return;
    }
    if (!text(state.id)) errors.push(`${prefix}.id must be a non-empty string`);
    if (ids.has(state.id)) errors.push(`${prefix}.id is duplicated: ${state.id}`);
    ids.add(state.id);
    if (typeof state.at !== 'number' || !Number.isFinite(state.at) || state.at < 0 || state.at > 1) {
      errors.push(`${prefix}.at must be a finite number between 0 and 1`);
    } else if (positions.has(state.at)) {
      errors.push(`${prefix}.at is duplicated: ${state.at}`);
    }
    positions.add(state.at);
    if (index > 0 && !(state.at > map.states[index - 1].at)) errors.push(`${prefix}.at must be strictly increasing`);
    if (!strings(state.changes)) {
      errors.push(`${prefix}.changes must list structural changes`);
      return;
    }
    const changed = state.changes.map(value => value.toLowerCase());
    if (!changed.some(value => structural.has(value))) errors.push(`${prefix} needs at least one structural change; opacity/color are not enough`);
    if (changed.every(value => nonStructural.has(value))) errors.push(`${prefix} cannot consist only of opacity or color changes`);
  });
  if (map.states[0]?.at !== 0 || map.states.at(-1)?.at !== 1) errors.push('states must cover progress 0 and 1');
  if (!Array.isArray(map.continuity) || !map.continuity.length) {
    errors.push('continuity requires at least one shared object');
  } else {
    map.continuity.forEach((item, index) => {
      const prefix = `continuity[${index}]`;
      if (!item || typeof item !== 'object') { errors.push(`${prefix} must be an object`); return; }
      if (!text(item.selector)) errors.push(`${prefix}.selector is required`);
      if (!ids.has(item.from) || !ids.has(item.to) || item.from === item.to) errors.push(`${prefix} must connect two different declared states`);
      if (!strings(item.properties) || !item.properties.some(value => structural.has(value.toLowerCase()))) errors.push(`${prefix}.properties must preserve structural geometry`);
    });
    for (let i = 1; i < map.states.length; i++) {
      const from = map.states[i - 1].id;
      const to = map.states[i].id;
      if (!map.continuity.some(item => item.from === from && item.to === to)) errors.push(`missing shared-object handoff: ${from} -> ${to}`);
    }
  }
  if (!map.input || typeof map.input !== 'object' || !Object.values(map.input).some(text)) errors.push('input must describe at least one real process input');
  if (!map.cancellation || typeof map.cancellation !== 'object') {
    errors.push('cancellation is required');
  } else {
    for (const field of ['strategy', 'returnPath']) if (!text(map.cancellation[field])) errors.push(`cancellation.${field} is required`);
    if (!strings(map.cancellation.cleanup)) errors.push('cancellation.cleanup must list resources or temporary state to release');
  }
  if (!map.reducedMotion || typeof map.reducedMotion !== 'object') {
    errors.push('reducedMotion is required');
  } else {
    if (!ids.has(map.reducedMotion.staticState)) errors.push('reducedMotion.staticState must name a declared state');
    if (map.reducedMotion.manualControls !== true) errors.push('reducedMotion.manualControls must be true');
    if (!strings(map.reducedMotion.preserves)) errors.push('reducedMotion.preserves must list retained content and actions');
  }
  return errors;
}

function main() {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: node tools/check-motion-map.mjs <motion.json>');
    process.exit(1);
  }
  let map;
  try { map = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8')); }
  catch (error) { console.error(`Cannot read motion map: ${error.message}`); process.exit(1); }
  const errors = validateMotionMap(map);
  if (errors.length) {
    console.error(errors.map(error => `FAIL ${error}`).join('\n'));
    process.exit(1);
  }
  console.log(`PASS ${file}: ${map.states.length} states, ${map.continuity.length} shared-object handoffs. Structure only; creativity and aesthetics require real playback review.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
