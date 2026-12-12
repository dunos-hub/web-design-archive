#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { spawn, spawnSync } from 'child_process';
import { chromePath, tempProfile, ffmpegPath } from './runtime.mjs';

const url = process.argv[2];
const out = path.resolve(process.argv[3] || 'audit-motion');
if (!url) { console.error('usage: node tools/motion-audit.mjs <url> <output-directory>'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const profile = tempProfile('motion-audit-');
const port = 9700 + (process.pid % 200);
const chrome = spawn(chromePath(), ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1440,900', '--hide-scrollbars', '--no-first-run', '--disable-crashpad', '--enable-unsafe-swiftshader', '--no-sandbox'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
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
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sid);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value;
}
async function capture(sid, count, delay = 65) {
  for (let i = 0; i < count; i++) {
    const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true }, sid);
    fs.writeFileSync(path.join(out, `frame${String(frame++).padStart(3, '0')}.png`), Buffer.from(r.data, 'base64'));
    await sleep(delay);
  }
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
    const m = JSON.parse(event.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id);
      pending.delete(m.id);
      m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
    }
    if (m.method === 'Runtime.exceptionThrown') exceptions.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text);
  };
  const target = await send('Target.createTarget', { url: 'about:blank' });
  const attached = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  const sid = attached.sessionId;
  await send('Target.activateTarget', { targetId: target.targetId });
  await send('Page.enable', {}, sid);
  await send('Runtime.enable', {}, sid);
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__motionLongtasks=[];if(window.PerformanceObserver){try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__motionLongtasks.push(Math.round(e.duration))}).observe({entryTypes:['longtask']})}catch{}}" }, sid);
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, sid);
  const motionUrl = new URL(url);
  motionUrl.searchParams.set('motion', 'on');
  await send('Page.navigate', { url: motionUrl.href }, sid);
  await sleep(180);
  await capture(sid, 22, 60);
  const spatialBefore = await evaluate("document.querySelector('#spatial-stack')?.style.transform || null", sid);
  if (spatialBefore) {
    await evaluate("document.querySelector('#spatial-toggle')?.click(); true", sid);
    await capture(sid, 10, 65);
  }
  const spatialAfter = await evaluate("document.querySelector('#spatial-stack')?.style.transform || null", sid);
  await evaluate("document.querySelector('#work')?.scrollIntoView({behavior:'instant'}); true", sid);
  await sleep(650);
  const card = await evaluate("document.querySelector('[data-project]')?.getBoundingClientRect().toJSON()", sid);
  if (card) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: card.x + card.width * .58, y: card.y + card.height * .42 }, sid);
  await capture(sid, 8, 75);
  await evaluate("document.querySelector('[data-project]')?.click(); true", sid);
  await capture(sid, 18, 65);
  const opened = await evaluate("({open:document.querySelector('#project-dialog')?.open,title:document.querySelector('#dialog-title')?.textContent})", sid);
  await evaluate("document.querySelector('#dialog-next')?.click(); true", sid);
  await capture(sid, 15, 65);
  const next = await evaluate("document.querySelector('#dialog-title')?.textContent", sid);
  await evaluate("document.querySelector('#dialog-close')?.click(); true", sid);
  await capture(sid, 15, 65);
  const closed = await evaluate("!document.querySelector('#project-dialog')?.open", sid);
  await evaluate("document.querySelector('#sequence')?.scrollIntoView({behavior:'instant'}); true", sid);
  await sleep(350);
  for (let i = 0; i < 34; i++) {
    await evaluate(`(()=>{const s=document.querySelector('#sequence');if(s){const range=s.offsetHeight-innerHeight;scrollTo({top:s.offsetTop+range*${i / 33},behavior:'instant'})}return true})()`, sid);
    await capture(sid, 1, 70);
  }
  const chapter = await evaluate("({clip:getComputedStyle(document.querySelector('#chapter-b')).clipPath,second:getComputedStyle(document.querySelector('.chapter-state-two')).opacity})", sid);
  await sleep(800);
  const settled = await evaluate("(async()=>{const a=document.querySelector('#chapter-b').style.clipPath;await new Promise(r=>setTimeout(r,250));const b=document.querySelector('#chapter-b').style.clipPath;return {before:a,after:b}})()", sid);
  const longtasks = await evaluate("window.__motionLongtasks || []", sid);
  const offUrl = new URL(url);
  offUrl.searchParams.set('motion', 'off');
  await send('Page.navigate', { url: offUrl.href }, sid);
  await sleep(900);
  const reduced = await evaluate(`(()=>{const line=document.querySelector('h1 .line>span');return {motion:document.documentElement.dataset.motion,chapter:getComputedStyle(document.querySelector('#sequence')).display,lineAnimation:line?getComputedStyle(line).animationName:null,revealOpacity:document.querySelector('.reveal')?getComputedStyle(document.querySelector('.reveal')).opacity:null,spatialGap:document.querySelector('#spatial-stack')?.style.getPropertyValue('--layer-gap')||null,spatialLift:document.querySelector('#spatial-stack')?.style.getPropertyValue('--layer-lift')||null}})()`, sid);
  const checks = [
    { name: 'spatial toggle changes geometry', ok: !spatialBefore || spatialBefore !== spatialAfter, detail: { before: spatialBefore, after: spatialAfter } },
    { name: 'dialog opened during shared transition', ok: opened?.open && opened.title?.length > 0, detail: opened },
    { name: 'next project', ok: next && next !== opened?.title, detail: next },
    { name: 'dialog closed with return transition', ok: closed, detail: closed },
    { name: 'scroll chapter advances', ok: chapter?.clip && !chapter.clip.includes('100%'), detail: chapter },
    { name: 'scroll animation settles', ok: settled?.before === settled?.after, detail: settled },
    { name: 'no main-thread stall over 200ms', ok: longtasks.every(d => d <= 200), detail: longtasks },
    { name: 'motion off disables chapter', ok: reduced.motion === 'off' && reduced.chapter === 'none', detail: reduced },
    { name: 'motion off disables intro', ok: reduced.lineAnimation === 'none', detail: reduced.lineAnimation },
    { name: 'motion off keeps content visible', ok: reduced.revealOpacity === null || reduced.revealOpacity === '1', detail: reduced.revealOpacity },
    { name: 'motion off assembles spatial layers', ok: reduced.spatialGap === null || (parseFloat(reduced.spatialGap) === 0 && parseFloat(reduced.spatialLift) === 0), detail: { gap: reduced.spatialGap, lift: reduced.spatialLift } },
    { name: 'no runtime exceptions', ok: exceptions.length === 0, detail: exceptions }
  ];
  const video = path.join(out, 'motion.mp4');
  const result = spawnSync(ffmpegPath(), ['-y', '-v', 'quiet', '-framerate', '14', '-i', path.join(out, 'frame%03d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', video]);
  if (result.status !== 0) throw new Error('ffmpeg failed');
  console.log(JSON.stringify({ url, frames: frame, video, checks, longtasks, reduced }, null, 2));
  await send('Target.closeTarget', { targetId: target.targetId }).catch(() => {});
  ws.close(); chrome.kill(); await sleep(300);
  fs.rmSync(profile, { recursive: true, force: true });
  process.exit(checks.some(c => !c.ok) ? 1 : 0);
} catch (error) {
  console.error(error.stack || error);
  try { ws?.close(); chrome.kill(); } catch {}
  await sleep(300);
  fs.rmSync(profile, { recursive: true, force: true });
  process.exit(1);
}
