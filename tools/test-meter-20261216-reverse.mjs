import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/meter-20261216.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.equal(Object.keys(manifest.changes).length, 46);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [root === 'trigonometri' ? '三角计ᴹᵀ' : current]);
  assert.deepEqual(inverse(current), [root]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.linked_reverse_forms})) {
  assert.deepEqual(inverse(key), [root]);
  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, root === 'metr' ? '计ᴹ' : manifest.changes[root].current), item('another', key)]), /conflicts/);
}
assert.deepEqual(inverse('三角'), []);
assert.deepEqual(forward.filter(x => x.sourceRoot === 'metr').map(x => x.body), ['米', '计ᴹ']);
assert.deepEqual(inverse('计ᴹ'), ['metr']);
assert.deepEqual(inverse('计ᴹᵀ'), ['metri']);
for (const [root, body] of Object.entries(manifest.retained)) {
  assert.deepEqual(inverse(body), [root]);
}
for (const body of Object.keys({...manifest.safe_reverse_aliases, ...manifest.linked_reverse_forms})) {
  assert.ok(!forward.some(x => x.body === body));
}
