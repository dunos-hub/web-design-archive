#!/usr/bin/env node
import labs from '../assets/demo-atlas/data.mjs';

const structural = new Set(['scale','position','topology','path-d','detail','width','height','layout','background','order','font-size','rotation','clip-path']);
const errors = [];
const text = value => typeof value === 'string' && value.trim().length > 0;
const unique = key => {
  const seen = new Set();
  for (const lab of labs) {
    if (!text(lab[key])) errors.push(`${lab.id || 'unknown'}: ${key} is required`);
    if (seen.has(lab[key])) errors.push(`${lab.id}: duplicated ${key}: ${lab[key]}`);
    seen.add(lab[key]);
  }
};
if (!Array.isArray(labs) || labs.length < 15) errors.push('at least 15 independent labs are required');
for (const key of ['id','title','en','mechanism']) unique(key);
for (const key of ['category','input','summary','identity','control','returnPath','reducedMotion']) {
  for (const lab of labs) if (!text(lab[key])) errors.push(`${lab.id}: ${key} is required`);
}
for (const lab of labs) {
  if (!Array.isArray(lab.states) || lab.states.length < 3) errors.push(`${lab.id}: at least three stable states are required`);
  else {
    if (lab.states[0].at !== 0 || lab.states.at(-1).at !== 1) errors.push(`${lab.id}: states must cover 0 and 1`);
    lab.states.forEach((state, index) => {
      if (typeof state.at !== 'number' || !text(state.label)) errors.push(`${lab.id}: invalid state at ${index}`);
      if (index && state.at <= lab.states[index - 1].at) errors.push(`${lab.id}: states must be strictly increasing`);
    });
  }
  if (!Array.isArray(lab.changes) || !lab.changes.some(change => structural.has(change))) errors.push(`${lab.id}: needs structural change, not opacity or color alone`);
}
const inputs = new Set(labs.map(lab => lab.input));
if (inputs.size < 5) errors.push('at least five distinct input models are required');
const categories = Object.fromEntries([...new Set(labs.map(lab => lab.category))].map(category => [category, labs.filter(lab => lab.category === category).length]));
if (errors.length) {
  console.error(errors.map(error => `FAIL ${error}`).join('\n'));
  process.exit(1);
}
console.log(`PASS ${labs.length} independent mechanisms, ${inputs.size} input models, ${Object.keys(categories).length} categories`);
console.log(JSON.stringify(categories, null, 2));
console.log('Structure only. Real state rendering, interaction quality and aesthetics require browser review.');
