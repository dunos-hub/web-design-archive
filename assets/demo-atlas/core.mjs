import definitions from './data.mjs';

export const clamp = value => Math.max(0, Math.min(1, value));
export const mix = (a, b, amount) => a + (b - a) * amount;
export const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
export const damp = (value, target, dt, tau = 100) => mix(value, target, 1 - Math.exp(-dt / tau));
export const pad = value => String(value).padStart(2, '0');
export const svg = (viewBox, content) => `<svg class="big-svg" viewBox="${viewBox}" aria-hidden="true">${content}</svg>`;
export const text = (x, y, value, size = 20, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" ${extra}>${value}</text>`;

export const themes = {
  paper: ['#eeeae1', '#1d1b21', '#7351c8', '#7d7581'],
  lilac: ['#d8cdee', '#211a2c', '#7045b4', '#6e5e82'],
  sand: ['#e9dfc9', '#322b22', '#875a2e', '#84705b'],
  night: ['#1c1924', '#f3ede6', '#d3a7ed', '#ab9ab9'],
  sky: ['#d8e5e9', '#213239', '#367086', '#5d7883'],
  mint: ['#dce5d4', '#243322', '#4d6c3e', '#697c5c']
};
const reducedPreference = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
const motion = { enabled: query.has('motion') ? query.get('motion') !== 'off' : !reducedPreference.matches };
const indexView = document.querySelector('#index-view');
const labView = document.querySelector('#lab-view');
const stage = document.querySelector('#lab-stage');
const controls = document.querySelector('#lab-controls');
const labTitle = document.querySelector('#lab-title');
const labSelect = document.querySelector('#lab-select');
let activeId = null;
let activeLab = null;
let generation = 0;
let activeTransition = null;
let currentSource = null;
let currentFilter = '全部';
let touring = false;
let tourToken = 0;
let implementations = {};

export class LabContext {
  constructor(definition, options = {}) {
    this.definition = definition;
    this.stage = options.stage || stage;
    this.controls = options.controls || controls;
    this.viewport = options.viewport || labView;
    this.story = options.story || null;
    this.onManualInput = options.onInput || stopTour;
    this.active = options.active ?? true;
    this.abort = new AbortController();
    this.progress = 0;
    this.target = 0;
    this.draw = null;
    this.tick = null;
    this.raf = 0;
    this.last = 0;
    this.timers = new Set();
    this.animations = new Set();
    this.observers = [];
    this.suppress = false;
    this.scrollRange = 0;
  }
  get motion() { return motion.enabled; }
  listen(target, type, handler, options = {}) {
    const wrapped = event => {
      if (!this.active) return;
      if (!this.suppress && options.manual !== false) this.onManualInput();
      handler(event);
    };
    target.addEventListener(type, wrapped, { ...options, signal: this.abort.signal });
  }
  palette(bg, ink, accent, muted) {
    this.viewport.style.setProperty('--lab-bg', bg);
    this.viewport.style.setProperty('--lab-ink', ink);
    this.viewport.style.setProperty('--lab-accent', accent);
    this.viewport.style.setProperty('--lab-muted', muted);
  }
  render(draw) {
    this.draw = draw;
    draw(this.progress);
    this.invalidate();
  }
  animate(tick) {
    this.tick = tick;
    this.invalidate();
  }
  invalidate() {
    if (!this.active) return;
    if (!this.motion) {
      if (this.tick) this.tick(16);
      this.progress = this.target;
      this.draw?.(this.progress);
      return;
    }
    if (!this.raf) this.raf = requestAnimationFrame(now => this.frame(now));
  }
  frame(now) {
    this.raf = 0;
    if (!this.active || !this.motion) return;
    const dt = this.last ? Math.min(64, now - this.last) : 16;
    this.last = now;
    const ticking = this.tick ? this.tick(dt) : false;
    this.progress = damp(this.progress, this.target, dt, 105);
    if (Math.abs(this.progress - this.target) < 0.0005) this.progress = this.target;
    this.draw?.(this.progress);
    this.stage.dataset.progress = this.progress.toFixed(3);
    if (ticking || this.progress !== this.target) this.raf = requestAnimationFrame(next => this.frame(next));
    else this.last = 0;
  }
  seek(value, immediate = false, syncScroll = true) {
    this.target = clamp(value);
    this.phaseGroup?.select(this.target);
    this.stage.dataset.phase = String(this.target);
    this.stage.dataset.target = this.target.toFixed(3);
    if (syncScroll && this.story && this.scrollRange) {
      const top = this.story.offsetTop + this.target * this.scrollRange;
      if (Math.abs(scrollY - top) > 1) {
        this.suppress = true;
        scrollTo({ top, behavior: 'instant' });
        this.suppress = false;
      }
    } else if (this.scrollRange && Math.abs(this.stage.scrollTop - this.target * this.scrollRange) > 1) {
      this.suppress = true;
      this.stage.scrollTop = this.target * this.scrollRange;
      this.suppress = false;
    }
    if (immediate || !this.motion) {
      this.progress = this.target;
      this.draw?.(this.progress);
    }
    this.invalidate();
  }
  scroll() {
    if (this.story) {
      this.stage.classList.add('is-scroll');
      const measure = () => { this.scrollRange = Math.max(1, this.story.offsetHeight - innerHeight); };
      this.listen(window, 'scroll', () => {
        if (this.scrollRange) this.seek(clamp(-this.story.getBoundingClientRect().top / this.scrollRange), false, false);
      }, { passive: true, manual: false });
      measure();
      this.resize(measure);
      return this.stage;
    }
    this.stage.classList.add('is-scroll');
    const space = document.createElement('div');
    space.className = 'scroll-space';
    const sticky = document.createElement('div');
    sticky.className = 'scroll-sticky';
    space.append(sticky);
    this.stage.append(space);
    const measure = () => {
      sticky.style.height = `${this.stage.clientHeight}px`;
      this.scrollRange = Math.max(1, space.offsetHeight - this.stage.clientHeight);
    };
    space.style.height = '280svh';
    measure();
    this.listen(this.stage, 'scroll', () => {
      if (this.scrollRange) this.seek(this.stage.scrollTop / this.scrollRange, false, false);
    }, { passive: true, manual: false });
    this.resize(measure);
    return sticky;
  }
  range(label, initial = 0.5, onInput, format = value => String(Math.round(value * 100)).padStart(3, '0')) {
    const wrapper = document.createElement('label');
    const caption = document.createElement('span');
    caption.textContent = label;
    const input = document.createElement('input');
    input.type = 'range';
    input.min = '0';
    input.max = '100';
    input.value = String(Math.round(initial * 100));
    input.setAttribute('aria-label', label);
    const output = document.createElement('output');
    const update = () => { const value = Number(input.value) / 100; output.textContent = format(value); onInput(value); };
    this.listen(input, 'input', update);
    wrapper.append(caption, input, output);
    this.controls.append(wrapper);
    update();
    return input;
  }
  choices(items, onSelect, label = '') {
    const group = document.createElement('div');
    group.className = 'control-group';
    if (label) { const caption = document.createElement('span'); caption.textContent = label; group.append(caption); }
    const buttons = new Map();
    items.forEach(item => {
      const value = typeof item === 'string' ? item : item.id;
      const name = typeof item === 'string' ? item : item.label;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.choice = value;
      button.textContent = name;
      button.setAttribute('aria-pressed', 'false');
      this.listen(button, 'click', () => onSelect(value, button));
      group.append(button);
      buttons.set(value, button);
    });
    this.controls.append(group);
    return {
      group,
      select(value) { for (const [key, button] of buttons) button.setAttribute('aria-pressed', String(key === value)); }
    };
  }
  phases() {
    this.phaseGroup = this.choices(this.definition.states.map(state => ({ id: state.at, label: state.label })), value => this.seek(Number(value)));
    return this.phaseGroup;
  }
  flip(elements, mutate, duration = 480) {
    const before = elements.map(element => {
      const animation = [...this.animations].find(item => item.effect?.target === element);
      if (animation) { try { animation.commitStyles(); } catch {} animation.cancel(); }
      return element.getBoundingClientRect();
    });
    elements.forEach(element => { element.style.transform = ''; });
    mutate();
    if (!this.motion) return;
    elements.forEach((element, index) => {
      const rect = element.getBoundingClientRect();
      const dx = before[index].x - rect.x;
      const dy = before[index].y - rect.y;
      if (Math.abs(dx) + Math.abs(dy) < 1) return;
      const animation = element.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }], { duration, easing: 'cubic-bezier(.2,.75,.2,1)' });
      this.animations.add(animation);
      animation.onfinish = () => this.animations.delete(animation);
    });
  }
  resize(callback) {
    const observer = new ResizeObserver(callback);
    observer.observe(this.stage);
    this.observers.push(observer);
    callback();
  }
  delay(ms) {
    return new Promise(resolve => {
      const record = { id: null, resolve: null };
      record.id = setTimeout(() => { this.timers.delete(record); resolve(this.active); }, ms);
      record.resolve = () => { clearTimeout(record.id); this.timers.delete(record); resolve(false); };
      this.timers.add(record);
      this.abort.signal.addEventListener('abort', record.resolve, { once: true });
    });
  }
  cancelTour() {
    for (const timer of this.timers) timer.resolve();
  }
  async tour(sequence = [[1, 1400], [0, 1100], [0.5, 1000]]) {
    for (const [progress, duration] of sequence) {
      this.seek(progress);
      if (!await this.delay(duration)) return;
    }
  }
  destroy() {
    this.active = false;
    this.abort.abort();
    cancelAnimationFrame(this.raf);
    this.cancelTour();
    for (const animation of this.animations) animation.cancel();
    this.animations.clear();
    for (const observer of this.observers) observer.disconnect();
    this.stage.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    this.stage.classList.remove('is-scroll');
    this.stage.scrollTop = 0;
  }
}

function updateMotionButtons() {
  document.documentElement.dataset.motion = motion.enabled ? 'on' : 'off';
  document.querySelectorAll('.motion-toggle').forEach(button => {
    button.setAttribute('aria-pressed', String(motion.enabled));
    const label = button.querySelector('span');
    if (label) label.textContent = motion.enabled ? '动效 开' : '动效 关';
  });
}
function setStatus(message) { document.querySelector('#tour-status').textContent = message; }
function stopTour() {
  if (!touring) return;
  touring = false;
  tourToken++;
  activeLab?.ctx.cancelTour();
  document.querySelector('#tour-button').textContent = '继续巡演 ↗';
  setStatus('已暂停，可手动接管。');
}
function syncTourButton() { document.querySelector('#tour-button').textContent = touring ? '停止巡演 ×' : '一键巡演 ↗'; }

function renderIndex() {
  const list = document.querySelector('#atlas-list');
  list.innerHTML = '';
  const visible = definitions.filter(definition => currentFilter === '全部' || definition.category === currentFilter);
  document.querySelector('#index-count').textContent = String(visible.length).padStart(2, '0');
  for (const definition of visible) {
    const index = definitions.indexOf(definition);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'atlas-card';
    button.dataset.id = definition.id;
    button.setAttribute('aria-label', `${pad(index + 1)} ${definition.title}：${definition.summary}`);
    button.innerHTML = `<span class="atlas-card-number">${pad(index + 1)}</span><span><strong class="atlas-card-title">${definition.title}</strong><span class="atlas-card-en">${definition.en}</span><span class="atlas-card-summary">${definition.summary}</span></span><span class="atlas-card-arrow" aria-hidden="true">↗</span><span class="atlas-card-category">${definition.category} / ${definition.input}</span>`;
    button.addEventListener('click', () => openLab(definition.id, { source: button, transition: true }));
    list.append(button);
  }
}

function commitLab(id, source, token) {
  if (token !== generation) return;
  activeLab?.ctx.destroy();
  activeTransition?.skipTransition();
  activeTransition = null;
  const definition = definitions.find(item => item.id === id);
  if (!definition) return;
  activeId = id;
  const [bg, ink, accent, muted] = themes[definition.theme];
  labView.style.setProperty('--lab-bg', bg);
  labView.style.setProperty('--lab-ink', ink);
  labView.style.setProperty('--lab-accent', accent);
  labView.style.setProperty('--lab-muted', muted);
  stage.dataset.lab = id;
  stage.dataset.phase = '0';
  stage.innerHTML = '';
  controls.innerHTML = '';
  labView.hidden = false;
  indexView.inert = true;
  document.body.style.overflow = 'hidden';
  const index = definitions.indexOf(definition);
  document.querySelector('#lab-index').textContent = `${pad(index + 1)} / ${definitions.length}`;
  labTitle.textContent = definition.title;
  labSelect.value = id;
  document.querySelector('#lab-note').textContent = definition.control;
  const ctx = new LabContext(definition);
  activeLab = { ctx, definition };
  const mount = implementations[id];
  if (!mount) throw new Error(`Missing lab implementation: ${id}`);
  const implementation = mount(ctx);
  activeLab.implementation = implementation;
  ctx.phases().select(ctx.target);
  if (source) source.style.viewTransitionName = '';
  labTitle.style.viewTransitionName = 'atlas-title';
  document.title = `${definition.title} — MOTION ATLAS`;
}

export function openLab(id, options = {}) {
  const definition = definitions.find(item => item.id === id);
  if (!definition || !implementations[id]) return;
  if (!options.tour) stopTour();
  const token = ++generation;
  currentSource = options.source || document.querySelector(`.atlas-card[data-id="${id}"]`) || currentSource;
  const sourceTitle = !activeId ? currentSource?.querySelector('.atlas-card-title') : null;
  const replace = options.replace || options.tour;
  if (!options.route) history[replace ? 'replaceState' : 'pushState'](null, '', `#lab=${id}`);
  if (options.transition && motion.enabled && document.startViewTransition) {
    activeTransition?.skipTransition();
    if (sourceTitle) sourceTitle.style.viewTransitionName = 'atlas-title';
    else labTitle.style.viewTransitionName = 'atlas-title';
    const transition = document.startViewTransition(() => commitLab(id, sourceTitle, token));
    activeTransition = transition;
    transition.ready.catch(() => {});
    transition.updateCallbackDone.catch(() => {});
    transition.finished.catch(() => {}).finally(() => {
      if (sourceTitle) sourceTitle.style.viewTransitionName = '';
      if (activeTransition === transition) activeTransition = null;
      if (token === generation) labTitle.style.viewTransitionName = '';
    });
  } else {
    if (sourceTitle) sourceTitle.style.viewTransitionName = '';
    labTitle.style.viewTransitionName = '';
    commitLab(id, sourceTitle, token);
  }
  if (options.tour) {
    touring = true;
    syncTourButton();
    const currentToken = tourToken;
    const begin = () => {
      if (!touring || token !== generation || !activeLab) return;
      const lab = activeLab;
      const run = lab.implementation?.demo || (ctx => ctx.tour());
      Promise.resolve(run(lab.ctx)).then(async () => {
        await lab.ctx.delay(700);
        if (!touring || token !== generation || currentToken !== tourToken || activeId !== id) return;
        const index = definitions.indexOf(definition);
        if (index === definitions.length - 1) {
          stopTour();
          setStatus('18 / 18 巡演完成。');
          closeLab({ route: true });
        } else openLab(definitions[index + 1].id, { tour: true, replace: true, transition: false });
      }).catch(error => { stopTour(); throw error; });
    };
    const transition = activeTransition;
    if (transition) transition.ready.then(begin).catch(() => {});
    else begin();
  }
}

export function closeLab(options = {}) {
  stopTour();
  generation++;
  activeTransition?.skipTransition();
  activeTransition = null;
  activeLab?.ctx.destroy();
  activeLab = null;
  activeId = null;
  labView.hidden = true;
  indexView.inert = false;
  document.body.style.overflow = '';
  labTitle.style.viewTransitionName = '';
  document.title = 'MOTION ATLAS — 18 种变化，不是 18 次淡入';
  if (!options.route) history.pushState(null, '', '#atlas');
  currentSource?.focus({ preventScroll: true });
}

function startTour() {
  if (!motion.enabled) { setStatus('减少动态已开启：请用阶段按钮手动浏览。'); return; }
  tourToken++;
  const id = activeId || definitions[0].id;
  openLab(id, { tour: true, replace: true, transition: !activeId });
}

function syncRoute() {
  const match = location.hash.match(/^#lab=([a-z-]+)$/);
  if (match && definitions.some(item => item.id === match[1])) {
    if (activeId !== match[1]) openLab(match[1], { route: true, transition: false });
  } else if (activeId) closeLab({ route: true });
}

export function initializeGallery(labs) {
  implementations = labs;
  definitions.forEach(definition => {
    const option = document.createElement('option');
    option.value = definition.id;
    option.textContent = `${pad(definitions.indexOf(definition) + 1)} ${definition.title}`;
    labSelect.append(option);
  });
  renderIndex();
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    renderIndex();
  }));
  document.querySelectorAll('.motion-toggle').forEach(button => button.addEventListener('click', () => {
    motion.enabled = !motion.enabled;
    if (!motion.enabled) stopTour();
    const url = new URL(location.href);
    url.searchParams.set('motion', motion.enabled ? 'on' : 'off');
    history.replaceState(null, '', url);
    updateMotionButtons();
    activeLab?.ctx.invalidate();
  }));
  reducedPreference.addEventListener('change', event => {
    if (!query.has('motion')) { motion.enabled = !event.matches; updateMotionButtons(); activeLab?.ctx.invalidate(); }
  });
  document.querySelector('#back-index').addEventListener('click', () => closeLab());
  document.querySelector('#next-lab').addEventListener('click', () => {
    const index = definitions.findIndex(item => item.id === activeId);
    openLab(definitions[(index + 1) % definitions.length].id, { transition: false });
  });
  labSelect.addEventListener('change', () => openLab(labSelect.value, { transition: false }));
  document.querySelector('#start-tour').addEventListener('click', startTour);
  document.querySelector('#tour-button').addEventListener('click', () => touring ? stopTour() : startTour());
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && activeId) closeLab(); });
  addEventListener('hashchange', syncRoute);
  document.querySelector('#download-atlas').addEventListener('click', () => {
    const payload = {
      name: 'MOTION ATLAS / 运动图谱',
      experiment: true,
      labCount: definitions.length,
      motion: motion.enabled ? 'on' : 'off',
      currentLab: activeId,
      laboratories: definitions.map(({ id, title, en, category, mechanism, input, summary, identity, states, changes, control, returnPath, reducedMotion }) => ({ id, title, en, category, mechanism, input, summary, identity, states, changes, control, returnPath, reducedMotion }))
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'motion-atlas.json';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    setStatus('已生成 motion-atlas.json，包含全部 18 个机制。');
  });
  updateMotionButtons();
  syncTourButton();
  syncRoute();
}
