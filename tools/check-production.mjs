#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const file = process.argv[2];
if (!file) { console.error('usage: node tools/check-production.mjs <production.json>'); process.exit(1); }
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const root = path.dirname(path.resolve(file));
const errors = [];
const notes = [];
const text = (value, label) => {
  if (typeof value !== 'string' || !value.trim()) errors.push(`${label} 缺失`);
};
const statuses = ['pending', 'verified', 'approved', 'rejected'];

if (!Array.isArray(data.story) || data.story.length < 4) errors.push('story 至少需要 4 个有意义的内容阶段，不能只交一个效果演示');
const purposes = new Set();
for (const [index, beat] of (data.story || []).entries()) {
  const at = `story[${index}]`;
  text(beat.purpose, `${at}.purpose`);
  text(beat.content, `${at}.content`);
  text(beat.visual, `${at}.visual`);
  if (purposes.has(beat.purpose)) errors.push(`${at} 与其他阶段的目的重复`);
  purposes.add(beat.purpose);
}
if (data.story?.length > 0 && data.story.length < 4) notes.push('故事阶段少于 4 个，通常是内容深度不足，而不是“简洁”');

if (!Array.isArray(data.assets) || data.assets.length === 0) errors.push('assets 至少需要一个经过审查的视觉资产');
for (const [index, asset] of (data.assets || []).entries()) {
  const at = `assets[${index}]`;
  text(asset.source, `${at}.source`);
  text(asset.subject, `${at}.subject`);
  text(asset.rights, `${at}.rights`);
  text(asset.file, `${at}.file`);
  text(asset.evidence, `${at}.evidence`);
  if (asset.source === 'generated' && asset.reviewed !== true) errors.push(`${at} 生成素材必须实际查看后才能采用`);
  if (asset.file && !/^https?:\/\//.test(asset.file) && !fs.existsSync(path.resolve(root, asset.file))) errors.push(`${at} 文件不存在：${asset.file}`);
}

if (!Array.isArray(data.actions) || data.actions.length === 0) errors.push('actions 至少需要一个真实可执行动作');
for (const [index, action] of (data.actions || []).entries()) {
  const at = `actions[${index}]`;
  text(action.type, `${at}.type`);
  text(action.label, `${at}.label`);
  text(action.target, `${at}.target`);
  if (['', '#', 'javascript:void(0)', 'javascript:;'].includes(action.target)) errors.push(`${at} 是空动作或假链接`);
  if (action.type === 'navigate' && action.target?.startsWith('#') && data.page) {
    const html = fs.readFileSync(path.resolve(root, data.page), 'utf8');
    if (!new RegExp(`id=["']${action.target.slice(1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(html)) errors.push(`${at} 的锚点不存在：${action.target}`);
  }
}

const review = data.review || {};
for (const key of ['technical', 'aesthetic', 'originality', 'content']) {
  const value = review[key];
  if (!statuses.includes(value)) errors.push(`review.${key} 必须为 pending / verified / approved / rejected`);
  if (value === 'rejected') errors.push(`review.${key} 已被否决，不能宣称完成`);
  if (['verified', 'approved'].includes(value) && key === 'aesthetic' && (!Array.isArray(review.evidence) || review.evidence.length === 0)) {
    errors.push('审美认可必须有真实截图或用户复核证据，不能由脚本自行批准');
  }
}
if (review.technical === 'verified' && (!Array.isArray(review.technicalEvidence) || review.technicalEvidence.length === 0)) {
  errors.push('技术验收必须提供真实浏览器证据');
}

console.log(`检查 ${file}`);
console.log(`内容阶段 ${data.story?.length || 0}；视觉资产 ${data.assets?.length || 0}；真实动作 ${data.actions?.length || 0}`);
for (const note of notes) console.log('!', note);
if (errors.length) {
  for (const error of errors) console.log('✗', error);
  process.exit(1);
}
console.log('✓ 内容深度、资产与行动结构通过');
console.log(review.aesthetic === 'approved' ? '已记录审美复核证据，不代表普遍的“世界第一”。' : '技术结构通过不代表审美通过；仍需真实用户复核。');
