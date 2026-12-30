import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/free114-20261229.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 113);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [currentBody(root, current)]);
  assert.deepEqual(inverse(current), [currentOwner(current, root)]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.deepEqual(inverse(key), [root]);
  if (key === '软玉ᴺ') continue;
  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}
for (const [root, body] of Object.entries(manifest.retained)) {
  assert.deepEqual(inverse(body), [root]);
}
for (const body of Object.keys(manifest.safe_reverse_aliases)) {
  assert.ok(!forward.some(x => x.body === body));
}

assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 93);
assert.equal(Object.keys(manifest.reassigned).length, 79);
for (const [body, {previous, current}] of Object.entries(manifest.reassigned)) {
  assert.notEqual(previous, current);
  assert.deepEqual(inverse(body), [currentOwner(body, current)]);
}
assert.deepEqual(inverse('软玉'), ['nefrit']);
assert.deepEqual(inverse('肾ᴺ炎ᵀ'), ['nefrit']);
assert.deepEqual(inverse('二ᴮ'), ['bi']);
assert.deepEqual(inverse('生ᴮ'), ['bi']);
