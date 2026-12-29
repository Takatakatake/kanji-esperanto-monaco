import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/hipo9-20261229.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 9);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [current]);
  assert.deepEqual(inverse(current), root === 'trigon' ? [] : [root]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.deepEqual(inverse(key), [root]);

  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}


assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 9);
assert.deepEqual(manifest.reassigned, {});
assert.deepEqual(manifest.composite_readings, {'三角':'triangulo'});
assert.deepEqual(inverse('三'), ['tri']);
assert.deepEqual(inverse('角'), ['angul']);
assert.deepEqual(inverse('三角ᵀᴿ'), ['trigon']);
assert.deepEqual(inverse('三角ᵀᴿ测ᴹᵀ'), ['trigonometri']);
assert.deepEqual(buildReverseItems([item('trigon','三角')]).filter(i => i.body === '三角').map(i => i.root), ['trigon']);
