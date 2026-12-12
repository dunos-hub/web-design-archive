import { clamp, mix, smooth } from '../core.mjs';

export function loop(ctx) {
  const items = [
    ['看见', '先辨认对象。', 'OBSERVE'],
    ['理解', '再理解关系。', 'UNDERSTAND'],
    ['选择', '让意图成为主角。', 'SELECT'],
    ['行动', '把变化变成结果。', 'ACT'],
    ['返回', '仍然找得到来路。', 'RETURN']
  ];
  ctx.stage.innerHTML = `<p class="stage-kicker">CROSS THE SEAM / KEEP THE IDENTITY</p><div class="loop-space">${items.map((item, index) => `<button class="loop-node" type="button" data-loop="${index}" aria-label="查看${item[0]}"><span>0${index + 1} / ${item[2]}</span><strong>${item[0]}</strong><p>${item[1]}</p><i>↗</i></button>`).join('')}</div><div class="loop-caption"><span id="loop-current">01 / OBSERVE</span><h3 id="loop-title">看见</h3><p id="loop-description">先辨认对象。</p><span id="loop-seam">不跳回起点，而是连续经过边界。</span></div>`;
  const nodes = [...ctx.stage.querySelectorAll('.loop-node')];
  const count = items.length;
  const draw = progress => {
    const offset = progress * count;
    const width = ctx.stage.clientWidth;
    const height = ctx.stage.clientHeight;
    const step = Math.min(width * .33, 330);
    nodes.forEach((node, index) => {
      const distance = ((index - offset + count * 1.5) % count) - Math.floor(count / 2);
      const depth = Math.abs(distance);
      node.style.transform = `translate(${width / 2 + distance * step}px,${height * .43 + depth * 48}px) translate(-50%,-50%) scale(${1 - Math.min(depth * .13, .32)})`;
      node.style.zIndex = String(10 - Math.round(depth));
      node.style.opacity = String(1 - Math.min(depth * .17, .55));
      node.setAttribute('aria-pressed', String(Math.abs(distance) < .5));
    });
    const current = ((Math.round(offset) % count) + count) % count;
    ctx.stage.querySelector('#loop-current').textContent = `0${current + 1} / ${items[current][2]}`;
    ctx.stage.querySelector('#loop-title').textContent = items[current][0];
    ctx.stage.querySelector('#loop-description').textContent = items[current][1];
    ctx.stage.querySelector('#loop-seam').textContent = progress > .85 ? '首尾相遇，身份仍未丢失。' : '不跳回起点，而是连续经过边界。';
  };
  const next = () => { const index = (Math.round(ctx.target * count) + 1) % count; ctx.seek(index / count); };
  const previous = () => { const index = (Math.round(ctx.target * count) - 1 + count) % count; ctx.seek(index / count); };
  ctx.choices([{ id: 'previous', label: '← 上一个' }, { id: 'next', label: '下一个 →' }], value => value === 'next' ? next() : previous());
  nodes.forEach((node, index) => ctx.listen(node, 'click', () => ctx.seek(index / count)));
  ctx.render(draw);
  return { demo: () => ctx.tour([[.2, 700], [.4, 700], [.6, 700], [.8, 700], [1, 1100], [0, 900]]) };
}

function channels(hex) { return [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16)); }
function color(a, b, amount) { const left = channels(a); const right = channels(b); return `rgb(${left.map((value, index) => Math.round(mix(value, right[index], amount))).join(',')})`; }

export function time(ctx) {
  ctx.stage.innerHTML = `<div class="time-orbit" aria-hidden="true"><i></i></div><p class="stage-kicker">A PAGE HAS ITS OWN HOURS</p><div class="time-clock"><span>场景时间</span><strong id="time-value">06:00</strong></div><div class="time-index"><span>DAY INDEX</span><article><b>01</b><h3>浏览目录</h3><p>先看到所有可以选择的内容。</p></article><article><b>02</b><h3>比较关系</h3><p>让不同内容拥有相互参照的空间。</p></article><article><b>03</b><h3>准备阅读</h3><p>把注意力逐渐交给一个明确的主题。</p></article></div><article class="time-focus"><span id="time-focus-label">NIGHT READING</span><h3 id="time-focus-title">今夜，只读一件事。</h3><p>信息也需要留白。到了夜晚，保留一段可以读完的内容，比增加更多动画更重要。</p><p>这不是把白天变黑，而是让目录逐渐让出空间，让阅读成为页面新的职责。</p><span class="time-focus-meta">LAYOUT / DENSITY / LIGHT / CONTENT</span></article><div class="time-caption"><span id="time-phase">06 / 清晨</span><p id="time-description">一天的开始，页面先提供完整的选择。</p></div>`;
  const index = ctx.stage.querySelector('.time-index');
  const focus = ctx.stage.querySelector('.time-focus');
  const sun = ctx.stage.querySelector('.time-orbit');
  ctx.range('场景时间', 0, value => ctx.seek(value), value => `${String(6 + Math.round(value * 18)).padStart(2, '0')}:00`);
  ctx.render(progress => {
    const width = ctx.stage.clientWidth;
    const height = ctx.stage.clientHeight;
    const hour = 6 + progress * 18;
    const hourText = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor(hour % 1 * 60)).padStart(2, '0')}`;
    ctx.stage.querySelector('#time-value').textContent = hourText;
    ctx.palette(color('#e9e3d3', '#1c1924', progress), color('#25222a', '#f3ede6', progress), color('#9a7348', '#d3a7ed', progress), color('#7c7280', '#ab9ab9', progress));
    sun.style.transform = `translate(${width * (.12 + progress * .77)}px,${height * (.32 - Math.sin(progress * Math.PI) * .23)}px)`;
    sun.style.backgroundColor = color('#dfb779', '#c9b4e8', progress);
    index.style.transform = `translateX(${-progress * 82}%)`;
    index.style.opacity = String(clamp(1 - progress * 1.1));
    focus.style.left = `${mix(57, 7, progress)}%`;
    focus.style.top = `${mix(35, 19, progress)}%`;
    focus.style.width = `${mix(35, 86, progress)}%`;
    focus.style.height = `${mix(37, 64, progress)}%`;
    focus.style.padding = `${mix(24, 48, progress)}px`;
    focus.style.opacity = String(clamp((progress - .18) * 2));
    focus.setAttribute('aria-hidden', String(progress < .25));
    ctx.stage.querySelector('#time-focus-label').textContent = progress < .5 ? 'DAYLIGHT READING' : 'NIGHT READING';
    ctx.stage.querySelector('#time-focus-title').textContent = progress < .5 ? '选择，逐渐清晰。' : '今夜，只读一件事。';
    const phase = progress < .34 ? ['06 / 清晨', '一天的开始，页面先提供完整的选择。'] : progress < .76 ? ['15 / 傍晚', '目录让出空间，注意力开始从比较转向阅读。'] : ['24 / 夜晚', '时间改变的不只是颜色，还有页面的职责与密度。'];
    ctx.stage.querySelector('#time-phase').textContent = phase[0];
    ctx.stage.querySelector('#time-description').textContent = phase[1];
  });
  return { demo: () => ctx.tour([[.5, 1400], [1, 1700], [0, 1200]]) };
}

export function rhythm(ctx) {
  const parts = [
    { id: 'headline', start: 0, end: .62, from: { x: .08, y: .22, w: .53, h: .24 }, to: { x: .08, y: .10, w: .28, h: .15 }, title: '标题', text: '变化从标题开始。', size: [62, 31] },
    { id: 'evidence', start: .18, end: .82, from: { x: .73, y: .67, w: .16, h: .15 }, to: { x: .43, y: .29, w: .49, h: .37 }, title: '证据', text: '关系在中途接管。', size: [22, 40] },
    { id: 'action', start: .43, end: 1, from: { x: .10, y: .78, w: .19, h: .11 }, to: { x: .62, y: .73, w: .29, h: .16 }, title: '行动', text: '最终留下行动。', size: [18, 27] },
    { id: 'guide', start: .08, end: .92, from: { x: .82, y: .13, w: .02, h: .04 }, to: { x: .08, y: .70, w: .44, h: .025 }, title: '辅助线', text: '', size: [9, 9] }
  ];
  ctx.stage.innerHTML = `<p class="stage-kicker">NOT EVERYTHING SPEAKS AT ONCE</p>${parts.map(part => `<section class="rhythm-part" data-part="${part.id}"><span>${part.title}</span><strong>${part.text}</strong><p>${part.id === 'evidence' ? '标题仍然存在，但证据已经获得新的空间。' : part.id === 'action' ? '现在可以阅读、选择或继续向前。' : ''}</p></section>`).join('')}<div class="rhythm-ruler"><span>000</span><i><b id="rhythm-marker"></b></i><span>100</span><strong id="rhythm-current">标题 / TITLE</strong></div>`;
  const elements = parts.map(part => ({ ...part, element: ctx.stage.querySelector(`[data-part="${part.id}"]`) }));
  ctx.range('时间', 0, value => ctx.seek(value));
  ctx.render(progress => {
    elements.forEach(part => {
      const local = smooth((progress - part.start) / (part.end - part.start));
      const rect = Object.fromEntries(['x', 'y', 'w', 'h'].map(key => [key, mix(part.from[key], part.to[key], local)]));
      part.element.style.left = `${rect.x * 100}%`;
      part.element.style.top = `${rect.y * 100}%`;
      part.element.style.width = `${rect.w * 100}%`;
      part.element.style.height = `${rect.h * 100}%`;
      part.element.style.zIndex = String(Math.round(local * 10));
      const strong = part.element.querySelector('strong');
      strong.style.fontSize = `${mix(part.size[0], part.size[1], local)}px`;
      part.element.querySelector('p').style.opacity = String(clamp((local - .65) * 2));
    });
    ctx.stage.querySelector('#rhythm-marker').style.transform = `translateX(${progress * 100}%)`;
    ctx.stage.querySelector('#rhythm-current').textContent = progress < .3 ? '标题 / TITLE' : progress < .76 ? '证据 / EVIDENCE' : '行动 / ACTION';
  });
  return { demo: () => ctx.tour([[.5, 1400], [1, 1600], [0, 1100]]) };
}
