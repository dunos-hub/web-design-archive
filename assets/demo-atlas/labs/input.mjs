import { clamp, mix, smooth } from '../core.mjs';

export function magnetic(ctx) {
  const content = [
    ['调研', 'RESEARCH', '先让问题变得具体。'],
    ['结构', 'STRUCTURE', '把关系放在效果之前。'],
    ['原型', 'PROTOTYPE', '用真实变化验证想法。'],
    ['验证', 'VERIFY', '让输入证明系统是否成立。'],
    ['交付', 'DELIVER', '最后留下可以使用的内容。']
  ];
  const positions = [[.24,.32],[.68,.26],[.75,.63],[.34,.69],[.46,.44]];
  ctx.stage.innerHTML = `<p class="stage-kicker">DISTANCE CHANGES RESPONSIBILITY</p><div class="magnetic-space">${content.map((item, index) => `<button class="magnetic-node" data-magnetic="${index}" type="button" aria-pressed="false"><span>0${index + 1}</span><strong>${item[0]}</strong><i>${item[1]}</i></button>`).join('')}</div><div class="magnetic-focus"><span>FOCUS / 距离焦点</span><h3 id="magnetic-title">靠近一个内容。</h3><p id="magnetic-description">距离越近，节点越承担焦点；远处的内容自然让出空间。</p></div><span class="magnetic-hint">MOVE YOUR POINTER / 或点击选择</span>`;
  const nodes = [...ctx.stage.querySelectorAll('.magnetic-node')];
  const current = positions.map(([x, y]) => ({ x, y, scale: 1 }));
  let pointer = { x: .5, y: .5 };
  let locked = -1;
  const updateFocus = index => {
    ctx.stage.querySelector('#magnetic-title').textContent = index < 0 ? '靠近一个内容。' : content[index][0] + '，成为焦点。';
    ctx.stage.querySelector('#magnetic-description').textContent = index < 0 ? '距离越近，节点越承担焦点；远处的内容自然让出空间。' : content[index][2];
    nodes.forEach((node, nodeIndex) => node.setAttribute('aria-pressed', String(nodeIndex === index)));
  };
  const draw = () => {
    nodes.forEach((node, index) => {
      node.style.transform = `translate(${current[index].x * ctx.stage.clientWidth}px,${current[index].y * ctx.stage.clientHeight}px) translate(-50%,-50%) scale(${current[index].scale})`;
    });
  };
  const tick = dt => {
    let moving = false;
    const width = ctx.stage.clientWidth;
    const height = ctx.stage.clientHeight;
    nodes.forEach((node, index) => {
      const [bx, by] = positions[index];
      const dx = (pointer.x - bx) * width;
      const dy = (pointer.y - by) * height;
      const distance = Math.hypot(dx, dy);
      const influence = Math.exp(-distance / 175);
      const target = { x: bx + (pointer.x - bx) * .2 * influence, y: by + (pointer.y - by) * .2 * influence, scale: 1 + .18 * influence };
      for (const key of ['x', 'y', 'scale']) {
        const next = current[index][key] + (target[key] - current[index][key]) * (1 - Math.exp(-dt / 95));
        if (Math.abs(next - target[key]) > .0001) moving = true;
        current[index][key] = next;
      }
    });
    draw();
    return moving;
  };
  ctx.listen(ctx.stage, 'pointermove', event => {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const rect = ctx.stage.getBoundingClientRect();
    pointer = { x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) };
    locked = -1;
    ctx.seek(.5);
    let nearest = -1;
    let distance = Infinity;
    positions.forEach(([x, y], index) => {
      const d = Math.hypot((x - pointer.x) * rect.width, (y - pointer.y) * rect.height);
      if (d < distance) { distance = d; nearest = index; }
    });
    updateFocus(distance < 185 ? nearest : -1);
    ctx.invalidate();
  });
  ctx.listen(ctx.stage, 'pointerleave', () => { pointer = { x: .5, y: .5 }; updateFocus(locked); ctx.invalidate(); });
  nodes.forEach((node, index) => ctx.listen(node, 'click', () => { locked = index; pointer = { x: positions[index][0], y: positions[index][1] }; updateFocus(index); ctx.seek(1); }));
  ctx.choices([{ id: 'reset', label: '回到静止' }], () => { locked = -1; pointer = { x: .5, y: .5 }; updateFocus(-1); ctx.seek(0); });
  ctx.animate(tick);
  ctx.render(progress => {
    if (progress === 0) { locked = -1; pointer = { x: .5, y: .5 }; updateFocus(-1); }
    else if (progress < 1) { locked = -1; pointer = { x: positions[2][0], y: positions[2][1] }; updateFocus(2); }
    else {
      if (locked < 0) locked = 2;
      pointer = { x: positions[locked][0], y: positions[locked][1] };
      updateFocus(locked);
    }
  });
  draw();
  return { demo: () => ctx.tour([[.5, 1300], [1, 1600], [0, 1000]]) };
}

export function spring(ctx) {
  const names = ['输入', '规则', '反馈', '结果'];
  ctx.stage.innerHTML = `<p class="stage-kicker">A CHANGE PROPAGATES THROUGH THE CHAIN</p><div class="spring-space"><svg class="big-svg" viewBox="0 0 1000 650" aria-hidden="true"><path id="spring-links" fill="none" stroke="var(--lab-accent)" stroke-width="2"></path></svg>${names.map((name, index) => `<button class="spring-node" data-spring="${index}" type="button" ${index ? 'tabindex="-1"' : ''}><span>0${index + 1}</span><strong>${name}</strong><i>${index ? 'FOLLOW' : 'DRAG / ← →'}</i></button>`).join('')}</div><div class="spring-readout"><span>RELATIVE OFFSET</span><strong id="spring-offset">000</strong><p>不同刚度让变化沿链条传递，而不是所有步骤同时平移。</p></div>`;
  const nodes = [...ctx.stage.querySelectorAll('.spring-node')];
  const bounded = value => Math.max(-ctx.stage.clientWidth * .32, Math.min(ctx.stage.clientWidth * .32, value));
  const values = [0, 0, 0, 0];
  const targets = [0, 0, 0, 0];
  const velocities = [0, 0, 0, 0];
  let dragging = null;
  const draw = () => {
    const width = ctx.stage.clientWidth;
    const height = ctx.stage.clientHeight;
    const baseX = width * .5;
    const points = values.map((value, index) => ({ x: baseX + value, y: height * (.22 + index * .17) }));
    nodes.forEach((node, index) => { node.style.transform = `translate(${points[index].x}px,${points[index].y}px) translate(-50%,-50%)`; });
    ctx.stage.querySelector('#spring-links').setAttribute('d', points.map((point, index) => `${index ? 'L' : 'M'}${point.x} ${point.y}`).join(''));
    ctx.stage.querySelector('#spring-offset').textContent = String(Math.round(values[0])).padStart(3, '0');
  };
  const map = ctx.stage.querySelector('svg');
  ctx.resize(() => { map.setAttribute('viewBox', `0 0 ${ctx.stage.clientWidth} ${ctx.stage.clientHeight}`); draw(); });
  const tick = dt => {
    let moving = false;
    if (!ctx.motion) {
      for (let i = 0; i < 4; i++) { values[i] = i ? values[i - 1] * .68 : targets[0]; velocities[i] = 0; }
      draw();
      return false;
    }
    for (let i = 0; i < 4; i++) {
      const desired = i ? values[i - 1] : targets[0];
      const tau = [65, 130, 210, 320][i];
      velocities[i] += (desired - values[i]) * (1 - Math.exp(-dt / tau)) * .16;
      velocities[i] *= Math.exp(-dt / 190);
      values[i] += velocities[i] * dt / 16;
      if (Math.abs(velocities[i]) > .002 || Math.abs(desired - values[i]) > .02) moving = true;
    }
    draw();
    return moving;
  };
  const first = nodes[0];
  ctx.listen(first, 'pointerdown', event => {
    event.preventDefault();
    dragging = { id: event.pointerId, start: event.clientX, offset: targets[0] };
    first.setPointerCapture(event.pointerId);
    first.focus({ preventScroll: true });
  });
  ctx.listen(first, 'pointermove', event => {
    if (!dragging || event.pointerId !== dragging.id) return;
    targets[0] = bounded(dragging.offset + event.clientX - dragging.start);
    ctx.invalidate();
  });
  const release = event => {
    if (!dragging || event.pointerId !== dragging.id) return;
    if (first.hasPointerCapture(event.pointerId)) first.releasePointerCapture(event.pointerId);
    dragging = null;
    targets[0] = 0;
    ctx.invalidate();
  };
  ctx.listen(first, 'pointerup', release);
  ctx.listen(first, 'pointercancel', release);
  ctx.abort.signal.addEventListener('abort', () => { if (dragging && first.hasPointerCapture(dragging.id)) first.releasePointerCapture(dragging.id); });
  ctx.listen(first, 'keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
    event.preventDefault();
    targets[0] = event.key === 'Home' ? 0 : bounded(targets[0] + (event.key === 'ArrowRight' ? 28 : -28));
    ctx.invalidate();
  });
  ctx.choices([{ id: 'reset', label: '归位' }], () => { targets.fill(0); ctx.seek(0); });
  let lastProgress = -1;
  ctx.animate(tick);
  ctx.render(progress => {
    if (progress !== lastProgress) {
      lastProgress = progress;
      targets[0] = ctx.stage.clientWidth * .31 * progress;
      ctx.invalidate();
    }
  });
  draw();
  return { demo: () => ctx.tour([[1, 1500], [0, 1500], [.5, 1000]]) };
}

export function threshold(ctx) {
  const labels = ['阅读', '比较', '操作', '留白'];
  ctx.stage.innerHTML = `<p class="stage-kicker">A REAL ALLOCATION / ALWAYS 100%</p><div class="threshold-heading"><span>当前主角</span><h3 id="threshold-title">阅读</h3><p id="threshold-description">调整操作密度，改变一份演示配方的注意力分配。</p></div><div class="threshold-bars">${labels.map((label, index) => `<div class="threshold-row" data-category="${index}"><span>${label}</span><div class="threshold-track"><i></i></div><output>0</output></div>`).join('')}</div><div class="threshold-total"><span>TOTAL</span><strong>100<span>%</span></strong><p>真实权重 · 最大余数取整 · 始终守恒</p></div>`;
  const rows = [...ctx.stage.querySelectorAll('.threshold-row')];
  let order = '';
  const draw = progress => {
    const raw = [1.7 - progress * .5, .8 + progress * .35, .35 + progress * 1.8, 1.35 - progress * .55];
    const sum = raw.reduce((total, value) => total + value, 0);
    const exact = raw.map(value => value / sum * 100);
    const values = exact.map(Math.floor);
    let remainder = 100 - values.reduce((total, value) => total + value, 0);
    const ranking = exact.map((value, index) => ({ index, fraction: value - values[index] })).sort((a, b) => b.fraction - a.fraction);
    for (const { index } of ranking) { if (remainder > 0) { values[index]++; remainder--; } }
    const sorted = values.map((value, index) => index).sort((a, b) => values[b] - values[a] || a - b);
    const signature = sorted.join('-');
    const update = () => {
      sorted.forEach(index => ctx.stage.querySelector('.threshold-bars').append(rows[index]));
      rows.forEach((row, index) => {
        row.querySelector('output').textContent = `${values[index]}%`;
        row.querySelector('i').style.width = `${values[index]}%`;
        row.setAttribute('aria-label', `${labels[index]}占比 ${values[index]}%`);
      });
    };
    if (signature !== order) ctx.flip(rows, update, 400);
    else update();
    order = signature;
    const leader = sorted[0];
    ctx.stage.querySelector('#threshold-title').textContent = labels[leader];
    ctx.stage.querySelector('#threshold-description').textContent = `${labels[leader]}占比 ${values[leader]}%。当前配方：${labels.map((label, index) => `${label} ${values[index]}%`).join(' / ')}。`;
  };
  ctx.range('操作密度', .5, value => ctx.seek(value));
  ctx.choices([{ id: 'reset', label: '回到阅读' }], () => ctx.seek(0));
  ctx.render(draw);
  return { demo: () => ctx.tour([[0, 1000], [1, 1500], [.5, 1000]]) };
}
