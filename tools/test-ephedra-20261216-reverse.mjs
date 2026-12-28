import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/ephedra-20261216.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.equal(Object.keys(manifest.changes).length, 13);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [currentBody(root, current)]);
  assert.deepEqual(inverse(current), [currentOwner(current, root)]);
}
for (const [key, root] of Object.entries(manifest.safe_reverse_aliases)) {
  assert.deepEqual(inverse(key), [currentOwner(key, root)]);
  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}

for (const [key, root] of Object.entries(manifest.linked_reverse_forms)) {
  assert.deepEqual(inverse(key), [currentOwner(key, root)]);
  assert.ok(!forward.some(x => x.body === key));
}
for (const [body, owner] of Object.entries({'麻': 'kanab', '黄': 'flav', '碱': 'lesiv',
  '翅': 'pter', '甲': 'kiras', '形ᴹ': 'morf', '女': 'in', '麻黄碱': 'efedrin'})) {
  assert.deepEqual(inverse(body), [owner]);
}
assert.deepEqual(inverse('碱ᴵ'), []);
assert.ok(!forward.some(x => x.body === '碱ᴵ'));
