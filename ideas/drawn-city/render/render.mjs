// Usage: node render/render.mjs <outDir> <width>x<height> <t,t,... | from:to:count> [sky] [sun] [centred]
// "centred" keeps the subject in the middle instead of leaving room for text.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';

const [out, size, range, sky = 72, sun = 20, centred] = process.argv.slice(2);
if (!range) throw new Error('Usage: node render/render.mjs <outDir> <width>x<height> <times> [sky] [sun]');
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const root = resolve(import.meta.dirname, '..');
const times = range.includes(':')
  ? (([a, b, n]) => Array.from({ length: n }, (_, i) => +(a + ((b - a) * i) / (n - 1)).toFixed(5)))(range.split(':').map(Number))
  : range.split(',').map(Number);
mkdirSync(out, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript' };
const body = async req => { const parts = []; for await (const c of req) parts.push(c); return Buffer.concat(parts); };
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'POST') {
    const data = await body(req);
    if (url.pathname === '/frame') writeFileSync(join(out, `${String(+url.searchParams.get('i')).padStart(4, '0')}.png`), data);
    res.end();
    if (url.pathname === '/log') {
      console.log(data.toString());
      if (data.toString().startsWith('ERROR')) { chrome.kill(); process.exit(1); }
    }
    if (url.pathname === '/done') { chrome.kill(); server.close(); process.exit(0); }
    return;
  }
  const file = resolve(root, `.${decodeURIComponent(url.pathname)}`);
  if (!file.startsWith(root + sep) || !types[extname(file)]) { res.writeHead(404).end(); return; }
  try { res.writeHead(200, { 'Content-Type': types[extname(file)] }).end(readFileSync(file)); } catch (error) { console.error(error.message); res.writeHead(404).end(); }
});
let chrome;
server.listen(0, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${server.address().port}/render/index.html?size=${size}&t=${times.join(',')}&sky=${sky}&sun=${sun}${centred ? '&centred' : ''}`;
  chrome = spawn(CHROME, ['--headless=new', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'render-'))}`, '--no-first-run', '--force_high_performance_gpu', '--disable-background-timer-throttling', url], { stdio: 'ignore' });
});
