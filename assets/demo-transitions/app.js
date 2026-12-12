const stage = document.querySelector('#stage');
const sequence = document.querySelector('#sequence');
const intro = document.querySelector('#intro');
const heading = intro.querySelector('h1');
const lead = intro.querySelector('.lead');
const field = document.querySelector('#field');
const note = document.querySelector('.scene-note');
const phaseNumber = document.querySelector('#phase-number');
const progressFill = document.querySelector('#progress-fill');
const motionButton = document.querySelector('#motion-button');
const motionLabel = document.querySelector('#motion-label');
const resetButton = document.querySelector('#reset-button');
const phaseButtons = [...document.querySelectorAll('[data-progress]')];
const actors = [...document.querySelectorAll('[data-actor]')].map((element, index) => {
  element.tabIndex = 0;
  element.setAttribute('role', 'button');
  return {
  element,
  index,
  key: element.dataset.actor,
  title: element.querySelector('.actor-title'),
  number: element.querySelector('.actor-number'),
  summary: element.querySelector('.actor-summary'),
  detail: element.querySelector('.actor-detail'),
  metric: element.querySelector('.actor-metric')
  };
});
const keys = actors.map(actor => actor.key);
const paths = Array.from({ length: 48 }, (_, index) => {
  const element = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  element.dataset.path = String(index);
  field.append(element);
  return element;
});
const clamp = value => Math.max(0, Math.min(1, value));
const mix = (a, b, amount) => a + (b - a) * amount;
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
const segment = (value, start, end) => smooth((value - start) / (end - start));
const damp = (value, target, dt, tau) => mix(value, target, 1 - Math.exp(-dt / tau));
const mixObject = (a, b, amount) => Object.fromEntries(Object.keys(a).map(key => [key, mix(a[key], b[key], amount)]));
const color = hex => [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16));
const mixColor = (a, b, amount) => `rgb(${color(a).map((value, index) => Math.round(mix(value, color(b)[index], amount))).join(',')})`;
const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
const reducedPreference = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
const state = {
  enabled: query.has('motion') ? query.get('motion') !== 'off' : !reducedPreference.matches,
  progress: 0,
  target: 0,
  selected: 1,
  pointer: { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 },
  compact: false,
  scrub: false,
  width: 0,
  height: 0,
  raf: 0,
  last: 0
};
let rects = [];
let coordinates = [];
let initialized = false;
const pathColors = ['#71766f', '#5369e9', '#697dde', '#d9714f'];
const lightColors = ['#d8e0ea', '#d3dcff', '#ffd4be', '#f4a481'];
const darkColors = ['#353c42', '#4057e8', '#43504e', '#be5839'];
const labels = { observe: '观察', compose: '编排', focus: '聚焦', deliver: '交付' };
const notes = [
  ['01', '元素，各就其位。', '每个对象都有自己的身份与输入。'],
  ['02', '路径，替代边界。', '相同的成员，开始解释彼此的关系。'],
  ['03', '选择，改变空间。', '一个对象接管工作区，其余对象成为导航。']
];

function layout(progress) {
  const w = state.width;
  const h = state.height;
  const compact = state.compact;
  const margin = w * (compact ? 0.06 : 0.033);
  const gap = compact ? 10 : 16;
  const collection = [];
  const relationship = [];
  const workspace = [];
  if (compact) {
    for (let i = 0; i < 4; i++) {
      collection.push({ x: margin + (i % 2) * ((w - margin * 2 - gap) / 2 + gap), y: 407 + Math.floor(i / 2) * 184, w: (w - margin * 2 - gap) / 2, h: 174 });
      relationship.push({ x: margin + i * 4, y: 400 + i * 143, w: w - margin * 2 - i * 8, h: 132 });
    }
    const main = { x: margin, y: 396, w: w - margin * 2, h: 510 };
    const dockWidth = (main.w - gap * 2) / 3;
    let dock = 0;
    for (let i = 0; i < 4; i++) {
      workspace.push(i === state.selected ? main : { x: margin + dock++ * (dockWidth + gap), y: 928, w: dockWidth, h: 108 });
    }
  } else {
    const left = w * (w > 1100 ? 0.338 : 0.385);
    const top = h * 0.17;
    const width = w - margin - left;
    const height = h * 0.824 - top;
    const cellWidth = (width - gap) / 2;
    const cellHeight = (height - gap) / 2;
    const relationLeft = w * (w > 1100 ? 0.325 : 0.38);
    const relationWidth = w - margin - relationLeft;
    const relationHeight = h * 0.824 - top;
    const rowHeight = (relationHeight - gap * 3) / 4;
    for (let i = 0; i < 4; i++) {
      collection.push({ x: left + (i % 2) * (cellWidth + gap), y: top + Math.floor(i / 2) * (cellHeight + gap), w: cellWidth, h: cellHeight });
      relationship.push({ x: relationLeft, y: top + i * (rowHeight + gap), w: relationWidth, h: rowHeight });
    }
    const main = { x: margin, y: h * 0.255, w: w - margin * 2, h: h * 0.5 };
    const dockWidth = (main.w - gap * 2) / 3;
    let dock = 0;
    for (let i = 0; i < 4; i++) {
      workspace.push(i === state.selected ? main : { x: margin + dock++ * (dockWidth + gap), y: h * 0.795, w: dockWidth, h: h * 0.096 });
    }
  }
  const relationAmount = segment(progress, 0.04, 0.47);
  const focusAmount = segment(progress, 0.51, 0.96);
  return collection.map((rect, index) => mixObject(mixObject(rect, relationship[index], relationAmount), workspace[index], focusAmount));
}

function pathGeometry(progress) {
  const relationAmount = segment(progress, 0.04, 0.47);
  const focusAmount = segment(progress, 0.51, 0.96);
  const bendX = (state.pointer.x - 0.5) * 170 * focusAmount;
  const bendY = (state.pointer.y - 0.5) * 110 * focusAmount;
  const main = rects[state.selected];
  return Array.from({ length: 48 }, (_, index) => {
    const group = Math.floor(index / 12);
    const row = index % 12;
    const source = rects[group];
    const target = rects[(group + 1) % 4];
    const size = Math.min(source.w, source.h);
    const rx = size * (state.compact ? 0.12 + row * 0.003 : 0.21 + row * 0.007);
    const ry = size * (state.compact ? 0.06 + row * 0.0015 : 0.22 + row * 0.006);
    const cx = source.x + source.w * (state.compact ? 0.75 : 0.71);
    const cy = source.y + source.h * (state.compact ? 0.83 : 0.62);
    const collection = [cx - rx * 0.6, cy - ry * 0.7, cx + rx * 1.25, cy - ry * 1.15, cx + rx * 1.22, cy + ry * 1.05, cx - rx * 0.6, cy + ry * 0.7];
    const x1 = source.x + source.w * 0.64;
    const y1 = source.y + source.h * 0.53 + (row - 5.5) * 1.8;
    const x2 = target.x + target.w * 0.77;
    const y2 = target.y + target.h * 0.53 + (row - 5.5) * 1.8;
    const wave = Math.sin(row * Math.PI / 5.5 + group * 0.9) * source.h * 0.42;
    const relationship = [x1, y1, x1 + source.w * 0.15, y1 + wave, x2 - target.w * 0.13, y2 - wave, x2, y2];
    const workspace = state.compact ? [
      main.x + main.w * 0.12, main.y + 177 + group * 53 + row * 1.6,
      main.x + main.w * 0.38, main.y + 160 + group * 62 + bendX * 0.35,
      main.x + main.w * 0.65, main.y + 194 + row * 15 + bendY * 0.55,
      main.x + main.w * 0.88, main.y + 192 + row * 16
    ] : [
      main.x + main.w * 0.32, main.y + 80 + group * (main.h - 140) / 4 + row * 2,
      main.x + main.w * 0.52, main.y + 80 + group * (main.h - 140) / 4 + (row - 5.5) * 4 + bendX,
      main.x + main.w * 0.69, main.y + 65 + row / 11 * (main.h - 130) + (group - 1.5) * 30 + bendY,
      main.x + main.w * 0.91, main.y + 65 + row / 11 * (main.h - 130)
    ];
    return collection.map((value, i) => mix(mix(value, relationship[i], relationAmount), workspace[i], focusAmount));
  });
}

function render() {
  const p = state.progress;
  const focusAmount = segment(p, 0.51, 0.96);
  const relationAmount = segment(p, 0.04, 0.47);
  const phase = p < 0.25 ? 0 : p < 0.75 ? 1 : 2;
  const background = p < 0.5 ? mixColor('#ece9e1', '#d4dcec', relationAmount) : mixColor('#d4dcec', '#20252d', focusAmount);
  const ink = p < 0.5 ? mixColor('#222528', '#293349', relationAmount) : mixColor('#293349', '#f0eee6', focusAmount);
  const muted = p < 0.5 ? mixColor('#777971', '#657086', relationAmount) : mixColor('#657086', '#a4aebd', focusAmount);
  stage.style.backgroundColor = background;
  stage.style.setProperty('--scene-ink', ink);
  stage.style.setProperty('--scene-muted', muted);
  stage.style.setProperty('--scene-line', focusAmount > 0.5 ? 'rgba(240,238,230,.22)' : 'rgba(34,37,40,.18)');
  document.querySelector('meta[name="theme-color"]').content = background;
  intro.style.top = `${state.compact ? 120 : mix(mix(state.height * 0.163, state.height * 0.147, relationAmount), state.height * 0.117, focusAmount)}px`;
  intro.style.width = state.compact ? '88%' : `${mix(390, state.width * 0.55, focusAmount)}px`;
  heading.style.fontSize = `${state.compact ? mix(56, 40, focusAmount) : mix(mix(76, 61, relationAmount), 40, focusAmount)}px`;
  lead.style.opacity = String(1 - focusAmount);
  note.style.opacity = String(1 - focusAmount);
  if (state.compact) {
    note.style.top = `${mix(852, 1032, relationAmount)}px`;
    note.style.bottom = 'auto';
  } else {
    note.style.top = '';
    note.style.bottom = '';
  }
  document.querySelector('#scroll-invitation').style.opacity = String(clamp(1 - p * 3));
  actors.forEach((actor, index) => {
    const rect = rects[index];
    const selected = actor.index === state.selected;
    const pad = state.compact ? 17 : mix(26, 30, focusAmount);
    const baseTitle = state.compact ? 26 : 28;
    const titleSize = mix(baseTitle, selected ? (state.compact ? 38 : 52) : (state.compact ? 20 : 24), focusAmount);
    const titleX = state.compact ? mix(pad, selected ? 20 : pad, focusAmount) : mix(mix(pad, pad + 62, relationAmount), pad, focusAmount);
    const titleY = mix(mix(pad, pad + 15, relationAmount), pad, focusAmount);
    const summaryX = state.compact ? mix(pad, 130, relationAmount) : mix(mix(pad, pad + 162, relationAmount), pad, focusAmount);
    const summaryY = state.compact ? mix(pad + 49, pad + 30, relationAmount) : mix(mix(pad + 60, pad + 24, relationAmount), pad + 88, focusAmount);
    const summaryWidth = state.compact ? (focusAmount > 0.5 && selected ? rect.w - 130 - pad : mix(rect.w - pad * 2, 160, relationAmount)) : mix(245, 250, focusAmount);
    const summaryOpacity = selected ? 1 : 1 - focusAmount;
    const detailOpacity = selected ? focusAmount : 0;
    const backgroundColor = selected ? mixColor(actor.index === 1 ? '#25282a' : actor.index === 2 ? '#4057e8' : actor.index === 3 ? '#e66b46' : '#f7f5ef', actor.index === 3 ? '#e66b46' : '#4057e8', focusAmount) : mixColor(actor.index === 1 ? '#25282a' : actor.index === 2 ? '#4057e8' : actor.index === 3 ? '#e66b46' : '#f7f5ef', '#303640', focusAmount);
    const foreground = selected && actor.index === 0 ? mixColor('#242729', '#f7f5ef', focusAmount) : selected && actor.index === 3 ? '#282421' : actor.index === 0 ? mixColor('#242729', '#eceae3', focusAmount) : '#f4f1e8';
    const secondary = selected && actor.index === 3 ? 'rgba(40,36,33,.68)' : selected && actor.index === 0 ? mixColor('#777971', '#b7c0d0', focusAmount) : actor.index === 0 ? 'rgba(36,39,41,.63)' : 'rgba(244,241,232,.68)';
    actor.element.style.transform = `translate3d(${rect.x}px,${rect.y}px,0)`;
    actor.element.style.width = `${rect.w}px`;
    actor.element.style.height = `${rect.h}px`;
    actor.element.style.borderRadius = `${mix(3, selected ? 8 : 3, focusAmount)}px`;
    actor.element.style.setProperty('--actor-bg', backgroundColor);
    actor.element.style.setProperty('--actor-ink', foreground);
    actor.element.style.setProperty('--actor-secondary', secondary);
    actor.element.style.setProperty('--pad', `${pad}px`);
    actor.element.style.setProperty('--detail-opacity', detailOpacity);
    actor.element.style.zIndex = '2';
    actor.title.style.fontSize = `${titleSize}px`;
    actor.title.style.transform = `translate(${titleX - pad}px,${titleY - pad}px)`;
    actor.number.textContent = state.compact ? `0${index + 1}` : `0${index + 1} / ${actor.key.toUpperCase()}`;
    actor.summary.style.left = `${summaryX}px`;
    actor.summary.style.top = `${summaryY}px`;
    actor.summary.style.width = `${summaryWidth}px`;
    actor.summary.style.opacity = String(summaryOpacity);
    actor.summary.style.fontSize = `${state.compact ? 11 : mix(12, 15, focusAmount)}px`;
    actor.summary.setAttribute('aria-hidden', String(summaryOpacity < 0.5));
    actor.detail.setAttribute('aria-hidden', String(detailOpacity < 0.5));
    actor.metric.style.opacity = selected ? '1' : String(1 - focusAmount);
    actor.metric.innerHTML = focusAmount > 0.6 ? (selected ? '48 条曲线 · 同一组路径 <b aria-hidden="true">↗</b>' : '切换到此阶段 <b aria-hidden="true">↗</b>') : '12 条输入路径 <b aria-hidden="true">↗</b>';
    actor.element.setAttribute('aria-pressed', String(selected && focusAmount > 0.5));
    actor.element.setAttribute('aria-label', `${selected && focusAmount > 0.5 ? '当前工作区' : '聚焦'}：${labels[actor.key]}`);
  });
  paths.forEach((path, index) => {
    const c = coordinates[index];
    if (!c) return;
    path.setAttribute('d', `M${c[0].toFixed(2)},${c[1].toFixed(2)}C${c[2].toFixed(2)},${c[3].toFixed(2)},${c[4].toFixed(2)},${c[5].toFixed(2)},${c[6].toFixed(2)},${c[7].toFixed(2)}`);
    const palette = state.selected === 'observe' || state.selected === 'deliver' ? darkColors : lightColors;
    path.style.stroke = mixColor(pathColors[Math.floor(index / 12)], palette[Math.floor(index / 12)], focusAmount);
    path.style.strokeWidth = String(mix(0.85, 1.05, focusAmount));
    path.style.opacity = String(mix(0.7, 0.82, focusAmount));
  });
  const noteContent = notes[phase];
  document.querySelector('#scene-index').textContent = noteContent[0];
  document.querySelector('#scene-title').textContent = phase === 2 ? `${labels[keys[state.selected]]}，接管工作区。` : noteContent[1];
  document.querySelector('#scene-description').textContent = phase === 2 ? '点击其他对象继续转场；移动指针改变曲率。' : noteContent[2];
  phaseNumber.textContent = String(Math.round(p * 100)).padStart(3, '0');
  progressFill.style.transform = `scaleX(${p})`;
  phaseButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === phase)));
  stage.dataset.phase = ['collection', 'relationship', 'workspace'][phase];
  stage.dataset.selected = keys[state.selected];
}

function moving(values, targets, epsilon) {
  return values.some((value, index) => Math.abs(value - targets[index]) > epsilon);
}

function snap() {
  cancelAnimationFrame(state.raf);
  state.raf = 0;
  state.last = 0;
  state.progress = state.target;
  state.pointer.x = 0.5;
  state.pointer.y = 0.5;
  state.pointer.targetX = 0.5;
  state.pointer.targetY = 0.5;
  rects = layout(state.progress);
  coordinates = pathGeometry(state.progress);
  render();
  stage.dataset.settled = 'true';
}

function frame(now) {
  state.raf = 0;
  const dt = state.last ? Math.min(64, now - state.last) : 16;
  state.last = now;
  state.progress = damp(state.progress, state.target, dt, 105);
  if (Math.abs(state.progress - state.target) < 0.0005) state.progress = state.target;
  state.pointer.x = damp(state.pointer.x, state.pointer.targetX, dt, 85);
  state.pointer.y = damp(state.pointer.y, state.pointer.targetY, dt, 85);
  const targets = layout(state.progress);
  rects = rects.map((rect, index) => {
    const next = {};
    for (const key of ['x', 'y', 'w', 'h']) {
      next[key] = damp(rect[key], targets[index][key], dt, 110);
      if (Math.abs(next[key] - targets[index][key]) < 0.015) next[key] = targets[index][key];
    }
    return next;
  });
  const targetCoordinates = pathGeometry(state.progress);
  coordinates = coordinates.map((points, index) => points.map((value, i) => {
    const next = damp(value, targetCoordinates[index][i], dt, 105);
    return Math.abs(next - targetCoordinates[index][i]) < 0.015 ? targetCoordinates[index][i] : next;
  }));
  render();
  const pointerMoving = Math.abs(state.pointer.x - state.pointer.targetX) > 0.0005 || Math.abs(state.pointer.y - state.pointer.targetY) > 0.0005;
  const rectsMoving = rects.some((rect, index) => moving(Object.values(rect), Object.values(targets[index]), 0.015));
  const pathsMoving = coordinates.some((points, index) => moving(points, targetCoordinates[index], 0.015));
  const active = state.progress !== state.target || pointerMoving || rectsMoving || pathsMoving;
  stage.dataset.settled = String(!active);
  if (active && !document.hidden) state.raf = requestAnimationFrame(frame);
  else state.last = 0;
}

function requestRender() {
  if (!state.enabled) { snap(); return; }
  if (!state.raf && !document.hidden) state.raf = requestAnimationFrame(frame);
}

function scrollProgress() {
  const distance = Math.max(1, sequence.offsetHeight - innerHeight);
  return clamp(-sequence.getBoundingClientRect().top / distance);
}

function goToProgress(progress, scroll = true) {
  state.target = clamp(progress);
  if (scroll && state.scrub) {
    const distance = Math.max(1, sequence.offsetHeight - innerHeight);
    scrollTo({ top: sequence.offsetTop + distance * state.target, behavior: 'instant' });
  }
  requestRender();
}

function choose(key) {
  state.selected = keys.indexOf(key);
  goToProgress(1);
}

function reset() {
  state.selected = 1;
  state.pointer.targetX = 0.5;
  state.pointer.targetY = 0.5;
  goToProgress(0);
  resetButton.focus({ preventScroll: true });
}

function resize() {
  const wasCompact = state.compact;
  state.compact = innerWidth <= 760;
  state.scrub = state.enabled && !state.compact;
  sequence.style.height = state.scrub ? '420svh' : 'auto';
  stage.style.height = state.scrub ? `${innerHeight}px` : state.compact ? '1250px' : `${Math.max(740, innerHeight)}px`;
  state.width = stage.clientWidth;
  state.height = stage.clientHeight;
  field.setAttribute('viewBox', `0 0 ${state.width} ${state.height}`);
  if (!initialized) {
    rects = layout(state.progress);
    coordinates = pathGeometry(state.progress);
    initialized = true;
  } else if (wasCompact !== state.compact && state.scrub) {
    state.target = scrollProgress();
  }
  requestRender();
}

function applyMotion() {
  document.documentElement.dataset.motion = state.enabled ? 'on' : 'off';
  motionButton.setAttribute('aria-pressed', String(state.enabled));
  motionLabel.textContent = state.enabled ? '动效 开' : '动效 关';
  const url = new URL(location.href);
  url.searchParams.set('motion', state.enabled ? 'on' : 'off');
  history.replaceState(null, '', url);
  if (!state.enabled) state.target = state.progress < 0.25 ? 0 : state.progress < 0.75 ? 0.5 : 1;
  resize();
  if (!state.enabled) snap();
}

function downloadScene() {
  const stageRect = stage.getBoundingClientRect();
  const data = {
    experiment: 'RELAY — shared-element and continuous-path study',
    status: 'Technical motion prototype; not an approved commercial design.',
    phase: stage.dataset.phase,
    selected: keys[state.selected],
    progress: Number(state.progress.toFixed(4)),
    motion: state.enabled ? 'on' : 'off',
    viewport: { width: state.width, height: state.height },
    coordinateSpace: 'stage-css-pixels; objects and paths share the same origin',
    stageOffsetInViewport: { x: stageRect.x, y: stageRect.y },
    objects: actors.map(actor => {
      const rect = actor.element.getBoundingClientRect();
      return { id: actor.element.id, identity: actor.key, x: rect.x - stageRect.x, y: rect.y - stageRect.y, width: rect.width, height: rect.height };
    }),
    paths: paths.map((path, index) => ({ id: index, d: path.getAttribute('d') }))
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const filename = `relay-${keys[state.selected]}-${stage.dataset.phase}.json`;
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  document.querySelector('#action-status').textContent = `已生成 ${filename}，包含 ${data.paths.length} 条真实曲线路径。`;
}

actors.forEach(actor => {
  actor.element.addEventListener('click', () => choose(actor.key));
  actor.element.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(actor.key);
    }
  });
  actor.element.addEventListener('pointermove', event => {
    if (!state.enabled || !finePointer.matches || state.progress < 0.65 || actor.index !== state.selected) return;
    const rect = actor.element.getBoundingClientRect();
    state.pointer.targetX = clamp((event.clientX - rect.left) / rect.width);
    state.pointer.targetY = clamp((event.clientY - rect.top) / rect.height);
    requestRender();
  });
  const release = () => {
    state.pointer.targetX = 0.5;
    state.pointer.targetY = 0.5;
    requestRender();
  };
  actor.element.addEventListener('pointerleave', release);
  actor.element.addEventListener('pointercancel', release);
});
phaseButtons.forEach(button => button.addEventListener('click', () => goToProgress(Number(button.dataset.progress))));
document.querySelectorAll('[data-select]').forEach(button => button.addEventListener('click', () => choose(button.dataset.select)));
motionButton.addEventListener('click', () => { state.enabled = !state.enabled; applyMotion(); });
resetButton.addEventListener('click', reset);
document.querySelector('#download-button').addEventListener('click', downloadScene);
document.addEventListener('keydown', event => { if (event.key === 'Escape') reset(); });
addEventListener('scroll', () => { if (state.scrub) { state.target = scrollProgress(); requestRender(); } }, { passive: true });
addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(state.raf); state.raf = 0; state.last = 0; }
  else requestRender();
});
reducedPreference.addEventListener('change', event => {
  if (!query.has('motion')) { state.enabled = !event.matches; applyMotion(); }
});
document.documentElement.classList.add('js');
applyMotion();
if (state.scrub) goToProgress(scrollProgress(), false);
else snap();
