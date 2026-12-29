import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/grouse-20261214.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.equal(Object.keys(manifest.changes).length, 12);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [root === 'trigonometri' ? '三角计ᴹᵀ' : root === 'trigon' ? '三角' : current]);
  assert.deepEqual(inverse(current), [root]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.linked_reverse_forms})) {
  assert.deepEqual(inverse(key), [root]);
  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}
assert.deepEqual(inverse('三角'), []);
for (const [body, root] of Object.entries({
  '三': 'tri', '角': 'angul', '三角ᵀᴿ': 'trigon', '三角ᵀᴿ测ᴹᵀ': 'trigonometri',
  '野鸡': 'bonazi', '野鸡ᵀ': 'tetra', '四ᵀᴬ': 'tetra', '野鸡ᶠ': 'fazan',
  '野鸡ᵁ': 'urogal', '野鸡ᴾ': 'poliplektr', '鸟ᵀᵀ': 'tetraon',
  '中o石ᴸᵀ纪': 'mezolitik', '岩ᴾ油': 'petrol', '意学ᴸᴳ': 'ideologi',
})) assert.deepEqual(inverse(body), [root]);
assert.deepEqual(forward.filter(x => x.sourceRoot === 'tetra').map(x => x.body), ['野鸡ᵀ', '四ᵀᴬ']);
