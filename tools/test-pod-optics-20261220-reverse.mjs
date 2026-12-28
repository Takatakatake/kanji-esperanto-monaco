import {currentBody, currentOwner, restoredOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/pod-optics-20261220.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.equal(Object.keys(manifest.changes).length, 14);
// The later seed review restored three original 木 forms. Keep the
// intermediate 豆 forms available only in the reverse index.
const restored = new Set(['cercid', 'kolute', 'sparti']);
for (const [root, {current, old}] of Object.entries(manifest.changes)) {
  const active = restored.has(root) ? old : current;
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [currentBody(root, active)]);
  assert.deepEqual(inverse(current), [currentOwner(current, root)]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.deepEqual(inverse(key), [currentOwner(key, root)]);
  const active = restored.has(root) ? key : manifest.changes[root].current;
  const alias = restored.has(root) ? manifest.changes[root].current : key;
  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, active), item('another', alias)]), /conflicts/);
}
for (const [root, body] of Object.entries(manifest.retained)) {
  assert.deepEqual(inverse(body), [currentOwner(body, root)]);
}
for (const [root, {old, current}] of Object.entries(manifest.changes)) {
  const body = restored.has(root) ? current : old;
  assert.deepEqual(forward.filter(x => x.body === body).map(x => x.sourceRoot), [restoredOwner(body)].filter(Boolean));
}

assert.deepEqual(inverse('木ᴷᴾ'), [currentOwner('木ᴷᴾ', 'kopaiv')]);
assert.deepEqual(inverse('木ᴷᴼᴾ'), [currentOwner('木ᴷᴼᴾ', 'kopaifer')]);
assert.deepEqual(inverse('豆ᴷᴾ'), [currentOwner('豆ᴷᴾ', 'kopaifer')]);
assert.deepEqual(inverse('二ᴰᴵ'), [currentOwner('二ᴰᴵ', 'di')]);
assert.deepEqual(inverse('二ᴮ'), [currentOwner('二ᴮ', 'bi')]);
