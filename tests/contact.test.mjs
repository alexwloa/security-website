// Runs contact.php in PHP's own web server and catches the mail in a file.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const hasPhp = spawnSync('php', ['-v']).status === 0;
if (!hasPhp && process.env.CI) throw new Error('PHP is needed to test the contact form');

const PORT = 8099;
const ADDRESS = `http://127.0.0.1:${PORT}/contact.php`;
const valid = { lang: 'en', recipient: 'team', name: 'Test Person', email: 'client@example.com', message: 'We need protection for a visit. Grüße' };
const send = (fields, headers) => fetch(ADDRESS, { method: 'POST', body: new URLSearchParams({ ...valid, ...fields }), headers });

test('contact form', { skip: !hasPhp && 'PHP is not installed' }, async t => {
  const dir = mkdtempSync(join(tmpdir(), 'contact-'));
  const outbox = join(dir, 'outbox.txt');
  copyFileSync('public/contact.php', join(dir, 'contact.php'));
  const server = spawn('php', ['-d', `sendmail_path=cat >> ${outbox}`, '-S', `127.0.0.1:${PORT}`, '-t', dir], { env: { ...process.env, TMPDIR: dir }, stdio: 'ignore' });
  t.after(() => { server.kill(); rmSync(dir, { recursive: true }); });
  for (let i = 0; ; i++) {
    try { await fetch(ADDRESS); break; } catch (error) {
      if (i === 50) throw error;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  await t.test('only accepts POST', async () => assert.equal((await fetch(ADDRESS)).status, 405));
  await t.test('reports missing settings', async () => assert.equal((await send()).status, 500));

  writeFileSync(join(dir, 'contact-config.php'), "<?php return ['to' => 'team@example.com', 'from' => 'website@example.com'];");

  await t.test('rejects bad input', async () => {
    for (const fields of [{ name: '' }, { email: 'nonsense' }, { message: 'short' }, { recipient: 'stranger' }]) {
      assert.equal((await send(fields)).status, 422, JSON.stringify(fields));
    }
  });
  await t.test('rejects other websites', async () => assert.equal((await send({}, { 'Sec-Fetch-Site': 'cross-site' })).status, 403));
  await t.test('tells bots everything is fine but sends nothing', async () => {
    assert.equal((await send({ website: 'spam' })).status, 201);
    assert.equal(existsSync(outbox), false);
  });
  await t.test('sends the message without extra headers', async () => {
    assert.equal((await send({ name: 'Test\r\nBcc: victim@example.com' })).status, 201);
    const [head, body] = readFileSync(outbox, 'utf8').replaceAll('\r\n', '\n').split('\n\n');
    assert.match(head, /To: team@example\.com/);
    assert.match(head, /Reply-To: client@example\.com/);
    assert.doesNotMatch(head, /^Bcc/m);
    assert.match(Buffer.from(body, 'base64').toString(), /Enquiry for: Whole team[\s\S]*Grüße/);
  });
  await t.test('stops after five messages in an hour', async () => {
    for (let i = 0; i < 4; i++) assert.equal((await send()).status, 201);
    assert.equal((await send()).status, 429);
  });
});
