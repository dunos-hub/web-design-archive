#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { chromePath, tempProfile, ffmpegPath } from './runtime.mjs';

const url = process.argv[2];
const out = path.resolve(process.argv[3] || 'audit-interaction');
const configFile = process.argv[4];
if (!url || !configFile) { console.error('usage: node tools/interaction-audit.mjs <url> <output-directory> <interactions.json>'); process.exit(1); }
const config = JSON.parse(fs.readFileSync(path.resolve(configFile), 'utf8'));
const checks = [];
const check = (name, ok, detail) => checks.push({ name, ok: Boolean(ok), detail });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const selector = value => JSON.stringify(value);
fs.mkdirSync(out, { recursive: true });
const profile = tempProfile('interaction-audit-');
const downloadDirectory = fs.mkdtempSync(path.join(profile, 'download-'));
const port = 9900 + process.pid % 80;
const chrome = spawn(chromePath(), ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1440,900', '--hide-scrollbars', '--no-first-run', '--disable-crashpad', '--enable-unsafe-swiftshader', '--no-sandbox'], { stdio: 'ignore' });
const pending = new Map();
const exceptions = [];
const downloads = [];
const inputEvidence = [];
let ws;
let mid = 0;
let frame = 0;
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
async function waitFor(expression, sid, timeout = 5000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await evaluate(expression, sid)) return true;
    await sleep(60);
  }
  return false;
}
async function shot(name, sid, frames = 1) {
  for (let i = 0; i < frames; i++) {
    const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true }, sid);
    const data = Buffer.from(result.data, 'base64');
    if (i === 0) fs.writeFileSync(path.join(out, `${name}.png`), data);
    fs.writeFileSync(path.join(out, `frame${String(frame++).padStart(3, '0')}.png`), data);
    await sleep(75);
  }
}
async function point(target, sid) {
  await evaluate(`document.querySelector(${selector(target)}).scrollIntoView({behavior:'instant',block:'center'});true`, sid);
  await sleep(70);
  return evaluate(`(()=>{const r=document.querySelector(${selector(target)}).getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2;const hit=document.elementFromPoint(x,y);return {x,y,width:r.width,height:r.height,hit:hit?{tag:hit.tagName,id:hit.id,text:hit.textContent?.slice(0,80),inside:hit.closest(${selector(target)})!==null}:null}})()`, sid);
}
async function click(target, sid, frames = 3) {
  const p = await point(target, sid);
  inputEvidence.push({ target, point: { x: p.x, y: p.y }, hit: p.hit });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...p, button: 'left', clickCount: 1 }, sid);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...p, button: 'left', clickCount: 1 }, sid);
  await shot(target.replace(/[^a-z]+/gi, '-').replace(/^-|-$/g, ''), sid, frames);
}
async function tap(target, sid) {
  const p = await point(target, sid);
  inputEvidence.push({ target, point: { x: p.x, y: p.y }, hit: p.hit });
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }, sid);
  await sleep(45);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }, sid);
  await sleep(120);
}
async function key(key, code, virtualKey, sid) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: virtualKey }, sid);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: virtualKey }, sid);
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
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails?.exception?.description || message.params.exceptionDetails?.text);
    if (message.method === 'Browser.downloadWillBegin' || message.method === 'Page.downloadWillBegin') downloads.push({ ...message.params, state: 'begin', time: Date.now() });
    if (message.method === 'Browser.downloadProgress' || message.method === 'Page.downloadProgress') downloads.push({ ...message.params, state: message.params.state, time: Date.now() });
  };
  const target = await send('Target.createTarget', { url: 'about:blank' });
  const attached = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  const sid = attached.sessionId;
  await send('Target.activateTarget', { targetId: target.targetId });
  await send('Page.enable', {}, sid);
  await send('Runtime.enable', {}, sid);
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__interactionLongtasks=[];window.__auditEvents=[];if(window.PerformanceObserver){try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__interactionLongtasks.push(Math.round(e.duration))}).observe({entryTypes:['longtask']})}catch{}};document.addEventListener('click',e=>{window.__auditEvents.push({type:'click',target:e.target.id||e.target.dataset?.labNav||e.target.dataset?.openLab||e.target.dataset?.word||e.target.tagName,trusted:e.isTrusted,active:navigator.userActivation?.isActive})},true);document.addEventListener('cancel',e=>window.__auditEvents.push({type:'cancel',target:e.target.id}),true);document.addEventListener('close',e=>window.__auditEvents.push({type:'close',target:e.target.id}),true);for(const type of ['pointerdown','pointerup','pointercancel','touchstart','touchend','touchmove','scroll'])document.addEventListener(type,e=>window.__auditEvents.push({type,target:e.target.id||e.target.dataset?.labNav||e.target.tagName,pointerId:e.pointerId,x:e.touches?.[0]?.clientX,y:e.touches?.[0]?.clientY,scrollTop:e.target.scrollTop,defaultPrevented:e.defaultPrevented}),true)" }, sid);
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, sid);
  await send('Browser.setDownloadBehavior', { behavior: 'allowAndName', downloadPath: downloadDirectory, eventsEnabled: true });
  await send('Page.navigate', { url }, sid);
  await sleep(1000);
  await click(config.open, sid);
  const opened = await waitFor(`document.querySelector(${selector(config.dialog)}).open`, sid);
  check('full-screen experiment opens through a real click', opened, opened);
  await sleep(600);

  if (config.words) {
    const c = config.words;
    await evaluate(`window.__wordIdentities=[...document.querySelectorAll(${selector(c.identity)})].map(el=>({key:el.getAttribute(${selector(c.identityAttribute || 'data-token')}),el}));true`, sid);
    await click(c.first, sid);
    await click(c.last, sid);
    await sleep(650);
    const result = await evaluate(`(()=>{const selected=document.querySelector(${selector(c.last)});return {selected:selected.getAttribute('aria-pressed'),order:[...document.querySelectorAll(${selector(c.identity)})].map(el=>el.getAttribute(${selector(c.identityAttribute || 'data-token')})),identity:window.__wordIdentities.every(item=>item.el===document.querySelector('[${c.identityAttribute || 'data-token'}="'+item.key+'"]'))}})()`, sid);
    check('rapid word selection preserves identity and last intent', result.selected === 'true' && result.identity && JSON.stringify(result.order) === JSON.stringify(c.order), result);
    await shot('syntax', sid);
  }

  if (config.handoff) {
    const c = config.handoff;
    await click(c.navigate, sid);
    await waitFor(`!document.querySelector(${selector(c.panel)}).hidden`, sid);
    const before = await evaluate(`(()=>{const r=document.querySelector(${selector(c.frame)}).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()`, sid);
    await click(c.first, sid);
    await click(c.last, sid);
    await sleep(800);
    const result = await evaluate(`(()=>{const r=document.querySelector(${selector(c.frame)}).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,selected:document.querySelector(${selector(c.last)}).getAttribute('aria-pressed'),mode:document.querySelector(${selector(c.modeElement)}).getAttribute(${selector(c.modeAttribute || 'data-mode')})}})()`, sid);
    const changed = Math.abs(before.x - result.x) + Math.abs(before.y - result.y) + Math.abs(before.width - result.width) + Math.abs(before.height - result.height) > 60;
    check('scene handoff changes frame geometry and latest selection wins', changed && result.selected === 'true' && result.mode === 'focus', { before, result });
    await shot('handoff', sid);
    await click(c.back, sid);
    await sleep(700);
    const returned = await evaluate(`({mode:document.querySelector(${selector(c.modeElement)}).getAttribute(${selector(c.modeAttribute || 'data-mode')}),focus:document.activeElement===document.querySelector(${selector(c.last)})})`, sid);
    check('scene returns to index with sensible focus', returned.mode === 'index' && returned.focus, returned);
    await shot('handoff-return', sid);
  }

  if (config.parameters) {
    const c = config.parameters;
    await click(c.navigate, sid);
    await waitFor(`!document.querySelector(${selector(c.panel)}).hidden`, sid);
    const before = await evaluate(`document.querySelector(${selector(c.path)}).getAttribute('d')`, sid);
    await evaluate(`document.querySelector(${selector(c.range)}).focus();true`, sid);
    await key('End', 'End', 35, sid);
    for (let i = 0; i < 100 - c.target; i++) await key('ArrowLeft', 'ArrowLeft', 37, sid);
    const after = await evaluate(`document.querySelector(${selector(c.path)}).getAttribute('d')`, sid);
    const readout = await evaluate(`({range:document.querySelector(${selector(c.range)}).value,output:document.querySelector(${selector(c.output)}).textContent})`, sid);
    check('keyboard changes real path geometry and shared readout', before !== after && Number(readout.range) === c.target && readout.output === String(c.target).padStart(3, '0'), { before, after, readout });
    await shot('parameters', sid);
    const beforePointer = await evaluate(`document.querySelector(${selector(c.path)}).getAttribute('d')`, sid);
    const rect = await point(c.pointerTarget || c.path, sid);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x + 30, y: rect.y + 20, pointerType: 'mouse' }, sid);
    await sleep(200);
    const afterPointer = await evaluate(`document.querySelector(${selector(c.path)}).getAttribute('d')`, sid);
    check('pointer also changes the parameter process', beforePointer !== afterPointer, { beforePointer, afterPointer });
    await shot('parameters-pointer', sid);
    if (c.download) {
      await click(c.download, sid);
      let downloaded = false;
      let downloadedFile = null;
      for (let i = 0; i < 40; i++) {
        const completed = downloads.find(event => event.state === 'completed');
        if (completed && fs.existsSync(path.join(downloadDirectory, completed.guid))) { downloaded = true; downloadedFile = path.join(downloadDirectory, completed.guid); break; }
        if (downloads.some(event => event.state === 'canceled')) break;
        await sleep(100);
      }
      const data = downloaded ? JSON.parse(fs.readFileSync(downloadedFile, 'utf8')) : null;
      if (downloaded) fs.copyFileSync(downloadedFile, path.join(out, c.downloadFile));
      const matches = data && Object.entries(c.downloadExpected).every(([key, value]) => data[key] === value);
      const gestures = await evaluate('(window.__auditEvents || []).filter(e=>e.target==="download-parameters"||e.target==="A")', sid);
      check('real download contains the current parameter state', downloaded && matches, { downloaded, data, events: downloads, gestures });
    }
  }

  if (config.rapid) {
    await click(config.rapid[0], sid, 1);
    await click(config.rapid[1], sid, 1);
    await sleep(850);
    const result = await evaluate(`(()=>{const c=${JSON.stringify(config.active)};return {active:document.querySelector(c.selector).getAttribute(c.attribute),names:[...document.querySelectorAll('*')].filter(el=>el.style.viewTransitionName).map(el=>({tag:el.tagName,name:el.style.viewTransitionName}))}})()`, sid);
    const events = await evaluate('window.__auditEvents || []', sid);
    check('rapid scene navigation wins and temporary names are cleaned', result.active === config.active.value && result.names.length === 0, { ...result, input: inputEvidence.slice(-2), events });
    await shot('rapid-navigation', sid);
  }

  await key('Escape', 'Escape', 27, sid);
  const closed = await waitFor(`!document.querySelector(${selector(config.dialog)}).open`, sid);
  await sleep(400);
  const restored = await evaluate(`({overflow:document.body.style.overflow,focus:document.activeElement===document.querySelector(${selector(config.source)})})`, sid);
  check('Escape closes the experiment and restores page and focus', closed && restored.overflow !== 'hidden' && restored.focus, { closed, ...restored });
  await shot('return', sid);
  const desktopLongtasks = await evaluate('window.__interactionLongtasks || []', sid);

  if (config.mobile) {
    const mobile = config.mobile;
    await send('Emulation.setDeviceMetricsOverride', { width: mobile.width, height: mobile.height, deviceScaleFactor: mobile.deviceScaleFactor, mobile: true }, sid);
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 }, sid);
    const mobileUrl = new URL(url);
    mobileUrl.searchParams.set('motion', 'off');
    await send('Page.navigate', { url: mobileUrl.href }, sid);
    await sleep(800);
    await tap(config.open, sid);
    const mobileOpened = await waitFor(`document.querySelector(${selector(config.dialog)}).open`, sid);
    check('touch opens the full-screen experiment', mobileOpened, mobileOpened);
    if (config.words) { await tap(config.words.last, sid); await sleep(200); await shot('mobile-syntax', sid); }
    if (config.handoff) {
      await tap(config.handoff.navigate, sid);
      await waitFor(`!document.querySelector(${selector(config.handoff.panel)}).hidden`, sid);
      await tap(config.handoff.last, sid);
      await shot('mobile-handoff', sid);
    }
    if (config.parameters) {
      await tap(config.parameters.navigate, sid);
      await waitFor(`!document.querySelector(${selector(config.parameters.panel)}).hidden`, sid);
      const range = await point(config.parameters.range, sid);
      const x = range.x + range.width * 0.9;
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: range.x, y: range.y }] }, sid);
      for (let i = 1; i <= 8; i++) {
        await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: range.x + (x - range.x) * i / 8, y: range.y }] }, sid);
        await sleep(25);
      }
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }, sid);
      await sleep(1200);
      const result = await evaluate(`({value:Number(document.querySelector(${selector(config.parameters.range)}).value),width:innerWidth,scrollWidth:document.documentElement.scrollWidth})`, sid);
      check('touch operates the real range without horizontal overflow', result.value >= 80 && result.scrollWidth <= result.width + 1, result);
      await shot('mobile-parameters', sid);
    }
    await tap(config.close, sid);
    const mobileClosed = await waitFor(`!document.querySelector(${selector(config.dialog)}).open`, sid);
    const closeEvidence = await evaluate('window.__auditEvents || []', sid);
    const mobileNames = await evaluate(`[...document.querySelectorAll('*')].filter(el=>el.style.viewTransitionName).map(el=>el.style.viewTransitionName)`, sid);
    check('touch closes the experiment without stale transition names', mobileClosed && mobileNames.length === 0, { closed: mobileClosed, names: mobileNames, input: inputEvidence.at(-1), events: closeEvidence.slice(-8) });
  }
  const mobileLongtasks = await evaluate('window.__interactionLongtasks || []', sid);
  const longtasks = [...desktopLongtasks, ...mobileLongtasks];
  check('no main-thread stall over 200ms', longtasks.every(duration => duration <= 200), longtasks);
  check('no runtime exceptions', exceptions.length === 0, exceptions);
  const video = path.join(out, 'interaction.mp4');
  const result = spawnSync(ffmpegPath(), ['-y', '-v', 'quiet', '-framerate', '14', '-i', path.join(out, 'frame%03d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', video]);
  if (result.status !== 0) throw new Error('ffmpeg failed');
  console.log(JSON.stringify({ url, config: configFile, frames: frame, video, checks, longtasks, manualVerificationNeeded: ['actual playback and aesthetic review', 'physical touch-device performance'] }, null, 2));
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
