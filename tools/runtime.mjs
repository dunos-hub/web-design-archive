import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';

function which(name) {
  try {
    const command = process.platform === 'win32' ? 'where' : 'which';
    return execFileSync(command, [name], { encoding: 'utf8' }).split(/\r?\n/)[0].trim() || null;
  } catch { return null; }
}

export function chromePath() {
  const candidates = [
    process.env.CHROME,
    process.platform === 'win32' && 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    process.platform === 'win32' && 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.platform === 'win32' && 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    process.platform === 'darwin' && '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    process.platform === 'darwin' && '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);
  for (const candidate of candidates) if (fs.existsSync(candidate)) return candidate;
  for (const name of ['google-chrome', 'chromium', 'chromium-browser', 'chrome']) {
    const found = which(name);
    if (found) return found;
  }
  throw new Error('Chrome or Chromium was not found. Set CHROME to its executable path.');
}

export function tempProfile(prefix) {
  const base = process.env.AUDIT_TMP || os.tmpdir();
  fs.mkdirSync(base, { recursive: true });
  return fs.mkdtempSync(path.join(base, prefix));
}

export function ffmpegPath() {
  return process.env.FFMPEG || 'ffmpeg';
}
