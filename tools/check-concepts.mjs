#!/usr/bin/env node
import fs from 'fs';

const file = process.argv[2];
if (!file) { console.error('usage: node tools/check-concepts.mjs <concepts.json>'); process.exit(1); }
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const errors = [];
const required = ['name', 'metaphor', 'contentReason', 'driver', 'states', 'continuity', 'inputResponse', 'fallback', 'scores'];
const scoreKeys = ['relevance', 'distinctiveness', 'clarity', 'continuity', 'input', 'feasibility'];
if (!data.brief || typeof data.brief !== 'string') errors.push('brief 缺失');
if (data.mode && !['standard', 'signature'].includes(data.mode)) errors.push('mode 只能是 standard 或 signature');
if (data.projectType && !['experiment', 'personal', 'commercial'].includes(data.projectType)) errors.push('projectType 只能是 experiment、personal 或 commercial');
if (['personal', 'commercial'].includes(data.projectType)) {
  for (const key of ['audience', 'offer', 'proof', 'primaryAction', 'realContent']) {
    if (typeof data.business?.[key] !== 'string' || !data.business[key].trim()) errors.push(`${data.projectType} 项目缺少 business.${key}`);
  }
}
if (!Array.isArray(data.concepts) || data.concepts.length < 3) errors.push('至少需要 3 个不同概念');
const names = new Set();
const drivers = new Set();
for (const [index, concept] of (data.concepts || []).entries()) {
  const at = `概念 ${index + 1}`;
  for (const key of required) if (concept[key] == null) errors.push(`${at} 缺少 ${key}`);
  if (!concept.name || names.has(concept.name)) errors.push(`${at} 名称为空或重复`);
  names.add(concept.name);
  if ((concept.contentReason || '').length < 12) errors.push(`${at} 没有说清为什么属于这个内容`);
  if (!Array.isArray(concept.driver) || concept.driver.length === 0) errors.push(`${at} 没有输入方式`);
  drivers.add(JSON.stringify(concept.driver));
  if (!Array.isArray(concept.states) || concept.states.length < 2) errors.push(`${at} 至少需要两个可见状态`);
  for (const state of concept.states || []) if (!state.name || !state.visual) errors.push(`${at} 有状态缺少名称或视觉描述`);
  if (!concept.continuity) errors.push(`${at} 没有说明连续性`);
  if (!concept.inputResponse) errors.push(`${at} 输入只是播放，没有说明过程如何被改变`);
  if (!concept.fallback) errors.push(`${at} 没有减少动态或静态降级`);
  for (const key of scoreKeys) {
    const score = concept.scores?.[key];
    if (!Number.isInteger(score) || score < 0 || score > 2) errors.push(`${at} 评分 ${key} 必须为 0–2 的整数`);
  }
  if (concept.scores?.relevance === 0) errors.push(`${at} 内容相关性为 0，应直接淘汰`);
  if (concept.scores?.continuity === 0) errors.push(`${at} 连续性为 0，应先改状态模型`);
  if (data.mode === 'signature') {
    const signature = concept.signature;
    if (!signature || typeof signature !== 'object') errors.push(`${at} signature 模式缺少主角与统一场景描述`);
    else {
      for (const key of ['protagonist', 'sharedState', 'geometry', 'typography', 'input']) {
        if (typeof signature[key] !== 'string' || !signature[key].trim()) errors.push(`${at} signature.${key} 缺失`);
      }
      if (!Array.isArray(signature.keyFrames) || signature.keyFrames.length < 3 || signature.keyFrames.some(frame => typeof frame !== 'string' || !frame.trim())) {
        errors.push(`${at} 至少需要三个具体的视觉关键帧`);
      }
    }
  }
}
if (drivers.size < 2) errors.push('三个概念的输入模型完全相同，需要真正的发散');
console.log(`检查 ${file}`);
console.log(`概念数 ${data.concepts?.length || 0}；这是结构检查，不代表创意或审美合格。`);
if (data.mode === 'signature') console.log('Signature：已检查主角、共享状态、几何、文字角色、输入与三个关键帧。');
if (['personal', 'commercial'].includes(data.projectType)) console.log('商业字段仅检查是否存在；真实性、素材权利与行动结果仍需用户确认。');
if (errors.length) {
  for (const error of errors) console.log('✗', error);
  process.exit(1);
}
for (const concept of data.concepts) {
  const total = Object.values(concept.scores).reduce((a, b) => a + b, 0);
  console.log(`✓ ${concept.name} · ${total}/12 · ${concept.states.map(s => s.name).join(' → ')}`);
}
