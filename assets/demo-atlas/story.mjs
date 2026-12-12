import definitions from './data.mjs';
import { LabContext, themes, clamp, pad } from './core.mjs';

const reducedPreference = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
const motion = { enabled: query.has('motion') ? query.get('motion') !== 'off' : !reducedPreference.matches };
const host = document.querySelector('#story-sequence');
const progress = document.querySelector('#scroll-progress');
const current = document.querySelector('#scroll-current');
const tourButton = document.querySelector('#story-tour');
const status = document.querySelector('#tour-status');
const labs = [];
let tour = null;
let frameRequested = false;
let currentIndex = -1;

function updateMotionButtons() {
  document.documentElement.dataset.motion = motion.enabled ? 'on' : 'off';
  document.querySelectorAll('.motion-toggle').forEach(button => {
    button.setAttribute('aria-pressed', String(motion.enabled));
    button.querySelector('span').textContent = motion.enabled ? '动效 开' : '动效 关';
  });
}
function setStatus(message) { status.textContent = message; }
function stopTour() {
  if (!tour) { tourButton.setAttribute('aria-pressed', 'false'); return; }
  clearTimeout(tour.timer);
  tour = null;
  tourButton.setAttribute('aria-pressed', 'false');
  tourButton.textContent = '一键滚动巡演 ↗';
  scrollTo({ top: scrollY, behavior: 'instant' });
  setStatus('已暂停，滚动与操作都由你接管。');
}

function mountLab(definition, index, implementation) {
  const section = document.createElement('section');
  section.className = 'story-lab';
  section.id = `story-${definition.id}`;
  section.dataset.lab = definition.id;
  section.style.height = definition.input === 'scroll' ? '260svh' : '140svh';
  section.setAttribute('aria-labelledby', `story-title-${definition.id}`);
  const sticky = document.createElement('div');
  sticky.className = 'story-sticky';
  const [bg, ink, accent, muted] = themes[definition.theme];
  for (const [name, value] of Object.entries({ '--lab-bg': bg, '--lab-ink': ink, '--lab-accent': accent, '--lab-muted': muted })) sticky.style.setProperty(name, value);
  sticky.innerHTML = `<header class="lab-header"><span class="story-number">${pad(index + 1)} / ${definitions.length}</span><div class="lab-heading"><h2 id="story-title-${definition.id}">${definition.title}</h2><span>${definition.en}</span></div><a class="story-next" href="${index < definitions.length - 1 ? `#story-${definitions[index + 1].id}` : '#story-outro'}">继续 ↓</a></header><div class="lab-stage" data-lab="${definition.id}"></div><footer class="lab-footer"><div class="lab-controls"></div><p class="lab-note">${definition.control}</p></footer>`;
  section.append(sticky);
  host.append(section);
  const stage = section.querySelector('.lab-stage');
  const controls = section.querySelector('.lab-controls');
  const lab = { definition, section, sticky, stage, auto: true, ctx: null, implementation: null };
  const ctx = new LabContext(definition, {
    stage,
    controls,
    viewport: sticky,
    story: section,
    active: false,
    onInput: () => { lab.auto = false; stopTour(); }
  });
  lab.ctx = ctx;
  lab.implementation = implementation(ctx);
  ctx.phases().select(ctx.target);
  return lab;
}

function update() {
  frameRequested = false;
  const viewport = innerHeight;
  let nextIndex = -1;
  for (const [index, lab] of labs.entries()) {
    const rect = lab.section.getBoundingClientRect();
    const active = rect.top < viewport * .88 && rect.bottom > viewport * .12;
    if (active && !lab.ctx.active) {
      lab.ctx.active = true;
      lab.ctx.invalidate();
    } else if (!active && lab.ctx.active) {
      lab.ctx.active = false;
      cancelAnimationFrame(lab.ctx.raf);
      lab.ctx.raf = 0;
      lab.ctx.last = 0;
    }
    if (active && lab.auto && lab.definition.input !== 'scroll') {
      const progress = clamp((viewport * .88 - rect.top) / (viewport * .68));
      if (progress !== lab.ctx.target) lab.ctx.seek(progress);
    }
    if (rect.top < viewport * .5) nextIndex = index;
  }
  if (nextIndex !== currentIndex) {
    currentIndex = nextIndex;
    current.textContent = nextIndex < 0 ? `导言 / ${definitions.length}` : `${pad(nextIndex + 1)} / ${definitions.length}`;
  }
  const range = Math.max(1, document.documentElement.scrollHeight - viewport);
  progress.value = clamp(scrollY / range);
}

function requestUpdate() {
  if (frameRequested) return;
  frameRequested = true;
  requestAnimationFrame(update);
}

function guide(index) {
  if (!tour || index >= labs.length) {
    if (tour) {
      tour = null;
      tourButton.setAttribute('aria-pressed', 'false');
      tourButton.textContent = '一键滚动巡演 ↗';
      setStatus('18 / 18 已完成。可以继续向下阅读，或回到开头。');
      document.querySelector('#story-outro').scrollIntoView({ behavior: motion.enabled ? 'smooth' : 'instant' });
    }
    return;
  }
  const lab = labs[index];
  const definition = lab.definition;
  const range = Math.max(0, lab.section.offsetHeight - innerHeight);
  const top = lab.section.offsetTop + (definition.input === 'scroll' ? range * .86 : innerHeight * .12);
  lab.section.scrollIntoView({ behavior: 'instant', block: 'start' });
  scrollTo({ top, behavior: motion.enabled ? 'smooth' : 'instant' });
  setStatus(`${pad(index + 1)} / ${definitions.length} · ${definition.title} · 可随时滚动接管`);
  tour.timer = setTimeout(() => guide(index + 1), 1600);
}

function startTour() {
  if (!motion.enabled) { tourButton.setAttribute('aria-pressed', 'false'); setStatus('减少动态已开启：请直接向下滚动，或使用章节里的稳定状态按钮。'); return; }
  if (tour) { stopTour(); return; }
  tour = { timer: null };
  tourButton.setAttribute('aria-pressed', 'true');
  tourButton.textContent = '暂停巡演 ×';
  guide(Math.max(0, currentIndex));
}

export function initializeStory(implementations) {
  definitions.forEach((definition, index) => labs.push(mountLab(definition, index, implementations[definition.id])));
  document.querySelectorAll('.story-next').forEach(link => link.addEventListener('click', stopTour));
  document.querySelectorAll('.motion-toggle').forEach(button => button.addEventListener('click', () => {
    motion.enabled = !motion.enabled;
    if (!motion.enabled) stopTour();
    const url = new URL(location.href);
    url.searchParams.set('motion', motion.enabled ? 'on' : 'off');
    history.replaceState(null, '', url);
    updateMotionButtons();
    labs.forEach(lab => lab.ctx.invalidate());
  }));
  reducedPreference.addEventListener('change', event => {
    if (!query.has('motion')) { motion.enabled = !event.matches; updateMotionButtons(); labs.forEach(lab => lab.ctx.invalidate()); }
  });
  tourButton.addEventListener('click', startTour);
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) document.addEventListener(type, event => {
    if (event.target.closest?.('#story-tour') && type !== 'wheel') return;
    stopTour();
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopTour(); });
  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', requestUpdate);
  document.querySelector('#download-atlas').addEventListener('click', () => {
    const payload = {
      name: 'MOTION ATLAS / 运动图谱',
      format: 'one continuous native-scroll narrative',
      labCount: definitions.length,
      motion: motion.enabled ? 'on' : 'off',
      laboratories: definitions.map(definition => ({
        id: definition.id,
        section: `#story-${definition.id}`,
        title: definition.title,
        category: definition.category,
        mechanism: definition.mechanism,
        input: definition.input,
        summary: definition.summary,
        identity: definition.identity,
        states: definition.states,
        changes: definition.changes,
        control: definition.control,
        returnPath: definition.returnPath,
        reducedMotion: definition.reducedMotion
      }))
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
    document.querySelector('#export-status').textContent = '已生成 motion-atlas.json，包含全部 18 个机制和对应章节。';
  });
  const match = location.hash.match(/^#lab=([a-z-]+)$/);
  if (match && definitions.some(definition => definition.id === match[1])) {
    requestAnimationFrame(() => document.querySelector(`#story-${match[1]}`).scrollIntoView({ behavior: 'instant' }));
  }
  updateMotionButtons();
  update();
}
