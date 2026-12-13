import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { once } from 'node:events';
import { createDevServer } from '../scripts/dev.mjs';

test('preview serves docs with no cache, confines paths and streams saved edits', async () => {
  const root = await mkdtemp(join(tmpdir(), 'deshan-preview-test-'));
  let server;
  let reader;
  try {
    await writeFile(join(root, 'index.html'), '<body>Preview</body>');
    await mkdir(join(root, 'content'));
    await writeFile(join(root, 'content/site.en.json'), '{}');
    server = createDevServer(root);
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}`;
    const page = await fetch(base);
    assert.equal(page.headers.get('cache-control'), 'no-store');
    assert.match(await page.text(), /src="\/__live.js"/);
    assert.equal(await readFile(join(root, 'index.html'), 'utf8'), '<body>Preview</body>');
    assert.equal((await fetch(`${base}/missing.html`)).status, 404);
    assert.equal((await fetch(`${base}/.git/config`)).status, 403);
    assert.equal((await fetch(`${base}/..%2foutside.txt`)).status, 403);
    assert.equal((await fetch(`${base}/..%5coutside.txt`)).status, 403);
    assert.equal((await fetch(base, { method: 'POST' })).status, 405);
    const events = await fetch(`${base}/__events`, { signal: AbortSignal.timeout(5000) });
    reader = events.body.getReader();
    assert.match(new TextDecoder().decode((await reader.read()).value), /event: ready/);
    await writeFile(join(root, 'content/site.en.json'), '{"heroFirst":"Updated"}');
    const change = new TextDecoder().decode((await reader.read()).value);
    assert.match(change, /event: change/);
    assert.match(change, /content\/site.en.json/);
    assert.equal((await (await fetch(`${base}/content/site.en.json`)).json()).heroFirst, 'Updated');
  } finally {
    await reader?.cancel();
    if (server) { const closed = once(server, 'close'); server.stop(); await closed; }
    assert.ok(resolve(root).startsWith(resolve(tmpdir()) + sep + 'deshan-preview-test-'));
    await rm(root, { recursive: true, force: true });
  }
});
