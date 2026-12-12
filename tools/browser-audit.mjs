#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { chromePath, tempProfile } from './runtime.mjs';

const url = process.argv[2];
const out = path.resolve(process.argv[3] || 'audit-output');
if (!url) { console.error('usage: node tools/browser-audit.mjs <url> <output-directory>'); process.exit(1); }
const CHROME = chromePath();
const PORT = 9400 + (process.pid % 500);
const profile = tempProfile('browser-audit-');
fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--window-size=1440,900', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-crashpad', '--enable-unsafe-swiftshader', '--mute-audio', '--no-sandbox',
  '--allow-file-access-from-files'
], { stdio: 'ignore' });
let ws;
const pending = new Map();
const exceptions = [];
const failedRequests = [];
const requests = new Set();
const requestUrls = new Map();
let mid = 0;
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const id = ++mid;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error(`timeout ${method}`)); } }, 30000);
});
async function evaluate(expression, sessionId) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'Runtime evaluation failed');
  return r.result?.value;
}
async function shot(name, sessionId) {
  const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true }, sessionId);
  fs.writeFileSync(path.join(out, name), Buffer.from(r.data, 'base64'));
}
const checks = [];
const check = (name, ok, detail) => checks.push({ name, ok: Boolean(ok), detail });
try {
  let version;
  for (let i = 0; i < 60; i++) {
    try { version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); break; }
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
    if (m.method === 'Runtime.exceptionThrown') exceptions.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || 'unknown');
    if (m.method === 'Network.requestWillBeSent') {
      requests.add(m.params.request.url);
      requestUrls.set(m.params.requestId, m.params.request.url);
    }
    if (m.method === 'Network.loadingFailed' && !m.params.canceled) failedRequests.push({ url: requestUrls.get(m.params.requestId) || m.params.requestId, error: m.params.errorText });
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) failedRequests.push({ url: m.params.response.url, error: m.params.response.status });
  };
  const target = await send('Target.createTarget', { url: 'about:blank' });
  const attached = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  const sid = attached.sessionId;
  await send('Page.enable', {}, sid);
  await send('Runtime.enable', {}, sid);
  await send('Network.enable', {}, sid);
  async function navigate(width, height, mobile) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile }, sid);
    await send('Page.navigate', { url }, sid);
    await sleep(2200);
    await evaluate('document.fonts ? document.fonts.ready.then(() => true) : true', sid);
    const pageHeight = await evaluate('document.documentElement.scrollHeight', sid);
    for (let y = 0; y < pageHeight; y += 750) {
      await evaluate(`window.scrollTo({top:${y},behavior:'instant'}); true`, sid);
      await sleep(55);
    }
    await evaluate(`(async()=>{
      const results = new Map();
      await Promise.all([...document.images].map(async img => {
        try {
          img.loading = 'eager';
          await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('image decode timeout')),8000))]);
          results.set(img,{ok:img.naturalWidth>0});
        } catch(error) { results.set(img,{ok:false,error:String(error)}); }
      }));
      window.__auditImageDecode = results;
      return true;
    })()`, sid);
    await evaluate("window.scrollTo({top:0,behavior:'instant'}); true", sid);
    await sleep(450);
  }
  await navigate(1440, 900, false);
  await shot('desktop.png', sid);
  const desktop = await evaluate(`(() => ({
    title:document.title,
    width:innerWidth,
    scrollWidth:document.documentElement.scrollWidth,
    scrollHeight:document.documentElement.scrollHeight,
    textLength:document.body.innerText.trim().length,
    images:[...document.images].map(i=>({src:i.getAttribute('src'),ok:window.__auditImageDecode.get(i)?.ok===true,complete:i.complete,width:i.naturalWidth,error:window.__auditImageDecode.get(i)?.error})),
    emptyLinks:[...document.querySelectorAll('a')].filter(a=>!a.getAttribute('href')||a.getAttribute('href')==='#').length,
    h1Font:document.querySelector('h1')?getComputedStyle(document.querySelector('h1')).fontFamily:null,
    spatial:(()=>{const e=document.querySelector('#spatial-stack');if(!e)return null;return {rect:e.getBoundingClientRect().toJSON(),transform:e.style.transform,gap:e.style.getPropertyValue('--layer-gap'),lift:e.style.getPropertyValue('--layer-lift'),slices:[...e.children].map(x=>({width:getComputedStyle(x).width,rect:x.getBoundingClientRect().toJSON(),backgroundSize:getComputedStyle(x).backgroundSize,backgroundPosition:getComputedStyle(x).backgroundPosition,transform:getComputedStyle(x).transform}))}})(),
    fonts:[...document.querySelectorAll('body,h1,h1 em')].map(el=>{const c=getComputedStyle(el);const family=c.fontFamily.split(',')[0].replace(/["']/g,'').trim();return {family,style:c.fontStyle,ok:document.fonts?document.fonts.check(c.fontStyle+' '+c.fontWeight+' 16px "'+family+'"'):null}})
  }))()`, sid);
  check('desktop horizontal overflow', desktop.scrollWidth <= desktop.width + 1, desktop);
  check('page has visible content', desktop.textLength > 100, desktop.textLength);
  check('all images decode', desktop.images.every(i => i.ok), desktop.images.filter(i => !i.ok));
  check('no placeholder links', desktop.emptyLinks === 0, desktop.emptyLinks);
  check('used fonts available', desktop.fonts.every(f => f.ok), desktop.fonts);

  const navWorks = await evaluate(`(async()=>{const a=document.querySelector('.site-nav a[href="#work"]');if(!a)return null;a.click();await new Promise(r=>setTimeout(r,800));return {hash:location.hash,y:scrollY}})()`, sid);
  if (navWorks) check('navigation anchor', navWorks.hash === '#work' && navWorks.y > 0, navWorks);
  await evaluate("document.querySelector('#work')?.scrollIntoView({behavior:'instant'}); true", sid);
  await sleep(250);
  await shot('work.png', sid);

  const hasFilters = await evaluate("!!document.querySelector('[data-filter=\"culture\"]')", sid);
  if (hasFilters) {
    const filtered = await evaluate(`(async()=>{document.querySelector('[data-filter="culture"]').click();await new Promise(r=>setTimeout(r,120));return {count:document.querySelector('#project-count')?.textContent,visible:[...document.querySelectorAll('.project')].filter(x=>!x.hidden).length}})()`, sid);
    check('project filter', filtered.visible === 2 && /^2\s/.test(filtered.count || ''), filtered);
    await evaluate("(async()=>{document.querySelector('[data-filter=\"all\"]').click();await new Promise(r=>setTimeout(r,120));return true})()", sid);
  }
  const hasProjects = await evaluate("!!document.querySelector('[data-project]')", sid);
  if (hasProjects) {
    const opened = await evaluate(`(async()=>{document.querySelector('[data-project]').click();await new Promise(r=>setTimeout(r,120));const d=document.querySelector('#project-dialog');return {open:d?.open,title:document.querySelector('#dialog-title')?.textContent}})()`, sid);
    check('project dialog opens', opened.open && (opened.title || '').trim().length > 0, opened);
    await sleep(200);
    await shot('project-dialog.png', sid);
    const next = await evaluate(`(async()=>{document.querySelector('#dialog-next')?.click();await new Promise(r=>setTimeout(r,120));return {open:document.querySelector('#project-dialog')?.open,title:document.querySelector('#dialog-title')?.textContent}})()`, sid);
    check('project dialog next', next.open && next.title && next.title !== opened.title, next);
    await sleep(500);
    await evaluate("document.querySelector('#project-dialog')?.close(); true", sid);
  }
  await evaluate("document.querySelector('#studio')?.scrollIntoView({behavior:'instant'}); true", sid);
  await sleep(250);
  await shot('studio.png', sid);
  await evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}); true", sid);
  await sleep(250);
  await shot('contact.png', sid);

  await navigate(390, 844, true);
  await shot('mobile.png', sid);
  const mobile = await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,h1:document.querySelector('h1')?.getBoundingClientRect().toJSON()})`, sid);
  check('mobile horizontal overflow', mobile.scrollWidth <= mobile.width + 1, mobile);
  const hasMenu = await evaluate("!!document.querySelector('#menu-toggle')", sid);
  if (hasMenu) {
    const menu = await evaluate(`(()=>{const b=document.querySelector('#menu-toggle');b.click();const open=b.getAttribute('aria-expanded')==='true'&&document.querySelector('#site-nav').classList.contains('open');b.click();const closed=b.getAttribute('aria-expanded')==='false';return {open,closed}})()`, sid);
    check('mobile menu', menu.open && menu.closed, menu);
  }
  check('no runtime exceptions', exceptions.length === 0, exceptions);
  check('no failed same-origin requests', !failedRequests.some(r => r.url.startsWith(new URL(url).origin) || String(r.url).startsWith('http')), failedRequests);
  const external = [...requests].filter(u => /^https?:/.test(u) && new URL(u).origin !== new URL(url).origin);
  check('no external asset dependency', external.length === 0, external);
  console.log(JSON.stringify({ url, desktop, mobile, checks, exceptions, failedRequests, screenshots: out }, null, 2));
  await send('Target.closeTarget', { targetId: target.targetId }).catch(() => {});
  ws.close();
  chrome.kill();
  await sleep(300);
  fs.rmSync(profile, { recursive: true, force: true });
  process.exit(checks.some(c => !c.ok) ? 1 : 0);
} catch (error) {
  console.error(error.stack || error);
  try { ws?.close(); chrome.kill(); } catch {}
  await sleep(300);
  fs.rmSync(profile, { recursive: true, force: true });
  process.exit(1);
}
