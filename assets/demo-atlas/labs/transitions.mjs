import { clamp, mix, smooth } from '../core.mjs';

export function split(ctx) {
  ctx.stage.innerHTML = `<div class="split-before"><div class="split-before-content"><span>ORIGINAL / 原始</span><h2>一系列<br>独立信息。</h2><div class="split-original-list"><p>先阅读一个对象</p><p>再阅读下一个对象</p><p>关系留在线下</p></div></div></div><div class="split-after"><div class="split-after-content"><span>NEW / 新构</span><h2>关系成为<br>新的主角。</h2><div class="split-new-diagram"><i></i><i></i><i></i><b>INPUT → RELATION → ACTION</b></div></div></div><button class="split-handle" type="button" role="slider" aria-label="比较边界" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-orientation="vertical"><span>↔</span><i></i></button><div class="split-readout"><span id="split-value">050</span><p id="split-lead">双方对照 / 拖动中央手柄</p></div>`;
  const before = ctx.stage.querySelector('.split-before');
  const after = ctx.stage.querySelector('.split-after');
  const handle = ctx.stage.querySelector('.split-handle');
  let dragging = null;
  const draw = progress => {
    before.style.width = `${(1 - progress) * 100}%`;
    after.style.width = `${progress * 100}%`;
    handle.style.left = `${progress * 100}%`;
    handle.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    before.setAttribute('aria-hidden', String(progress > .94));
    after.setAttribute('aria-hidden', String(progress < .06));
    ctx.stage.querySelector('.split-before-content').style.transform = `translateX(${-progress * 48}%)`;
    ctx.stage.querySelector('.split-after-content').style.transform = `translateX(${(1 - progress) * 48}%)`;
    ctx.stage.querySelector('#split-value').textContent = String(Math.round(progress * 100)).padStart(3, '0');
    ctx.stage.querySelector('#split-lead').textContent = progress < .45 ? '原始结构占据更多空间' : progress > .55 ? '新结构接管主要内容' : '双方对照 / 拖动中央手柄';
  };
  ctx.range('比较边界', .5, value => ctx.seek(value));
  ctx.listen(handle, 'pointerdown', event => {
    event.preventDefault();
    dragging = event.pointerId;
    handle.setPointerCapture(event.pointerId);
    handle.focus({ preventScroll: true });
  });
  ctx.listen(handle, 'pointermove', event => {
    if (event.pointerId !== dragging) return;
    const rect = ctx.stage.getBoundingClientRect();
    ctx.seek((event.clientX - rect.left) / rect.width);
  });
  const release = event => {
    if (event.pointerId !== dragging) return;
    if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
    dragging = null;
  };
  ctx.listen(handle, 'pointerup', release);
  ctx.listen(handle, 'pointercancel', release);
  ctx.abort.signal.addEventListener('abort', () => { if (dragging !== null && handle.hasPointerCapture(dragging)) handle.releasePointerCapture(dragging); });
  ctx.listen(handle, 'keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    ctx.seek(event.key === 'Home' ? 0 : event.key === 'End' ? 1 : clamp(ctx.target + (event.key === 'ArrowRight' ? .04 : -.04)));
  });
  ctx.choices([{ id: 'reset', label: '回到中点' }], () => ctx.seek(.5));
  ctx.render(draw);
  return { demo: () => ctx.tour([[0, 900], [.5, 1100], [1, 1400], [.5, 900]]) };
}

export function interrupt(ctx) {
  const content = {
    read: { title: '阅读', role: 'READ / 阅读', body: '阅读需要稳定的文本、清楚的边界，以及一个可以随时返回的位置。', rect: { x: .06, y: .18, w: .55, h: .53 }, bg: '#d8e5e9' },
    compare: { title: '比较', role: 'COMPARE / 比较', body: '比较接管更大的横向空间，让两组关系能够被同时理解。', rect: { x: .34, y: .24, w: .61, h: .43 }, bg: '#c3b4d8' },
    configure: { title: '配置', role: 'CONFIGURE / 配置', body: '配置需要完整的工作区，而不是把上一段动画播完。最后一次意图直接决定最终职责。', rect: { x: .18, y: .11, w: .74, h: .65 }, bg: '#e7d6ab' }
  };
  const keys = Object.keys(content);
  ctx.stage.innerHTML = `<p class="stage-kicker">YOUR LATEST INTENT OWNS THE TRANSITION</p><div class="interrupt-frame" data-target="read"><span id="interrupt-role">READ / 阅读</span><h3 id="interrupt-title">阅读</h3><p id="interrupt-copy">${content.read.body}</p><div class="interrupt-foot"><span>TARGET / <b id="interrupt-target">阅读</b></span><span id="interrupt-settled">稳定</span></div></div><div class="interrupt-choices" aria-label="当前目标状态"></div>`;
  const frame = ctx.stage.querySelector('.interrupt-frame');
  let current = { ...content.read.rect };
  let target = { ...current };
  let selected = 'read';
  const draw = () => {
    frame.style.left = `${current.x * 100}%`;
    frame.style.top = `${current.y * 100}%`;
    frame.style.width = `${current.w * 100}%`;
    frame.style.height = `${current.h * 100}%`;
    frame.style.backgroundColor = content[selected].bg;
    frame.dataset.target = selected;
  };
  const select = key => {
    if (!content[key]) return;
    selected = key;
    target = { ...content[key].rect };
    ctx.stage.querySelector('#interrupt-role').textContent = content[key].role;
    ctx.stage.querySelector('#interrupt-title').textContent = content[key].title;
    ctx.stage.querySelector('#interrupt-copy').textContent = content[key].body;
    ctx.stage.querySelector('#interrupt-target').textContent = content[key].title;
    choices.select(key);
    ctx.invalidate();
  };
  const choices = ctx.choices(keys.map(key => ({ id: key, label: content[key].title })), key => { select(key); ctx.seek(keys.indexOf(key) / 2); });
  ctx.choices([{ id: 'reset', label: '重置' }], () => { select('read'); ctx.seek(0); });
  ctx.animate(dt => {
    let moving = false;
    for (const key of ['x', 'y', 'w', 'h']) {
      const difference = target[key] - current[key];
      if (Math.abs(difference) > .0001) moving = true;
      current[key] += difference * (1 - Math.exp(-dt / 115));
    }
    draw();
    ctx.stage.querySelector('#interrupt-settled').textContent = moving ? '接续中' : '稳定';
    frame.dataset.settled = String(!moving);
    return moving;
  });
  ctx.render(progress => { const key = keys[Math.round(progress * 2)]; if (key !== selected) select(key); });
  ctx.listen(ctx.story || ctx.stage.closest('#lab-view'), 'keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    select('read');
    ctx.seek(0);
  });
  return { demo: () => ctx.tour([[.5, 800], [1, 800], [.5, 700], [0, 1000]]) };
}

export function cutaway(ctx) {
  const root = ctx.scroll();
  const rows = [
    ['01 / SEMANTICS', '语义', '先知道页面要表达什么，再决定它如何变化。'],
    ['02 / INPUT', '输入', '访客的动作决定进入哪一种关系，而不是只负责播放。'],
    ['03 / STATE', '状态', '同一个对象拥有可追踪、可反向、可中断的连续状态。'],
    ['04 / ACTION', '行动', '结构最终留下的是阅读、理解、选择和可以继续的任务。']
  ];
  root.innerHTML = `<div class="cutaway-structure"><p class="stage-kicker">THE ANATOMY BENEATH THE SURFACE</p><h2>结构，才是页面的本体。</h2><div class="cutaway-rows">${rows.map(row => `<article><span>${row[0]}</span><h3>${row[1]}</h3><p>${row[2]}</p></article>`).join('')}</div></div><div class="cutaway-cover" aria-hidden="true">${Array.from({ length: 6 }, (_, index) => `<div class="cut-strip" data-strip="${index}"><span>READING LAYER / 0${index + 1}</span><strong>页面只是表面。</strong><i>0${index + 1}</i></div>`).join('')}</div><div class="cutaway-status"><span id="cutaway-label">01 / 表层</span><p id="cutaway-description">滚动，打开阅读层下面的结构。</p></div>`;
  const strips = [...root.querySelectorAll('.cut-strip')];
  const structure = root.querySelector('.cutaway-structure');
  ctx.render(progress => {
    strips.forEach((strip, index) => {
      const local = smooth(clamp((progress - index * .055) / .72));
      const direction = index % 2 ? 1 : -1;
      strip.style.transform = `translateY(${direction * local * 120}%)`;
      strip.style.clipPath = `inset(${local * 8}% 0 ${local * 8}% 0)`;
    });
    structure.style.transform = `translateY(${(1 - progress) * 36}px)`;
    structure.style.opacity = String(.35 + progress * .65);
    const state = progress < .3 ? ['01 / 表层', '滚动，打开阅读层下面的结构。'] : progress < .78 ? ['02 / 剖开', '表层沿结构缝分开，下面的真实关系开始显露。'] : ['03 / 骨架', '语义、输入、状态与行动，才是支撑视觉的结构。'];
    root.querySelector('#cutaway-label').textContent = state[0];
    root.querySelector('#cutaway-description').textContent = state[1];
  });
  return { demo: () => ctx.tour([[.5, 1200], [1, 1600], [0, 1200]]) };
}
