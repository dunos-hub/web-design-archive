const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const stage = $('#depth-stage');
const sequence = $('#depth');
const svg = $('#world-svg');
const cameraElement = $('#camera');
const dialog = $('#lab-dialog');
const motionButton = $('#motion-toggle');
const reducedPreference = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
const query = new URLSearchParams(location.search);
const clamp = value => Math.max(0, Math.min(1, value));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
const segment = (value, start, end) => smooth((value - start) / (end - start));
const damp = (value, target, dt, tau) => mix(value, target, 1 - Math.exp(-dt / tau));
const rgb = hex => [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16));
const mixColor = (a, b, t) => `rgb(${rgb(a).map((value, index) => Math.round(mix(value, rgb(b)[index], t))).join(',')})`;
const number = value => String(Math.round(value)).padStart(3, '0');
const state = {
  enabled: query.has('motion') ? query.get('motion') !== 'off' : !reducedPreference.matches,
  progress: 0,
  target: 0,
  intent: 0.5,
  compact: false,
  scrub: false,
  width: 1440,
  height: 900,
  pointer: { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 },
  raf: 0,
  last: 0,
  camera: { x: 720, y: 430, zoom: 1 }
};
const phaseContent = [
  { key: 'letter', kicker: '01 / THE LETTER', title: '一个字，是一个入口。', description: '不是翻到下一页，而是进入当前这一层。' },
  { key: 'relationship', kicker: '02 / THE RELATIONSHIP', title: '关系，藏在字面之下。', description: '起点与结果之间，真正连续的是过程。' },
  { key: 'mechanism', kicker: '03 / THE MECHANISM', title: '机制，也可以进入。', description: '移动指针或拖动过程，让输入真正改变几何。' },
  { key: 'index', kicker: '04 / THE CONTENT', title: '最后，交还给内容。', description: '退出这一层，继续向下，亲手验证三种机制。' }
];
const phaseButtons = $$('[data-progress]');
const intentRange = $('#intent-range');

function cameraFrames() {
  return state.compact ? [
    { p: 0, x: 720, y: 385, zoom: 1.05 },
    { p: 0.34, x: 720, y: 430, zoom: 2.1 },
    { p: 0.68, x: 720, y: 430, zoom: 16.8 },
    { p: 1, x: 3000, y: 450, zoom: 0.28 }
  ] : [
    { p: 0, x: 720, y: 430, zoom: 1 },
    { p: 0.34, x: 720, y: 430, zoom: 8 },
    { p: 0.68, x: 720, y: 430, zoom: 64 },
    { p: 1, x: 3000, y: 450, zoom: 1 }
  ];
}

function cameraAt(progress) {
  const frames = cameraFrames();
  let index = 0;
  while (index < frames.length - 2 && progress > frames[index + 1].p) index++;
  const a = frames[index];
  const b = frames[index + 1];
  const t = smooth((progress - a.p) / (b.p - a.p));
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), zoom: Math.exp(mix(Math.log(a.zoom), Math.log(b.zoom), t)) };
}

function currentPhase() {
  return state.progress < 0.17 ? 0 : state.progress < 0.51 ? 1 : state.progress < 0.84 ? 2 : 3;
}

function renderIntent() {
  const q = state.intent;
  const influence = segment(state.progress, 0.48, 0.68) * (1 - segment(state.progress, 0.78, 0.94));
  const bendX = (state.pointer.x - 0.5) * 170 * influence;
  const bendY = (state.pointer.y - 0.5) * 140 * influence;
  const start = { x: -500 + q * 70, y: 130 - q * 50 };
  const end = { x: 480 - q * 70, y: 130 + q * 70 };
  const c1 = { x: -250 + q * 60, y: -110 - q * 120 + bendX };
  const c2 = { x: 180 + q * 70, y: -110 + q * 100 + bendY };
  $('#intent-path').setAttribute('d', `M${start.x} ${start.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${end.x} ${end.y}`);
  $('#intent-origin').setAttribute('transform', `translate(${start.x} ${start.y})`);
  $('#intent-end').setAttribute('transform', `translate(${end.x} ${end.y})`);
  $('#intent-middle').setAttribute('transform', `translate(${-15 + q * 30} ${-15 - Math.sin(q * Math.PI) * 65}) rotate(${q * 90})`);
  $('#intent-marker').setAttribute('transform', `translate(${-620 + q * 1240} 294)`);
  $('#workspace-state').textContent = `PROCESS / ${number(q * 100)}`;
  $('#intent-output').textContent = number(q * 100);
}

function render() {
  const p = state.progress;
  state.camera = cameraAt(p);
  const { x, y, zoom } = state.camera;
  stage.style.backgroundColor = p < 0.34 ? mixColor('#eeeae1', '#d8cfee', smooth(p / 0.34)) : p < 0.68 ? mixColor('#d8cfee', '#1d1826', smooth((p - 0.34) / 0.34)) : mixColor('#1d1826', '#eeeae1', smooth((p - 0.68) / 0.32));
  cameraElement.setAttribute('transform', `translate(${state.width / 2} ${state.height / 2}) scale(${zoom}) translate(${-x} ${-y})`);
  const heroOpacity = state.compact ? 0 : clamp(1 - (zoom - 1) / 2.5);
  $('#hero-letters').style.opacity = String(heroOpacity);
  $('#hero-letters').style.visibility = heroOpacity < 0.01 ? 'hidden' : 'visible';
  const notesOpacity = state.compact ? 0 : clamp(1 - (zoom - 1) / 1.8);
  $('#hero-notes').style.opacity = String(notesOpacity);
  $('#hero-notes').style.visibility = notesOpacity < 0.01 ? 'hidden' : 'visible';
  $('#letter-outline').style.opacity = String(clamp(1 - (zoom - 1) / 3));
  $('#letter-caption').style.opacity = String(clamp(1 - (zoom - 1) * 2));
  const relationVisibility = state.compact ? 1 - segment(zoom, 7, 13) : 1 - segment(zoom, 24, 48);
  $('#relation-typography').style.opacity = String(relationVisibility);
  $('#relation-frame-label').style.opacity = String(relationVisibility);
  const relationInput = 1 - clamp(Math.abs(p - 0.34) / 0.2);
  const relationBend = (state.pointer.y - 0.5) * 170 * relationInput;
  const relationShift = (state.pointer.x - 0.5) * 140 * relationInput;
  $('#relation-path').setAttribute('d', `M-330 42C${-260 + relationShift} ${-100 + relationBend} -165 -98 -90 0M90 0C165 98 ${240 + relationShift} ${100 - relationBend} 330 42`);
  renderIntent();
  const phase = currentPhase();
  const content = phaseContent[phase];
  $('.skip-link').style.opacity = String(clamp(1 - p * 8));
  $('.skip-link').style.pointerEvents = p > 0.125 ? 'none' : 'auto';
  $('.skip-link').tabIndex = p > 0.125 ? -1 : 0;
  stage.dataset.phase = content.key;
  stage.dataset.selected = content.key;
  stage.dataset.tone = p > 0.55 && p < 0.9 ? 'dark' : 'light';
  $('#phase-kicker').textContent = content.kicker;
  $('#phase-title').textContent = content.title;
  $('#phase-description').textContent = content.description;
  $('#phase-number').textContent = number(p * 100);
  $('#phase-meter').style.transform = `scaleX(${p})`;
  phaseButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === phase)));
  $('#intent-control').classList.toggle('active', phase === 2);
  $('#intent-control').setAttribute('aria-hidden', String(phase !== 2));
  intentRange.tabIndex = phase === 2 ? 0 : -1;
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
  render();
  stage.dataset.settled = 'true';
}

function frame(now) {
  state.raf = 0;
  const dt = state.last ? Math.min(64, now - state.last) : 16;
  state.last = now;
  state.progress = damp(state.progress, state.target, dt, 105);
  if (Math.abs(state.progress - state.target) < 0.0005) state.progress = state.target;
  for (const key of ['x', 'y']) {
    state.pointer[key] = damp(state.pointer[key], state.pointer[`target${key.toUpperCase()}`], dt, 80);
  }
  render();
  const active = state.progress !== state.target || Math.abs(state.pointer.x - state.pointer.targetX) > 0.0005 || Math.abs(state.pointer.y - state.pointer.targetY) > 0.0005;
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

function goToProgress(progress) {
  state.target = clamp(progress);
  if (state.scrub && !dialog.open) {
    const distance = Math.max(1, sequence.offsetHeight - innerHeight);
    scrollTo({ top: sequence.offsetTop + distance * state.target, behavior: 'instant' });
  }
  requestRender();
}

function resize() {
  state.compact = innerWidth <= 760;
  state.scrub = state.enabled && !state.compact;
  sequence.style.height = state.scrub ? '540svh' : 'auto';
  stage.style.height = state.scrub ? `${innerHeight}px` : state.compact ? `${Math.max(740, innerHeight)}px` : `${Math.max(720, innerHeight)}px`;
  state.width = stage.clientWidth;
  state.height = stage.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${state.width} ${state.height}`);
  if (state.scrub) state.target = scrollProgress();
  requestRender();
}

function applyMotion() {
  document.documentElement.dataset.motion = state.enabled ? 'on' : 'off';
  motionButton.setAttribute('aria-pressed', String(state.enabled));
  $('#motion-label').textContent = state.enabled ? '动效 开' : '动效 关';
  const url = new URL(location.href);
  url.searchParams.set('motion', state.enabled ? 'on' : 'off');
  history.replaceState(null, '', url);
  if (!state.enabled) {
    const nearest = cameraFrames().reduce((best, frame) => Math.abs(frame.p - state.target) < Math.abs(best.p - state.target) ? frame : best);
    state.target = nearest.p;
  }
  resize();
  if (!state.enabled) snap();
}

intentRange.addEventListener('input', () => { state.intent = Number(intentRange.value) / 100; renderIntent(); });
phaseButtons.forEach(button => button.addEventListener('click', () => goToProgress(Number(button.dataset.progress))));
$('#reset-button').addEventListener('click', () => { goToProgress(0); $('#reset-button').focus({ preventScroll: true }); });
motionButton.addEventListener('click', () => { state.enabled = !state.enabled; applyMotion(); });
addEventListener('scroll', () => { if (state.scrub && !dialog.open) { state.target = scrollProgress(); requestRender(); } }, { passive: true });
addEventListener('resize', resize);
stage.addEventListener('pointermove', event => {
  if (!state.enabled || !finePointer.matches) return;
  const rect = stage.getBoundingClientRect();
  state.pointer.targetX = clamp((event.clientX - rect.left) / rect.width);
  state.pointer.targetY = clamp((event.clientY - rect.top) / rect.height);
  requestRender();
});
stage.addEventListener('pointerleave', () => { state.pointer.targetX = 0.5; state.pointer.targetY = 0.5; requestRender(); });
stage.addEventListener('pointercancel', () => { state.pointer.targetX = 0.5; state.pointer.targetY = 0.5; requestRender(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(state.raf); state.raf = 0; state.last = 0; }
  else requestRender();
});
reducedPreference.addEventListener('change', event => { if (!query.has('motion')) { state.enabled = !event.matches; applyMotion(); } });

const labContent = {
  syntax: { title: '字序重排', kicker: '01 / TYPOGRAPHY AS A SYSTEM', description: '选一个词成为主语，让整句话重新组织。', footer: '文字不是标签，文字本身就是场景。' },
  handoff: { title: '场景交接', kicker: '02 / A SCENE, NOT A PAGE TURN', description: '选择对象，让索引与详情交换职责；返回时保留原来的位置。', footer: '一个场景把对象交给下一个场景，而不是把上一页藏起来。' },
  parameters: { title: '连续参数', kicker: '03 / INPUT BECOMES GEOMETRY', description: '拖动过程，让路径、节点、运动方向与色彩一起变化。', footer: '参数不是读数，参数真正改变你看到的关系。' }
};
let activeLab = 'syntax';
let labVersion = 0;
let currentSource = null;
let labTransition = null;
let titleAnimation = null;
const labTitle = $('#lab-title');
labTitle.style.transformOrigin = 'left top';

function labCommit(key, sourceTitle, version) {
  if (version !== labVersion) return;
  const content = labContent[key];
  activeLab = key;
  dialog.dataset.lab = key;
  labTitle.textContent = content.title;
  $('#lab-kicker').textContent = content.kicker;
  $('#lab-description').textContent = content.description;
  $('#lab-footer-note').textContent = content.footer;
  $$('[data-lab-nav]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.labNav === key)));
  $$('.lab-panel').forEach(panel => { panel.hidden = panel.id !== `panel-${key}`; });
  if (!dialog.open) dialog.showModal();
  document.body.style.overflow = 'hidden';
  if (sourceTitle) sourceTitle.style.viewTransitionName = '';
  labTitle.style.viewTransitionName = state.enabled ? 'depth-chapter' : '';
}

function navigateLab(key, version) {
  labTransition?.skipTransition();
  labTransition = null;
  labTitle.style.viewTransitionName = '';
  let origin = $(`[data-lab-nav="${key}"]`).getBoundingClientRect();
  if (titleAnimation) {
    try { titleAnimation.commitStyles(); } catch {}
    origin = labTitle.getBoundingClientRect();
    titleAnimation.cancel();
  }
  labTitle.style.transform = '';
  labTitle.style.opacity = '';
  labCommit(key, null, version);
  labTitle.style.viewTransitionName = '';
  if (!state.enabled) return;
  const target = labTitle.getBoundingClientRect();
  titleAnimation = labTitle.animate([
    { transform: `translate(${origin.x - target.x}px,${origin.y - target.y}px) scale(${origin.width / target.width})`, opacity: 0.35 },
    { transform: 'translate(0,0) scale(1)', opacity: 1 }
  ], { duration: 480, easing: 'cubic-bezier(.2,.75,.2,1)' });
  titleAnimation.onfinish = () => { titleAnimation = null; };
}

function openLab(key, source = null) {
  if (!labContent[key]) return;
  const version = ++labVersion;
  if (source) currentSource = source;
  else currentSource = $(`[data-open-lab="${key}"]`);
  const sourceTitle = !dialog.open ? currentSource?.closest('.chapter')?.querySelector('.chapter-title') : null;
  if (dialog.open) { navigateLab(key, version); return; }
  if (state.enabled && document.startViewTransition) {
    if (sourceTitle) sourceTitle.style.viewTransitionName = 'depth-chapter';
    else labTitle.style.viewTransitionName = 'depth-chapter';
    const transition = document.startViewTransition(() => labCommit(key, sourceTitle, version));
    labTransition = transition;
    transition.finished.catch(() => {}).finally(() => {
      if (sourceTitle) sourceTitle.style.viewTransitionName = '';
      if (labTransition === transition) labTransition = null;
      if (version === labVersion) labTitle.style.viewTransitionName = '';
    });
  } else labCommit(key, sourceTitle, version);
}

function closeLab() {
  if (!dialog.open) return;
  const version = ++labVersion;
  labTransition?.skipTransition();
  labTransition = null;
  titleAnimation?.cancel();
  titleAnimation = null;
  labTitle.style.transform = '';
  labTitle.style.opacity = '';
  const sourceTitle = currentSource?.closest('.chapter')?.querySelector('.chapter-title');
  const commit = () => {
    if (version !== labVersion) return;
    dialog.close();
    document.body.style.overflow = '';
    labTitle.style.viewTransitionName = '';
    if (sourceTitle) sourceTitle.style.viewTransitionName = state.enabled ? 'depth-chapter' : '';
    currentSource?.focus({ preventScroll: true });
  };
  if (state.enabled && document.startViewTransition) {
    labTitle.style.viewTransitionName = 'depth-chapter';
    const transition = document.startViewTransition(commit);
    transition.finished.catch(() => {}).finally(() => { if (sourceTitle) sourceTitle.style.viewTransitionName = ''; });
  } else commit();
}

$$('[data-open-lab]').forEach(button => button.addEventListener('click', () => openLab(button.dataset.openLab, button)));
$$('[data-lab-nav]').forEach(button => button.addEventListener('click', () => openLab(button.dataset.labNav)));
$('#lab-close').addEventListener('click', closeLab);
dialog.addEventListener('cancel', event => { event.preventDefault(); closeLab(); });
dialog.addEventListener('close', () => { document.body.style.overflow = ''; });
$('#lab-method-link').addEventListener('click', event => {
  event.preventDefault();
  closeLab();
  requestAnimationFrame(() => $('#method').scrollIntoView({ behavior: 'instant' }));
});

const layoutAnimations = new Map();
function flip(elements, mutate) {
  const old = elements.map(element => {
    const animation = layoutAnimations.get(element);
    if (animation) {
      try { animation.commitStyles(); } catch {}
      animation.cancel();
    }
    return element.getBoundingClientRect();
  });
  elements.forEach(element => { element.style.transform = ''; });
  mutate();
  if (!state.enabled) return;
  elements.forEach((element, index) => {
    const rect = element.getBoundingClientRect();
    const dx = old[index].x - rect.x;
    const dy = old[index].y - rect.y;
    if (Math.abs(dx) + Math.abs(dy) < 1) return;
    const animation = element.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }], { duration: 520, easing: 'cubic-bezier(.2,.75,.2,1)' });
    layoutAnimations.set(element, animation);
    animation.onfinish = () => { if (layoutAnimations.get(element) === animation) layoutAnimations.delete(element); };
  });
}

const syntaxRoles = {
  input: { order: ['prefix', 'input', 'connector-a', 'state', 'connector-b', 'action', 'suffix'], a: '驱动', b: '，最终', title: '当前主语 / 输入', explanation: '输入不是触发一段影片，而是决定状态如何改变。', spoken: '让输入驱动状态，最终行动。' },
  state: { order: ['prefix', 'state', 'connector-a', 'input', 'connector-b', 'action', 'suffix'], a: '回应', b: '，最终', title: '当前主语 / 状态', explanation: '状态不是换一张图，而是同一个对象对输入作出连续回应。', spoken: '让状态回应输入，最终行动。' },
  action: { order: ['prefix', 'action', 'connector-a', 'state', 'connector-b', 'input', 'suffix'], a: '组织', b: '，回应', title: '当前主语 / 行动', explanation: '行动不是效果结束后的附录，它组织状态，也决定输入的意义。', spoken: '让行动组织状态，回应输入。' }
};
let syntaxRole = 'input';
const sentence = $('#sentence');
const syntaxTokens = $$('[data-token]');
function selectWord(key) {
  const role = syntaxRoles[key];
  if (!role) return;
  syntaxRole = key;
  const byKey = Object.fromEntries(syntaxTokens.map(element => [element.dataset.token, element]));
  flip(syntaxTokens, () => {
    byKey['connector-a'].textContent = role.a;
    byKey['connector-b'].textContent = role.b;
    role.order.forEach(token => sentence.append(byKey[token]));
    $$('[data-word]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.word === key)));
  });
  $('#syntax-role').textContent = role.title;
  $('#syntax-explanation').textContent = role.explanation;
  $('#syntax-status').textContent = role.spoken;
}
$$('[data-word]').forEach(button => button.addEventListener('click', () => selectWord(button.dataset.word)));

const handoffContent = {
  observe: { index: '01 / OBSERVE', title: '先保留身份。', copy: '在改变空间之前，先知道哪个对象不能丢失。连续的起点不是一张截图，而是一个明确的对象。' },
  relation: { index: '02 / RELATION', title: '再交换职责。', copy: '索引不再只是目录，详情也不再是另一页。让同一个框架改变位置、尺寸和内容角色，关系就成立了。' },
  action: { index: '03 / ACTION', title: '最后留下行动。', copy: '当场景稳定下来，阅读、返回和继续选择都应该清晰可用。动效不能成为行动的障碍。' }
};
const handoffSpace = $('#handoff-space');
const handoffFrame = $('#handoff-frame');
let handoffKey = 'observe';
let handoffAnimation = null;
function selectHandoff(key, mode = 'focus') {
  const content = handoffContent[key];
  if (!content) return;
  handoffKey = key;
  const selected = $(`[data-handoff="${key}"]`);
  flip($$('[data-handoff]'), () => { if (mode === 'focus') $('#handoff-nav').prepend(selected); });
  if (handoffAnimation) {
    try { handoffAnimation.commitStyles(); } catch {}
    handoffAnimation.cancel();
  }
  const before = handoffFrame.getBoundingClientRect();
  handoffFrame.style.transform = '';
  handoffFrame.style.width = '';
  handoffFrame.style.height = '';
  handoffSpace.dataset.active = key;
  handoffSpace.dataset.mode = mode;
  $$('[data-handoff]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.handoff === key)));
  $('#handoff-eyebrow').textContent = content.index;
  $('#handoff-detail-title').textContent = content.title;
  $('#handoff-copy').textContent = content.copy;
  $('#handoff-index-label').textContent = mode === 'focus' ? 'LIVE / 同一框架，新的职责' : 'INDEX / 选择一个对象';
  if (!state.enabled) return;
  const after = handoffFrame.getBoundingClientRect();
  handoffAnimation = handoffFrame.animate([
    { transform: `translate(${before.x - after.x}px,${before.y - after.y}px)`, width: `${before.width}px`, height: `${before.height}px` },
    { transform: 'translate(0,0)', width: `${after.width}px`, height: `${after.height}px` }
  ], { duration: 620, easing: 'cubic-bezier(.2,.75,.2,1)' });
}
$$('[data-handoff]').forEach(button => button.addEventListener('click', () => selectHandoff(button.dataset.handoff)));
$('#handoff-back').addEventListener('click', () => {
  selectHandoff(handoffKey, 'index');
  $(`[data-handoff="${handoffKey}"]`).focus({ preventScroll: true });
});

const parameterRange = $('#parameter-range');
let parameterPointer = { x: 0.5, y: 0.5 };
function cubic(a, b, c, d, t) {
  const m = 1 - t;
  return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d;
}
function parameterGeometry() {
  const q = Number(parameterRange.value) / 100;
  const start = { x: 80 + q * 120, y: 240 - q * 100 };
  const c1 = { x: 310 + q * 120, y: 240 - (30 + q * 300) + (parameterPointer.y - 0.5) * 140 };
  const c2 = { x: 670 - q * 90, y: 240 + (30 + q * 300) + (parameterPointer.x - 0.5) * 140 };
  const end = { x: 920 - q * 100, y: 240 + q * 60 };
  const point = { x: cubic(start.x, c1.x, c2.x, end.x, q), y: cubic(start.y, c1.y, c2.y, end.y, q) };
  return { q, start, c1, c2, end, point };
}
function renderParameters() {
  const geometry = parameterGeometry();
  const { q, start, c1, c2, end, point } = geometry;
  $('#parameter-path').setAttribute('d', `M${start.x} ${start.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${end.x} ${end.y}`);
  $('#parameter-origin').setAttribute('transform', `translate(${start.x} ${start.y})`);
  $('#parameter-outcome').setAttribute('transform', `translate(${end.x} ${end.y})`);
  $('#parameter-traveller').setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${q * 90 - 45})`);
  $('#parameter-stage').style.backgroundColor = mixColor('#292032', '#253329', q);
  $('#parameter-stage').style.color = mixColor('#d7b6f0', '#e4ddad', q);
  $('#parameter-big-number').textContent = number(q * 100);
  $('#parameter-output').textContent = number(q * 100);
  $('#parameter-description').textContent = q < 0.34 ? '轻微输入，也会改变整条路径。' : q < 0.67 ? '路径、位置与色彩共享同一个输入。' : '当参数接管，整个场景一起回应。';
}
parameterRange.addEventListener('input', renderParameters);
$('#parameter-field').addEventListener('pointermove', event => {
  if (!state.enabled || !finePointer.matches) return;
  const rect = event.currentTarget.getBoundingClientRect();
  parameterPointer = { x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) };
  renderParameters();
});
$('#parameter-field').addEventListener('pointerleave', () => { parameterPointer = { x: 0.5, y: 0.5 }; renderParameters(); });

function saveJSON(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  (dialog.open ? dialog : document.body).append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  $('#action-status').textContent = `已生成 ${filename}。`;
  $('#lab-footer-note').textContent = `已生成 ${filename}，包含当前真实几何。`;
}

$('#download-parameters').addEventListener('click', () => {
  const geometry = parameterGeometry();
  saveJSON('depth-parameters.json', {
    experiment: 'DEPTH / continuous parameter study',
    coordinateSpace: 'SVG viewBox 0 0 1000 480',
    ...geometry,
    path: $('#parameter-path').getAttribute('d'),
    pointer: parameterPointer
  });
});
$('#download-map').addEventListener('click', () => {
  saveJSON('depth-motion-map.json', {
    experiment: 'DEPTH / semantic zoom and live laboratories',
    phase: stage.dataset.phase,
    progress: Number(state.progress.toFixed(4)),
    camera: state.camera,
    intent: state.intent,
    intentPath: $('#intent-path').getAttribute('d'),
    activeLab,
    syntaxRole,
    handoff: { selected: handoffKey, mode: handoffSpace.dataset.mode },
    parameter: parameterGeometry(),
    parameterPath: $('#parameter-path').getAttribute('d'),
    note: 'Original technical showcase; no photography, 3D or third-party assets. Aesthetic review remains a human decision.'
  });
});
$('#copy-formula').addEventListener('click', async () => {
  const text = $('#formula-text').textContent;
  try {
    if (!navigator.clipboard) throw new Error('clipboard unavailable');
    await navigator.clipboard.writeText(text);
    $('#action-status').textContent = '运动命题已复制。';
  } catch {
    const selection = getSelection();
    const range = document.createRange();
    range.selectNodeContents($('#formula-text'));
    selection.removeAllRanges();
    selection.addRange(range);
    $('#action-status').textContent = '已选中运动命题，请按 Ctrl / Cmd + C 复制。';
  }
});
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !dialog.open) goToProgress(0); });
$('#lab-footer-note').setAttribute('aria-live', 'polite');
document.documentElement.classList.add('js');
applyMotion();
renderParameters();
if (state.scrub) goToProgress(scrollProgress());
else snap();
