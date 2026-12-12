#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { chromePath, tempProfile, ffmpegPath } from './runtime.mjs';
import definitions from '../assets/demo-atlas/data.mjs';

const url = process.argv[2];
const out = path.resolve(process.argv[3] || 'audit-atlas');
if (!url) { console.error('usage: node tools/atlas-story-audit.mjs <url> <output-directory>'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const selector = value => JSON.stringify(value);
const results = [];
const checks = [];
const errors = [];
const check = (name, ok, detail) => checks.push({ name, ok: Boolean(ok), detail });
const profile = tempProfile('atlas-audit-');
const port = 10200 + process.pid % 150;
const chrome = spawn(chromePath(), ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1440,900', '--hide-scrollbars', '--no-first-run', '--disable-crashpad', '--enable-unsafe-swiftshader', '--no-sandbox'], { stdio: 'ignore' });
const pending = new Map();
let ws;
let mid = 0;
let activeLab = null;
const send = (method, params = {}, sid) => new Promise((resolve, reject) => {
  const id = ++mid;
  const timer = setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error(`timeout ${method}`)); } }, 30000);
  pending.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: error => { clearTimeout(timer); reject(error); } });
  ws.send(JSON.stringify({ id, method, params, ...(sid ? { sessionId: sid } : {}) }));
});
async function evaluate(expression, sid) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sid);
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result?.value;
}
async function shot(name, sid) {
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true }, sid);
  fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(result.data, 'base64'));
}
async function point(target, sid) {
  const scoped = activeLab && target !== '#story-tour' ? `#story-${activeLab} ${target}` : target;
  await evaluate(`document.querySelector(${selector(scoped)})?.scrollIntoView({behavior:'instant',block:'center'});true`, sid);
  await sleep(40);
  return evaluate(`(()=>{const el=document.querySelector(${selector(scoped)});if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,width:r.width,height:r.height}})()`, sid);
}
async function click(target, sid) {
  const p = await point(target, sid);
  if (!p) throw new Error(`Missing target ${target}`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...p, button: 'left', clickCount: 1 }, sid);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...p, button: 'left', clickCount: 1 }, sid);
  await sleep(90);
}
async function tap(target, sid) {
  const p = await point(target, sid);
  if (!p) throw new Error(`Missing touch target ${target}`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }, sid);
  await sleep(50);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }, sid);
  await sleep(180);
}
async function key(key, code, virtualKey, sid) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: virtualKey }, sid);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: virtualKey }, sid);
}
async function selectLab(id, sid) {
  activeLab = id;
  await evaluate(`scrollTo({top:document.querySelector(${selector(`#story-${id}`)}).offsetTop,behavior:'instant'});true`, sid);
  await sleep(650);
}
async function range(value, sid) {
  const exists = await evaluate(`!!document.querySelector(${selector(`#story-${activeLab}`)}).querySelector('input[type="range"]')`, sid);
  if (!exists) {
    const detail = await evaluate(`({lab:${selector(activeLab)},controls:document.querySelector(${selector(`#story-${activeLab} .lab-controls`)})?.outerHTML})`, sid);
    throw new Error(`Missing range: ${JSON.stringify(detail)}`);
  }
  await evaluate(`document.querySelector(${selector(`#story-${activeLab}`)}).querySelector('input[type="range"]').focus();true`, sid);
  await key('Home', 'Home', 36, sid);
  for (let i = 0; i < value; i++) await key('ArrowRight', 'ArrowRight', 39, sid);
}
async function scroll(progress, sid) {
  await evaluate(`(()=>{const section=document.querySelector(${selector(`#story-${activeLab}`)});const range=section.offsetHeight-innerHeight;scrollTo({top:section.offsetTop+range*${progress},behavior:'instant'});return true})()`, sid);
  await sleep(650);
}
async function drag(target, dx, sid) {
  const p = await point(target, sid);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...p, button: 'left', clickCount: 1 }, sid);
  for (let i = 1; i <= 8; i++) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + dx * i / 8, y: p.y, button: 'left' }, sid);
    await sleep(30);
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x + dx, y: p.y, button: 'left', clickCount: 1 }, sid);
  await sleep(700);
}
async function desktopInput(definition, sid) {
  const id = definition.id;
  if (definition.input === 'scroll') await scroll(.65, sid);
  if (definition.input === 'range') await range(65, sid);
  if (definition.input === 'pointer') {
    const rect = await evaluate(`(()=>{const r=document.querySelector(${selector(`#story-${activeLab} .lab-stage`)}).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()`, sid);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x + rect.width * .73, y: rect.y + rect.height * .62, pointerType: 'mouse' }, sid);
    await sleep(550);
  }
  if (definition.input === 'drag') await drag(id === 'spring' ? '[data-spring="0"]' : '.split-handle', id === 'split' ? 170 : 125, sid);
  if (id === 'shared') await click('.shared-title', sid);
  if (id === 'syntax') { await click('[data-word="decision"]', sid); await sleep(1400); }
  if (id === 'loop') await click('[data-choice="next"]', sid);
  if (id === 'interrupt') { await click('[data-choice="compare"]', sid); await click('[data-choice="configure"]', sid); await sleep(1500); }
}
async function mobileInput(definition, sid) {
  const id = definition.id;
  if (definition.input === 'scroll') await scroll(.65, sid);
  if (definition.input === 'range') {
    await evaluate(`(()=>{const input=document.querySelector(${selector(`#story-${activeLab}`)}).querySelector('input[type="range"]');input.value=65;input.dispatchEvent(new Event('input',{bubbles:true}));return true})()`, sid);
    await sleep(150);
  }
  if (definition.input === 'pointer') await tap('[data-magnetic="3"]', sid);
  if (definition.input === 'drag') {
    await evaluate(`document.querySelector(${selector(id === 'spring' ? '[data-spring="0"]' : '.split-handle')}).focus();true`, sid);
    await key('ArrowRight', 'ArrowRight', 39, sid);
    await sleep(200);
  }
  if (id === 'shared') await tap('.shared-title', sid);
  if (id === 'syntax') await tap('[data-word="decision"]', sid);
  if (id === 'loop') await tap('[data-choice="next"]', sid);
  if (id === 'interrupt') { await tap('[data-choice="compare"]', sid); await tap('[data-choice="configure"]', sid); await sleep(100); }
}

function contactSheet(suffix, tile, filename, width = 480, height = 300, prefix = '') {
  const files = fs.readdirSync(out).filter(file => file.startsWith(prefix) && file.endsWith(suffix)).sort();
  const manifest = files.map(file => `file '${file}'\nduration 0.0714286`).join('\n') + '\n';
  const manifestPath = path.join(out, `${filename}.txt`);
  fs.writeFileSync(manifestPath, manifest);
  return spawnSync(ffmpegPath(), ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', manifestPath, '-vf', `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2,tile=${tile}`, '-frames:v', '1', `${filename}.png`], { cwd: out, encoding: 'utf8' });
}

try {
  let version;
  for (let i = 0; i < 60; i++) {
    try { version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; }
    catch { await sleep(250); }
  }
  if (!version) throw new Error('Chrome did not start');
  ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const item = pending.get(message.id);
      pending.delete(message.id);
      message.error ? item.reject(new Error(message.error.message)) : item.resolve(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails?.exception?.description || message.params.exceptionDetails?.text);
  };
  const target = await send('Target.createTarget', { url: 'about:blank' });
  const attached = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  const sid = attached.sessionId;
  await send('Target.activateTarget', { targetId: target.targetId });
  await send('Page.enable', {}, sid);
  await send('Runtime.enable', {}, sid);
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__atlasLongtasks=[];window.__rafTrack=new Set();if(window.PerformanceObserver){try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__atlasLongtasks.push(Math.round(e.duration))}).observe({entryTypes:['longtask']})}catch{}};const raf=window.requestAnimationFrame,cancel=window.cancelAnimationFrame;window.requestAnimationFrame=callback=>{const id=raf.call(window,time=>{window.__rafTrack.delete(id);callback(time)});window.__rafTrack.add(id);return id};window.cancelAnimationFrame=id=>{window.__rafTrack.delete(id);return cancel.call(window,id)}" }, sid);
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, sid);
  await send('Page.navigate', { url }, sid);
  await sleep(1100);
  const index = await evaluate(`({labs:document.querySelectorAll('.story-lab').length,title:document.querySelector('#story-intro-title').textContent,scrollers:[...document.querySelectorAll('.lab-stage.is-scroll')].map(el=>getComputedStyle(el).overflowY)})`, sid);
  check('one native-scroll document exposes all 18 scenes without nested scroll containers', index.labs === 18 && index.scrollers.every(value=>value==='hidden'), index);
  await shot('00-index', sid);

  for (const [index, definition] of definitions.entries()) {
    const number = String(index + 1).padStart(2, '0');
    await selectLab(definition.id, sid);
    const before = await evaluate(`({title:document.querySelector(${selector(`#story-${activeLab} .lab-heading h2`)}).textContent,lab:document.querySelector(${selector(`#story-${activeLab} .lab-stage`)}).getAttribute('data-lab'),ids:[...document.querySelectorAll(${selector(`#story-${activeLab} [id]`)})].map(el=>el.id)})`, sid);
    await shot(`${number}-${definition.id}-start`, sid);
    await desktopInput(definition, sid);
    const state = await evaluate(`({phase:document.querySelector(${selector(`#story-${activeLab} .lab-stage`)}).getAttribute('data-phase'),rendered:document.querySelector(${selector(`#story-${activeLab} .lab-stage`)}).getAttribute('data-progress'),overflow:document.documentElement.scrollWidth>innerWidth+1,ids:[...document.querySelectorAll(${selector(`#story-${activeLab} [id]`)})].map(el=>el.id),duplicateIds:[...document.querySelectorAll(${selector(`#story-${activeLab} [id]`)})].map(el=>el.id).filter((id,i,a)=>a.indexOf(id)!==i)})`, sid);
    let valid = before.title === definition.title && before.lab === definition.id && !state.overflow && state.duplicateIds.length === 0;
    if (definition.input === 'scroll' || definition.input === 'range') valid = valid && Math.abs(Number(state.phase) - .65) < .025;
    if (definition.id === 'shared') {
      valid = valid && await evaluate(`window.__sharedNode=document.querySelector('#shared-detail-slot .shared-title');!document.querySelector('.shared-detail').hidden&&window.__sharedNode?.textContent==='空白'`, sid);
      await click('#shared-back', sid);
      const sharedReturn = await evaluate(`({indexHidden:document.querySelector('.shared-index').hidden,detailHidden:document.querySelector('.shared-detail').hidden,contains:document.querySelector('[data-article="0"]').contains(window.__sharedNode),focus:document.activeElement===window.__sharedNode})`, sid);
      valid = valid && sharedReturn.indexHidden === false && sharedReturn.detailHidden === true && sharedReturn.contains && sharedReturn.focus;
    }
    if (definition.id === 'syntax') valid = valid && await evaluate(`document.querySelector('[data-word="decision"]').getAttribute('aria-pressed')==='true'`, sid);
    if (definition.id === 'loop') valid = valid && Number(state.phase) > 0;
    if (definition.id === 'spring') valid = valid && await evaluate(`document.querySelector('#spring-offset').textContent!=='000'`, sid);
    if (definition.id === 'split') valid = valid && await evaluate(`Number(document.querySelector('.split-handle').getAttribute('aria-valuenow'))>60`, sid);
    if (definition.id === 'interrupt') valid = valid && await evaluate(`document.querySelector('.interrupt-frame').getAttribute('data-target')==='configure'&&document.querySelector('.interrupt-frame').getAttribute('data-settled')==='true'`, sid);
    await shot(`${number}-${definition.id}-mid`, sid);
    await evaluate(`document.querySelector(${selector(`#story-${activeLab} [data-choice="0"]`)}).click();true`, sid);
    await sleep(450);
    if (definition.id === 'shared' && await evaluate(`!document.querySelector('.shared-detail').hidden`, sid)) await click('#shared-back', sid);
    const reset = await evaluate(`document.querySelector(${selector(`#story-${activeLab} .lab-stage`)}).getAttribute('data-phase')`, sid);
    valid = valid && reset === '0';
    results.push({ id: definition.id, ok: valid, phase: state.phase, reset });
    if (!valid) console.log('LAB_FAILED', definition.id, JSON.stringify({ before, state, reset, errors }));
    await shot(`${number}-${definition.id}-end`, sid);
  }
  check('all 18 labs render, accept input and return without overflow', results.every(result => result.ok), results);

  const wheelResults = [];
  for (const id of ['depth', 'handoff', 'cutaway']) {
    await selectLab(id, sid);
    await scroll(.4, sid);
    const target = await evaluate(`(()=>{const r=document.querySelector(${selector(`#story-${id} .lab-stage`)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,before:scrollY,behavior:getComputedStyle(document.querySelector(${selector(`#story-${id} .lab-stage`)})).overscrollBehavior}})()`, sid);
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: target.x, y: target.y, deltaX: 0, deltaY: 320 }, sid);
    await sleep(250);
    const after = await evaluate('scrollY', sid);
    wheelResults.push({ id, before: target.before, after, behavior: target.behavior, ok: after > target.before + 100 });
  }
  check('real wheel input inside every scroll-led stage advances the native document', wheelResults.every(result => result.ok), wheelResults);

  await selectLab('interrupt', sid);
  await selectLab('syntax', sid);
  await selectLab('shared', sid);
  const rapid = await evaluate(`({lab:document.querySelector(${selector(`#story-${activeLab} .lab-stage`)}).getAttribute('data-lab'),title:document.querySelector(${selector(`#story-${activeLab} .lab-heading h2`)}).textContent})`, sid);
  check('rapid chapter switching keeps the latest scene', rapid.lab === 'shared' && rapid.title === '身份接力', rapid);
  await evaluate(`document.querySelector('#story-intro').scrollIntoView({behavior:'instant'});true`, sid);
  await sleep(250);
  const cleanup = await evaluate(`({intro:document.querySelector('#story-intro').getBoundingClientRect().top===0,frames:window.__rafTrack.size})`, sid);
  check('scrolling back to the intro stops all lab-owned frames', cleanup.intro && cleanup.frames === 0, cleanup);

  await click('#story-tour', sid);
  await sleep(900);
  const tour = await evaluate(`({current:document.querySelector('#scroll-current').textContent,y:scrollY,selector:!!document.querySelector('#lab-select')})`, sid);
  check('guided tour scrolls the document into the first scene', tour.current === '01 / 18' && tour.y > 0 && !tour.selector, tour);
  await selectLab('syntax', sid);
  await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 700, y: 400, deltaX: 0, deltaY: 350 }, sid);
  await sleep(150);
  const interrupted = await evaluate(`({lab:document.querySelector(${selector(`#story-${activeLab} .lab-stage`)}).getAttribute('data-lab'),status:document.querySelector('#tour-status').textContent})`, sid);
  check('a real wheel gesture interrupts the guided scroll', interrupted.lab === 'syntax' && interrupted.status.includes('暂停'), interrupted);
  await evaluate(`document.querySelector('#story-intro').scrollIntoView({behavior:'instant'});true`, sid);
  await sleep(200);
  await click('#story-tour', sid);
  await sleep(300);
  await click('#story-tour', sid);
  const stopped = await evaluate(`({status:document.querySelector('#tour-status').textContent,pressed:document.querySelector('#story-tour').getAttribute('aria-pressed')})`, sid);
  check('tour can be stopped explicitly', stopped.status.includes('暂停') && stopped.pressed === 'false', stopped);
  await evaluate(`document.querySelector('#story-intro').scrollIntoView({behavior:'instant'});true`, sid);

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sid);
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 }, sid);
  const offUrl = new URL(url);
  offUrl.searchParams.set('motion', 'off');
  await send('Page.navigate', { url: offUrl.href }, sid);
  await sleep(800);
  const mobileResults = [];
  for (const [index, definition] of definitions.entries()) {
    await selectLab(definition.id, sid);
    await mobileInput(definition, sid);
    const state = await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,lab:document.querySelector(${selector(`#story-${activeLab} .lab-stage`)}).getAttribute('data-lab'),phase:document.querySelector(${selector(`#story-${activeLab} .lab-stage`)}).getAttribute('data-phase')})`, sid);
    let valid = state.lab === definition.id && state.scrollWidth <= state.width + 1;
    if (definition.input === 'scroll' || definition.input === 'range') valid = valid && Math.abs(Number(state.phase) - .65) < .025;
    if (definition.id === 'shared') valid = valid && await evaluate(`!document.querySelector('.shared-detail').hidden`, sid);
    if (definition.id === 'syntax') valid = valid && await evaluate(`document.querySelector('[data-word="decision"]').getAttribute('aria-pressed')==='true'`, sid);
    if (definition.id === 'loop') valid = valid && Number(state.phase) > 0;
    if (definition.id === 'spring') valid = valid && await evaluate(`document.querySelector('#spring-offset').textContent!=='000'`, sid);
    if (definition.id === 'split') valid = valid && await evaluate(`Number(document.querySelector('.split-handle').getAttribute('aria-valuenow'))>50`, sid);
    if (definition.id === 'interrupt') valid = valid && await evaluate(`document.querySelector('.interrupt-frame').getAttribute('data-target')==='configure'`, sid);
    mobileResults.push({ id: definition.id, ok: valid, width: state.width, scrollWidth: state.scrollWidth });
    await shot(`mobile-${String(index + 1).padStart(2, '0')}-${definition.id}`, sid);
  }
  check('all 18 labs have usable touch/mobile states without horizontal overflow', mobileResults.every(result => result.ok), mobileResults);
  const reduced = await evaluate(`({motion:document.documentElement.dataset.motion,buttons:document.querySelectorAll('.lab-controls button').length,raf:window.__rafTrack.size})`, sid);
  check('reduced motion retains manual controls and no unnecessary frame loop', reduced.motion === 'off' && reduced.buttons > 0 && reduced.raf === 0, reduced);
  const longtasks = await evaluate('window.__atlasLongtasks || []', sid);
  check('no main-thread stall over 200ms', longtasks.every(duration => duration <= 200), longtasks);

  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, sid);
  const routeUrl = new URL(url);
  routeUrl.hash = 'lab=route';
  routeUrl.searchParams.set('motion', 'on');
  await send('Page.navigate', { url: routeUrl.href }, sid);
  await sleep(800);
  activeLab = 'route';
  await click('#route-entry-link', sid);
  await sleep(700);
  const routeA = await evaluate(`({page:document.body.dataset.page,title:document.querySelector('h1').textContent,href:location.href})`, sid);
  check('route A is a real independently readable document', routeA.page === 'a' && routeA.href.includes('route-a.html'), routeA);
  await shot('route-a', sid);
  activeLab = null;
  await click('.route-next', sid);
  await sleep(700);
  const routeB = await evaluate(`({page:document.body.dataset.page,title:document.querySelector('h1').textContent,href:location.href})`, sid);
  check('route B receives the shared visual identity through real navigation', routeB.page === 'b' && routeB.href.includes('route-b.html'), routeB);
  await shot('route-b', sid);
  check('no runtime exceptions across all 18 labs and route navigation', errors.length === 0, errors);

  const desktopVideo = contactSheet('-mid.png', '3x6', 'atlas-desktop');
  const mobileVideo = contactSheet('.png', '6x3', 'atlas-mobile', 195, 422, 'mobile-');
  if (desktopVideo.status !== 0 || mobileVideo.status !== 0) {
    console.log(JSON.stringify({ desktopResults: results, mobileResults, checks, desktopError: desktopVideo.stderr, mobileError: mobileVideo.stderr }, null, 2));
    throw new Error('contact sheet generation failed');
  }
  console.log(JSON.stringify({ url, desktopResults: results, mobileResults, checks, longtasks, screenshots: { desktop: path.join(out, 'atlas-desktop.png'), mobile: path.join(out, 'atlas-mobile.png') }, manualVerificationNeeded: ['all 18 visual directions and actual playback', 'native download of motion-atlas.json', 'physical touch-device performance'] }, null, 2));
  await send('Target.closeTarget', { targetId: target.targetId }).catch(() => {});
  ws.close(); chrome.kill(); await sleep(300);
  fs.rmSync(profile, { recursive: true, force: true });
  process.exit(checks.some(item => !item.ok) ? 1 : 0);
} catch (error) {
  console.error(error.stack || error);
  try { ws?.close(); chrome.kill(); } catch {}
  await sleep(300);
  fs.rmSync(profile, { recursive: true, force: true });
  process.exit(1);
}
