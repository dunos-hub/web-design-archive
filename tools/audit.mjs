#!/usr/bin/env node
import path from 'path';
import { pathToFileURL } from 'url';

const target = process.argv[2];
if (!target) {
  console.error('usage: node tools/audit.mjs <page.html|url> [output-directory]');
  process.exit(1);
}
if (!/^(https?|file):/i.test(target)) process.argv[2] = pathToFileURL(path.resolve(target)).href;
if (!process.argv[3]) process.argv[3] = path.resolve('audit-output');
await import('./browser-audit.mjs');
