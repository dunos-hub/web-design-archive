#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { chromePath, tempProfile, ffmpegPath } from './runtime.mjs';

const url = process.argv[2];
const out = path.resolve(process.argv[3] || 'audit-surface');
const sceneFile = process.argv[4] || 'assets/demo-fold/scene.json';
if (!url) { console.error('usage: node tools/surface-audit.mjs <url> <output-directory> [scene.json]'); process.exit(1); }
const scene = JSON.parse(fs.readFileSync(path.resolve(sceneFile), 'utf8'));
if (!scene.phaseReadout && !scene.meter) { console.error('scene.json requires phaseReadout or meter for settling checks'); process.exit(1); }
if (!scene.stage || !scene.canvas || !Array.isArray(scene.phases) || scene.phases.length < 2) {
  console.error('scene.json requires stage, canvas and at least two phases');
  process.exit(1);
}
const checks = [];
const check = (name, ok, detail) => checks.push({ name, ok: Boolean(ok), detail });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
fs.mkdirSync(out, { recursive: true });
const profile = tempProfile('surface-audit-');
const port = 9700 + (process.pid % 200);
const chrome = spawn(chromePath(), ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1440,900', '--hide-scrollbars', '--no-first-run', '--disable-crashpad', '--enable-unsafe-swiftshader', '--no-sandbox'], { stdio: 'ignore' });
const pending = new Map();
const exceptions = [];
let ws, mid = 0, frame = 0;
const send = (method, params = {}, sid) => new Promise((resolve, reject) => {
  const id = ++mid;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params, ...(sid ? { sessionId: sid } : {}) }));
  setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error(`timeout ${method}`)); } }, 30000);
});
async function evaluate(expression, sid) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sid);
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result?.value;
}
const selector = value => JSON.stringify(value);
const canvasData = sid => evaluate(`document.querySelector(${selector(scene.canvas)}).toDataURL()`, sid);
const readout = sid => scene.phaseReadout ? evaluate(`document.querySelector(${selector(scene.phaseReadout)})?.textContent`, sid) : null;
async function capture(sid, count, delay = 70) {
  for (let i = 0; i < count; i++) {
    const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true }, sid);
    fs.writeFileSync(path.join(out, `frame${String(frame++).padStart(3, '0')}.png`), Buffer.from(result.data, 'base64'));
    await sleep(delay);
  }
}
async function shot(name, sid) {
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true }, sid);
  fs.writeFileSync(path.join(out, name), Buffer.from(result.data, 'base64'));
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
  };
  const target = await send('Target.createTarget', { url: 'about:blank' });
  const attached = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  const sid = attached.sessionId;
  await send('Target.activateTarget', { targetId: target.targetId });
  await send('Page.enable', {}, sid);
  await send('Runtime.enable', {}, sid);
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__surfaceLongtasks=[];if(window.PerformanceObserver){try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__surfaceLongtasks.push(Math.round(e.duration))}).observe({entryTypes:['longtask']})}catch{}}" }, sid);
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, sid);
  await send('Page.navigate', { url }, sid);
  await sleep(1400);
  if (scene.surface) {
    const webgl = await evaluate(`(()=>{const c=document.querySelector(${selector(scene.canvas)});return {present:!!c,webgl:!!c?.getContext('webgl')};})()`, sid);
    check('shared surface has WebGL', webgl.present && webgl.webgl, webgl);
  }
  await capture(sid, 12);
  for (const phase of scene.phases) {
    await evaluate(`document.querySelector(${selector(phase.selector)}).click();true`, sid);
    await capture(sid, 14);
    const value = await readout(sid);
    if (scene.phaseReadout) check(`phase reaches ${phase.readout}`, value === phase.readout, { expected: phase.readout, actual: value });
    await shot(`phase-${phase.readout || 'state'}.png`, sid);
  }
  await evaluate(`document.querySelector(${selector(scene.phases[0].selector)}).click();true`, sid);
  await sleep(1200);
  if (scene.contextRestore) {
    const supported = await evaluate(`(()=>{const gl=document.querySelector(${selector(scene.canvas)}).getContext('webgl');const extension=gl.getExtension('WEBGL_lose_context');if(!extension)return false;window.__restoreSurfaceContext=()=>extension.restoreContext();extension.loseContext();return true;})()`, sid);
    check('context loss extension available', supported, supported);
    if (supported) {
      await sleep(150);
      await evaluate('window.__restoreSurfaceContext();true', sid);
      await sleep(600);
      const restored = await evaluate(`(()=>{const gl=document.querySelector(${selector(scene.canvas)}).getContext('webgl');return !gl.isContextLost()&&gl.getError()===gl.NO_ERROR&&document.querySelector(${selector(scene.canvas)}).toDataURL().length>1000;})()`, sid);
      check('WebGL context restores rendering', restored, restored);
    }
  }
  const beforePointer = await canvasData(sid);
  for (const [x, y] of scene.pointerPoints || [[720, 450]]) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, pointerType: 'mouse' }, sid);
    await sleep(100);
  }
  await capture(sid, 12);
  const afterPointer = await canvasData(sid);
  check('pointer deforms the rendered surface', beforePointer !== afterPointer, { before: beforePointer.length, after: afterPointer.length });
  await shot('pointer.png', sid);
  const png = Buffer.from(afterPointer.split(',')[1], 'base64').subarray(0, 8).toString('hex');
  check('canvas exports PNG pixels', png === '89504e470d0a1a0a', png);
  if (scene.about) {
    await evaluate(`document.querySelector(${selector(scene.about.open)}).click();true`, sid);
    await sleep(100);
    const opened = await evaluate(`document.querySelector(${selector(scene.about.dialog)}).open`, sid);
    await shot('about.png', sid);
    await evaluate(`document.querySelector(${selector(scene.about.close)}).click();true`, sid);
    const closed = await evaluate(`!document.querySelector(${selector(scene.about.dialog)}).open`, sid);
    check('information dialog opens and closes', opened && closed, { opened, closed });
    await capture(sid, 4);
  }
  for (let i = 0; i < 34; i++) {
    await evaluate(`(()=>{const s=document.querySelector(${selector(scene.stage)});const range=s.offsetHeight-innerHeight;scrollTo({top:s.offsetTop+range*${i / 33},behavior:'instant'});return true})()`, sid);
    await capture(sid, 1, 75);
  }
  await sleep(850);
  const lastReadout = await readout(sid);
  const lastPhase = scene.phases[scene.phases.length - 1];
  if (scene.phaseReadout) check('scroll reaches the final state', lastReadout === lastPhase.readout, { expected: lastPhase.readout, actual: lastReadout });
  const settled = await evaluate(`(async()=>{const a=${scene.meter ? `document.querySelector(${selector(scene.meter)}).style.transform` : `document.querySelector(${selector(scene.phaseReadout)}).textContent`};await new Promise(r=>setTimeout(r,300));const b=${scene.meter ? `document.querySelector(${selector(scene.meter)}).style.transform` : `document.querySelector(${selector(scene.phaseReadout)}).textContent`};return {before:a,after:b}})()`, sid);
  check('scroll animation settles', settled.before === settled.after, settled);
  const offUrl = new URL(url);
  offUrl.searchParams.set('motion', 'off');
  await send('Page.navigate', { url: offUrl.href }, sid);
  await sleep(800);
  const off = await evaluate(`(async()=>{const a=document.querySelector(${selector(scene.canvas)}).toDataURL();await new Promise(r=>setTimeout(r,300));const b=document.querySelector(${selector(scene.canvas)}).toDataURL();return {motion:document.documentElement.dataset.motion,height:document.querySelector(${selector(scene.stage)}).offsetHeight,viewport:innerHeight,stable:a===b};})()`, sid);
  check('motion off freezes rendering', off.motion === 'off' && off.stable, off);
  if (scene.reducedScroll) check('motion off removes long scroll', off.height <= off.viewport + 1, off);
  await evaluate(`document.querySelector(${selector(scene.phases[1].selector)}).click();true`, sid);
  await sleep(100);
  const offControl = await readout(sid);
  if (scene.phaseReadout) check('motion off keeps manual phase controls', offControl === scene.phases[1].readout, { expected: scene.phases[1].readout, actual: offControl });
  await shot('motion-off.png', sid);
  const longtasks = await evaluate('window.__surfaceLongtasks || []', sid);
  const mobile = scene.mobile || { width: 390, height: 844, deviceScaleFactor: 2 };
  await send('Emulation.setDeviceMetricsOverride', { width: mobile.width, height: mobile.height, deviceScaleFactor: mobile.deviceScaleFactor, mobile: true }, sid);
  await send('Page.navigate', { url: offUrl.href }, sid);
  await sleep(800);
  const dimensions = await evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})', sid);
  check('mobile has no horizontal overflow', dimensions.scrollWidth <= dimensions.width + 1, dimensions);
  await shot('mobile.png', sid);
  check('no main-thread stall over 200ms', longtasks.every(duration => duration <= 200), longtasks);
  check('no runtime exceptions', exceptions.length === 0, exceptions);
  const video = path.join(out, 'motion.mp4');
  const result = spawnSync(ffmpegPath(), ['-y', '-v', 'quiet', '-framerate', '14', '-i', path.join(out, 'frame%03d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', video]);
  if (result.status !== 0) throw new Error('ffmpeg failed');
  console.log(JSON.stringify({ url, scene: sceneFile, frames: frame, video, checks, longtasks, manualVerificationNeeded: ['native download and resulting file', 'aesthetic review of first, middle and final frames'] }, null, 2));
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
