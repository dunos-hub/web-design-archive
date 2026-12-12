import { svg, mix, smooth, clamp } from '../core.mjs';

export function depth(ctx) {
  const root = ctx.scroll();
  root.innerHTML = `${svg('0 0 1440 900', `
    <g id="atlas-depth-camera">
      <rect x="-1500" y="-1300" width="5000" height="3500" fill="#eeeae1"></rect>
      <g id="atlas-depth-city" fill="#211e26" font-family="Arial, sans-serif" font-weight="700">
        <text x="75" y="545" font-size="270">城</text><text x="1010" y="545" font-size="270">市</text>
        <text x="85" y="710" font-size="28" font-weight="400" letter-spacing="6">A CITY IS A NESTED INDEX</text>
      </g>
      <g transform="translate(720 450)">
        <g id="atlas-depth-district" transform="scale(.2)">
          <rect x="-720" y="-450" width="1440" height="900" fill="#d8cdee"></rect>
          <g id="atlas-depth-roads" fill="none" stroke="#8673a5" stroke-width="5">
            <path d="M-650-210H650M-650 120H650M-330-400V400M220-400V400"></path>
            <path d="M-650 350L570-350" stroke-width="2"></path>
          </g>
          <g fill="#2b2235" font-family="Arial, 'Microsoft YaHei', sans-serif">
            <text x="-600" y="-280" font-size="58">街区 / DISTRICT</text>
            <text x="-595" y="315" font-size="33">每一条路径，都通往更具体的内容。</text>
            <text x="260" y="-230" font-size="24">04—16</text>
          </g>
          <g>
            <g id="atlas-depth-room" transform="scale(.14)">
              <rect x="-720" y="-450" width="1440" height="900" fill="#e9dfc9"></rect>
              <rect x="-475" y="-305" width="950" height="570" fill="#f5efe3" stroke="#514030" stroke-width="5"></rect>
              <path d="M0-305V265M-475-20H475" stroke="#514030" stroke-width="4"></path>
              <circle cx="315" cy="-150" r="66" fill="#d5a76e"></circle>
              <path d="M-475 265L475 265L600 390H-600Z" fill="#d2c2a8"></path>
              <path d="M-410 265V-150Q-300-75-240 265M410 265V-150Q300-75 240 265" fill="#c5b2ce"></path>
              <text x="-605" y="352" font-family="Georgia, 'Songti SC', serif" font-size="47" fill="#3b3026">一扇窗，也是一个完整世界。</text>
              <text x="-603" y="405" font-family="Arial, sans-serif" font-size="17" letter-spacing="4" fill="#857059">ROOM 04 / THE LAST DETAIL</text>
            </g>
            <rect x="-120" y="-150" width="240" height="300" fill="none" stroke="#7351c8" stroke-width="5"></rect>
          </g>
        </g>
        <rect id="atlas-depth-frame" x="-130" y="-175" width="260" height="350" fill="none" stroke="#211e26" stroke-width="3"></rect>
      </g>
    </g>`)}
    <p class="stage-kicker">CITY → DISTRICT → ROOM</p>
    <div class="stage-caption"><span id="depth-level">01 / 城市</span><p id="depth-description">尺度不是距离，而是信息的层级。向下滚动，进入这座城市。</p></div>`;
  const camera = root.querySelector('#atlas-depth-camera');
  const city = root.querySelector('#atlas-depth-city');
  const district = root.querySelector('#atlas-depth-roads');
  const frame = root.querySelector('#atlas-depth-frame');
  ctx.render(progress => {
    const zoom = progress < .5 ? Math.exp(mix(0, Math.log(5), smooth(progress * 2))) : Math.exp(mix(Math.log(5), Math.log(35), smooth((progress - .5) * 2)));
    camera.setAttribute('transform', `translate(720 450) scale(${zoom}) translate(-720 -450)`);
    city.style.opacity = String(clamp(1 - zoom / 3));
    district.style.opacity = String(clamp(1 - (zoom - 12) / 15));
    frame.style.opacity = String(clamp(1 - (zoom - 1) / 5));
    const level = progress < .33 ? ['01 / 城市', '尺度不是距离，而是信息的层级。向下滚动，进入这座城市。'] : progress < .78 ? ['02 / 街区', '道路与功能开始建立关系。继续进入中心的那一扇窗。'] : ['03 / 窗户', '一个具体的空间，才能承载具体的生活。反向滚动，可以回到整体。'];
    root.querySelector('#depth-level').textContent = level[0];
    root.querySelector('#depth-description').textContent = level[1];
  });
  return { demo: () => ctx.tour([[.5, 1400], [1, 1600], [0, 1300]]) };
}

export function orbit(ctx) {
  const root = ctx.stage;
  const names = ['想法', '证据', '方法', '行动'];
  root.innerHTML = `<p class="stage-kicker">LIST → ORBIT → PROTAGONIST</p><div class="orbit-space"><svg class="big-svg" viewBox="0 0 1000 650" aria-hidden="true"><path id="orbit-path" fill="none" stroke="var(--lab-accent)" stroke-width="1.5"></path></svg><div class="orbit-center"><span>RELATIONSHIP</span><strong id="orbit-title">关系，不是一条直线。</strong><p id="orbit-copy">四个内容节点，不再按名单被逐个阅读。</p></div>${names.map((name, index) => `<button class="orbit-node" data-node="${index}" type="button" aria-label="让${name}成为中心"><span>0${index + 1}</span><strong>${name}</strong><i>${['QUESTION', 'EVIDENCE', 'METHOD', 'ACTION'][index]}</i></button>`).join('')}</div><p class="stage-aside">点击任一节点。<br>让它成为新的关系中心。</p>`;
  const space = root.querySelector('.orbit-space');
  const nodes = [...root.querySelectorAll('.orbit-node')];
  let selected = 1;
  const point = (progress, index) => {
    const list = { x: 175, y: 125 + index * 135 };
    const angle = -Math.PI / 2 + index * Math.PI / 2;
    const ring = { x: 500 + Math.cos(angle) * 275, y: 325 + Math.sin(angle) * 215 };
    const selectedAngle = -Math.PI / 2 + (index - selected + 4) * Math.PI / 2;
    const focus = index === selected ? { x: 500, y: 325 } : { x: 500 + Math.cos(selectedAngle) * 255, y: 325 + Math.sin(selectedAngle) * 215 };
    if (progress < .5) {
      const t = smooth(progress * 2);
      return { x: mix(list.x, ring.x, t), y: mix(list.y, ring.y, t) };
    }
    const t = smooth((progress - .5) * 2);
    return { x: mix(ring.x, focus.x, t), y: mix(ring.y, focus.y, t) };
  };
  const draw = progress => {
    const points = nodes.map((node, index) => {
      const p = point(progress, index);
      node.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`;
      node.style.zIndex = index === selected && progress > .5 ? '3' : '2';
      node.style.transition = ctx.motion && progress === ctx.target ? 'transform .4s cubic-bezier(.2,.75,.2,1)' : 'none';
      return p;
    });
    root.querySelector('#orbit-path').setAttribute('d', points.map((p, index) => `${index ? 'L' : 'M'}${p.x} ${p.y}`).join('') + `L${points[0].x} ${points[0].y}`);
    root.querySelector('#orbit-title').textContent = progress > .65 ? `${names[selected]}，成为中心。` : '关系，不是一条直线。';
    root.querySelector('#orbit-copy').textContent = progress > .65 ? '其他内容保留身份，但围绕新的主角重新组织。' : '四个内容节点，不再按名单被逐个阅读。';
  };
  nodes.forEach((node, index) => ctx.listen(node, 'click', () => { selected = index; ctx.seek(1); }));
  ctx.range('关系进度', .5, value => ctx.seek(value));
  ctx.render(draw);
  ctx.resize(() => {
    const ratio = Math.min(ctx.stage.clientWidth / 1000, ctx.stage.clientHeight / 650);
    space.style.transform = `translate(-50%,-50%) scale(${ratio})`;
    space.style.setProperty('--orbit-inverse', String(Math.max(1, 1 / ratio)));
  });
  return { demo: () => ctx.tour([[0, 900], [1, 1500], [.5, 1000]]) };
}

export function boundary(ctx) {
  ctx.stage.innerHTML = `<p class="stage-kicker">ONE BORDER / THREE RESPONSIBILITIES</p><div class="boundary-copy"><span>一条边，<br>可以改变整个结构。</span></div>${svg('0 0 1200 700', `
    <rect id="boundary-shape" x="240" y="455" width="420" height="4" fill="none" stroke="var(--lab-accent)" stroke-width="3"></rect>
    <text id="boundary-before" x="340" y="425" font-size="66" fill="currentColor" font-family="'Songti SC', serif">信息</text>
    <text id="boundary-after" x="730" y="385" font-size="66" fill="currentColor" font-family="'Songti SC', serif" opacity="0">行动</text>
    <text id="boundary-note" x="340" y="515" font-size="18" fill="var(--lab-muted)" letter-spacing="3">EMPHASIS</text>`)}<div class="stage-caption"><span id="boundary-label">01 / 强调</span><p id="boundary-description">它首先只是一条下划线，让重要的内容被看见。</p></div>`;
  const shape = ctx.stage.querySelector('#boundary-shape');
  const before = ctx.stage.querySelector('#boundary-before');
  const after = ctx.stage.querySelector('#boundary-after');
  const note = ctx.stage.querySelector('#boundary-note');
  ctx.range('边界职责', 0, value => ctx.seek(value));
  ctx.render(progress => {
    const mid = smooth(progress * 2);
    const end = smooth(Math.max(0, progress - .5) * 2);
    const rect = { x: mix(mix(240, 290, mid), 735, end), y: mix(mix(455, 175, mid), 100, end), width: mix(mix(420, 620, mid), 6, end), height: mix(mix(4, 295, mid), 510, end) };
    for (const [key, value] of Object.entries(rect)) shape.setAttribute(key, value);
    before.setAttribute('x', mix(mix(340, 365, mid), 185, end));
    before.setAttribute('y', mix(mix(425, 305, mid), 365, end));
    after.setAttribute('x', mix(mix(730, 515, mid), 855, end));
    after.setAttribute('y', mix(mix(385, 460, mid), 365, end));
    after.setAttribute('opacity', smooth(Math.max(0, progress - .5) * 2));
    note.setAttribute('x', mix(340, 190, end));
    note.setAttribute('y', mix(515, 430, end));
    note.textContent = progress < .33 ? 'EMPHASIS' : progress < .75 ? 'CONTAINMENT' : 'DIVISION';
    const data = progress < .33 ? ['01 / 强调', '它首先只是一条下划线，让重要的内容被看见。'] : progress < .75 ? ['02 / 包含', '同一条边界开始容纳关系，让信息形成结构。'] : ['03 / 分工', '边界继续生长，把不同职责放在不同空间，而不是把它们分开成两页。'];
    ctx.stage.querySelector('#boundary-label').textContent = data[0];
    ctx.stage.querySelector('#boundary-description').textContent = data[1];
  });
  return { demo: () => ctx.tour([[.5, 1100], [1, 1400], [0, 1100]]) };
}
