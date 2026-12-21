import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/condor-20261221.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 2);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [current]);
  assert.deepEqual(inverse(current), [root]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.deepEqual(inverse(key), [root]);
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
assert.deepEqual(manifest.changes, {
  kondor: {old: '鸟ᴷᴼ', current: '秃鹰ᴷᴺ'},
  katart: {old: '鸟ᴷᴬ', current: '秃鹰ᴷ'},
});
assert.deepEqual(inverse('秃鹰'), ['vultur']);
assert.deepEqual(inverse('鸟ᴷ'), ['kivi']);
assert.deepEqual(inverse('鸟ᴷᴺ'), ['kairin']);
assert.deepEqual(inverse('鸟ᴷᴼᵀ'), ['koturn']);
assert.deepEqual(inverse('秃鹰ᴷ科ᴱ'), []);
assert.equal(inverse('秃鹰ᴷ')[0] + inverse('科ᴱ')[0] + 'oj', 'katartedoj');
