import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { dev } from 'astro';

// Only operate on the sibling vault created by verify-publishing.mjs.
const vault = path.resolve('../vault');
assert.equal(process.env.OBSIDIAN_VAULT, vault);
assert.ok(path.basename(path.dirname(vault)).startsWith('blog-publishing-'));
const folder = path.join(vault, 'nested');
await mkdir(folder);
const note = path.join(folder, 'watch.md');
const header = '---\ntitle: Watch\nstatus: archived\ncreated: 2026-02\n---\n';
await writeFile(note, header + 'StartupNeedle');
const server = await dev({ server: { host: '127.0.0.1', port: 0 }, base: '/' });
try {
  const url = `http://127.0.0.1:${server.address.port}/posts/watch/`;
  async function expectPage(needle) {
    for (let i = 0; i < 50; i++) {
      const response = await fetch(url);
      const html = await response.text();
      if (needle ? response.ok && html.includes(needle) : response.status === 404) return;
      await delay(200);
    }
    assert.fail(`Expected ${needle ?? '404'} at ${url}`);
  }
  await expectPage('StartupNeedle');
  console.log('Checking dev edits');
  await writeFile(note, '---\ntitle: unfinished');
  await delay(1000);
  assert.match(await readFile('src/content/posts/obsidian/watch.md', 'utf8'), /StartupNeedle/);
  await writeFile(note, header + 'ChangedNeedle');
  await expectPage('ChangedNeedle');
  await writeFile(note, header.replace('archived', 'private'));
  await expectPage(null);
  const attachment = path.join(folder, 'watch.svg');
  await writeFile(attachment, '<svg></svg>');
  await writeFile(note, header + 'RestoredNeedle\n\n![[watch.svg]]');
  await expectPage('RestoredNeedle');
  const updated = '<svg><circle r="5"/></svg>';
  await writeFile(attachment, updated);
  await expectPage(createHash('sha256').update(updated).digest('hex') + '.svg');
  console.log('Verified dev startup, edits, recovery, withdrawal and reimport.');
} finally {
  await server.stop();
}
