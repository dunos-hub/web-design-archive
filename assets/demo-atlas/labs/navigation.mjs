import { clamp, mix, smooth } from '../core.mjs';

export function shared(ctx) {
  const articles = [
    { title: '空白', en: 'SPACE', intro: '空白不是空出来的地方，而是关系发生的距离。', body: ['当所有内容都在争夺注意力，任何动画都会失去意义。空白让主角获得边界，也让变化有可以被看见的背景。', '先删除不必要的信息，再决定什么需要运动。真正的留白不是把页面拉得很长，而是只保留一个清晰的视觉职责。', '当对象改变位置、大小或角色时，空白也会重新组织。它让转场从“移动一个元素”变成“重新安排关系”。'] },
    { title: '节奏', en: 'RHYTHM', intro: '节奏不是所有东西依次出现，而是谁有资格先说话。', body: ['好的节奏来自信息之间的依赖：先看到对象，再理解它的变化，最后获得可以执行的动作。', '主要几何、结构补偿和细节出现，可以重叠发生，但不应该共享同一个延迟。每个角色都需要自己的时间。', '当用户改变意图时，节奏必须立即让位。等待上一段播放结束，不是高级，是失去响应。'] },
    { title: '证据', en: 'EVIDENCE', intro: '连续不是一句设计宣言，而是可以检查的对象与状态。', body: ['同一个节点在索引和正文之间移动，位置、尺寸与内容职责改变，但身份不变。', '快速输入、反向返回和减少动态，都是验证运动系统是否完整的真实场景。', '一个转场可以看起来简单，却仍然拥有清晰的因果。真正需要避免的是无意义的炫技和无法返回的过程。'] }
  ];
  ctx.stage.innerHTML = `<div class="shared-index"><p class="stage-kicker">INDEX / THREE NOTES ON MOTION</p><div class="shared-list">${articles.map((article, index) => `<article class="shared-item" data-article="${index}"><span>0${index + 1}</span><button class="shared-title" type="button">${article.title}</button><p>${article.intro}</p><span class="shared-enter" aria-hidden="true">↗</span></article>`).join('')}</div></div><article class="shared-detail" hidden><div id="shared-detail-slot"></div><div class="shared-body" id="shared-body"></div><button id="shared-back" class="inline-action" type="button">← 返回索引</button></article>`;
  const indexView = ctx.stage.querySelector('.shared-index');
  const detail = ctx.stage.querySelector('.shared-detail');
  const slot = ctx.stage.querySelector('#shared-detail-slot');
  let active = -1;
  let home = null;
  const open = index => {
    if (active === index) return;
    const title = ctx.stage.querySelector(`[data-article="${index}"] .shared-title`);
    home = { parent: title.parentElement, next: title.nextSibling };
    active = index;
    ctx.flip([title], () => {
      slot.append(title);
      title.tabIndex = -1;
      indexView.hidden = true;
      detail.hidden = false;
      ctx.stage.querySelector('#shared-body').innerHTML = articles[index].body.map(paragraph => `<p>${paragraph}</p>`).join('');
    });
    ctx.seek(1);
    ctx.stage.querySelector('#shared-back').focus({ preventScroll: true });
  };
  const close = () => {
    if (active < 0 || !home) return;
    const title = slot.querySelector('.shared-title');
    const focus = document.activeElement === ctx.stage.querySelector('#shared-back');
    ctx.flip([title], () => {
      home.parent.insertBefore(title, home.next);
      title.tabIndex = 0;
      detail.hidden = true;
      indexView.hidden = false;
    });
    home = null;
    active = -1;
    ctx.seek(0);
    if (focus) title.focus({ preventScroll: true });
  };
  ctx.stage.querySelectorAll('.shared-title').forEach((title, index) => ctx.listen(title, 'click', () => open(index)));
  ctx.listen(ctx.stage.querySelector('#shared-back'), 'click', close);
  ctx.render(progress => {
    if (ctx.target >= .5 && active < 0) open(0);
    if (ctx.target < .5 && active >= 0) close();
  });
  return { demo: () => ctx.tour([[1, 1600], [0, 1200], [1, 1000]]) };
}

export function handoff(ctx) {
  const root = ctx.scroll();
  root.innerHTML = `<div class="spine-question"><p class="stage-kicker">QUESTION / 问题</p><h2 class="stage-title">怎样让转场，<br>不再像换页？</h2><p class="question-copy">不是把上一页藏起来，<br>而是让当前的角色，接管下一个场景。</p><span class="question-hint">SCROLL TO REASSIGN →</span></div><div class="spine"><div class="spine-inner"><span id="spine-role">BETWEEN / 连接</span><h2 id="spine-title">一根线，<br>开始承担内容。</h2><div class="spine-evidence"><article><span>01</span><strong>保留对象</strong><p>不是用空白掩盖上一帧，而是让现有对象获得新的职责。</p></article><article><span>02</span><strong>交换空间</strong><p>辅助线逐渐接管画面，内容随着空间一起改变。</p></article><article><span>03</span><strong>留下行动</strong><p>最终稳定的不是效果，而是可以继续阅读与操作的页面。</p></article></div></div></div><div class="spine-caption"><span>SCROLL / 让场景完成交接</span></div>`;
  const question = root.querySelector('.spine-question');
  const spine = root.querySelector('.spine');
  const inner = root.querySelector('.spine-inner');
  const caption = root.querySelector('.spine-caption');
  ctx.render(progress => {
    const width = ctx.stage.clientWidth;
    const expanded = smooth(progress);
    spine.style.left = `${mix(50, 0, expanded)}%`;
    spine.style.width = `${mix(12, width, expanded)}px`;
    question.style.transform = `translateX(${-expanded * 75}%)`;
    inner.style.opacity = String(clamp((progress - .18) * 3));
    caption.style.opacity = String(clamp(1 - progress * 2));
    root.querySelector('#spine-role').textContent = progress < .55 ? 'BETWEEN / 连接' : 'ANSWER / 答案';
    root.querySelector('#spine-title').innerHTML = progress < .55 ? '一根线，<br>开始承担内容。' : '让角色，<br>接管整页。';
  });
  return { demo: () => ctx.tour([[.5, 1100], [1, 1600], [0, 1200]]) };
}

export function route(ctx) {
  ctx.stage.innerHTML = `<p class="stage-kicker">TWO REAL DOCUMENTS / ONE CONTINUOUS OBJECT</p><h2 class="stage-title">一个真实 URL，<br><em>接着另一个 URL。</em></h2><div class="route-entry"><p>跨页转场不是“保持同一个 DOM”——浏览器会用旧页面与新页面的快照维持视觉身份。每个页面必须独立可读，普通链接必须始终可用。</p><a class="inline-action" id="route-entry-link" href="route-a.html">进入 A 页面 <span>↗</span></a><p class="route-path">/route-a.html <span>→</span> /route-b.html</p></div><div class="route-mark" aria-hidden="true"><i></i><i></i><span>R</span></div><p class="stage-aside">支持原生跨页 View Transition 的浏览器会使用共享元素；不支持时，真实链接仍然完成导航。</p>`;
  ctx.listen(ctx.stage.querySelector('#route-entry-link'), 'click', event => {
    const url = new URL(event.currentTarget.href);
    url.searchParams.set('motion', ctx.motion ? 'on' : 'off');
    event.currentTarget.href = url.href;
  });
  ctx.render(progress => {
    const mark = ctx.stage.querySelector('.route-mark');
    mark.style.transform = `translate(${mix(0, -110, progress)}px,${mix(0, -45, progress)}px) scale(${mix(1, .68, progress)})`;
    mark.style.opacity = String(mix(1, .55, progress));
  });
  return { demo: () => ctx.tour([[1, 1800], [0, 800]]) };
}
