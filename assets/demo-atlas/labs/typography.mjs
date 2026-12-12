import { mix, smooth, clamp } from '../core.mjs';

export function measure(ctx) {
  const sentence = '复杂的过程，不是一整段动画。它由可以理解的瞬间，和清晰的关系组成。';
  ctx.stage.innerHTML = `<p class="stage-kicker">MEASURE / THE MEANING OF A LINE BREAK</p><p class="sr-only">${sentence}</p><p class="measure-paragraph" aria-hidden="true">${[...sentence].map((character, index) => `<span data-character="${index}">${character}</span>`).join('')}</p><div class="measure-guides" aria-hidden="true"></div><div class="stage-caption"><span id="measure-state">01 / 连续句</span><p id="measure-description">先读完整的一句话，再观察行宽如何暴露它的内部结构。</p></div>`;
  const paragraph = ctx.stage.querySelector('.measure-paragraph');
  const guides = ctx.stage.querySelector('.measure-guides');
  const characters = [...paragraph.children];
  const draw = progress => {
    const split = smooth(Math.max(0, progress - .15) / .7);
    paragraph.style.width = `${mix(90, 47, split)}%`;
    paragraph.style.fontSize = `${mix(40, 55, split)}px`;
    paragraph.style.letterSpacing = `${mix(-.025, -.065, split)}em`;
    const rows = new Map();
    characters.forEach(character => {
      const top = character.offsetTop;
      if (!rows.has(top)) rows.set(top, []);
      rows.get(top).push(character);
    });
    guides.innerHTML = '';
    const paragraphTop = paragraph.offsetTop;
    [...rows.entries()].forEach(([top, chars], index) => {
      if (split > .05) {
        const guide = document.createElement('div');
        guide.className = 'measure-guide';
        guide.style.top = `${top + paragraphTop + chars[0].offsetHeight + 6}px`;
        guide.innerHTML = `<span>0${index + 1}</span>`;
        guides.append(guide);
      }
      chars.forEach(character => { character.style.color = split > .2 && (index === 1 || chars[0].textContent === '和') ? 'var(--lab-accent)' : ''; });
    });
    const state = progress < .3 ? ['01 / 连续句', '先读完整的一句话，再观察行宽如何暴露它的内部结构。'] : progress < .78 ? ['02 / 分层', '行宽改变断句位置。标出的每一行，都是真实布局计算的结果。'] : ['03 / 重点', '同样的文字没有被打乱，只是关系开始被看见。'];
    ctx.stage.querySelector('#measure-state').textContent = state[0];
    ctx.stage.querySelector('#measure-description').textContent = state[1];
  };
  ctx.range('阅读宽度', 0, value => ctx.seek(value));
  ctx.render(draw);
  ctx.resize(() => draw(ctx.progress));
  return { demo: () => ctx.tour([[.55, 1200], [1, 1500], [0, 1100]]) };
}

export function path(ctx) {
  ctx.stage.innerHTML = `<p class="stage-kicker">A PATH IS A NAVIGATION MODEL</p><svg class="big-svg path-map" viewBox="0 0 1200 650" aria-hidden="true"><path id="travel-path" d="M120 480C310 120 850 90 1060 410" fill="none" stroke="var(--lab-accent)" stroke-width="2"></path><g id="travel-stations"></g><g id="travel-word"><circle r="16" fill="var(--lab-accent)"></circle><text id="travel-label" x="29" y="9" font-size="31" fill="var(--lab-ink)">输入</text></g></svg><div class="path-station-copy"><span id="path-number">01 / INPUT</span><h3 id="path-title">从真实的输入开始。</h3><p id="path-description">不是先播放一段效果，而是先知道访客改变了什么。</p></div><div class="path-progress-line"><span>INPUT</span><span>RELATION</span><span>ACTION</span></div>`;
  const line = ctx.stage.querySelector('#travel-path');
  const traveler = ctx.stage.querySelector('#travel-word');
  const label = ctx.stage.querySelector('#travel-label');
  const markers = [0, .5, 1].map(() => {
    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    group.innerHTML = '<circle r="7" fill="var(--lab-bg)" stroke="var(--lab-accent)" stroke-width="2"></circle><text y="37" text-anchor="middle" font-size="13" fill="var(--lab-muted)"></text>';
    ctx.stage.querySelector('#travel-stations').append(group);
    return group;
  });
  const content = [
    ['01 / INPUT', '从真实的输入开始。', '不是先播放一段效果，而是先知道访客改变了什么。', '输入'],
    ['02 / RELATION', '让路径解释关系。', '文字经过的每个位置，都对应一种内容状态，而不是装饰性的漂浮。', '关系'],
    ['03 / ACTION', '到达一个可执行的行动。', '运动最终留下的是理解、选择或操作，而不只是一个漂亮的终点。', '行动']
  ];
  const draw = progress => {
    const bend = Math.sin(progress * Math.PI) * 90;
    line.setAttribute('d', `M120 480C310 ${120 - bend} 850 ${90 + bend} 1060 410`);
    const length = line.getTotalLength();
    const point = line.getPointAtLength(progress * length);
    const before = line.getPointAtLength(Math.max(0, progress - .008) * length);
    const after = line.getPointAtLength(Math.min(1, progress + .008) * length);
    const angle = clamp(Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI, -48, 48);
    traveler.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`);
    const index = progress < .3 ? 0 : progress < .78 ? 1 : 2;
    const data = content[index];
    label.textContent = data[3];
    ctx.stage.querySelector('#path-number').textContent = data[0];
    ctx.stage.querySelector('#path-title').textContent = data[1];
    ctx.stage.querySelector('#path-description').textContent = data[2];
    markers.forEach((marker, markerIndex) => {
      const position = line.getPointAtLength(markerIndex * .5 * length);
      marker.setAttribute('transform', `translate(${position.x} ${position.y})`);
      marker.querySelector('text').textContent = content[markerIndex][3];
      marker.querySelector('circle').setAttribute('fill', markerIndex === index ? 'var(--lab-accent)' : 'var(--lab-bg)');
    });
  };
  ctx.range('行程', 0, value => ctx.seek(value));
  ctx.render(draw);
  return { demo: () => ctx.tour([[.5, 1200], [1, 1500], [0, 1100]]) };
}

export function syntax(ctx) {
  const roles = {
    evidence: { order: ['prefix', 'evidence', 'connector-a', 'explanation', 'connector-b', 'decision', 'suffix'], a: '改变', b: '，再形成', title: '证据，决定如何解释。', description: '先保留真实证据，再让它改变解释，最后形成决策。', spoken: '让证据改变解释，再形成决策。' },
    explanation: { order: ['prefix', 'explanation', 'connector-a', 'evidence', 'connector-b', 'decision', 'suffix'], a: '组织', b: '，再支持', title: '解释，赋予证据结构。', description: '同一组词交换角色，解释成为组织证据的方式，决策得到支持。', spoken: '让解释组织证据，再支持决策。' },
    decision: { order: ['prefix', 'decision', 'connector-a', 'explanation', 'connector-b', 'evidence', 'suffix'], a: '利用', b: '，重新检验', title: '决策，重新检验证据。', description: '行动不是句子的终点。它也可以反过来组织我们重新理解证据。', spoken: '让决策利用解释，重新检验证据。' }
  };
  const keys = Object.keys(roles);
  ctx.stage.innerHTML = `<p class="stage-kicker">WORDS KEEP THEIR IDENTITIES / ROLES CHANGE</p><div class="syntax-sentence"><span data-token="prefix">让</span><button type="button" data-token="evidence" data-word="evidence">证据</button><span data-token="connector-a">改变</span><button type="button" data-token="explanation" data-word="explanation">解释</button><span data-token="connector-b">，再形成</span><button type="button" data-token="decision" data-word="decision">决策</button><span data-token="suffix">。</span></div><div class="syntax-description"><span id="syntax-current">01 / EVIDENCE</span><h3 id="syntax-title">证据，决定如何解释。</h3><p id="syntax-copy">先保留真实证据，再让它改变解释，最后形成决策。</p><p id="syntax-spoken" class="sr-only" aria-live="polite">让证据改变解释，再形成决策。</p></div>`;
  const tokens = [...ctx.stage.querySelectorAll('[data-token]')];
  const words = [...ctx.stage.querySelectorAll('[data-word]')];
  let current = 'evidence';
  const select = key => {
    const role = roles[key];
    if (!role) return;
    current = key;
    const nodes = Object.fromEntries(tokens.map(node => [node.dataset.token, node]));
    ctx.flip(tokens, () => {
      nodes['connector-a'].textContent = role.a;
      nodes['connector-b'].textContent = role.b;
      role.order.forEach(token => ctx.stage.querySelector('.syntax-sentence').append(nodes[token]));
    });
    words.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.word === key)));
    ctx.stage.querySelector('#syntax-current').textContent = `0${keys.indexOf(key) + 1} / ${key.toUpperCase()}`;
    ctx.stage.querySelector('#syntax-title').textContent = role.title;
    ctx.stage.querySelector('#syntax-copy').textContent = role.description;
    ctx.stage.querySelector('#syntax-spoken').textContent = role.spoken;
  };
  words.forEach(button => ctx.listen(button, 'click', () => { select(button.dataset.word); ctx.seek(keys.indexOf(current) / 2); }));
  ctx.choices([{ id: 'evidence', label: '重置句子' }], () => { select('evidence'); ctx.seek(0); });
  ctx.render(progress => { const key = keys[Math.round(progress * 2)]; if (key !== current) select(key); });
  select(current);
  return { demo: () => ctx.tour([[.5, 1200], [1, 1400], [0, 1000]]) };
}
